# Why do you feel lonely even around people?

V4 is 30.067 seconds at 1080×1920, 60fps, native speed. It follows the approved OK-video style with clean motion graphics, pixel-art characters and Kai's teenage-boy voice.

The opening replaces one word at a time: WHY / DO / YOU / FEEL / ALONE. ALONE triggers a dark gray-blue scene, one brief text shake and 12 person icons surrounding sad Miko. The same composition returns to the light explainer as the blue reply forms. There is no duplicate hook caption.

The reply becomes a connection diagram, returns to a chat and travels into the final exchange with Mia. The gap opens on its spoken cue. The pointer reaches send before its click feedback; the characters appear after the message arrives. Mia takes one finite bite. Her two new poses correct the extra arm in the old eating image.

The connection diagram now uses 240px portraits, up from 145px, with thicker blue bars behind opaque portrait cards. Its stage is lower in the frame. The second “connection you feel” phrase triggers a cyan-white light sweep, six finite sparkles and a local-library shimmer sound. The gap remains visible. Geometry and colour choices live in `plan.json`.

The 75-word script and selected-take timing live in `plan.json` and `edit.json`. `sourceLines` preserves the original recording's line map while the new five-word pickup replaces the old opening. Body captions reveal each word at its recorded onset, and the SRT uses the same progressive display states.

`motion-audio-cues.json` and `audio-events.json` record 63 effects associated with the authored movements. Effects come from Robert's saved local library. The continuous instrumental bed uses an existing generated lo-fi passage, with no gain automation or fade to silence. Its source and measured level are in `music-review.json`.

Miko's four-pose source sheet remains in `output/imagegen/lonely-around-people-v1/`. Mia's new two-pose sheet is in `output/imagegen/lonely-around-people-v3/`. Both were made with the built-in OpenAI image tool using saved character references. Prompts and asset processing are recorded in the episode and `assets/image-ledger.json`. Final media is local.

The voices use the connected ElevenLabs MCP. The five-word pickup retains Kai. `voice-provenance.json` records the take IDs and US$0.207252 in reported speech charges across the episode, including the earlier takes. Image and transcription charges are not included because their costs were not returned.

The story is a fictional example. Sources and boundaries for the explanation are in `sources.md`. One honest exchange is offered as a possible starting point.

## Editing and rendering

- Latest export: `renders/lonely-around-people/lonely-around-people-v4.mp4`
- Review: `episodes/lonely-around-people/review-v4.md`
- Encoded measurements: `episodes/lonely-around-people/export-review-v4.json`
- Remotion composition: `src/lonely/LonelyFilm.tsx`
- Geometry and timing helpers: `src/lonely/motion.ts`
- Preparation: `npm run media:prepare -- lonely-around-people`
- Review frames: `node --import tsx scripts/lonely-review.ts`
- Next named export: `npm run render -- lonely-around-people --name=lonely-around-people-v5`

For restricted environments, `VIDEO_MACHINE_PYTHON` can select an existing Python environment with NumPy and SciPy. Sprite preparation also needs Pillow. Review uses Remotion renders and encoded motion sequences without desktop sharing. V1, V2 and V3 MP4s are preserved. V2 and V3 authoring files are saved under `versions/`. V4 awaits Robert's review.
