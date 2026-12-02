# What If Your Crush Could See Your Profile Checks?

A fictional profile counter reports 88 checks to Mia. Two deleted excuses and a typing bubble lead to her screenshot: she checked Miko's profile 93 times.

The short uses the approved Apple-style Remotion graphics, crisp pixel characters and Kai's teenage-boy voice. Delivery is 1080×1920, 60fps, 24.3 seconds. The selected take runs at its natural speed; no global speed increase was requested.

The counter is visible in frame one. “Visible to Mia” appears on the spoken “see”, at about 1.32 seconds. The card becomes a notification before six seconds, then a draft, typing bubble, one-way ticket and reciprocal counter. The shared UI connects each consequence to the opening premise. The last card returns to the opening layout; the spoken ending is a complete punchline rather than a continuous sentence loop.

Source files:

- [Spoken script](narration.txt) and [story/graphic plan](plan.json).
- [Selected-take edit](edit.json), [caption timings](captions.json) and [SRT](captions.srt).
- [Voice provenance](voice-provenance.json), [local asset sources](assets/reuse-ledger.json) and [sound-effect sources](assets/sfx-ledger.json).
- Composition: `src/profile-checks/ProfileChecksFilm.tsx`. Shared frame-based helpers: `src/profile-checks/motion.ts`.

V2 uses Robert's selected “my lovin (mrbluejay) - reprod by baxxtrd” as a quiet, constant-level stereo bed. Its export is `renders/profile-checks/profile-checks-v2-mylovin.mp4`. V1 and its original music remain saved for comparison. Music selection and gain live in `plan.json`.

V3 uses the newly generated original instrumental “Caught Checking”, with a stronger rhythmic pulse and constant stereo gain. The selected source is take 3 of four 26-second variations, using the first 24.3 seconds. All four takes, their prompts and reported costs are saved in `assets/music-original-v3.json`. The picture, narration and effects are preserved from V1. Current export: `renders/profile-checks/profile-checks-v3-original-music.mp4`.

V4 smooths the ending. Mia's avatar and counter move into the opening layout, the final digit rolls back into place, and Miko's pose blends over 0.42 seconds. The card returns over 0.95 seconds and holds for 0.3 seconds. Narration, music and caption timings are preserved.

V5 widens the last digit's clipping window so the complete 88 remains visible during the payoff and return. Its audio stream matches V4 exactly. Current export: `renders/profile-checks/profile-checks-v5-counter-fix.mp4`.

Rebuild the current ending revision from the saved media:

```sh
VIDEO_MACHINE_PYTHON=/private/tmp/video-machine-authoring-env/bin/python npm run media:prepare -- profile-checks
npm run lint
npm test
npm run check -- profile-checks
npm run render -- profile-checks --range=1230:1457 --name=profile-checks-v5-ending
python3 scripts/profile-checks-ending-export.py
npm run verify -- profile-checks --name=profile-checks-v5-counter-fix
```

This rebuild reuses V3 before frame 1230 and joins the new full-resolution ending at CRF 12. The assembly and stem mix are recorded separately. `plan.json` stores the ending timing, source ranges and delivery target. For changes before frame 1230, render the complete composition with `npm run render -- profile-checks --name=profile-checks-v5-counter-fix`.

The remixer reads the picture source and output filenames from the episode's delivery settings. V2's plan and prepared music are archived under `versions/v2-before-original-score/` and `public/episodes/profile-checks/music-v2-mylovin.wav`. V3's settings and source code are archived under `versions/v3-before-ending/`. Earlier MP4s remain unchanged.

V4's settings and counter source are archived under `versions/v4-before-counter-fix/`.

Open the `ProfileChecks` composition in Remotion Studio. The audio, font, icons and character media are local; rendering does not need provider credentials. The app feature, characters and messages are fictional.
