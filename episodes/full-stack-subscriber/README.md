# Full-Stack Subscriber

Alex switches among three AI assistants with empty allowances. He changes the clock, tries another account, buys upgrades and spends the new allowance comparing plans. His app still fails. The CV title changes from FULL-STACK DEVELOPER to FULL-STACK SUBSCRIBER, followed by one reluctant nod.

## Delivery

- Export: `renders/full-stack-subscriber/full-stack-subscriber-v1.mp4`
- Picture: 1080×1920, 60 fps, 2,270 frames, 37.83 seconds.
- Playback speed: 1×.
- Remotion composition: `FullStackSubscriber`
- Local editor: http://localhost:3070/FullStackSubscriber
- Finished-video approval remains pending Robert's review.

The short uses Apple-style Remotion graphics and the Alex Astro pixel-art cast. Opus retains her approved Ayla voice. Chris voices Alex; Layla and Tilly voice Astra and Gemini for this production. The latter three voice choices are not approved future defaults. Native character artwork, selected takes, timing and source records are retained locally.

## Editing and validation

Story text and settings live in `dialogue.json` and `plan.json`. `edit.json` holds the assembled dialogue, scene events and measured actor bounds. The renderer is `src/subscriber/SubscriberFilm.tsx`, with frame-derived motion in `src/subscriber/motion.ts` and reusable graphics in `src/developer/primitives.tsx`.

Run `npm run media:prepare -- full-stack-subscriber` after changing narration. It uses saved voice media and alignment files. Then run `npm run lint`, `npm test` and `npm run check -- full-stack-subscriber`.

Render with `VIDEO_DISABLE_SHARED_MEMORY_CAPTURE=1 VIDEO_RENDER_CONCURRENCY=4 npm run render -- full-stack-subscriber --name=full-stack-subscriber-v1`. Run `npm run verify -- full-stack-subscriber --name=full-stack-subscriber-v1` and `scripts/subscriber-export-review.py` with the authoring Python environment, then inspect the encoded motion evidence. `review-v1.md` records the delivered-file review.

`mix.wav` is the single audio master. `audio-master.json` records headroom preservation and constant music gain. The selected voice takes are verified against independent transcripts; Scribe word intervals supplement Alex and Opus where the first transcription returned zero-duration timestamps. Dialogue starts at 0:00, the shortest turn gap is 100 ms, and the CV title change begins after the last spoken line finishes.
