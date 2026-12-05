import { describe, it, expect } from 'vitest';
import { filterCards, summarizeCards, uniqueOwners, uniqueTags } from '../src/core/filter';
import { normalizeCard } from '../src/core/card';

const fixture = [
  normalizeCard({ title: 'Use Postgres', choice: 'Postgres', rationale: 'JSONB', owner: 'alice', status: 'active', tags: ['infra'], createdAt: '2026-01-01', expiresAt: '2026-02-01' }, 'a'),
  normalizeCard({ title: 'Adopt Vitest', choice: 'Vitest', rationale: 'Fast', owner: 'bob', status: 'active', tags: ['tooling'], createdAt: '2026-01-02', expiresAt: '2099-01-01' }, 'b'),
  normalizeCard({ title: 'Drop Redis', choice: 'Drop', rationale: 'Unused', owner: 'alice', status: 'superseded', tags: ['infra'], createdAt: '2026-01-03', expiresAt: null }, 'c'),
];

describe('dashboard smoke', () => {
  it('filters, summarizes, and lists owners/tags from fixture cards', () => {
    const today = '2026-06-01';
    expect(filterCards(fixture, { owner: 'alice' })).toHaveLength(2);
    expect(filterCards(fixture, { expiry: 'expired', today }).map(c => c.id)).toEqual(['a']);
    const s = summarizeCards(fixture, today);
    expect(s.total).toBe(3);
    expect(s.expired).toBe(1);
    expect(uniqueOwners(fixture)).toEqual(['alice', 'bob']);
    expect(uniqueTags(fixture)).toEqual(['infra', 'tooling']);
  });
});
