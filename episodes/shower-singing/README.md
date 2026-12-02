# Why Do You Sound Better Singing in the Shower?

The latest short is v3: 24.7 seconds at 1.2×, in 9:16, 1080×1920, 60fps. It uses the approved motion graphics and pixel-character style, with Kai's teenage male voice. The editable source runs for 29.633 seconds at native speed.

Miko sings three notes immediately, with a quick push and expanding sound rings. The identical recording plays again without its room effect after 1.94 seconds, and his reaction leads into an explanation of reflections, reverb and sound absorption. Robert's review prompted removal of the spoken confidence line. The closing line is “My bathroom has more talent than me.”

The sung demonstration uses one local recording. Both versions retain its pitch and timing, with RMS matched over the vocal interval. The shower version adds an original, deterministic room impulse response. Its decay is a demonstration setting, rather than a measurement of every bathroom. Sources and factual limits are in [sources.md](./sources.md).

The whole edit is built in Remotion. Vector tiles become curtains and a towel, sound pulses reflect from bounded walls, and waveform graphics use the actual saved audio. The final tile wipe returns to the opening picture. Captions come from the selected narration take, with cuts placed inside measured recorded pauses.

Four new Miko poses were generated together through the OpenAI Image API in edit mode, using the saved character as the reference. The complete prompt is in [art-prompt.txt](./art-prompt.txt), and [assets/image-ledger.json](./assets/image-ledger.json) records the source image, reference, crop processing and model. Magenta background pixels were removed without recolouring the outline. Mouth poses share measured foot anchors. These are image poses animated by the composition, rather than native generated video or GIFs.

The local sound effects come from Robert's saved library through the existing OK-message assets. Voice generation IDs and reported charges are in [voice-provenance.json](./voice-provenance.json). Image and transcription charges were not returned by their tools, so no total charge is claimed.

## Files and commands

- Latest export: `renders/shower-singing/shower-singing-v3-1p2x.mp4`
- Native-speed source: `renders/shower-singing/shower-singing-v3-source.mp4`
- Delivery subtitles: `episodes/shower-singing/captions-1p2x.srt`
- Narration and timing: `episodes/shower-singing/plan.json` and `edit.json`
- Composition: `src/shower/ShowerFilm.tsx`
- Reusable reflection and timing helpers: `src/shower/motion.ts`
- Media preparation: `npm run media:prepare -- shower-singing`
- Frame review: `npx tsx scripts/shower-review.ts`
- Render a new source: `npm run render -- shower-singing --name=shower-singing-v4-source`
- Build its 1.2× delivery: `python3 scripts/shower-speed.py --source renders/shower-singing/shower-singing-v4-source.mp4 --output renders/shower-singing/shower-singing-v4-1p2x.mp4`

Use a new version name for revisions. Run media preparation after changing narration. Bundle and render sequentially, since concurrent Remotion bundles can interfere with the shared build cache. Earlier exports and a copy of the earlier authoring files remain available. See `motion-review-v3.md` for the latest review. The new export remains pending Robert's review.
