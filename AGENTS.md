# Instructions for AI agents

This file is for AI coding and content agents (Claude, Codex, Copilot, Cursor and others) that read or write Common Course Format (CCF) files, or that work on this repository.

The schema is the authority. When this file and [`schema/ccf-0.1.schema.json`](schema/ccf-0.1.schema.json) disagree, the schema wins; please open an issue so this file can be fixed.

## Writing a CCF course

### The rules that matter most

1. **Validate every file you write.** Run `node tools/validate.mjs path/to/course.ccf.json` (after `npm install` once). A file is CCF only if it passes. Do not hand a file to a person or another tool before it does.
2. **Objects are closed.** Every object in the schema rejects fields it doesn't name. Never invent a field. Data that has no field goes into `vendorExtensions` (see rule 6).
3. **Absent means unknown.** Leave a field out when you don't know its value. Never write a default nobody chose, such as a duration, a volume, a passing score or a color, just to fill a gap.
4. **Everything has an id, and parts refer to each other by id.** Ids match `^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$`. Use short readable ids with a prefix by kind (`s-` slide, `o-` object, `l-` layer, `t-` trigger, `q-` question, `c-` choice, `a-` asset, `v-` variable, `sec-` section, `quiz-` quiz). Never refer to anything by its position in a list.
5. **Every id you refer to must exist.** The validator checks shape only, not references (open issue #1), so check these yourself. [Xogogy](https://xogogy.com) checks them too: run `xogogy validate <folder>` on a folder holding `course.ccf.json`. The ids to check: `startSlideId`, each `slideIds` entry in `sections`, `goToSlide.slideId`, a trigger's `event.objectId`, a slide's `questionId`, a question's feedback `layerId`, a slide's `layoutId`, each `hideBaseObjectIds` entry on a layer (an object on the same slide's base layer, not on a layer or another slide), a quiz's `questionIds` and `resultsSlideId` (which must be a `results` slide for that quiz), and every `assetId`. For an `animationCompleted` event, the `objectId` must exist and the animation it names must be on that object: `animation` needs that object's `animations.entrance` or `animations.exit`, `emphasisId` an entry of its `animations.emphasis`, and `motionPathId` an entry of its `animations.motionPaths`.
6. **Keep what you can't map.** When you convert from another tool, put native data the format has no field for in `vendorExtensions`, keyed by a namespace naming the source authoring tool (the same values as `source.format`, for example `"lectora": { ... }`), as it was. List anything you could not carry over faithfully in the top-level `omissions` array, each with `reason`, `message` and, where you can, a JSON Pointer `path`. Record native ids in `sourceRef` (`{ "id": "...", "kind": "..." }`).
7. **Text has a `plain` form.** Every text value is an object with at least `plain`, such as `{ "plain": "Continue" }`. Formatting (`paragraphs`) is optional and sits beside it.
8. **Don't make up provenance.** Set `source.format` to the tool the course really came from (`storyline`, `captivateClassic`, `captivateModern`, `rise`, `lectora`, `ispring`, `powerpoint`, a package type, `native` for a course made directly in CCF, `synthetic` for a made-up example, or `other`) and `source.artifact` to what you read (`sourceProject`, `publishedPackage`, `webExport` or `synthetic`).

### The smallest valid course

A course needs only `schemaVersion`, `id`, `title`, `source`, `canvas` and `slides`. This passes the validator:

```json
{
  "schemaVersion": "0.1.0",
  "id": "my-course",
  "title": "My course",
  "source": { "format": "native", "artifact": "sourceProject" },
  "canvas": { "layout": "fixed", "width": 1280, "height": 720 },
  "slides": [
    {
      "id": "s-welcome",
      "kind": "content",
      "layout": "fixed",
      "objects": [
        {
          "id": "o-title",
          "type": "text",
          "bounds": { "x": 60, "y": 40, "width": 1160, "height": 80 },
          "text": { "plain": "Welcome" }
        }
      ]
    }
  ]
}
```

For more, copy from the examples rather than writing from memory:

- [`examples/first-course.ccf.json`](examples/first-course.ccf.json): two slides, a button and a trigger that goes to the next slide.
- [`examples/one-question-quiz.ccf.json`](examples/one-question-quiz.ccf.json): a multiple-choice question, correct and incorrect feedback layers, a quiz and a results slide.
- [`examples/reference-course.ccf.json`](examples/reference-course.ccf.json): every question type, block slides, widgets, variables, assets, tracking and omissions.
- [`examples/transitions-and-animations.ccf.json`](examples/transitions-and-animations.ccf.json): slide and layer transitions, entrance, exit and emphasis animations, a motion path, `animationCompleted` triggers and a conditional trigger.

### Shapes you will need

- **Slide:** `id`, `kind` (`content`, `question` or `results`) and `layout` (`fixed` for positioned `objects`, `blocks` for a vertical stack of `blocks`).
- **Object on a fixed slide:** `id` and `type` (`text`, `image`, `shape`, `button`, `video`, `audio`, `textEntry` and others). Position it with `bounds` (`x`, `y`, `width`, `height` in canvas units from the top left).
- **Block on a blocks slide:** `id` and `type` (`heading`, `text`, `image`, `list`, `button`, `question`, `widget` and others).
- **Trigger:** `id`, an `event` (for example `{ "type": "click", "objectId": "o-next" }`) and a list of `actions` (for example `{ "type": "goToSlide", "slideId": "s-2" }`, `{ "type": "showLayer", "layerId": "l-1" }` or `{ "type": "setVariable", ... }`).
- **Question:** lives in the top-level `questions` array and needs `id`, `type`, `prompt` and `scoring`. A slide shows it by `questionId`. Types: `multiple_choice`, `multiple_response`, `true_false`, `fill_in_blank`, `numeric`, `matching`, `sequence`, `hotspot`, `drag_and_drop`, `word_bank`, `categorize`, `likert` and `essay`. Look up each type's fields in the schema.
- **Asset:** `id`, `type` (`image`, `audio`, `video`, `font` and others) and `uri`, a path relative to the course file such as `assets/hero.png`. Give images `altText`.
- **Variable:** `id`, `name`, `type` (`text`, `number` or `boolean`) and `kind` (`user` for one the author made).
- **Transition:** on a slide (`transition`) or a layer (`transition`, how the layer enters when shown): `effect`, optional `durationSeconds`, and only the options that effect uses. `orientation` is for `split`, `randomBars`, `blinds` and `checkerboard`; `origin` for `split`, `circle`, `diamond`, `plus` and `box`; `rotation` for `clock` and `newsflash`; `throughBlack` (always `true` when present) for `fade`. A diagonal `direction` (`upLeft`, `upRight`, `downLeft`, `downRight`) is for `push`, `cover` and `uncover`; `left`, `right`, `up` and `down` are accepted on any effect. The schema can't express this pairing, so check it yourself; `xogogy validate` refuses an option on an effect that doesn't use it. The exception is `effect: "other"`, which may keep any options, because they describe a source effect the format does not name.
- **Animations:** an object's `animations` holds `entrance`, `exit`, a list of `emphasis` effects and a list of `motionPaths`, each emphasis and path with its own `id`. An emphasis takes either `repeatCount` or `loop: true`, never both. To run actions when an animation finishes, use an `animationCompleted` event with the `objectId` and exactly one of `animation` (`entrance` or `exit`), `emphasisId` or `motionPathId`.

### When you're not sure

Search the schema for the construct by name; every `$defs` entry has descriptions. If a construct really has no place in CCF, keep it in `vendorExtensions`, record an omission, and tell the person. Don't bend another field to hold it.

### Course content

Write only content the person gave you or asked you to write. Never put content from a real client or employer course into this repository's examples.

## Working on this repository

- **Layout:** `schema/` holds the JSON Schema, `examples/` the valid examples, `examples/invalid/` files that must fail, and `tools/` the validator and its tests.
- **Check:** `npm install` once, then `npm test`. It validates every file in `examples/` and checks that every file in `examples/invalid/` fails. CI runs the same on every pull request.
- **Commits:** every commit needs a `Signed-off-by` line (`git commit -s`), or the DCO check fails. See [CONTRIBUTING.md](CONTRIBUTING.md).
- **Schema changes:** don't edit `schema/` on your own initiative. A schema change starts as an issue with the *Schema change proposal* template, and the maintainers approve it. When one is approved, add an example that uses it and an invalid example for any new rule, and note it in [CHANGELOG.md](CHANGELOG.md).
- **No converter code here.** This repository holds the format, the guide, examples and a validator. Importers, converters and players live in their own projects.
