# I Asked AI to Fix One Typo

Alex asks Opus to swap two letters. She changes components, the framework and authentication, then presents the same wrong button. This is a scripted developer comedy for Alex Astro.

The short uses Apple-style Remotion graphics with pixel-art Alex and the approved kawaii Opus design. Her three individual poses were generated at 2048×3072 with `opus` and `5.5` printed on the shirt. This cast is separate from Norbert Explains.

## Video and editor

- Export: `renders/ai-typo/ai-typo-v3-clean-audio.mp4`
- Prior young-voice mix: `renders/ai-typo/ai-typo-v2-young-opus.mp4`
- Remotion composition: `AITypo`
- Local editor: http://localhost:3070/AITypo
- Picture: 1080×1920, 60 fps, 2,094 frames, 34.9 seconds.
- Playback speed: 1×.
- Finished-video approval remains pending Robert’s review.

## Editing

Dialogue and story settings live in `dialogue.json` and `plan.json`. Generated narration timing, shot timing and actor bounds live in `edit.json`. The renderer is `src/ai-typo/AiTypoFilm.tsx`, with frame-derived motion in `src/ai-typo/motion.ts`.

Selected voices are Chris for Alex and Ayla for the younger Opus trial, take 1 for each. Their records are in `voice-provenance-v3.json`. The original Alice version remains at `renders/ai-typo/ai-typo-v1.mp4`; its authoring snapshot is in `versions/v1`. Robert approved Ayla as Opus’s future default on 17 November 2026. Alex’s future voice default remains unconfirmed. Music reuses the original track documented in `sources.md`; local SFX copies and their origins are in `assets/sfx-ledger.json`.

After changing narration, run `npm run media:prepare -- ai-typo`. Validate with `npm run lint`, `npm test`, and `npm run check -- ai-typo`. Render with `VIDEO_DISABLE_SHARED_MEMORY_CAPTURE=1 npm run render -- ai-typo --name=ai-typo-v2-young-opus`, then run `npm run verify -- ai-typo --name=ai-typo-v2-young-opus` and inspect encoded motion. Regular PNG capture is selected because the installed browser produced one incomplete frame through shared-memory capture. Review evidence is recorded in `export-review-v3.json` and `review-v3.md`.

The v3 audio repair keeps the same selected take and copies the inspected v2 picture without re-encoding it. `scripts/ai-typo-audio-quality.py` reproduces this repair and records waveform and video-stream checks. The shared dialogue WAV writer now preserves headroom before loudness normalization.
