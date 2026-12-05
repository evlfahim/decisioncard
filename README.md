# DecisionCard

A local-first decision card for code and releases: the choice, evidence, owner,
and expiry stay attached in one copyable artifact instead of being scattered
across ADRs, chat, and release notes.

- Local-first: no account, no backend. Cards live in localStorage (web) or
  plugin data.json (Obsidian).
- One-click copy as Markdown or plain text for PRs, release notes, and Obsidian notes.
- Dashboard of active / expiring-soon / stale / overdue decisions with search and filters.
- JSON export/import for backup and sharing.
- Core logic is pure TypeScript (`src/core`) with no DOM/Obsidian imports, so it
  can be wrapped as an Obsidian plugin.

## Requirements

- Node.js 20+

## Run locally

```sh
npm install
npm run build:ui   # production build into dist-ui/
npm run preview    # serve the production build locally
```

Open the printed URL (default http://localhost:4173).

> **Preview lock:** Vite refuses to start a second preview for the same project
> while one is already running ("Found another Vite preview process ... Pass
> --bypass-lock to bypass this check"). If you see that error, either stop the
> other preview or run `npx vite preview --bypass-lock` (or `npm run preview -- --bypass-lock`).
> Ports 4173+ may also be taken; Vite will fall back to the next free port and
> print the actual URL.

The app is offline-first:
it ships a service worker and manifest, so once loaded it works without network.

## Test

```sh
npm test           # Vitest suite (core, UI smoke, plugin adapter, boundary)
npm run typecheck  # tsc --noEmit
npm run typecheck:plugin
```

## Export / import

In the UI, use the topbar buttons:

- **Export JSON** — downloads `decisioncard-export.json` (`{ version, cards }`).
- **Import JSON** — pick a previously exported file; cards are merged into the
  current store (existing cards with the same id are replaced).
- **Load sample data** — inserts the bundled sample dataset (`src/core/seed.ts`).

Programmatically, the core exposes:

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
```

## Turning it into an Obsidian plugin

The plugin lives in `plugin/` and is a thin adapter over `src/core`:

- `plugin/data-adapter.ts` implements the core `StorageAdapter` over Obsidian's
  `loadData`/`saveData` (validates cards on read).
- `plugin/main.ts` registers an `ItemView` (ribbon icon + "Open DecisionCard view"
  command) that renders cards from core and copies them via the clipboard.

Build and install:

```sh
npm run build:plugin   # bundles plugin/main.ts -> plugin/main.js (esbuild)
```

Copy `plugin/main.js`, `plugin/manifest.json`, and `plugin/styles.css` into
`<vault>/.obsidian/plugins/decisioncard/`, then enable the plugin in Obsidian.
See `plugin/README.md` for the adapter boundary details.

## License

ISC
