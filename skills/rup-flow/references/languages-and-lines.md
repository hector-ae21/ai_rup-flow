# Languages and lines

`docLanguage` `en` or `es` sets the headings, columns, labels and generated text; other codes get the English ones.

- Several languages: `"languages": { "en": "docs/en", "es": "docs/es" }`, with `outDir` naming the primary tree. Every command covers all trees (`--lang es` only one) and `check` warns when they differ in documents, ids, relations of a diagram or rows of a table.
- A line that documents only what differs from another: `"base": "origin/main"` (a git ref) or the folder of the other line's project. A missing document is read from there; ids, links and required documents hold over both, nothing inherited is rewritten, and `check` advises on inherited documents that cite files this line lacks.

With `languages`, write every tree; with `base`, write only the documents that differ.
