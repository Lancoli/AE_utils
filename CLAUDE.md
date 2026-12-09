# AE_utils — app rules

After Effects expressions catalogue (web page) and its ScriptUI panel (see [README.md](README.md)). Shared rules:
[../CLAUDE.md](../CLAUDE.md).

## Own rules

- **One list**: `expressions.json` feeds both the page and the AE panel; never duplicate an expression elsewhere.
- **The panel is ExtendScript (ES3)**: no `let`, arrow functions or modern APIs in `AE_Expressions_Panel.jsx`.
- **No build, no dependency**: plain HTML page, local only (`deploiement.json`: personal tool, not deployed).
- Each change to the list passes `npm test` (schema, unique ids, known tags).
- Visitor text is French in the page and the list (legacy, kept); new code and docs in English.

## Check

`npm test` · `node tools/jalons.mjs AE_utils` · `node tools/design-lint.mjs AE_utils` (from the root).
