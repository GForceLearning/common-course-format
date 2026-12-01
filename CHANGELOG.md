# Changelog

## 0.1.0 (draft), 2026-11-30

- First public draft of the Common Course Format: `schema/ccf-0.1.schema.json` (JSON Schema 2020-12), the format guide, three example courses and a Node validator.
- The validator now also reports dangling references: after the schema check it verifies that every id a document names (slide, section, question, quiz, pool, layer, asset, object, action group, layout and variable ids) exists, printing each one with its JSON path.
- The schema's `$id` is `https://xogogy.com/format/ccf-0.1.schema.json`, where the same file is published. Earlier copies used the identifier `urn:onenterframe:elearning-format-research:ccf:0.1` for the same version.
