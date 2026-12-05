import { describe, it, expect } from 'vitest';
import { searchCards } from '../src/core/filter';
import { normalizeCard } from '../src/core/card';

const cards = [
  normalizeCard({ id: '1', title: 'Adopt Postgres', choice: 'Postgres', rationale: 'Needs relational data', owner: 'alice', evidence: [{ kind: 'commit', value: 'abc123', label: 'RFC' }] }, '1'),
  normalizeCard({ id: '2', title: 'Ship v2', choice: 'Ship', rationale: 'Release notes', owner: 'bob', evidence: [{ kind: 'link', value: 'https://example.com/bench', label: 'bench' }] }, '2'),
  normalizeCard({ id: '3', title: 'Refactor auth', choice: 'JWT', rationale: 'Stateless sessions', owner: 'carol', evidence: [] }, '3'),
];

describe('searchCards', () => {
  it('matches title', () => expect(searchCards(cards, 'postgres').map(c => c.id)).toEqual(['1']));
  it('matches rationale', () => expect(searchCards(cards, 'stateless').map(c => c.id)).toEqual(['3']));
  it('matches owner', () => expect(searchCards(cards, 'bob').map(c => c.id)).toEqual(['2']));
  it('matches evidence value and label', () => {
    expect(searchCards(cards, 'abc123').map(c => c.id)).toEqual(['1']);
    expect(searchCards(cards, 'bench').map(c => c.id)).toEqual(['2']);
  });
  it('matches evidence kind', () => expect(searchCards(cards, 'commit').map(c => c.id)).toEqual(['1']));
  it('returns all for empty query', () => expect(searchCards(cards, '  ')).toHaveLength(3));
  it('returns none for no match', () => expect(searchCards(cards, 'zzz')).toHaveLength(0));
});
