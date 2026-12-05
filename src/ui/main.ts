import { LocalStorageAdapter } from '../core/storage';
import { filterCards, searchCards, summarizeCards, summarizeStale, uniqueOwners, uniqueTags } from '../core/filter';
import { CARD_STATUSES, isExpired, isStale, isExpiringSoon, daysUntilExpiry, type DecisionCard } from '../core/card';
import { formatCardMarkdown, formatCardPlain } from '../core/copy';
import { buildForm } from './form';
import { exportJSON, importJSON, seedCards } from '../core/index';

const adapter = new LocalStorageAdapter(localStorage);
const app = document.getElementById('app')!;

const state = { owner: '', status: 'all', tag: '', expiry: 'all', search: '', focusSearch: false, editingId: null as string | null };

async function copyText(text: string, btn: HTMLButtonElement, label: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  btn.textContent = 'Copied!';
  setTimeout(() => { btn.textContent = label; }, 1500);
}

async function render() {
  const cards = await adapter.list();
  const filtered = searchCards(filterCards(cards, { owner: state.owner || undefined, status: state.status as any, tag: state.tag || undefined, expiry: state.expiry as any }), state.search);
  const summary = summarizeCards(cards);
  const stale = summarizeStale(cards);
  const owners = uniqueOwners(cards);
  const tags = uniqueTags(cards);

  app.innerHTML = '';
  const h = document.createElement('h1'); h.textContent = 'DecisionCard'; app.appendChild(h);

  const top = document.createElement('div'); top.className = 'topbar';
  const newBtn = document.createElement('button'); newBtn.textContent = '+ New card';
  newBtn.addEventListener('click', () => { state.editingId = 'new'; render(); });
  top.appendChild(newBtn);
  const exportBtn = document.createElement('button'); exportBtn.textContent = 'Export JSON';
  exportBtn.addEventListener('click', async () => {
    const raw = await exportJSON(adapter);
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'decisioncard-export.json'; a.click();
    URL.revokeObjectURL(url);
  });
  top.appendChild(exportBtn);
  const importBtn = document.createElement('button'); importBtn.textContent = 'Import JSON';
  const fileInput = document.createElement('input'); fileInput.type = 'file'; fileInput.accept = 'application/json,.json'; fileInput.style.display = 'none';
  importBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files?.[0]; if (!f) return;
    try {
      const n = await importJSON(adapter, await f.text(), 'merge');
      alert(`Imported ${n} card(s).`);
    } catch (e: any) { alert('Import failed: ' + e.message); }
    fileInput.value = '';
    render();
  });
  top.appendChild(importBtn); top.appendChild(fileInput);
  const seedBtn = document.createElement('button'); seedBtn.textContent = 'Load sample data';
  seedBtn.addEventListener('click', async () => {
    for (const c of seedCards()) await adapter.put(c);
    render();
  });
  top.appendChild(seedBtn);
  app.appendChild(top);

  if (state.editingId) {
    const editing = state.editingId === 'new' ? undefined : cards.find((c) => c.id === state.editingId);
    app.appendChild(buildForm({
      card: editing,
      onSubmit: async (r) => {
        if (!r.ok || !r.card) return;
        await adapter.put(r.card);
        state.editingId = null;
        render();
      },
      onCancel: () => { state.editingId = null; render(); },
    }));
  }

  const summaryEl = document.createElement('div'); summaryEl.className = 'summary';
  for (const [label, val] of [['Total', summary.total], ['Active', summary.active], ['Expired', summary.expired], ['Stale', stale.stale], ['Expiring ≤7d', stale.expiringSoon], ['Overdue', stale.overdue], ['No expiry', summary.noExpiry]] as const) {
    const d = document.createElement('div'); d.className = 'stat';
    d.innerHTML = `<b>${val}</b><span>${label}</span>`; summaryEl.appendChild(d);
  }
  app.appendChild(summaryEl);

  const filters = document.createElement('div'); filters.className = 'filters';
  const search = document.createElement('input'); search.type = 'search'; search.placeholder = 'Search title, rationale, evidence, owner…'; search.value = state.search; search.className = 'search-box';
  search.addEventListener('input', () => { state.search = search.value; state.focusSearch = true; render(); });
  filters.appendChild(search);
  const mkSelect = (label: string, options: string[], value: string, key: keyof typeof state) => {
    const wrap = document.createElement('label'); wrap.textContent = label + ' ';
    const sel = document.createElement('select');
    for (const o of ['all', ...options]) { const opt = document.createElement('option'); opt.value = o; opt.textContent = o; if (o === value) opt.selected = true; sel.appendChild(opt); }
    sel.addEventListener('change', () => { (state as any)[key] = sel.value; render(); });
    wrap.appendChild(sel); return wrap;
  };
  filters.appendChild(mkSelect('Owner', owners, state.owner || 'all', 'owner'));
  filters.appendChild(mkSelect('Status', [...CARD_STATUSES], state.status, 'status'));
  filters.appendChild(mkSelect('Tag', tags, state.tag || 'all', 'tag'));
  filters.appendChild(mkSelect('Expiry', ['active', 'expired', 'no-expiry'], state.expiry, 'expiry'));
  app.appendChild(filters);

  for (const c of filtered) app.appendChild(renderCard(c));
  if (state.focusSearch) { state.focusSearch = false; const si = app.querySelector<HTMLInputElement>('.search-box'); if (si) { si.focus(); si.setSelectionRange(si.value.length, si.value.length); } }
}

