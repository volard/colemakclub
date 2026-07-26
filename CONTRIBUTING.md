# Contributing Layouts And Languages

Layouts and word lists can be added without editing application source.

## Files

Add one layout file:

```text
data/layouts/my-layout.json
```

Add one word file with the same `id`:

```text
data/words/my-layout.json
```

Use `data/layouts/armenian-eastern.json` and
`data/words/armenian-eastern.json` as working examples.

You can also create and test a layout in the browser:

1. Select `Custom`.
2. Open the custom layout editor.
3. Build or import a layout with `Import JSON`.
4. Import a word list with `Import Words`.
5. Use `Export JSON` and `Export Words`.
6. Add those exported files under `data/layouts/` and `data/words/` in a
   pull request.

Imported custom layouts and words are saved in browser local storage after
import or after pressing `Save`.

## Layout Definition

`data/layouts/*.json` contains:

- `id`: stable lowercase id, using letters, digits, and hyphens.
- `name`: display name in the layout dropdown.
- `alphabet`: all letters used by the layout language.
- `levels`: `lvl1` through `lvl7`, where each level adds new letters.
- `layout`: physical keyboard code to output character map.
- `shiftLayer`: either `"default"` or a physical keyboard code map.

Schemas live in:

```text
data/schemas/layout.schema.json
data/schemas/words.schema.json
```

## Word Definition

`data/words/*.json` contains:

- `id`: must match the layout definition id.
- `alphabetExtras`: punctuation and extra symbols allowed in word filtering.
- `words`: source words for all levels.

Words do not need to be grouped by level. The trainer builds each level from
the layout `levels` and filters words by available letters.

## Validate

Run:

```sh
npm run validate:data
npm run generate:data
npm run check
```

`npm run generate:data` updates:

```text
logic/data/generated/contributedData.ts
```

That generated file is committed so the static GitHub Pages build stays simple.
