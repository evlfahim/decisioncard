# Changelog

## 0.1.0

Initial release.

- DecisionCard model + validation (title, choice, rationale, evidence, owner, status, tags, created/expires dates)
- Local-first storage (localStorage web / Obsidian data.json) with JSON export/import
- Dashboard with filters and search (owner, tag, status, expiry)
- Stale/overdue highlighting and summary counts
- One-click copy as Markdown or plain text
- Keyboard shortcuts: `n` new, `/` search, `Escape` cancel
- Offline-first PWA (service worker + manifest)
- Pure TypeScript core (`src/core`) with no DOM/Obsidian imports
- Obsidian plugin adapter (ribbon icon + command, renders from core, copy via clipboard)
- Sample seed dataset
