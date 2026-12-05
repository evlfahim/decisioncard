import { describe, it, expect } from 'vitest';
import { normalizeCard, isExpired, isStale, daysUntilExpiry, isExpiringSoon } from '../src/core/card';
import { summarizeStale } from '../src/core/filter';

const today = '2026-06-01';
const mk = (over: object) => normalizeCard({ title: 't', choice: 'c', rationale: 'r', owner: 'o', createdAt: '2026-01-01', ...over }, 'id');

describe('stale/overdue', () => {
  it('computes days until expiry', () => {
    expect(daysUntilExpiry(mk({ expiresAt: '2026-06-08' }), today)).toBe(7);
    expect(daysUntilExpiry(mk({ expiresAt: '2026-05-25' }), today)).toBe(-7);
    expect(daysUntilExpiry(mk({ expiresAt: null }), today)).toBeNull();
  });
  it('flags expiring soon', () => {
    expect(isExpiringSoon(mk({ expiresAt: '2026-06-05' }), 7, today)).toBe(true);
    expect(isExpiringSoon(mk({ expiresAt: '2026-07-01' }), 7, today)).toBe(false);
    expect(isExpiringSoon(mk({ expiresAt: '2026-05-01' }), 7, today)).toBe(false);
  });
  it('stale = active + expired', () => {
    expect(isStale(mk({ expiresAt: '2026-05-01', status: 'active' }), today)).toBe(true);
    expect(isStale(mk({ expiresAt: '2026-05-01', status: 'archived' }), today)).toBe(false);
    expect(isExpired(mk({ expiresAt: '2026-05-01' }), today)).toBe(true);
  });
  it('summarizes stale/expiring/overdue with fixture cards', () => {
    const cards = [
      mk({ expiresAt: '2026-05-01', status: 'active' }),
      mk({ expiresAt: '2026-05-01', status: 'archived' }),
      mk({ expiresAt: '2026-06-05', status: 'active' }),
      mk({ expiresAt: null, status: 'active' }),
    ];
    const s = summarizeStale(cards, today);
    expect(s.overdue).toBe(2);
    expect(s.stale).toBe(1);
    expect(s.expiringSoon).toBe(1);
  });
});
