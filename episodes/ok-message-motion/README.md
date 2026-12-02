# Why does “OK.” sound angry?

The full 9:16 base uses motion graphics with pixel-art characters. The animated chat, repeated message, missing tone cues and typed draft carry the story. Miko supplies reactions; Mia's sandwich supplies the explanation and the napkin reply supplies the payoff.

The Remotion composition is `OKMessageMotion` at http://localhost:3037/OKMessageMotion while Studio is running. The export command writes `renders/ok-message-motion/ok-message-motion-base-v1.mp4` at 1080×1920 and 60fps, about 37 seconds. The earlier nine-second room-and-sphere sample remains in `episodes/ok-message` and its named exports.

`motion-plan.json` holds the spoken lines and visible message text. `edit.json` holds aligned events, shots and word timings. `src/ok-motion/motion.ts` supplies frame-driven easing and message movement; `src/ok-motion/OkMotionFilm.tsx` contains the editable graphics and character layers. Captions, sound effects and character actions use that same clock.

The new sandwich poses use the existing bus-girl design as their identity reference. Image generation used the bundled OpenAI API CLI, model `gpt-image-2`, high quality, with the prompt in `mia-prompt.txt`. The original four-pose sheet is retained in `output/imagegen/ok-message-motion-v1/mia-sandwich-four.png`. Only the smile, bite and catch poses are used. The typing pose was excluded after an extra-hand error was found. `assets/image-ledger.json` records the source, prompt and reference.

[Generated source artwork](/Users/robert/Documents/ChatGPT/video-machine/output/imagegen/ok-message-motion-v1/mia-sandwich-four.png) · [Exact API image prompt](/Users/robert/Documents/ChatGPT/video-machine/episodes/ok-message-motion/mia-prompt.txt)

Miko uses the existing finite native animation atlases from `paid-for-lying`, selected by frame number with measured crop and foot alignment. Mia's three poses are keyed cleanly onto the graphic layout. The enlarged phone and tap symbol explain the reply without using the rejected typing pose.

Icons come from Lucide Static 0.468.0, with source records and the ISC license included. Inter and its OFL license are local. Message, pop, swipe, typing and bite sounds come from Robert's local library. The score is reused from the spy episode and fades at the ending. See `assets/icons.json` and `assets/sfx-ledger.json`.

Speech uses Amara for narration and the saved Jessica “Okay” take for the imagined annoyed reading. The generated narration is independently transcribed. Editing cuts fall within measured recorded pauses; waveform alignment corrects inaccurate first-word timestamps. The corrected mixed audio transcribes to all 75 intended words. Keep `alignment-adjustments.json` with the source transcript when revising narration.

```sh
npm run media:prepare -- ok-message-motion
npm run check -- ok-message-motion
npm run studio -- --port=3037
npm run render -- ok-message-motion --name=ok-message-motion-base-v1
```

To rebuild the keyed sender poses from their saved source sheet:

```sh
uv run --with numpy --with pillow --with scipy python scripts/ok-motion-assets.py
```

The base retains the recorded narration speed. Render-time generation and credentials are unnecessary. User approval of the finished base is pending review.

## Voice comparison at 1.2×

The requested comparison keeps this Amara narration and adds a Kai teenage-boy take in `episodes/ok-message-motion-teen`. Both retain Jessica's imagined annoyed “Okay.” The new narrator has its own transcript, measured speech cuts, captions and animation cues. The current version lasts 30.633 seconds; the teenage version lasts 26.700 seconds because Kai's recorded delivery is faster.

`scripts/ok-voice-speed.py` builds the pitch-preserving mixes and scaled subtitle files. The `OKCurrent1p2x` and `OKTeen1p2x` Studio compositions use a source-frame override for the picture, keeping graphics and captions on the same source clock. Remotion's `Freeze` clamps to the shorter output composition, so it must not drive these accelerated edits.

```sh
python3 scripts/ok-voice-speed.py
node --import tsx scripts/render-ok-voice.ts current --name=ok-message-current-voice-1p2x-new
node --import tsx scripts/render-ok-voice.ts teen --name=ok-message-teen-boy-voice-1p2x-new
```

The delivered current-voice file was made from the checked base with FFmpeg's `setpts` and pitch-preserving `atempo`. The teenage version renders its own aligned timeline. Robert subsequently selected Kai for this episode and as the default narrator for future shorts on 14 November 2026. The voice approval is recorded in `channel/profile.json` and the teenage episode's provenance.
