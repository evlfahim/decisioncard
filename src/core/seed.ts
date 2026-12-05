import { normalizeCard, type DecisionCard } from './card';

/** Sample seed dataset — realistic decisions for a small team. */
export const SEED_CARDS: DecisionCard[] = [
  normalizeCard({
    title: 'Adopt Postgres for primary datastore',
    choice: 'PostgreSQL 16',
    rationale: 'Needs transactions, JSONB, and mature tooling; team already knows it.',
    owner: 'alice', status: 'active', tags: ['infra', 'database'],
    createdAt: '2026-01-05', expiresAt: '2027-01-05',
    evidence: [
      { kind: 'benchmark', value: 'p99 12ms @ 5k rps', label: 'load test' },
      { kind: 'link', value: 'https://example.com/postgres-bench', label: 'benchmarks' },
      { kind: 'commit', value: 'a1b2c3d', label: 'migration 0001' },
    ],
  }, 'seed-postgres'),
  normalizeCard({
    title: 'Use Vitest for unit tests',
    choice: 'Vitest',
    rationale: 'Faster than Jest, native ESM, zero-config TypeScript.',
    owner: 'bob', status: 'active', tags: ['tooling'],
    createdAt: '2026-02-10', expiresAt: '2026-09-10',
    evidence: [{ kind: 'benchmark', value: '3.2s full suite', label: 'CI run' }],
  }, 'seed-vitest'),
  normalizeCard({
    title: 'Drop Redis cache',
    choice: 'Remove Redis',
    rationale: 'Cache hit rate < 5%; complexity not justified.',
    owner: 'alice', status: 'superseded', tags: ['infra'],
    createdAt: '2026-03-01', expiresAt: '2026-06-01',
    evidence: [{ kind: 'note', value: 'metrics: 4.8% hit rate over 30d' }],
  }, 'seed-redis'),
  normalizeCard({
    title: 'Ship release v2.0 with feature flags',
    choice: 'Launch behind flags',
    rationale: 'Gradual rollout reduces blast radius for the new checkout flow.',
    owner: 'carol', status: 'active', tags: ['release'],
    createdAt: '2026-04-15', expiresAt: null,
    evidence: [{ kind: 'link', value: 'https://example.com/release-v2', label: 'release notes' }],
  }, 'seed-release'),
];

export function seedCards(): DecisionCard[] {
  return SEED_CARDS.map((c) => ({ ...c, evidence: c.evidence.map((e) => ({ ...e })), tags: [...c.tags] }));
}
