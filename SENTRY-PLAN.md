# DecisionCard

> A local-first decision card for code and releases that keeps the choice, evidence, owner, and expiry attached in one copyable artifact, instead of scattering them across ADRs, chat, and release notes.

Task: DecisionCard: local-first decision card for code/releases: choice, evidence, owner, expiry, one-click copy; better than ADRs by keeping evidence attached, later an Obsidian plugin #productivity #obsidian #web _(idea from Jarvis)_

## Why it is better than what exists
- ADRs that record a decision but lose the evidence and owner over time
- Generic task/note tools that store text but not expiry or copyable release-ready output
- Release notes that describe what shipped but not why or when the decision expires

## Features
- Card fields: title, choice, rationale, evidence links/snippets, owner, status, created/expires dates
- Local-first storage with JSON export/import and no required account
- One-click copy as Markdown/plain text for PRs, release notes, and Obsidian notes
- Expiry and stale-card highlighting with a dashboard of active/expired/overdue decisions
- Search/filter by owner, tag, status, and expiry
- Evidence attached to the card (links, commit SHAs, benchmark numbers, screenshots)
- Core logic separated from UI so it can be wrapped as an Obsidian plugin
- Keyboard-first create/edit/copy flow and offline-first PWA

## Stack
TypeScript + Node for core logic and tests; plain web/PWA UI (no paid services); localStorage/IndexedDB with JSON export/import

## Becoming a plugin
Obsidian plugin: keep src/core pure TypeScript (model, validation, storage adapter, copy formatter) with no DOM/Obsidian imports; add an Obsidian adapter that registers a ribbon/command and renders cards from the same core; ship core as a local package or bundled plugin module

## Steps
- [x] 1. Initialize the project: npm init, TypeScript, Vitest, and a src/core + src/ui layout; run npm test
- [ ] 2. Define the DecisionCard type and validation in src/core; add unit tests for required fields and expiry parsing
- [ ] 3. Implement local storage adapter (localStorage/IndexedDB) with JSON export/import; add tests for round-trip
- [ ] 4. Build the card list/dashboard with filters for owner, status, tag, and expiry; add a smoke test
- [ ] 5. Add create/edit form for choice, evidence, owner, status, and expiry; verify validation errors
- [ ] 6. Implement one-click copy formatter (Markdown and plain text); add tests for output shape
- [ ] 7. Add stale/overdue highlighting and a summary count; verify with fixture cards
- [ ] 8. Add search across title, rationale, evidence, and owner; verify with fixture data
- [ ] 9. Add JSON import/export and a sample seed dataset; verify export/import round-trip
- [ ] 10. Make the UI offline-first and responsive; verify the app loads from a local build
- [ ] 11. Split UI from core: ensure src/core has no DOM or Obsidian imports; add an import-boundary test
- [ ] 12. Write the Obsidian plugin adapter: command/ribbon to open the card view, render from core, and copy cards; document the adapter boundary
- [ ] 13. Write README with how to run locally, how to test, how to export/import, and how to turn it into an Obsidian plugin
