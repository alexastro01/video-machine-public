# OK message: Remotion sample

Nine-second vertical sample requested on 14 November 2026. Delivery is 1080×1920 at 60fps. The full short has not been produced.

Final video: `renders/ok-message/ok-message-sample.mp4`.

Editable composition: `OKMessageSample`, available at http://localhost:3037/OKMessageSample while Studio is running.

The chat arrives in light-mode iMessage styling. Its full stop becomes a shaded sphere at the same screen coordinates, lifts out of the bubble, and drops onto a Blender-authored desk. Miko responds with the existing finite pixel animation. A second, imagined reading of “Okay” prompts the final reaction.

Remotion controls the UI, camera, 3D object, atlas frames, captions and local audio. `episode.json` holds the message text and event timings. `src/ok/state.ts` computes the motion from the frame clock. `src/ok/OkMessageSample.tsx` draws the composition. No browser animation timers or render-time credentials are required.

The room source is `blender/ok-message/room-v1.blend`; rebuild its GLB with `blender --background --factory-startup --python blender/scripts/ok_message_room.py`. Miko's atlas was reused from `paid-for-lying`, with its measured crop and foot positions retained in `assets/miko.json`. Original cast generation records remain in that episode.

The received-message sound comes from the iPhone notification file in Robert's library. The outgoing cue uses a local UI pop. Both are listed with the transition and impact sounds in `assets/sfx-ledger.json`. The quiet score is reused from `girlfriend-spy-test`. Speech uses two complete ElevenLabs takes, independently transcribed before caption assembly. The reported speech-generation total for all eight takes was about US$0.068; see `voice-costs.json`.

```sh
npm run media:prepare -- ok-message
npm run check -- ok-message
npm run studio -- --port=3037
npm run render -- ok-message --name=ok-message-sample
```

The first exported pass is retained as `ok-message-sample-v1.mp4`. The final file adds the sphere's soft contact shadow. Approval remains pending Robert's review.
