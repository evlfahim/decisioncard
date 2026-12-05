import { describe, it, expect } from 'vitest';
import { MemoryStorageAdapter, LocalStorageAdapter, exportJSON, importJSON, KeyValueStore } from '../src/core/storage';
import { DecisionCard } from '../src/core/card';

const sample: DecisionCard = {
  id: 'c1', title: 'Adopt Postgres', choice: 'Postgres', rationale: 'Needs transactions',
  evidence: [{ kind: 'benchmark', value: 'p99 12ms', label: 'load test' }],
  owner: 'alice', status: 'active', tags: ['db'], createdAt: '2026-01-01', expiresAt: '2026-12-31',
};

class MemStore implements KeyValueStore {
  private m = new Map<string, string>();
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}

describe('MemoryStorageAdapter', () => {
  it('put/get/list/remove/clear', async () => {
    const a = new MemoryStorageAdapter();
    await a.put(sample);
    expect(await a.get('c1')).toEqual(sample);
    expect(await a.list()).toHaveLength(1);
    expect(await a.remove('c1')).toBe(true);
    expect(await a.get('c1')).toBeNull();
    await a.put(sample); await a.clear();
    expect(await a.list()).toHaveLength(0);
  });
});

describe('LocalStorageAdapter', () => {
  it('persists via a KeyValueStore', async () => {
    const store = new MemStore();
    const a = new LocalStorageAdapter(store);
    await a.put(sample);
    const b = new LocalStorageAdapter(store);
    expect(await b.list()).toEqual([sample]);
  });
});

describe('export/import round-trip', () => {
  it('exports and re-imports identical cards', async () => {
    const a = new MemoryStorageAdapter();
    await a.put(sample);
    await a.put({ ...sample, id: 'c2', title: 'Second' });
    const raw = await exportJSON(a);
    const b = new MemoryStorageAdapter();
    const n = await importJSON(b, raw);
    expect(n).toBe(2);
    expect(await b.list()).toEqual(await a.list());
  });

  it('replace mode clears existing cards', async () => {
    const a = new MemoryStorageAdapter();
    await a.put(sample);
    const raw = await exportJSON(a);
    await importJSON(a, raw, 'replace');
    expect(await a.list()).toHaveLength(1);
  });

  it('rejects invalid export data', async () => {
    const a = new MemoryStorageAdapter();
    await expect(importJSON(a, '{"foo":1}')).rejects.toThrow();
  });
});
