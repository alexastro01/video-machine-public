# Billionaire Body Swap

Finished v2: 30.833 seconds, 1080×1920, 30fps. The story is fictional.

## Rebuild in this repository

```sh
npm run media:prepare -- billionaire-body-swap
npm run lint
npm test
npm run check -- billionaire-body-swap
npm run render -- billionaire-body-swap --name=billionaire-body-swap-v2
```

The renderer needs only saved local assets. Regenerating images, animation or speech is a separate authoring step and can spend API credits.

Story text and speakers live in `dialogue.json`. `scripts/swap-media.py` assembles the selected takes and writes `timeline.json`, captions and the three audio stems. `scripts/swap-hyperframes.ts` builds the HyperFrames project. Camera and character staging live in `src/swap/world.ts`; the shared sprite renderer is `src/hybrid/pixel-actor.ts`. Original reusable geometry and its Blender source come from `blender/scripts/billionaire_swap.py`.

## Continuity

One mutual handshake swaps minds. Another mutual handshake is required to reverse it. Faces, clothes and voices belong to bodies. The red scarf is physically transferred to the adult body after the first swap. The young body has no scarf after that. At the ending, its occupant keeps both hands occupied with a plate and fork. There is no second swap.

Generated sheets use at most four character poses per 2048×2048 image. Pair actions keep both identities in fixed positions. Native GIFs are packed into atlases, then sampled from the video frame clock. They play finite actions and settle; browser GIF playback does not control timing.

## Editing

The preview exposes separate narration, music, effects and caption tracks. Change those in HyperFrames as needed. The shot lane marks boundaries; camera and cast actions are authored in the shared 3D world and its plan. Edit the manifest/source and rebuild for those changes.

The self-contained HyperFrames ZIP contains the bundled world, local model, character atlases, fonts and audio needed to preview and render. The editable Blender scene, raw GIFs, prompts and provenance remain in this repository. No credentials are included in the archive.

## V2 music

The selected Mosquito track plays for the complete film at one fixed gain. Music ducking and scene-level volume changes are disabled. The episode music configuration and source provenance are saved with the authoring files.
