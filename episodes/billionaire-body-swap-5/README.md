# You Swapped Places with a Billionaire, Part 5

V2 is 36.53 seconds, 9:16, 1080×1920 at 30fps. The viewer remains in the adult body with the red scarf. The former billionaire remains in the young body without it. Chris, Charlie and Kai keep their established roles. The Mosquito music bed keeps the series’ constant gain.

Robert found the original phone opening too long. V2 cuts to the caller after 1.1 seconds, briefly returns to the phone for 0.65 seconds, and starts the personal question at 2.16 seconds. The extra opening narration is removed from the saved take; no new voice generation was needed. The full exchange and hamster payoff follow.

Your new face unlocks the phone, but the fictional bank asks for his first pet. An assistant excuse and two Titan guesses lead to the remembered shoebox and running wheel. The remembered name unlocks the account. A tiny pixel-art security hamster guards £8 billion for the final joke. The bank is fictional; the film makes no claim about real banking authentication.

## Source and assets

- `script.md`, `dialogue.json`, `plan.json`: exact spoken text and story settings.
- `voices/`, `voice-provenance-v2.json`: the three selected takes, exact-take Scribe timing and independent transcriptions. `narrator-edited-v2.json` records the retained narrator excerpts and source intervals. Mr/Mister is an orthographic normalization with unchanged timing.
- `assets/`: two four-pose sheets, three new finite native GIF actions, two reused call actions and Robert’s local SFX sources.
- The adult sheet’s lower row crosses the nominal grid boundary. Whole connected subjects were recovered from the original pixels, preserving the complete head and chair.
- The running GIF’s last frame begins another stride. Playback uses source frames 0–14 and holds its settled frame 14. The original 16-frame GIF is retained.
- `blender/scripts/billionaire_swap_5.py`: office, kitchen, physical phone, shoebox, wheel and vault. Runtime motion uses Remotion frame numbers.
- `src/swap5/`: the deterministic film, phone UI, camera views and pixel actors.

```sh
VIDEO_MACHINE_PYTHON=/private/tmp/video-machine-authoring-env/bin/python npm run media:prepare -- billionaire-body-swap-5
npm run lint
npm test
npm run check -- billionaire-body-swap-5
VIDEO_DISABLE_SHARED_MEMORY_CAPTURE=1 VIDEO_RENDER_CONCURRENCY=2 npm run render -- billionaire-body-swap-5 --name=billionaire-body-swap-5-v2
npm run verify -- billionaire-body-swap-5 --name=billionaire-body-swap-5-v2
```

Editor: http://localhost:3070/BillionaireSwap5

Final file hash, encoded-motion review and technical verification are recorded after export. Approval of the finished video remains pending.

## Delivery

[Open Part 5 V2](/Users/robert/Documents/ChatGPT/video-machine/renders/billionaire-body-swap-5/billionaire-body-swap-5-v2.mp4)

The finished V2 export is 36.53 seconds, 1096 frames, 1080×1920 at 30fps. Lint, all 108 tests, the episode check and decode verification pass. An independent encoded transcription accounts for all 85 scripted words. Review evidence is in `export-review-v2.json` and `review-v2.md`. Finished-video approval remains pending.

[Original V1 export](/Users/robert/Documents/ChatGPT/video-machine/renders/billionaire-body-swap-5/billionaire-body-swap-5-v1.mp4). Its source and media snapshot is in `versions/v1`; the original MP4 retains its recorded hash.
