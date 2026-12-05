import { describe, it, expect } from 'vitest';
import { seedCards, exportJSON, importJSON, MemoryStorageAdapter } from '../src/core/index';

describe('seed dataset', () => {
  it('seeds valid cards', () => {
    const cards = seedCards();
    expect(cards.length).toBeGreaterThanOrEqual(4);
    for (const c of cards) {
      expect(c.title).toBeTruthy();
      expect(c.owner).toBeTruthy();
      expect(c.status).toBeTruthy();
    }
  });

  it('export/import round-trip of seeded data', async () => {
    const a = new MemoryStorageAdapter();
    for (const c of seedCards()) await a.put(c);
    const raw = await exportJSON(a);
    const b = new MemoryStorageAdapter();
    const n = await importJSON(b, raw, 'replace');
    expect(n).toBe((await a.list()).length);
    expect(await b.list()).toEqual(await a.list());
  });
});
