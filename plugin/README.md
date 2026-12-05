# DecisionCard Obsidian plugin

A thin adapter over the pure core in `src/core`. The plugin never re-implements
card logic — it only wires Obsidian's UI/data APIs to the core.

## Boundary

- `src/core` — pure TypeScript (model, validation, storage adapter interface,
  filter/search, copy formatter, seed). No DOM, no Obsidian imports.
- `plugin/data-adapter.ts` — the only file that knows about Obsidian's
  `loadData`/`saveData`. Implements the core `StorageAdapter` interface.
- `plugin/main.ts` — Obsidian `Plugin` + `ItemView`. Renders cards from core
  (`formatCardMarkdown`/`formatCardPlain`/`summarizeStale`), registers the
  ribbon icon and commands, and copies cards via the clipboard.

## Commands

- `Open DecisionCard view` — opens the card view in a side leaf.
- `Copy all cards as Markdown` — copies every card as Markdown to the clipboard.

## Build

```sh
npm run build:plugin   # bundles plugin/main.ts -> plugin/main.js (esbuild)
```

Install by copying `plugin/main.js`, `plugin/manifest.json`, and
`plugin/styles.css` into `<vault>/.obsidian/plugins/decisioncard/`.

## Data

Cards are stored in the plugin's `data.json` as `{ cards: [...] }`.
The adapter validates every card on read and throws on invalid data.
