import { describe, it, expect } from 'vitest';
import { filterCards, summarizeCards, uniqueOwners, uniqueTags } from '../src/core/filter';
import { normalizeCard } from '../src/core/card';

const mk = (over: any) => normalizeCard({ title: 't', choice: 'c', rationale: 'r', owner: 'alice', ...over }, over.id ?? Math.random().toString(36).slice(2));
const cards = [
  mk({ id: '1', owner: 'alice', status: 'active', tags: ['release'], expiresAt: '2026-01-01' }),
  mk({ id: '2', owner: 'bob', status: 'active', tags: ['release', 'infra'], expiresAt: '2099-01-01' }),
  mk({ id: '3', owner: 'alice', status: 'superseded', tags: ['infra'], expiresAt: null }),
];

describe('filterCards', () => {
  it('filters by owner', () => {
    expect(filterCards(cards, { owner: 'alice' }).map(c => c.id)).toEqual(['1', '3']);
  });
  it('filters by status', () => {
    expect(filterCards(cards, { status: 'active' }).map(c => c.id)).toEqual(['1', '2']);
  });
  it('filters by tag', () => {
    expect(filterCards(cards, { tag: 'infra' }).map(c => c.id)).toEqual(['2', '3']);
  });
  it('filters by expiry', () => {
    expect(filterCards(cards, { expiry: 'expired', today: '2026-06-01' }).map(c => c.id)).toEqual(['1']);
    expect(filterCards(cards, { expiry: 'active', today: '2026-06-01' }).map(c => c.id)).toEqual(['2']);
    expect(filterCards(cards, { expiry: 'no-expiry' }).map(c => c.id)).toEqual(['3']);
  });
  it('combines filters', () => {
    expect(filterCards(cards, { owner: 'alice', tag: 'release' }).map(c => c.id)).toEqual(['1']);
  });
});

describe('summarizeCards', () => {
  it('counts active/expired/no-expiry and groups by owner/status', () => {
    const s = summarizeCards(cards, '2026-06-01');
    expect(s.total).toBe(3);
    expect(s.expired).toBe(1);
    expect(s.active).toBe(1);
    expect(s.noExpiry).toBe(1);
    expect(s.byOwner).toEqual({ alice: 2, bob: 1 });
    expect(s.byStatus).toEqual({ active: 2, superseded: 1 });
  });
});

describe('uniqueOwners/uniqueTags', () => {
  it('returns sorted unique values', () => {
    expect(uniqueOwners(cards)).toEqual(['alice', 'bob']);
    expect(uniqueTags(cards)).toEqual(['infra', 'release']);
  });
});
