# Common Course Format (CCF)

**An open JSON format for e-learning courses.** One shape for slides, layers, objects, triggers, variables, questions, quizzes and tracking, whatever tool the course was built in.

> **Status: draft 0.1.** The format may change before 1.0. Fields can be added at any time. A change that would make an existing file invalid raises the schema version, is announced in [CHANGELOG.md](CHANGELOG.md), and the older schema stays published under its own file name.

This repository holds the format itself: the JSON Schema, this guide, example courses and a small validator. It holds no importer, converter or player.

CCF is maintained by GForce Learning Corp and is the file format [Xogogy](https://xogogy.com) saves. Anyone may read it, write it or build tools for it, free.

## Why CCF

Course content is locked inside authoring tools. A course's project file can usually be opened properly only by the tool that made it, and SCORM and xAPI packages describe how a course talks to an LMS, not what the course is.

CCF describes what the course is, in plain JSON:

- **A strict core.** Concepts that several tools share (slides, layers, objects, states, triggers, variables, questions, quizzes, blocks, tracking) have exactly one representation. Objects are closed, so a typo or an invented field fails validation.
- **Native identity.** `sourceRef` on major entities records the id and kind the original tool used.
- **Nothing silently lost.** Data the format has no field for goes into `vendorExtensions` as it was. Anything an import could not carry over faithfully is listed in `omissions`, with where it was and why.
- **Absent means unknown.** A writer never fills in a default nobody chose.

## A course on disk

```
my-course/
  course.ccf.json     the whole course, as JSON
  assets/             images, audio, video and fonts, as ordinary files
```

`course.ccf.json` refers to each file in `assets/` by path, from its `assets` list. A tool may keep other files beside these, such as a change history or a preview picture; they are not part of the format.

## The fields of a course file

A course needs only `schemaVersion`, `id`, `title`, `source`, `canvas` and `slides`. Everything else is optional.

| Field | What it holds |
| --- | --- |
| `schemaVersion` | The version of the format. It is a draft (0.1.x) and may still change before 1.0, so keep the version with your files. |
| `id` | A stable identifier for the whole course. |
| `title` | The course title. |
| `description` | An optional description. |
| `language` | The main language, as a BCP 47 tag such as `en-US`. |
| `locales` | Other languages the source carried, if any. The text in the file is in `language`. |
| `textDirection` | Left-to-right or right-to-left, when the source stated it. |
| `source` | Where the course came from (`native` for a course made directly in a CCF tool, or the source authoring tool for an imported one) and what kind of file it was imported from. |
| `metadata` | Descriptive details recorded by the source, such as package manifest values. |
| `canvas` | The slide size and layout model (fixed, flow or responsive), plus breakpoints for responsive courses. |
| `player` | Player settings: which controls show, menu style, colors and fonts, and whether the player around the slide runs right to left. |
| `interfaceSettings` | Permissions for outside interactions (sandboxed frames). Absent means not set. |
| `theme` | Colors and fonts shared across the course. |
| `master` | The slide master: shared background and shared objects. |
| `layouts` | Named slide layouts with placeholders. |
| `tracking` | What the course reports to a learning system (completion, score) as recorded by the source. Recording it says nothing about how any learning system behaves. |
| `variables` | Course variables: name, type and starting value. |
| `assets` | The files the course uses (images, audio, video, fonts): each has an id, a type, a `uri` (usually a path under `assets/`) and alt text. |
| `sections` | Ordered groups of slides (scenes, chapters, modules). |
| `startSlideId` | Which slide the course opens on. |
| `slides` | The slides, in presentation order: their objects, layers, triggers, timeline, notes and background. |
| `questions` | Every question, with its choices, scoring and feedback. Slides refer to questions by id. |
| `questionPools` | Groups of questions that can be drawn at random. |
| `quizzes` | Quiz settings: passing score, attempts, which questions count, review and retry. |
| `actionGroups` | Named lists of actions that triggers can run again and again. |
| `textStyles` | Named paragraph and heading styles. |
| `defaultFormatting` | Defaults used only when you create new objects. Existing objects are never changed. |
| `objectStyles` | Named object styles (quick styles). |
| `omissions` | A record of everything an import could not carry over faithfully, each with where it was and why. |
| `vendorExtensions` | Data from the original tool that the format has no field for, kept as it was, so nothing is silently thrown away. |

## The smallest real course

[`examples/first-course.ccf.json`](examples/first-course.ccf.json) is two slides, a title, a button, and a trigger that takes the learner from the first slide to the second. Reading it:

- Everything has a stable **id** (`s-welcome`, `o-next`, `t-next`). Parts refer to each other by id, never by position, so reordering slides breaks nothing.
- A **slide** has `objects` (what you see) and `triggers` (what happens). A trigger is an **event** (a click on `o-next`) plus a list of **actions** (go to slide `s-done`).
- Positions and sizes (`bounds`) are in canvas units from the top left of the `canvas`.
- Text lives in `text.plain`, with optional formatting alongside it.

## Examples

| File | What it shows |
| --- | --- |
| [`first-course.ccf.json`](examples/first-course.ccf.json) | Two slides and a navigation trigger. Start here. |
| [`one-question-quiz.ccf.json`](examples/one-question-quiz.ccf.json) | A multiple-choice question with feedback layers, a quiz and a results slide. |
| [`reference-course.ccf.json`](examples/reference-course.ccf.json) | Every question type and the main object, layer, block, trigger, tracking and omission constructs. Use it to test a reader. |
| [`transitions-and-animations.ccf.json`](examples/transitions-and-animations.ccf.json) | Slide and layer transitions, entrance, exit and emphasis animations, a motion path, triggers that wait for an animation to finish, a conditional trigger and theme color tints. |
| [`invalid/`](examples/invalid) | Files that must fail validation. |

All examples are hand-written and synthetic. None was imported from a real course.

## Checking a file

The schema is standard [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/schema), so any validator that supports that draft can check a course against [`schema/ccf-0.1.schema.json`](schema/ccf-0.1.schema.json). The same file is published at `https://xogogy.com/format/ccf-0.1.schema.json`.

This repository includes a small Node validator:

```
git clone https://github.com/GForceLearning/common-course-format
cd common-course-format
npm install
node tools/validate.mjs path/to/course.ccf.json
```

It prints `ok` or `FAIL` with the reasons, and exits with 1 when any file is invalid.

The validator checks shape only. Some rules a schema cannot express, such as "every id a trigger names exists"; those are described in the schema's descriptions and are not yet checked here (see the open issues).

### Testing in Xogogy

[Xogogy](https://xogogy.com), the desktop app that saves CCF, also checks those rules: that every id a course refers to exists and that no id is used twice. Put `course.ccf.json` in a folder and run `xogogy validate <folder>` from its command line. You don't need Xogogy to use CCF; the schema and the validator here are enough to check a file's shape.

## Versioning

- `schemaVersion` in each document is the version it was written against. The current version is `0.1.1`; files that say `0.1.0` stay valid, and both are checked against `ccf-0.1.schema.json`.
- The schema file name carries its major.minor version: `ccf-0.1.schema.json`. A new version gets a new file; old ones stay.
- During 0.x, additive changes (new optional fields) are released as patch versions. A change that makes existing files invalid raises the minor version and is announced.

## For AI agents

[AGENTS.md](AGENTS.md) tells an AI agent how to write a valid CCF course and how to work on this repository. [llms.txt](llms.txt) indexes the files an agent should read.

## Contributing

Proposals, questions and bug reports are welcome as [issues](../../issues) and discussions. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request: every commit needs a `Signed-off-by` line, and changes to the schema are approved by the maintainers.

## License

- **The schema, validator and examples** are under the [MIT License](LICENSE).
- **This guide and the other documentation** are under [Creative Commons Attribution 4.0](LICENSE-docs.md).
- **Your course content is yours.** These licenses cover the format, not anything you write in it.

"Common Course Format" and "CCF" name the format published here. If you change the schema, please give your version a different name so files and tools stay unambiguous.
