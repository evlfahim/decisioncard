import { describe, it, expect } from 'vitest';
import { PluginDataAdapter, type PluginDataHost } from '../plugin/data-adapter';
import { seedCards } from '../src/core';

function host(initial: unknown = { cards: [] }): PluginDataHost & { data: any } {
  const h: any = {
    data: initial,
    async loadData() { return this.data; },
    async saveData(d: unknown) { this.data = d; },
  };
  return h;
}

describe('PluginDataAdapter', () => {
  it('round-trips cards through plugin data', async () => {
    const h = host();
    const adapter = new PluginDataAdapter(h);
    const seeds = seedCards();
    for (const c of seeds) await adapter.put(c);
    const list = await adapter.list();
    expect(list).toHaveLength(seeds.length);
    expect(list.map((c) => c.id).sort()).toEqual(seeds.map((c) => c.id).sort());
    expect(h.data.cards).toHaveLength(seeds.length);
  });

  it('get/remove/clear work', async () => {
    const h = host();
    const adapter = new PluginDataAdapter(h);
    const [card] = seedCards();
    await adapter.put(card);
    expect((await adapter.get(card.id))?.title).toBe(card.title);
    expect(await adapter.remove(card.id)).toBe(true);
    expect(await adapter.get(card.id)).toBeNull();
    await adapter.put(card);
    await adapter.clear();
    expect(await adapter.list()).toEqual([]);
  });

  it('rejects invalid cards in stored data', async () => {
    const h = host({ cards: [{ title: '', choice: '', rationale: '', owner: '' }] });
    const adapter = new PluginDataAdapter(h);
    await expect(adapter.list()).rejects.toThrow(/invalid card/);
  });

  it('handles empty/missing data', async () => {
    const adapter = new PluginDataAdapter(host(null));
    expect(await adapter.list()).toEqual([]);
  });
});
