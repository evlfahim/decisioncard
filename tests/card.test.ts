import { describe, it, expect } from 'vitest';
import { validateCard, parseExpiry, normalizeCard, isExpired, isStale, isValidISODate } from '../src/core/index';

const base = { title: 'T', choice: 'C', rationale: 'R', owner: 'alice' };

describe('validateCard', () => {
  it('accepts a minimal valid card', () => {
    expect(validateCard(base).valid).toBe(true);
  });
  it('requires title, choice, rationale, owner', () => {
    const r = validateCard({});
    expect(r.valid).toBe(false);
    expect(Object.keys(r.errors)).toEqual(expect.arrayContaining(['title', 'choice', 'rationale', 'owner']));
  });
  it('rejects bad status and bad dates', () => {
    const r = validateCard({ ...base, status: 'nope', createdAt: '2026-13-01', expiresAt: 'tomorrow' });
    expect(r.errors.status).toBeTruthy();
    expect(r.errors.createdAt).toBeTruthy();
    expect(r.errors.expiresAt).toBeTruthy();
  });
  it('rejects malformed evidence', () => {
    const r = validateCard({ ...base, evidence: [{ kind: 'link', value: '' }] });
    expect(r.errors.evidence).toBeTruthy();
  });
});

describe('parseExpiry', () => {
  it('returns null for empty input', () => {
    expect(parseExpiry(null)).toBeNull();
    expect(parseExpiry('')).toBeNull();
    expect(parseExpiry('   ')).toBeNull();
  });
  it('accepts valid ISO dates', () => {
    expect(parseExpiry('2026-12-31')).toBe('2026-12-31');
  });
  it('throws on invalid dates', () => {
    expect(() => parseExpiry('2026-02-30')).toThrow();
    expect(() => parseExpiry('12/31/2026')).toThrow();
  });
});

describe('normalizeCard', () => {
  it('trims and defaults status to active', () => {
    const c = normalizeCard({ ...base, title: '  T  ' }, 'id1');
    expect(c.title).toBe('T');
    expect(c.status).toBe('active');
    expect(c.evidence).toEqual([]);
  });
  it('throws on invalid input', () => {
    expect(() => normalizeCard({}, 'id1')).toThrow();
  });
});

describe('expiry helpers', () => {
  it('isExpired compares against today', () => {
    expect(isExpired({ expiresAt: '2026-01-01' }, '2026-06-01')).toBe(true);
    expect(isExpired({ expiresAt: '2026-06-01' }, '2026-06-01')).toBe(false);
    expect(isExpired({ expiresAt: null }, '2026-06-01')).toBe(false);
  });
  it('isStale only for active expired cards', () => {
    expect(isStale({ expiresAt: '2026-01-01', status: 'active' }, '2026-06-01')).toBe(true);
    expect(isStale({ expiresAt: '2026-01-01', status: 'archived' }, '2026-06-01')).toBe(false);
  });
});

describe('isValidISODate', () => {
  it('rejects impossible dates', () => {
    expect(isValidISODate('2026-02-29')).toBe(false);
    expect(isValidISODate('2024-02-29')).toBe(true);
  });
});
