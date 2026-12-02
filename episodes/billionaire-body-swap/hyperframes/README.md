# Billionaire Body Swap v2

1080×1920, 30fps, 30.833 seconds. All render media is local.

```sh
npm run dev -- --port 3003
npm run check -- --json
npm run render -- --quality delivery --fps 30 --workers 2 -o billionaire-body-swap-v2.mp4
```

Narration, music and effects have separate audio tracks. Captions can be edited in the HTML. The named shot lane marks boundaries; camera and character staging are authored in `assets/swap-world.js` and the embedded scene plan. Keep those consistent if changing shot timing. The original TypeScript, Blender source, raw GIFs and generation provenance remain in the Video Machine repository.

Read REVIEW.md for the checks and remaining limits. The final film has not yet been approved by Robert.

## V2 music

The selected Mosquito track plays for the complete film at one fixed gain. Music ducking and scene-level volume changes are disabled. The episode music configuration and source provenance are saved with the authoring files.
