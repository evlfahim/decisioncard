import { DecisionCard, CardStatus, isExpired, daysUntilExpiry } from './card';

export interface CardFilters {
  owner?: string;
  status?: CardStatus | 'all';
  tag?: string;
  expiry?: 'all' | 'active' | 'expired' | 'no-expiry';
  today?: string;
}

export function filterCards(cards: DecisionCard[], filters: CardFilters): DecisionCard[] {
  const today = filters.today ?? new Date().toISOString().slice(0, 10);
  return cards.filter((c) => {
    if (filters.owner && c.owner.toLowerCase() !== filters.owner.trim().toLowerCase()) return false;
    if (filters.status && filters.status !== 'all' && c.status !== filters.status) return false;
    if (filters.tag && !c.tags.some((t) => t.toLowerCase() === filters.tag!.trim().toLowerCase())) return false;
    if (filters.expiry && filters.expiry !== 'all') {
      if (filters.expiry === 'no-expiry' && c.expiresAt !== null) return false;
      if (filters.expiry === 'expired' && !isExpired(c, today)) return false;
      if (filters.expiry === 'active' && (c.expiresAt === null || isExpired(c, today))) return false;
    }
    return true;
  });
}

export interface DashboardSummary {
  total: number;
  active: number;
  expired: number;
  noExpiry: number;
  byOwner: Record<string, number>;
  byStatus: Record<string, number>;
}

export function summarizeCards(cards: DecisionCard[], today: string = new Date().toISOString().slice(0, 10)): DashboardSummary {
  const s: DashboardSummary = { total: cards.length, active: 0, expired: 0, noExpiry: 0, byOwner: {}, byStatus: {} };
  for (const c of cards) {
    if (c.expiresAt === null) s.noExpiry++;
    else if (isExpired(c, today)) s.expired++;
    else s.active++;
    s.byOwner[c.owner] = (s.byOwner[c.owner] ?? 0) + 1;
    s.byStatus[c.status] = (s.byStatus[c.status] ?? 0) + 1;
  }
  return s;
}

export function uniqueOwners(cards: DecisionCard[]): string[] {
  return [...new Set(cards.map((c) => c.owner))].sort();
}

export function uniqueTags(cards: DecisionCard[]): string[] {
  return [...new Set(cards.flatMap((c) => c.tags))].sort();
}

export function summarizeStale(cards: DecisionCard[], today: string = new Date().toISOString().slice(0, 10)) {
  let stale = 0, expiringSoon = 0, overdue = 0;
  for (const c of cards) {
    if (c.expiresAt === null) continue;
    if (isExpired(c, today)) { overdue++; if (c.status === 'active') stale++; }
    else {
      const d = daysUntilExpiry(c, today);
      if (d !== null && d <= 7) expiringSoon++;
    }
  }
  return { stale, expiringSoon, overdue };
}

/** Search across title, rationale, evidence (value/label/kind), and owner. Case-insensitive substring. */
export function searchCards(cards: DecisionCard[], query: string): DecisionCard[] {
  const q = query.trim().toLowerCase();
  if (!q) return cards;
  return cards.filter((c) => {
    if (c.title.toLowerCase().includes(q)) return true;
    if (c.rationale.toLowerCase().includes(q)) return true;
    if (c.owner.toLowerCase().includes(q)) return true;
    return c.evidence.some((e) =>
      e.value.toLowerCase().includes(q) ||
      (e.label ?? '').toLowerCase().includes(q) ||
      e.kind.toLowerCase().includes(q)
    );
  });
}
