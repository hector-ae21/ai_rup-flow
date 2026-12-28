# Languages and lines

`docLanguage` `en` or `es` sets the headings, columns, labels and generated text; other codes get the English ones.

- Several languages: `"languages": { "en": "docs/en", "es": "docs/es" }`. The primary tree is the one of `docLanguage`, or the first of `languages` when none is for it, whatever `outDir` says. Every command covers all trees (`--lang es` only one) and `check` warns when they differ in documents, ids, relations of a diagram or rows of a table, or keep a label of two or more words untranslated.
- A line that documents only what differs from another: `"base": "origin/main"` (a git ref) or the folder of the other line's project. A missing document is read from there; ids, links and required documents hold over both, nothing inherited is rewritten, and `check` advises on inherited documents that cite files this line lacks.

With `languages`, write every tree; with `base`, write only the documents that differ.
