# Where Did My Year Go?

An editable 39.6-second portrait film, 1080 × 1920 at 30 fps. The project uses local artwork, finite animation clips, fonts, two voice tracks, music and effects.

## Preview and export

From this directory:

```sh
npx --yes hyperframes@0.9.26 preview --background
npx --yes hyperframes@0.9.26 check
npx --yes hyperframes@0.9.26 render --quality delivery --fps 30 --workers 2 -o where-did-my-year-go.mp4
```

The preview command prints the project URL. `preview --status` reports its current address. `preview --stop` stops it. Use the [HyperFrames desktop app](https://hyperframes.studio/studio/download?src=cli) to keep editing with Framey; the **Edit with Framey** button opens the app. Stop the browser preview before opening the project in the app.

## Editing

- index.html contains the 14-shot timeline and separate friend, Miko, music and effects tracks.
- compositions/ contains one editable scene per shot and a caption composition. Change text directly in the HTML or through Studio.
- assets/ contains all media needed by this project. Animation movies use explicit local start times and hold decoded poses after finite actions.
- edit-plan.json records the story timing and motion settings. When working from the repository, update that file in the parent episode directory and run `npm run media:prepare -- where-did-my-year-go` from the repository root. Preparation regenerates the HTML.
- SPEC.md describes the shot contracts. REVIEW.md records checks and remaining limitations.
- script.md, captions.srt and caption-phrases.json provide the final script and timing.
- prompt-set.md preserves the exact art and animation prompts. The same prompts are organized individually in source-prompts/.

Generation prompts and original GIFs are stored in the parent episode and public asset directories. The exported MP4 plays independently of HyperFrames and requires no credentials.
