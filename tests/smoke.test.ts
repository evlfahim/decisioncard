// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';

describe('app smoke', () => {
  it('boots and renders the DecisionCard shell', async () => {
    localStorage.clear();
    document.body.innerHTML = '<main id="app"></main>';
    vi.resetModules();
    await import('../src/ui/main');
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    expect(document.querySelector('h1')?.textContent).toBe('DecisionCard');
    expect(document.querySelector('.search-box')).toBeTruthy();
  });
});
