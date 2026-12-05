import { ItemView, Plugin, WorkspaceLeaf, setIcon } from 'obsidian';
import {
  formatCardMarkdown,
  formatCardPlain,
  summarizeStale,
  type DecisionCard,
} from '../src/core';
import { PluginDataAdapter } from './data-adapter';

export const VIEW_TYPE = 'decisioncard-view';

export class DecisionCardView extends ItemView {
  constructor(leaf: WorkspaceLeaf, private pluginRef: DecisionCardPlugin) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE;
  }

  getDisplayText(): string {
    return 'DecisionCard';
  }

  getIcon(): string {
    return 'check-square';
  }

  async onOpen(): Promise<void> {
    await this.render();
  }

  async onClose(): Promise<void> {
    this.contentEl.empty();
  }

  async render(): Promise<void> {
    const plugin = this.plugin();
    const cards = await plugin.adapter.list();
    const stale = summarizeStale(cards);

    const container = this.contentEl;
    container.empty();
    container.addClass('decisioncard-view');

    const header = container.createDiv({ cls: 'decisioncard-header' });
    header.createEl('h2', { text: 'DecisionCard' });
    const refresh = header.createEl('button', { text: 'Refresh' });
    refresh.addEventListener('click', () => this.render());

    const stats = container.createDiv({ cls: 'decisioncard-stats' });
    stats.createSpan({ text: `${cards.length} cards` });
    stats.createSpan({ text: `${stale.stale} stale` });
    stats.createSpan({ text: `${stale.expiringSoon} expiring ≤7d` });
    stats.createSpan({ text: `${stale.overdue} overdue` });

    if (cards.length === 0) {
      container.createEl('p', { text: 'No cards yet. Use the command palette: "DecisionCard: New card".' });
      return;
    }

    for (const card of cards) {
      container.appendChild(this.renderCard(card));
    }
  }

  private plugin(): DecisionCardPlugin {
    return this.pluginRef;
  }

  private renderCard(card: DecisionCard): HTMLElement {
    const el = document.createElement('div');
    el.className = 'decisioncard-card';
    if (card.expiresAt && card.expiresAt < new Date().toISOString().slice(0, 10) && card.status === 'active') {
      el.classList.add('decisioncard-stale');
    }

    el.createEl('h3', { text: card.title });
    el.createEl('p', { text: `Choice: ${card.choice}`, cls: 'decisioncard-choice' });
    el.createEl('p', { text: `Owner: ${card.owner} · Status: ${card.status}`, cls: 'decisioncard-meta' });
    el.createEl('p', {
      text: `Created ${card.createdAt} · Expires ${card.expiresAt ?? 'never'}`,
      cls: 'decisioncard-meta',
    });
    if (card.tags.length) {
      el.createEl('p', { text: card.tags.map((t) => `#${t}`).join(' '), cls: 'decisioncard-tags' });
    }

    const actions = el.createDiv({ cls: 'decisioncard-actions' });
    const copyMd = actions.createEl('button', { text: 'Copy MD' });
    copyMd.addEventListener('click', () => this.copy(formatCardMarkdown(card), copyMd));
    const copyTxt = actions.createEl('button', { text: 'Copy TXT' });
    copyTxt.addEventListener('click', () => this.copy(formatCardPlain(card), copyTxt));
    const del = actions.createEl('button', { text: 'Delete', cls: 'decisioncard-delete' });
    del.addEventListener('click', async () => {
      if (!confirm(`Delete card "${card.title}"?`)) return;
      await this.plugin().adapter.remove(card.id);
      await this.render();
    });

    return el;
  }

  private async copy(text: string, btn: HTMLButtonElement): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const label = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = label; }, 1500);
  }
}

export class DecisionCardPlugin extends Plugin {
  adapter!: PluginDataAdapter;

  async onload(): Promise<void> {
    this.adapter = new PluginDataAdapter(this);

    this.registerView(VIEW_TYPE, (leaf) => new DecisionCardView(leaf, this));

    this.addRibbonIcon('check-square', 'Open DecisionCard', () => {
      void this.activateView();
    });

    this.addCommand({
      id: 'open-view',
      name: 'Open DecisionCard view',
      callback: () => void this.activateView(),
    });

    this.addCommand({
      id: 'copy-all-markdown',
      name: 'Copy all cards as Markdown',
      callback: async () => {
        const cards = await this.adapter.list();
        const text = cards.map((c) => formatCardMarkdown(c)).join('\n---\n\n');
        await navigator.clipboard.writeText(text);
      },
    });
  }

  async activateView(): Promise<void> {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false) ?? workspace.getLeaf('tab');
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    workspace.revealLeaf(leaf);
  }

  onunload(): void {
    // Views are cleaned up by Obsidian; nothing to release.
  }
}

// setIcon is re-exported for plugin authors who want to use it in views.
export { setIcon };
