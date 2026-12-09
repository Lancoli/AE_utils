# AE Utils

After Effects expressions, ready to paste: a web page to browse them and a ScriptUI panel to apply them in AE.

- `index.html`: the catalogue (search, filter by tag, favourites in `localStorage`, copy on hover). Served by HAL under
  `/AE_utils/`.
- `AE_Expressions_Panel.jsx` + `expressions.json`: the panel. Copy both into `[AE]/Scripts/ScriptUI Panels/`, restart
  AE, then Window → AE Expressions Panel.
- `expressions.json`: the single list both read. One entry = `{ id, title, tag, props, desc, how, code }`.

## Add an expression

Append an entry to `expressions.json` (unique `id`, a known `tag`), then `npm test`.

## Check

    npm test
