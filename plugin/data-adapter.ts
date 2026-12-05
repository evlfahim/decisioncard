import type { DecisionCard, StorageAdapter } from '../src/core';
import { normalizeCard, validateCard } from '../src/core';

/**
 * Minimal host contract the adapter needs from an Obsidian plugin.
 * Kept structural so the adapter can be unit-tested without Obsidian.
 */
export interface PluginDataHost {
  loadData(): Promise<unknown>;
  saveData(data: unknown): Promise<void>;
}

function parseCards(raw: unknown): DecisionCard[] {
  const list = Array.isArray((raw as any)?.cards) ? (raw as any).cards : [];
  return list.map((c: any) => {
    const v = validateCard(c);
    if (!v.valid) throw new Error(`invalid card in plugin data: ${JSON.stringify(v.errors)}`);
    return normalizeCard(c, typeof c?.id === 'string' && c.id ? c.id : crypto.randomUUID());
  });
}

/**
 * StorageAdapter backed by Obsidian plugin data (plugin.loadData/saveData).
 * This is the ONLY place in the plugin that knows about Obsidian's data API;
 * everything else talks to the core StorageAdapter interface.
 */
export class PluginDataAdapter implements StorageAdapter {
  constructor(private host: PluginDataHost) {}

  private async read(): Promise<DecisionCard[]> {
    return parseCards(await this.host.loadData());
  }

  private async write(cards: DecisionCard[]): Promise<void> {
    await this.host.saveData({ cards });
  }

  async list(): Promise<DecisionCard[]> {
    const cards = await this.read();
    return cards.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async get(id: string): Promise<DecisionCard | null> {
    return (await this.read()).find((c) => c.id === id) ?? null;
  }

  async put(card: DecisionCard): Promise<DecisionCard> {
    const cards = (await this.read()).filter((c) => c.id !== card.id);
    cards.push(card);
    await this.write(cards);
    return card;
  }

  async remove(id: string): Promise<boolean> {
    const cards = await this.read();
    const next = cards.filter((c) => c.id !== id);
    if (next.length === cards.length) return false;
    await this.write(next);
    return true;
  }

  async clear(): Promise<void> {
    await this.host.saveData({ cards: [] });
  }
}
