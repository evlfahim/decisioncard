import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const CORE_DIR = join(__dirname, '..', 'src', 'core');
const FORBIDDEN = [
  /\bdocument\b/,
  /\bwindow\b/,
  /\blocalStorage\b/,
  /\bnavigator\b/,
  /\bHTMLElement\b/,
  /\bHTMLInputElement\b/,
  /\bHTMLButtonElement\b/,
  /\bHTMLFormElement\b/,
  /\bHTMLSelectElement\b/,
  /\bHTMLTextAreaElement\b/,
  /\bHTMLDivElement\b/,
  /\bHTMLAnchorElement\b/,
  /\bHTMLLabelElement\b/,
  /\bHTMLSpanElement\b/,
  /\bHTMLTableElement\b/,
  /\bHTMLBodyElement\b/,
  /\bHTMLHeadElement\b/,
  /\bHTMLMetaElement\b/,
  /\bHTMLLinkElement\b/,
  /\bHTMLScriptElement\b/,
  /\bHTMLStyleElement\b/,
  /\bHTMLImageElement\b/,
  /\bHTMLInputElement\b/,
  /\bHTMLTextAreaElement\b/,
  /\bHTMLSelectElement\b/,
  /\bHTMLFormElement\b/,
  /\bHTMLElement\b/,
  /\bNode\b/,
  /\bEvent\b/,
  /\bCustomEvent\b/,
  /\bKeyboardEvent\b/,
  /\bMouseEvent\b/,
  /\bFocusEvent\b/,
  /\bInputEvent\b/,
  /\bClipboardEvent\b/,
  /\bFileReader\b/,
  /\bBlob\b/,
  /\bURL\b/,
  /\bfetch\b/,
  /\bconsole\b/,
  /\bObsidian\b/i,
  /\bobsidian\b/i,
];

describe('core import boundary', () => {
  const files = readdirSync(CORE_DIR).filter((f) => f.endsWith('.ts'));
  it('core directory contains TS files', () => {
    expect(files.length).toBeGreaterThan(0);
  });
  for (const file of files) {
    it(`${file} has no DOM or Obsidian references`, () => {
      const src = readFileSync(join(CORE_DIR, file), 'utf8');
      // strip comments and strings to avoid false positives on words in comments
      const stripped = src
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/[^\n]*/g, '')
        .replace(/'(?:[^'\\]|\\.)*'/g, "''")
        .replace(/"(?:[^"\\]|\\.)*"/g, '""')
        .replace(/`(?:[^`\\]|\\.)*`/g, '``');
      for (const re of FORBIDDEN) {
        expect(stripped, `${file} matches ${re}`).not.toMatch(re);
      }
    });
    it(`${file} only imports from relative core modules`, () => {
      const src = readFileSync(join(CORE_DIR, file), 'utf8');
      const imports = [...src.matchAll(/(?:import|export)[^'"]*from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
      for (const spec of imports) {
        expect(spec.startsWith('./'), `${file} imports non-relative module: ${spec}`).toBe(true);
      }
    });
  }
});
