# Guitar workflow, current revision v2

The episode is 30 seconds, 1080×1920 at 30 fps. Blender renders the world and lit pixel cutouts; HyperFrames owns the editable scene sequence, word captions and three audio stems. The packed Blender file contains textures and baked transforms. Rendering saved media needs no provider credentials.

## Prepare

`npm run media:prepare -- guitar-pickup` prepares the selected take at exactly 1.2×, scales its word timestamps by the same ratio, derives the cuts, arranges sound and writes the HyperFrames files. It does not regenerate images, GIFs or narration. Their prompts and sources are in `guitar-assets-v2.json` and the episode provenance files.

This pilot uses OpenAI Coral because ElevenLabs generation tools were unavailable during authoring. Amara was the channel default when the pilot was made. For future shorts, use the current narrator in `profile.json`, which Robert changed to Kai's teenage-boy voice on 14 November 2026. Do not inherit this pilot's fallback.

## Build and render the world

From the repository root:

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python blender/scripts/guitar_short_v2.py -- --bake --range=0:899
```

The renderer skips existing numbered PNGs. `episodes/guitar-pickup/visuals.json` selects the versioned world asset, camera beats, string clearance and light cues. The v2 revision reused v1 world frames outside 104–644 and rendered that affected range. The original v1 movie and `versions/v1/` snapshot remain intact. For an intentional revision, move the affected frames into the version's review folder before rendering their range again. Comma-separated ranges are supported. Use `--stills` for the calibration frames.

Inspect the saved scene independently:

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background blender/guitar-pickup/guitar-v2.blend --python blender/scripts/guitar_audit_v2.py
```

The audit reports visibility, camera framing, opaque-pixel foot clearance, facing, string/pole counts and packed images. It does not prove that every gesture makes sense. Review rendered motion as well.

Encode the 540×960 PNGs at exactly 2× with nearest-neighbour scaling:

```sh
ffmpeg -v error -y -framerate 30 -i public/episodes/guitar-pickup/blender-v2/%04d.png -vf scale=1080:1920:flags=neighbor -c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart episodes/guitar-pickup/hyperframes/assets/world-v2.mp4
```

## Review and export

```sh
npx --yes hyperframes@0.9.23 check episodes/guitar-pickup/hyperframes --json
npx --yes hyperframes@0.9.23 snapshot episodes/guitar-pickup/hyperframes --review
npx --yes hyperframes@0.9.23 preview episodes/guitar-pickup/hyperframes --background
npm run lint
npm test
npm run check -- guitar-pickup
npm run render -- guitar-pickup --name=guitar-pickup-v2
npm run verify -- guitar-pickup --name=guitar-pickup-v2
```

Inspect phone-size captions, seams, decisive actions and decoded export frames. Measure the rendered mix; automated loudness measurements do not establish how it sounds. Keep the CC BY guitar-sample attribution in `episodes/guitar-pickup/CREDITS.md` with a public upload. Save review evidence and version snapshots before revising a named export.

## Audio revision v3

`episodes/guitar-pickup/audio-mix.json` keeps the +2 dB music adjustment. The authoring script boosts the original prepared music stem once, so rebuilding does not accumulate gain. Narration and effects faders stay unchanged. The v3 delivery reuses v2's video stream with the new HyperFrames audio mix.

## User-edited timeline, v4

The native HyperFrames HTML is the authority for this export. Music skips 3 seconds of the source and plays for 27 seconds from the opening. Export the saved project directly; do not run the template generator over these editor changes. `versions/v4/hyperframes/` preserves the exact source.

## Head-clearance correction, v5

The current scene source is `blender/scripts/guitar_short_v5.py`, with the packed scene `blender/guitar-pickup/guitar-v5.blend` and world frames in `public/episodes/guitar-pickup/blender-v5/`. Only frames 143–235 changed; cameras and other world frames were preserved. The native editor music trim is retained. Render the existing HyperFrames HTML directly.
