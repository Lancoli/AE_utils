# AE Utils

After Effects expressions, ready to paste: a web page to browse them and a ScriptUI panel to apply them in AE.

- `index.html`: the catalogue (search, filter by tag, favourites in `localStorage`, copy on hover). Served by HAL under
  `/AE_utils/`. It loads `expressions.json` with `fetch`, so it needs HTTP (via HAL or any static server), not `file://`.
- `AE_Expressions_Panel.jsx` + `expressions.json`: the panel. Copy both into `[AE]/Scripts/ScriptUI Panels/`, restart
  AE, then Window → `AE_Expressions_Panel` (AE lists a ScriptUI panel by its file name).
- `expressions.json`: the single list both read. One entry = `{ id, title, tag, props (array), desc, how (array of
  steps), code }`. Known tags: `boucle`, `wiggle`, `mouvement`, `temps`, `utilitaire`.
- The page has two views switched by the URL hash: `#expressions` (default) and `#plugin` (the panel's download page).
- `hal.json` (accent colour for HAL), `jalons.json` (milestones), `CHANGELOG.md`, `tests/` (`expressions`, `files`, `coherence`, `page-logic`, `router`, `favourites`, `integrity`, `docs` `.test.mjs`).
- No build, no dependency, no port of its own: a static page, local only (not deployed).

## Add an expression

Append an entry to `expressions.json` (unique `id`, a known `tag`), then `npm test`.

## Check

    npm test                              # from this folder
    node tools/jalons.mjs AE_utils        # from the portfolio root
    node tools/design-lint.mjs AE_utils   # from the portfolio root
