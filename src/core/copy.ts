import type { DecisionCard, EvidenceItem } from './card';

function evidenceLine(e: EvidenceItem): string {
  const label = e.label ? ` (${e.label})` : '';
  if (e.kind === 'link') return `[${e.value}](${e.value})${label}`;
  return `${e.kind}: ${e.value}${label}`;
}

function evidencePlain(e: EvidenceItem): string {
  const label = e.label ? ` (${e.label})` : '';
  return `- [${e.kind}] ${e.value}${label}`;
}

export function formatCardMarkdown(card: DecisionCard): string {
  const lines: string[] = [];
  lines.push(`## ${card.title}`);
  lines.push('');
  lines.push(`**Choice:** ${card.choice}`);
  lines.push('');
  lines.push(`**Rationale:** ${card.rationale}`);
  lines.push('');
  lines.push(`**Owner:** ${card.owner}`);
  lines.push(`**Status:** ${card.status}`);
  lines.push(`**Created:** ${card.createdAt}`);
  lines.push(`**Expires:** ${card.expiresAt ?? 'never'}`);
  if (card.tags.length) lines.push(`**Tags:** ${card.tags.map((t) => `#${t}`).join(' ')}`);
  lines.push('');
  if (card.evidence.length) {
    lines.push('### Evidence');
    for (const e of card.evidence) lines.push(`- ${evidenceLine(e)}`);
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}

export function formatCardPlain(card: DecisionCard): string {
  const lines: string[] = [];
  lines.push(card.title);
  lines.push('='.repeat(Math.min(card.title.length, 60)));
  lines.push(`Choice: ${card.choice}`);
  lines.push(`Rationale: ${card.rationale}`);
  lines.push(`Owner: ${card.owner}`);
  lines.push(`Status: ${card.status}`);
  lines.push(`Created: ${card.createdAt}`);
  lines.push(`Expires: ${card.expiresAt ?? 'never'}`);
  if (card.tags.length) lines.push(`Tags: ${card.tags.join(', ')}`);
  if (card.evidence.length) {
    lines.push('Evidence:');
    for (const e of card.evidence) lines.push(evidencePlain(e));
  }
  return lines.join('\n') + '\n';
}

export function formatCard(card: DecisionCard, format: 'markdown' | 'plain' = 'markdown'): string {
  return format === 'plain' ? formatCardPlain(card) : formatCardMarkdown(card);
}