function badge(text: string, kind: string): HTMLElement {
  const b = document.createElement('span'); b.className = 'badge ' + kind; b.textContent = text; return b;
}

function renderCard(c: DecisionCard): HTMLElement {
  const el = document.createElement('article');
  el.className = 'card' + (isExpired(c) ? ' expired' : '') + (isExpiringSoon(c) ? ' expiring-soon' : '');
  const title = document.createElement('h2'); title.textContent = c.title; el.appendChild(title);
  const choice = document.createElement('p'); choice.textContent = 'Choice: ' + c.choice; el.appendChild(choice);
  const meta = document.createElement('div'); meta.className = 'meta';
  meta.textContent = `${c.owner} · ${c.status} · created ${c.createdAt}${c.expiresAt ? ' · expires ' + c.expiresAt : ''}`;
  el.appendChild(meta);
  const badges = document.createElement('div'); badges.className = 'badges';
  const d = daysUntilExpiry(c);
  if (isStale(c)) badges.appendChild(badge('STALE', 'stale'));
  else if (isExpiringSoon(c)) badges.appendChild(badge(`EXPIRES IN ${d}d`, 'soon'));
  else if (d !== null && d < 0) badges.appendChild(badge('OVERDUE', 'overdue'));
  if (badges.childNodes.length) el.appendChild(badges);
  const tags = document.createElement('div');
  for (const t of c.tags) { const s = document.createElement('span'); s.className = 'tag'; s.textContent = t; tags.appendChild(s); }
  el.appendChild(tags);
  const edit = document.createElement('button'); edit.className = 'edit-btn'; edit.textContent = 'Edit';
  edit.addEventListener('click', () => { state.editingId = c.id; render(); });
  el.appendChild(edit);
  const copyMd = document.createElement('button'); copyMd.className = 'copy-btn'; copyMd.textContent = 'Copy MD';
  copyMd.addEventListener('click', () => copyText(formatCardMarkdown(c), copyMd, 'Copy MD'));
  el.appendChild(copyMd);
  const copyPlain = document.createElement('button'); copyPlain.className = 'copy-btn'; copyPlain.textContent = 'Copy TXT';
  copyPlain.addEventListener('click', () => copyText(formatCardPlain(c), copyPlain, 'Copy TXT'));
  el.appendChild(copyPlain);
  const del = document.createElement('button'); del.className = 'delete-btn'; del.textContent = 'Delete';
  del.addEventListener('click', async () => {
    if (!window.confirm(`Delete card "${c.title}"?`)) return;
    await adapter.remove(c.id);
    if (state.editingId === c.id) state.editingId = null;
    render();
  });
  el.appendChild(del);
  return el;
}

function isEditableTarget(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

document.addEventListener('keydown', (e) => {
  const target = e.target as HTMLElement | null;
  const inForm = !!state.editingId;
  if (e.key === 'Escape') {
    if (inForm) { state.editingId = null; render(); }
    else if (target && target.classList?.contains('search-box')) { state.search = ''; render(); }
    else if (target && isEditableTarget(target)) { target.blur(); }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/' && !inForm) {
    e.preventDefault();
    const si = app.querySelector<HTMLInputElement>('.search-box');
    if (si) { si.focus(); si.setSelectionRange(si.value.length, si.value.length); }
    return;
  }
  if (e.key === 'n' && !isEditableTarget(target) && !inForm) {
    e.preventDefault();
    state.editingId = 'new'; render();
  }
});

render();
