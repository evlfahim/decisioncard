export type CardStatus = 'active' | 'superseded' | 'expired' | 'archived';
export const CARD_STATUSES: readonly CardStatus[] = ['active', 'superseded', 'expired', 'archived'];

export interface EvidenceItem {
  kind: 'link' | 'commit' | 'benchmark' | 'screenshot' | 'note';
  value: string;
  label?: string;
}

export interface DecisionCard {
  id: string;
  title: string;
  choice: string;
  rationale: string;
  evidence: EvidenceItem[];
  owner: string;
  status: CardStatus;
  tags: string[];
  createdAt: string; // ISO date
  expiresAt: string | null; // ISO date or null
  createdBy?: string;
}

export interface CardInput {
  title?: unknown;
  choice?: unknown;
  rationale?: unknown;
  evidence?: unknown;
  owner?: unknown;
  status?: unknown;
  tags?: unknown;
  createdAt?: unknown;
  expiresAt?: unknown;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidISODate(s: unknown): s is string {
  if (typeof s !== 'string' || !ISO_DATE_RE.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Parse an expiry string; returns null for empty/null, throws on invalid. */
export function parseExpiry(input: unknown): string | null {
  if (input === null || input === undefined || input === '') return null;
  if (typeof input !== 'string') throw new Error('expiry must be a string');
  const trimmed = input.trim();
  if (trimmed === '') return null;
  if (!isValidISODate(trimmed)) throw new Error(`invalid expiry date: ${trimmed}`);
  return trimmed;
}

function isEvidenceItem(x: unknown): x is EvidenceItem {
  if (typeof x !== 'object' || x === null) return false;
  const o = x as Record<string, unknown>;
  const kinds = ['link', 'commit', 'benchmark', 'screenshot', 'note'];
  return typeof o.value === 'string' && o.value.trim() !== '' && typeof o.kind === 'string' && kinds.includes(o.kind);
}

export function validateCard(input: CardInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (typeof input.title !== 'string' || input.title.trim() === '') errors.title = 'title is required';
  if (typeof input.choice !== 'string' || input.choice.trim() === '') errors.choice = 'choice is required';
  if (typeof input.rationale !== 'string' || input.rationale.trim() === '') errors.rationale = 'rationale is required';
  if (typeof input.owner !== 'string' || input.owner.trim() === '') errors.owner = 'owner is required';
  if (input.status !== undefined && !CARD_STATUSES.includes(input.status as CardStatus)) errors.status = 'invalid status';
  if (input.createdAt !== undefined && !isValidISODate(input.createdAt)) errors.createdAt = 'createdAt must be YYYY-MM-DD';
  if (input.expiresAt !== undefined && input.expiresAt !== null && input.expiresAt !== '') {
    try { parseExpiry(input.expiresAt); } catch { errors.expiresAt = 'expiresAt must be YYYY-MM-DD'; }
  }
  if (input.evidence !== undefined) {
    if (!Array.isArray(input.evidence) || !input.evidence.every(isEvidenceItem)) errors.evidence = 'evidence must be an array of {kind, value}';
  }
  if (input.tags !== undefined) {
    if (!Array.isArray(input.tags) || !input.tags.every((t) => typeof t === 'string')) errors.tags = 'tags must be an array of strings';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function normalizeCard(input: CardInput, id: string): DecisionCard {
  const v = validateCard(input);
  if (!v.valid) throw new Error('invalid card: ' + JSON.stringify(v.errors));
  return {
    id,
    title: (input.title as string).trim(),
    choice: (input.choice as string).trim(),
    rationale: (input.rationale as string).trim(),
    owner: (input.owner as string).trim(),
    status: (input.status as CardStatus) ?? 'active',
    tags: Array.isArray(input.tags) ? (input.tags as string[]).map((t) => t.trim()).filter(Boolean) : [],
    evidence: Array.isArray(input.evidence) ? (input.evidence as EvidenceItem[]).map((e) => ({ kind: e.kind, value: e.value.trim(), ...(e.label ? { label: e.label.trim() } : {}) })) : [],
    createdAt: (input.createdAt as string) ?? new Date().toISOString().slice(0, 10),
    expiresAt: parseExpiry(input.expiresAt),
  };
}

export function isExpired(card: Pick<DecisionCard, 'expiresAt'>, today: string = new Date().toISOString().slice(0, 10)): boolean {
  return card.expiresAt !== null && card.expiresAt < today;
}

export function isStale(card: Pick<DecisionCard, 'expiresAt' | 'status'>, today: string = new Date().toISOString().slice(0, 10)): boolean {
  return card.status === 'active' && isExpired(card, today);
}

/** Whole days until expiry (negative if past). Null if no expiry. */
export function daysUntilExpiry(card: Pick<DecisionCard, 'expiresAt'>, today: string = new Date().toISOString().slice(0, 10)): number | null {
  if (card.expiresAt === null) return null;
  const ms = new Date(card.expiresAt + 'T00:00:00Z').getTime() - new Date(today + 'T00:00:00Z').getTime();
  return Math.round(ms / 86400000);
}

/** Expiring within `days` days (and not yet expired). */
export function isExpiringSoon(card: Pick<DecisionCard, 'expiresAt'>, days: number = 7, today: string = new Date().toISOString().slice(0, 10)): boolean {
  const d = daysUntilExpiry(card, today);
  return d !== null && d >= 0 && d <= days;
}
