# Pixel Quest

The original ten-second film, its editable canvas animation, cue sheet and chiptune score are installed here from Vincentwei1021’s `mg-styles-15` at commit `46fd009ff0988be7ab1d9a64dfe14e501c6c2521`. [Play the film](videos/20-pixel.mp4) · [Edit the timing](demos/20-pixel/cues.json) · [Upstream source](https://github.com/Vincentwei1021/mg-styles-15/tree/46fd009ff0988be7ab1d9a64dfe14e501c6c2521/demos/20-pixel)

## Preview and render

Run these commands from this directory. `npm start` serves the interactive preview at `http://127.0.0.1:8000/`. The preview starts muted. Scrub to 6.2 seconds to see the chest lid hop twice before it opens.

```sh
npm start
```

On a fresh checkout, run `npm ci` and `npm run setup:browser` to install the renderer and its Chrome build. To use an existing Chrome installation, set `MG_CHROME` to its executable. Rebuild the soundtrack and render the complete film with the commands below. The renderer reads the WAV from `demos/20-pixel/out/` and writes `video.mp4` there.

```sh
npm run audio
npm run render
```

To check individual frames, run `npm run render -- --stills 6.2,6.3,6.4`. The preview uses the published film’s sound until a rebuilt WAV is available.

The preview is adapted from the upstream single-page player for this one film. Both fonts used by the animation are bundled with their notices. [Press Start 2P](https://github.com/google/fonts/tree/e06fe11c39051bddaef73ec338a9d1c8175723f1/ofl/pressstart2p) · [Fusion Pixel 2026.11.10](https://github.com/TakWolf/fusion-pixel-font/releases/tag/2026.11.10) · [Film and source license](LICENSE)
