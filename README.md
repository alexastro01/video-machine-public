# Video Machine

Video Machine hosts independent video projects on one production engine. Ask “make a new video” to start the [creative brief in chat](.agents/skills/video-machine/SKILL.md#new-video-form), or name the project in your request. For a revision, name the cut and describe the change.

| Project | Creative direction |
| --- | --- |
| [Explained by Cats](channel/cats/style.md) | A narrator follows photo-cutout cats through workplace sketches. |
| [Alex Astro](channel/developer/style.md) | Anime developer sketches and technical explainers. The characters speak in their own voices and the code or UI reacts on screen. |
| [Norbert Explains](channel/motion-pixel-style.md) | Everyday explainers and what-ifs. Miko and the pixel cast act out the idea alongside motion graphics, with Kai as the default shorts narrator. |

The [production workflow](.agents/skills/video-machine/SKILL.md) links to each channel’s cast, voice records and reference edits. The guitar, England in 1500 and brain-upload episodes below are worked examples of earlier pipelines. The guitar episode has its own [Blender and HyperFrames workflow](channel/guitar-workflow.md) and [v5 review](episodes/guitar-pickup/review-v5.md).

## Clone with media

Install [Git LFS](https://git-lfs.com/) before cloning so the saved artwork, audio and Blender scenes download with the source:

```sh
git lfs install
git clone https://github.com/alexastro01/video-machine.git
cd video-machine
npm ci
```

Generated source assets in `output/imagegen/` are included because the authoring scripts use them. Final exports in `renders/`, numbered Blender render frames, dependencies and editor caches stay local. Saved scenes and scripts can rebuild the render frames.

Video files stay local, including reference footage and rendered scene clips. Fresh clones need the referenced video files supplied separately to render episodes that use them. Keep those files at the paths recorded in the episode manifests.

## Open the editor

```sh
npm install
npm run studio
```

Open the printed URL and choose the episode’s composition. **Portrait** opens the UK example by default. **Cast** shows Miko's eight pixel poses and **IllustratedCast** shows the older drawing rig. Scene timing and editor labels live in the episode manifest.

## Render the England in 1500 example

```sh
npm run check -- survive-1500
npm run render -- survive-1500 --name=survive-1500-v4 --calibration
npm run render -- survive-1500 --name=survive-1500-v4 --stills
npm run render -- survive-1500 --name=survive-1500-v4
npm run verify -- survive-1500 --name=survive-1500-v4
```

The 1500 movie exports to `renders/survive-1500/survive-1500-v4.mp4`. The earlier short is `renders/brain-upload/brain-upload-v3.mp4`. Robert saved the earlier export as `brain-upload-v1.mp4`. The 40-second v1, 45-second v2 and 43-second v3 movies are preserved. Use a new name for each revision. `--range=180:359` renders a selected inclusive frame range; `--calibration` renders six seconds; `--frame=636` exports one frame; `--preview` renders a smaller full draft; `--stills` creates the storyboard, cast sheet and thumbnail. The aspect ratio defaults to the manifest's 9:16. Use `--landscape` for an explicitly requested alternative, and review that framing separately.

Rendering uses local saved media and makes no paid generation calls. The pixel renderer defaults to two concurrent browser pages. Override this with `VIDEO_RENDER_CONCURRENCY` when the machine supports more. The live editor may play slowly on a software WebGL backend; exported frame timing is fixed at 30 fps.

To rebuild narration timing, captions, music normalization and Foley from the saved sources:

```sh
npm run media:prepare -- survive-1500
```

The earlier videos use the same commands with `brain-upload` or `one-second-ahead`.

## Make the next episode

Give the agent a topic, a script or a reference cut if you have one. Choose when to review it in the [short form](.agents/skills/video-machine/SKILL.md#new-video-form). The agent writes the hook and script using your project’s examples, then saves the opening, first consequence, payoff and the lesson behind a specific choice in the episode brief. The same brief is available from the CLI. [Scriptwriting lessons](LESSONS.md#draft-the-hook-and-script)

```sh
npm run episode -- projects
npm run episode -- brief invisible-for-a-day --project norbert-explains --title "What if you were invisible for a day?"
npm run episode -- list --project alex-astro
npm run episode -- status brain-upload
```

`brief` creates a project-specific episode ID and prints the path. In the example above it writes `episodes/norbert-explains-invisible-for-a-day/brief.md`. The brief links to the project’s style, cast and voice records. Use that full ID for the manifest, editor, media and renders. Existing episodes keep their original IDs. `new <slug> --project <project> --title "<title>"` also starts a project brief. The older `new` invocation without a project, or with an explicit world template, starts a Norbert world draft. [World recipes](.agents/skills/video-machine/references/legacy-worlds.md)

To add another project, register its ID, name and paths to its own profile, style guide and cast in the [project registry](channel/projects.json). Give it an empty `legacyEpisodes` list unless it has earlier exports. New briefs and project-filtered listings use the registry automatically. The shared engine handles timing, rendering and verification for all projects.

Each episode keeps its script, timing, media provenance, sources and production state. Preparation aligns the edit to the selected narration take and stops if an anchor is missing or retiming exceeds 20%. After preparing a new episode, open its saved props with `npm run studio -- --props=episodes/<slug>/studio-props.json`.

## Shared controls

| File | Purpose |
| --- | --- |
| `channel/profile.json` | Active episode, format, narrator, palette and renderer |
| `channel/cast.json` | Character identity and asset paths |
| `channel/pixel-style.md` | Pixel art, lighting, camera and calibration rules |
| `channel/pixel-sprite-rpg-prompt.txt` | Exact prompt for the active rebuilt sprites |
| `public/pixel/miko-rpg-atlas.png` | Eight rebuilt Miko poses, reused for the digital copy |
| `public/pixel/miko-rpg-atlas.json` | Measured crop bounds and pose indices |
| `src/pixel/Sprite.tsx` | Flat sprite planes, materials and cutout shadows |
| `src/pixel/PixelWorld.tsx` | Brain-upload laboratory world |
| `src/pixel/TudorReviewWorld.tsx` | November review edit, reaction shots, lighting, dust and depth focus |
| `src/components/ReviewCaptions.tsx` | Centered outlined captions with digits and 1–2-word chunks |
| `public/pixel/miko-tudor-actions.png` | Eight new Miko action poses |
| `src/pixel/TudorWorld.tsx` | Cottage, village, food stall, ankle stocks and barber’s room |
| `src/pixel/WorldKit.tsx` | Shared outlined 3D blocks and materials |
| `src/pixel/PixelStage.tsx` | Reusable pixel-rendered Three.js canvas |
| `channel/tudor-cast.json` | Four supporting characters and their paired poses |
| `src/pixel/timeline.ts` | Deterministic stage travel and easing |
| `src/pixel/focus.ts` | Narration-timed focus, camera framing and replay bridge |
| `src/components/Character.tsx` | Original illustrated character rig |
| `src/components/World.tsx` | Original illustrated sets |
| `episodes/<slug>/episode.json` | Story, scene anchors, timing and audio paths |
| `episodes/<slug>/transcript-source.json` | Word timestamps for the selected source take |
| `episodes/<slug>/production.json` | Preparation, validation and render checkpoints |
| `.agents/skills/video-machine/SKILL.md` | Reusable authoring workflow |

For reference studies, use `npm run analyze -- /path/to/video.mp4 --dense`. It writes pixel measurements and consecutive-frame contact sheets to `renders/analysis/`. These measurements do not identify camera movement or grade animation quality. Inspect full frames and motion too. This engine does not automatically reproduce an arbitrary reference video.

## Runtime and checks

Use Node 22.13+ and FFmpeg/ffprobe on `PATH`. Dependencies are pinned in `package-lock.json`. Fonts, source audio and artwork are local. On macOS, the renderer detects installed Chrome, Brave or Chromium; `REMOTION_BROWSER_EXECUTABLE` overrides the choice.

```sh
npm run lint
npm test
npm run check -- survive-1500
```

Tests cover timeline continuity, portrait defaults, narration anchors, safe paths, camera continuity, narration-timed focus, replay framing, immediate voice onset and sprite crop bounds. Final export verification checks dimensions, duration, frame count, decoding and audio peaks. Inspect framing, motion, captions and sound separately. Font licenses are in `public/fonts/`.

Narration and music provenance files record provider IDs and reported costs without signed download URLs or credentials. The brain-upload narration and music generations reported about $0.96 combined. Image-generation and transcription charges were not returned in those records. Get a fresh estimate before future paid generations.
