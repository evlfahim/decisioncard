// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';

const flush = () => new Promise((r) => setTimeout(r, 0));

async function boot() {
  localStorage.clear();
  document.body.innerHTML = '<main id="app"></main>';
  vi.resetModules();
  await import('../src/ui/main');
  await flush();
  await flush();
}

describe('UI DOM render', () => {
  beforeEach(() => {
    vi.stubGlobal('confirm', vi.fn(() => true));
    vi.stubGlobal('alert', vi.fn());
  });

  it('renders header, summary, filters and empty state', async () => {
    await boot();
    expect(document.querySelector('h1')?.textContent).toBe('DecisionCard');
    expect(document.querySelector('.summary')).toBeTruthy();
    expect(document.querySelector('.search-box')).toBeTruthy();
    expect(document.querySelectorAll('.card').length).toBe(0);
  });

  it('creates a card via the form and re-renders the list', async () => {
    await boot();
    (document.querySelector('.topbar button') as HTMLButtonElement).click();
    await flush();
    const form = document.querySelector('form.card-form') as HTMLFormElement;
    expect(form).toBeTruthy();
    (form.querySelector('input[name=title]') as HTMLInputElement).value = 'Use Postgres';
    (form.querySelector('input[name=choice]') as HTMLInputElement).value = 'Postgres';
    (form.querySelector('textarea[name=rationale]') as HTMLTextAreaElement).value = 'Proven, local-first';
    (form.querySelector('input[name=owner]') as HTMLInputElement).value = 'alice';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flush(); await flush();
    const cards = document.querySelectorAll('.card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Use Postgres');
    expect(cards[0].textContent).toContain('alice');
  });

  it('shows validation errors and keeps the form open', async () => {
    await boot();
    (document.querySelector('.topbar button') as HTMLButtonElement).click();
    await flush();
    const form = document.querySelector('form.card-form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flush();
    expect(document.querySelector('.form-errors .form-error')).toBeTruthy();
    expect(document.querySelector('form.card-form')).toBeTruthy();
  });

  it('filters cards via the search box and re-renders', async () => {
    await boot();
    // seed two cards through the storage key
    localStorage.setItem('decisioncard.cards.v1', JSON.stringify({ version: 1, cards: [
      { id: 'a', title: 'Alpha decision', choice: 'A', rationale: 'r', owner: 'alice', status: 'active', tags: [], evidence: [], createdAt: '2026-01-01', expiresAt: null },
      { id: 'b', title: 'Beta decision', choice: 'B', rationale: 'r', owner: 'bob', status: 'active', tags: [], evidence: [], createdAt: '2026-01-02', expiresAt: null },
    ] }));
    vi.resetModules();
    await import('../src/ui/main');
    await flush(); await flush();
    expect(document.querySelectorAll('.card').length).toBe(2);
    const search = document.querySelector('.search-box') as HTMLInputElement;
    search.value = 'alpha';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await flush(); await flush();
    const cards = document.querySelectorAll('.card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Alpha');
  });
});
