# DecisionCard

A local-first decision card for code and releases: the choice, evidence, owner, and expiry stay attached in one copyable artifact instead of being scattered across ADRs, chat, and release notes.

> No account, no backend. Cards live in your browser (localStorage) or in your Obsidian vault.

## Why it beats the alternatives

| Tool | Records the decision | Keeps evidence attached | Tracks owner + expiry | Copyable release-ready output |
| --- | --- | --- | --- | --- |
| ADRs | ✅ | ❌ (evidence drifts away) | ❌ | ❌ |
| Generic notes/tasks | ✅ | ❌ | ❌ | ❌ |
| Release notes | ❌ (what shipped, not why) | ❌ | ❌ | ✅ |
| **DecisionCard** | ✅ | ✅ | ✅ | ✅ |

## Features

- Card fields: title, choice, rationale, evidence (links, commits, benchmarks, screenshots, notes), owner, status, tags, created/expires dates
- Local-first storage with JSON export/import — no required account
- One-click copy as Markdown or plain text for PRs, release notes, and Obsidian notes
- Expiry and stale-card highlighting with a dashboard of active / expiring-soon / stale / overdue decisions
- Search and filters by owner, tag, status, and expiry
- Keyboard-first flow: `n` new card, `/` search, `Escape` cancel
- Offline-first PWA (service worker + manifest)
- Pure TypeScript core (`src/core`) with no DOM/Obsidian imports — ready to wrap as an Obsidian plugin

## Install and run

Requires Node.js 20+.

```sh
npm install
npm run build:ui   # production build into dist-ui/
npm run preview    # serve the production build locally
```

Open the printed URL (default http://localhost:4173).

> **Preview lock:** Vite refuses to start a second preview for the same project while one is already running ("Found another Vite preview process ... Pass --bypass-lock to bypass this check"). Either stop the other preview or run `npx vite preview --bypass-lock` (or `npm run preview -- --bypass-lock`). Ports 4173+ may also be taken; Vite falls back to the next free port and prints the actual URL.

For development with hot reload: `npm run build:ui` then `npm run preview`, or use `npx vite` for the dev server.

## Tests

```sh
npm test           # Vitest suite (core, UI smoke, DOM render, plugin adapter, boundary)
npm run typecheck  # tsc --noEmit
npm run typecheck:plugin
```

## Export / import

In the UI, use the topbar buttons:

- **Export JSON** — downloads `decisioncard-export.json` (`{ version, cards }`).
- **Import JSON** — pick a previously exported file; cards are merged into the current store (same id → replaced).
- **Load sample data** — inserts the bundled sample dataset (`src/core/seed.ts`).

Programmatically:

```ts
import { exportJSON, importJSON, seedCards } from './src/core';

const json = await exportJSON(adapter);
await importJSON(adapter, json, 'merge'); // or 'replace'
```

## Project layout

```
src/core/    pure TypeScript: card model + validation, storage adapter,
             filter/search, copy formatter, seed dataset
src/ui/      plain web UI (Vite + TypeScript), no framework
plugin/      Obsidian plugin adapter (thin; renders from core)
tests/       Vitest suite
docs/        screenshots and docs
```

## Becoming an Obsidian plugin

The plugin lives in `plugin/` and is a thin adapter over `src/core`:

- `plugin/data-adapter.ts` implements the core `StorageAdapter` over Obsidian's `loadData`/`saveData` (validates cards on read).
- `plugin/main.ts` registers an `ItemView` (ribbon icon + "Open DecisionCard view" command) that renders cards from core and copies them via the clipboard.

Build and install:

```sh
npm run build:plugin   # bundles plugin/main.ts -> plugin/main.js (esbuild)
```

Copy `plugin/main.js`, `plugin/manifest.json`, and `plugin/styles.css` into `<vault>/.obsidian/plugins/decisioncard/`, then enable the plugin in Obsidian. See `plugin/README.md` for the adapter boundary details.

## License

ISC
