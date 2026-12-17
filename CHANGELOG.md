# Changelog

## 0.1.1 (draft), 2026-12-17

Every change is additive: no field, value or rule was removed or renamed, and every file that was valid under 0.1.0 is still valid. The schema keeps its file name and `$id` (`ccf-0.1.schema.json`); `schemaVersion` may be `0.1.0` or `0.1.1`.

Schema:

- **Theme colors:** `ThemeColorRef` gains `tint` and `shade` (fractions 0..1, applied in linear light as in DrawingML). Modifiers apply in the order tint, shade, `lumMod`, `lumOff`, `alpha`.
- **Player:** new `player.direction` (`ltr` or `rtl`). It mirrors only the player around the slide (header, sidebar, control bar), never slide text.
- **Transitions:** `effect` gains `split`, `randomBars`, `circle`, `diamond`, `plus`, `box`, `newsflash`, `dissolve`, `checkerboard`, `blinds` and `clock`. `direction` gains the diagonals `upLeft`, `upRight`, `downLeft` and `downRight`. New options `orientation` (`horizontal`, `vertical`), `origin` (`center`, `edges`), `rotation` (`clockwise`, `counterclockwise`) and `throughBlack` (`true` only).
- **Layer transitions:** new `Layer.transition`, the same shape as a slide transition: how the layer enters when it is shown. Absent: the layer appears at once.
- **Entrance and exit animations:** `effect` gains `bounce`, `swivel`, `wheel`, `randomBars`, `shape`, `spinGrow`, `growSpin`, `flip`, `drop`, `blur` and `roll`. `direction` gains `topLeft`, `topRight`, `bottomLeft`, `bottomRight`, `clockwise`, `counterClockwise`, `in` and `out`. New fields `origin` (`objectCenter`, `slideCenter`), `sequence` (`asOneObject`, `byParagraph`), `turns` (above 0, at most 10) and `easingCurve`.
- **Emphasis:** `effect` gains `teeter`, `wobble`, `shake`, `swing`, `tada`, `heartbeat`, `flash`, `glow`, `bob`, `growShrink`, `grow`, `shrink`, `tilt`, `tiltAndGrow`, `float`, `elastic` and `rotate`. New fields `repeatCount` (1 to 100), `loop`, `delaySeconds` and `easingCurve`. New rule: `repeatCount` and `loop: true` can't appear together.
- **Motion paths:** new `easingCurve`.
- **Easing curves:** `easingCurve` (`sine`, `quad`, `cubic`, `quart`, `quint`, `expo`, `circ`, `back`, `elastic`, `bounce`) shapes the curve; `easing` still says which end eases. It is ignored when `easing` is `linear`.
- **Descriptions:** schema descriptions are reworded in neutral, tool-independent terms. They no longer name particular authoring tools, internal documents or player defaults. Only `description` text changed; no field, value or constraint did.
- **Events:** new event type `animationCompleted`, with new fields `animation` (`entrance`, `exit`), `emphasisId` and `motionPathId`. New rule: `animationCompleted` needs `objectId` and exactly one of those three fields; other event types must not use them.

Rules the schema can't express (described in AGENTS.md; checked by `xogogy validate`, not by the validator here):

- A transition option is accepted only on an effect that uses it, and a diagonal direction only on `push`, `cover` and `uncover`.
- An `animationCompleted` event must name an animation that exists on its object.

Examples and documentation:

- New example `examples/transitions-and-animations.ccf.json` and three new invalid examples for the new schema rules.
- `examples/one-question-quiz.ccf.json`: the quiz's results slide is now a `results` slide for that quiz, as the cross-reference rules require.
- Example ids and titles now use American spelling (for example `q-colour` is now `q-color` in `one-question-quiz.ccf.json`). Copies that refer to the old example ids need the new ones.
- `examples/reference-course.ccf.json`: two system variables have neutral names (`SlideNumber`, `QuizScorePercent`).
- README.md and AGENTS.md describe source tools in neutral terms.
- AGENTS.md lists the new ids to check and the transition and animation shapes. American spelling throughout the prose.
- The package is renamed `@gforcelearning/ccf` (it is not published to npm).

## 0.1.0 (draft), 2026-11-30

- First public draft of the Common Course Format: `schema/ccf-0.1.schema.json` (JSON Schema 2020-12), the format guide, three example courses and a Node validator.
- The schema's `$id` is `https://xogogy.com/format/ccf-0.1.schema.json`, where the same file is published. Earlier copies used the identifier `urn:onenterframe:elearning-format-research:ccf:0.1` for the same version.
