# Hyperframes comparison

The first 10 seconds of UK v2 rendered by Hyperframes 0.9.20, using the same
Three.js scenes, pixel artwork, captions, frame timing and mixed audio.
The active episode and production renderer are unchanged.

## Build and preview

From the video-machine repository root:

```sh
npx tsx experiments/hyperframes/build.ts
cd experiments/hyperframes
HYPERFRAMES_BROWSER_PATH='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' npm run check
npx hyperframes@0.9.20 preview --background --port 3017
```

Preview: <http://localhost:3017/#project/hyperframes>. The timeline exposes
the picture clip and mixed audio track. The Variables panel can toggle the
original captions. Edit the hosted scene geometry, actions, camera and caption
styling in the source components, then rebuild.

The build uses the repository's installed esbuild, React and Three.js versions.
GSAP 3.15.0 is vendored locally with its license header. No render-time CDN,
voice generation, stock-media request or cloud renderer is required.

## Render

```sh
HYPERFRAMES_BROWSER_PATH='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' \
  npx hyperframes@0.9.20 render --quality looks --workers 2 --fps 30 \
  --experimental-fast-capture=false \
  -o ../../renders/hyperframes-comparison/hyperframes-opening.mp4
```

This is a comparison export using CRF 16, matching the original's setting.
It is not a replacement episode. Its 10-second cutoff is mid-sentence.

Outputs and measurements live in `renders/hyperframes-comparison/` at the
repository root. `REVIEW.md` records the visual review and retained warnings;
`TRANSLATION_NOTES.md` explains the adapter and its editing limits.

## Compare

From the repository root:

```sh
npx hyperframes@0.9.20 diff \
  renders/uk-disappears/uk-disappears-v2.mp4 \
  renders/hyperframes-comparison/hyperframes-opening.mp4 \
  --range 0,10 --sbs --out renders/hyperframes-comparison/diff
```

The Remotion reference is an existing export. Its short extract is encoded
losslessly to keep exactly 300 video frames. It is not a fresh timed Remotion
render, so this experiment cannot establish a renderer speed advantage.
