import { describe, it, expect } from 'vitest';
import { parseEvidenceText, evidenceToText } from '../src/ui/form';

describe('parseEvidenceText', () => {
  it('parses kind | value | label lines', () => {
    expect(parseEvidenceText('link | https://x | docs')).toEqual([{ kind: 'link', value: 'https://x', label: 'docs' }]);
  });
  it('treats single-line entries as notes', () => {
    expect(parseEvidenceText('just a note')).toEqual([{ kind: 'note', value: 'just a note' }]);
  });
  it('skips blank lines', () => {
    expect(parseEvidenceText('\n\nlink | https://x\n')).toEqual([{ kind: 'link', value: 'https://x' }]);
  });
});

describe('evidenceToText', () => {
  it('round-trips', () => {
    const ev = [{ kind: 'commit' as const, value: 'abc123', label: 'fix' }, { kind: 'benchmark' as const, value: '12ms' }];
    expect(parseEvidenceText(evidenceToText(ev))).toEqual(ev);
  });
});
