# You swapped places with a billionaire, Part 3

[Finished V1](/Users/robert/Documents/ChatGPT/video-machine/renders/billionaire-body-swap-3/billionaire-body-swap-3-v1.mp4): about 26 seconds, 1080×1920, 30fps. [Editor](http://localhost:3070/BillionaireSwap3). Finished-video approval is pending Robert's review.

You have his company contract; he has your maths exam. You secretly send each other the answers. When the teacher asks who's helping him, he says “Technically… me,” and the phone reveals your adult red-scarf body giving a guilty wave.

The [ten-part series plan](/Users/robert/Documents/ChatGPT/video-machine/channel/series/billionaire-swap.md) preserves the first two films and gives the remaining parts separate comic payoffs. The actual return is planned for Part 9, followed by the breakfast callback in Part 10. Those future parts are outlines, not produced videos.

The film retains the Blender and pixel-art look, Chris and Charlie as the body voices, Kai as narrator, Matilda as assistant and the constant-level Mosquito music bed. Alice voices the new teacher. Four new character sheets provide sixteen reusable poses. Three selected native GIFs cover the adult call, young call and completed guilty wave. The teacher uses the clean phone-holding pose from her sheet; two generated alternatives were rejected for unwanted shapes beside her hand.

Blender source and reusable classroom/boardroom: `blender/billionaire-body-swap-3/billionaire-swap-3.blend`. Story and continuity: `plan.json`. Exact performances: `dialogue.json`, `voice-provenance.json` and `voices`. The prepared action timing, assets and editable document text live in `edit.json`. The local Remotion composition is `BillionaireSwap3`.

```sh
VIDEO_MACHINE_PYTHON=/private/tmp/video-machine-authoring-env/bin/python npm run media:prepare -- billionaire-body-swap-3
npm run check -- billionaire-body-swap-3
npm run lint
npm test
VIDEO_RENDER_CONCURRENCY=2 npm run render -- billionaire-body-swap-3 --name=billionaire-body-swap-3-v1
npm run verify -- billionaire-body-swap-3 --name=billionaire-body-swap-3-v1
```

Existing local assets render without generation credentials. Rebuilding the GLB uses `blender/scripts/billionaire_swap_3.py`. Preparing saved sheets and native frames uses `scripts/swap3-assets.py` and `scripts/swap3-prepare-gifs.py`. New generation is a separate authoring step and must respect the selected/rejected asset manifests.

The [review](/Users/robert/Documents/ChatGPT/video-machine/episodes/billionaire-body-swap-3/review-v1.md) records picture, caption, voice and export checks. The movie contains no title card, part badge, extra comment prompt or second swap.
