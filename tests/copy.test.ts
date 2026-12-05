import { describe, it, expect } from 'vitest';
import { formatCardMarkdown, formatCardPlain, formatCard } from '../src/core/copy';
import { normalizeCard } from '../src/core/card';

const card = normalizeCard({
  title: 'Use Postgres',
  choice: 'Postgres',
  rationale: 'JSONB + mature',
  owner: 'alice',
  status: 'active',
  tags: ['infra', 'db'],
  createdAt: '2026-01-01',
  expiresAt: '2026-12-31',
  evidence: [
    { kind: 'link', value: 'https://example.com/adr', label: 'ADR' },
    { kind: 'commit', value: 'abc123' },
    { kind: 'benchmark', value: 'p99 12ms', label: 'load test' },
  ],
}, 'x');

describe('copy formatter', () => {
  it('markdown contains title, choice, owner, expiry, tags, evidence', () => {
    const md = formatCardMarkdown(card);
    expect(md).toContain('## Use Postgres');
    expect(md).toContain('**Choice:** Postgres');
    expect(md).toContain('**Owner:** alice');
    expect(md).toContain('**Expires:** 2026-12-31');
    expect(md).toContain('#infra');
    expect(md).toContain('[https://example.com/adr](https://example.com/adr)');
    expect(md).toContain('commit: abc123');
    expect(md).toContain('benchmark: p99 12ms (load test)');
  });

  it('plain text contains same key facts', () => {
    const p = formatCardPlain(card);
    expect(p).toContain('Use Postgres');
    expect(p).toContain('Choice: Postgres');
    expect(p).toContain('Owner: alice');
    expect(p).toContain('Expires: 2026-12-31');
    expect(p).toContain('Tags: infra, db');
    expect(p).toContain('- [commit] abc123');
  });

  it('handles missing expiry and empty evidence', () => {
    const c = normalizeCard({ title: 'T', choice: 'C', rationale: 'R', owner: 'o', createdAt: '2026-01-01', expiresAt: null }, 'y');
    expect(formatCardMarkdown(c)).toContain('**Expires:** never');
    expect(formatCardPlain(c)).toContain('Expires: never');
    expect(formatCardMarkdown(c)).not.toContain('### Evidence');
  });

  it('formatCard dispatches on format', () => {
    expect(formatCard(card, 'markdown')).toBe(formatCardMarkdown(card));
    expect(formatCard(card, 'plain')).toBe(formatCardPlain(card));
  });
});
