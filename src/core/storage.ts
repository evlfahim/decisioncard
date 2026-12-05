import { DecisionCard, normalizeCard, validateCard } from './card';

export interface StorageAdapter {
  list(): Promise<DecisionCard[]>;
  get(id: string): Promise<DecisionCard | null>;
  put(card: DecisionCard): Promise<DecisionCard>;
  remove(id: string): Promise<boolean>;
  clear(): Promise<void>;
}

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const STORAGE_KEY = 'decisioncard.cards.v1';

function serialize(cards: DecisionCard[]): string {
  return JSON.stringify({ version: 1, cards }, null, 2);
}

function deserialize(raw: string): DecisionCard[] {
  const parsed = JSON.parse(raw);
  const list = Array.isArray(parsed) ? parsed : parsed?.cards;
  if (!Array.isArray(list)) throw new Error('invalid export: expected {version, cards} or an array');
  return list.map((c) => {
    const v = validateCard(c);
    if (!v.valid) throw new Error(`invalid card in export: ${JSON.stringify(v.errors)}`);
    return normalizeCard(c, typeof c?.id === 'string' && c.id ? c.id : crypto.randomUUID());
  });
}

export class MemoryStorageAdapter implements StorageAdapter {
  private cards = new Map<string, DecisionCard>();
  async list() { return [...this.cards.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt)); }
  async get(id: string) { return this.cards.get(id) ?? null; }
  async put(card: DecisionCard) { this.cards.set(card.id, card); return card; }
  async remove(id: string) { return this.cards.delete(id); }
  async clear() { this.cards.clear(); }
}

export class LocalStorageAdapter implements StorageAdapter {
  constructor(private store: KeyValueStore, private key: string = STORAGE_KEY) {}
  private read(): DecisionCard[] {
    const raw = this.store.getItem(this.key);
    if (!raw) return [];
    return deserialize(raw);
  }
  private write(cards: DecisionCard[]) { this.store.setItem(this.key, serialize(cards)); }
  async list() { return this.read(); }
  async get(id: string) { return this.read().find((c) => c.id === id) ?? null; }
  async put(card: DecisionCard) {
    const cards = this.read().filter((c) => c.id !== card.id);
    cards.push(card);
    this.write(cards);
    return card;
  }
  async remove(id: string) {
    const cards = this.read();
    const next = cards.filter((c) => c.id !== id);
    if (next.length === cards.length) return false;
    this.write(next);
    return true;
  }
  async clear() { this.store.removeItem(this.key); }
}

export async function exportJSON(adapter: StorageAdapter): Promise<string> {
  return serialize(await adapter.list());
}

export async function importJSON(adapter: StorageAdapter, raw: string, mode: 'merge' | 'replace' = 'merge'): Promise<number> {
  const incoming = deserialize(raw);
  if (mode === 'replace') await adapter.clear();
  for (const card of incoming) await adapter.put(card);
  return incoming.length;
}
