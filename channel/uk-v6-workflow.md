# UK story workflow

The v6 episode keeps the approved source-based Ireland and runway construction and adds the user's new food, pub, football and Dublin story. Select `ukEdit.style: "story-v6"` for this edit. The legacy UK path remains available to the saved versions.

`src/engine/uk-story-plan.ts` prepares the shots and spoken event cues. Story text, media paths and aligned times remain in `episodes/uk-disappears/`. Use the selected take's transcript rather than estimating word timing from a written shot list.

`src/pixel/ArticulatedMiko.tsx` retains the original pilot head art and supplies separate body, scarf, hand targets and held props. Its coordinates use a 400×640 drawing frame. Put important held objects in `leftItem` or `rightItem`; each item follows the corresponding hand. The tankard rotates around its handle grip. The cockpit derives both hand positions from the yoke's grip positions. Keep contact and occlusion readable when adding an action.

`src/pixel/UkStoryWorld.tsx` stages the portrait shots. The pub and food vendor meet their table/counter surface and have concealed legs. In the Dublin payoff, the pilot stays inside the cockpit while traffic is visible through the windscreen. Keep the physical staging clear instead of placing a standing avatar over an aerial view.

`src/pixel/UkStoryGeometry.tsx` provides the aircraft, stadium, whole-UK fragmentation and airport traffic. `scripts/uk-whole-map.ts` reproduces the local whole-UK map data. The existing Ireland and runway meshes are reused from `UkScenery.tsx`. The whole map's 168 clipped fragments cover the saved UK silhouette; its audit is in `renders/uk-disappears/v6-review/map-coverage.json`.

Each shot owns its picture subtree and camera projection. Changing a `ThreeCanvas` from perspective to orthographic without resetting it caused a zoom leak that standalone stills missed. The frame-driven transforms remain deterministic across the shot remount.

The local assets and full image-generation prompts are in `channel/uk-assets-v6.json`. The two new set images and the edited fish live in `public/pixel/uk-scenes-v6/`. The first fish image is retained for provenance; the film uses `fried-fish-clean.png`.

Prepare and review from the repository root:

```sh
npm run media:prepare -- uk-disappears
npm run lint
npm test
npm run check -- uk-disappears
npm run render -- uk-disappears --calibration --name=uk-disappears-v6
npm run render -- uk-disappears --name=uk-disappears-v6
npx tsx scripts/uk-story-review.ts
npm run verify -- uk-disappears --name=uk-disappears-v6
```

Inspect encoded motion across camera handoffs and at the prop contacts, not only standalone stills. The visibility review rejects an all-land Ireland frame and a sea shot with no visible aircraft. It supplements visual review; it is not a quality or retention score.

For later revisions, choose a new output name and save the preceding authoring state. Keep the narration speed, transcript scaling and episode duration consistent. Save user approval only after the user gives it.

## Caption and sound correction, v7

The story renderer still uses `story-v6`; v7 is an export revision. `ReviewCaptions.tsx` now reveals each spoken word at its own selected-take timestamp, including the opening and looping line. `reviewCaptionCues` supplies the same progressive states to the burned-in captions and SRT. Static hook/prompt replacements remain available only on legacy episode paths.

The football uses `football-model.ts`: one closed spherical shell with 12 black pentagons and 20 white hexagons. The shell is shared across the two stadium views. Travel distance drives both position and rolling angle; cancellation holds the angle already reached.

Set `ukEdit.soundDesign` to `story-v7` for the new locally synthesized cues in `scripts/uk-story-foley.ts`. The cue plan follows the existing shots and word events; preparation preserves the setting. Optional `soundLayers` accept saved local effects with explicit start, source offset, duration and gain. The combined stem is compressed against the selected narration and limited to -9 dBFS before the film's effects fader. v7 selects `effects-v7.wav` and keeps the existing voice and score. The intro is deliberately more prominent than later effects.

Run the usual lint, tests and episode checks. After a named v7 export, run:

```sh
npx tsx scripts/uk-caption-review.ts
npx tsx scripts/uk-story-review.ts renders/uk-disappears/uk-disappears-v7.mp4 --report=renders/uk-disappears/v7-review/camera-visibility.json
npm run verify -- uk-disappears --name=uk-disappears-v7
```

The waveform check verifies that the encoded narration stays aligned with the caption reference. It does not independently re-estimate Scribe's individual word boundaries. Inspect the encoded opening, stadium motion and final spoken line too. `channel/asset-sources.md` records Robert's small-prop atlas; no atlas sprite is used in this export.
