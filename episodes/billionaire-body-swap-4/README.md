# You Swapped Places with a Billionaire, Part 4

V3 runs 43.6 seconds, 1080×1920 at 30fps. It opens on the former billionaire at parents’ evening, facing a falling school report. The new ending follows Mum’s “Did it work?” and the teacher’s reaction with Robert’s selected question: “What part of YOUR life would break this billionaire?”

The question builds above the character at the narrator’s word onsets. YOUR is highlighted, the character gestures once, and the completed question holds before the cut. The series’ Mosquito music continues under the new ending at the established gain.

Story text and timing live in the episode manifests. `voice-provenance-v3.json` records the new question; `voice-provenance-v2.json` records the revised opening. Original cast recordings remain in `voice-provenance.json`. V1 and V2 source snapshots and named MP4s are preserved.

```sh
VIDEO_MACHINE_PYTHON=/private/tmp/video-machine-authoring-env/bin/python npm run media:prepare -- billionaire-body-swap-4
npm run lint
npm test
npm run check -- billionaire-body-swap-4
VIDEO_RENDER_CONCURRENCY=2 npm run render -- billionaire-body-swap-4 --name=billionaire-body-swap-4-v3
npm run verify -- billionaire-body-swap-4 --name=billionaire-body-swap-4-v3
/private/tmp/video-machine-authoring-env/bin/python scripts/swap4-export-review.py v3
```

[Watch Part 4 V3](/Users/robert/Documents/ChatGPT/video-machine/renders/billionaire-body-swap-4/billionaire-body-swap-4-v3.mp4) · [Remotion editor](http://localhost:3070/BillionaireSwap4)

Lint, 97 tests, the episode check and export verification pass. All 1308 frames decode, the new closing motion was inspected, and all 106 spoken words match the script. See `review-v3.md`, `export-review-v3.json` and `production.json`. Finished-video approval remains pending.
