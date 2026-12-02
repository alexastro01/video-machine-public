# Paid for Lying

An editable 34.067-second portrait short, 1080×1920 at 30fps. All media needed for playback and rendering is local.

From this folder:

```sh
npm run dev
npm run check -- --json
npm run render -- --fps 30 --quality delivery --workers 2 -o paid-for-lying.mp4
```

The preview opens the timeline editor. Its Install the desktop app control offers the HyperFrames desktop app; Edit with Framey opens that app when available. Rendering the saved project does not generate new paid media.

The root HTML holds the timed scene hosts, captions and three audio tracks. `compositions/` holds the scene markers and captions. `assets/story.json` contains the shot timings, edited dialogue, events and sprite metadata. `assets/paid-world.js` renders the Blender geometry and pixel cast deterministically from timeline time. In the main Video Machine repository, its editable source is `src/paid/world.ts`.

The Blender source is saved separately at `blender/paid-for-lying/paid-for-lying-v1.blend` in the main repository. The corresponding GLB is included here. Generated source images, native GIFs, prompts and provider provenance remain in the episode's source folders. The font's OFL license is included in `assets/fonts/`.

For narration or story changes in the main repository, edit `episodes/paid-for-lying/dialogue.json` and `scripts/paid-media.py`, then run:

```sh
npm run media:prepare -- paid-for-lying
npm run check -- paid-for-lying
npm run render -- paid-for-lying --name=paid-for-lying-v2
```

Preparation reuses the saved voice takes and rebuilds the local project. A changed spoken script requires a matching new take and its independent transcription. Keep earlier named exports.
