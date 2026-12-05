import { validateCard, normalizeCard, CARD_STATUSES, type DecisionCard, type EvidenceItem } from '../core/index';

export interface FormResult { ok: boolean; card?: DecisionCard; errors?: Record<string, string>; }

export function parseEvidenceText(text: string): EvidenceItem[] {
  const out: EvidenceItem[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length === 1) { out.push({ kind: 'note', value: parts[0] }); continue; }
    const kind = (parts[0] || 'note') as EvidenceItem['kind'];
    const value = parts[1];
    const label = parts[2];
    out.push({ kind, value, ...(label ? { label } : {}) });
  }
  return out;
}

export function evidenceToText(evidence: EvidenceItem[]): string {
  return evidence.map((e) => [e.kind, e.value, e.label].filter(Boolean).join(' | ')).join('\n');
}

export function readForm(form: HTMLFormElement): { input: any; errors: Record<string, string> } {
  const fd = new FormData(form);
  const input = {
    title: fd.get('title'),
    choice: fd.get('choice'),
    rationale: fd.get('rationale'),
    owner: fd.get('owner'),
    status: fd.get('status') || undefined,
    tags: String(fd.get('tags') || '').split(',').map((t) => t.trim()).filter(Boolean),
    createdAt: fd.get('createdAt') || undefined,
    expiresAt: fd.get('expiresAt') || null,
    evidence: parseEvidenceText(String(fd.get('evidence') || '')),
  };
  const v = validateCard(input);
  return { input, errors: v.errors };
}

export function buildForm(opts: { card?: DecisionCard; onSubmit: (r: FormResult) => void; onCancel: () => void }): HTMLElement {
  const c = opts.card;
  const wrap = document.createElement('form');
  wrap.className = 'card-form';

  const field = (label: string, name: string, value: string, type = 'text', required = false) => {
    const l = document.createElement('label'); l.textContent = label;
    const input = document.createElement('input');
    input.type = type; input.name = name; input.value = value; input.required = required;
    l.appendChild(input); wrap.appendChild(l);
    return input;
  };

  field('Title', 'title', c?.title ?? '', 'text', true);
  field('Choice', 'choice', c?.choice ?? '', 'text', true);
  const rationale = document.createElement('label'); rationale.textContent = 'Rationale';
  const ta = document.createElement('textarea'); ta.name = 'rationale'; ta.required = true; ta.value = c?.rationale ?? ''; ta.rows = 3;
  rationale.appendChild(ta); wrap.appendChild(rationale);
  field('Owner', 'owner', c?.owner ?? '', 'text', true);

  const statusLabel = document.createElement('label'); statusLabel.textContent = 'Status';
  const sel = document.createElement('select'); sel.name = 'status';
  for (const s of CARD_STATUSES) { const o = document.createElement('option'); o.value = s; o.textContent = s; if (s === (c?.status ?? 'active')) o.selected = true; sel.appendChild(o); }
  statusLabel.appendChild(sel); wrap.appendChild(statusLabel);

  field('Tags (comma separated)', 'tags', c?.tags.join(', ') ?? '');
  field('Created (YYYY-MM-DD)', 'createdAt', c?.createdAt ?? new Date().toISOString().slice(0, 10), 'date');
  field('Expires (YYYY-MM-DD)', 'expiresAt', c?.expiresAt ?? '', 'date');

  const evLabel = document.createElement('label'); evLabel.textContent = 'Evidence (one per line: kind | value | label)';
  const ev = document.createElement('textarea'); ev.name = 'evidence'; ev.rows = 4; ev.value = evidenceToText(c?.evidence ?? []);
  evLabel.appendChild(ev); wrap.appendChild(evLabel);

  const errBox = document.createElement('div'); errBox.className = 'form-errors'; wrap.appendChild(errBox);

  const actions = document.createElement('div'); actions.className = 'form-actions';
  const save = document.createElement('button'); save.type = 'submit'; save.textContent = 'Save';
  const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Cancel';
  cancel.addEventListener('click', opts.onCancel);
  actions.appendChild(save); actions.appendChild(cancel); wrap.appendChild(actions);

  wrap.addEventListener('submit', (e) => {
    e.preventDefault();
    const { input, errors } = readForm(wrap);
    errBox.innerHTML = '';
    if (Object.keys(errors).length) {
      for (const [k, msg] of Object.entries(errors)) {
        const p = document.createElement('p'); p.className = 'form-error'; p.textContent = `${k}: ${msg}`; errBox.appendChild(p);
      }
      return;
    }
    try {
      const card = normalizeCard(input, c?.id ?? crypto.randomUUID());
      opts.onSubmit({ ok: true, card });
    } catch (err) {
      const p = document.createElement('p'); p.className = 'form-error'; p.textContent = String(err); errBox.appendChild(p);
    }
  });

  return wrap;
}
