# How Did Jensen Huang Build a $4 Trillion Company?

54.4-second vertical short, 1080×1920 at 60fps. The title refers to Nvidia's July 2025 market capitalization milestone. The script credits the two other founders and compresses the early Sega crisis, RIVA 128 recovery, CUDA and later AI demand.

Jensen acts out the founding story. Miko guides the computing explanation and joins the ending. The diner, workshop, computing bench and server aisle are editable Blender sets. Remotion renders the cameras, lighting, cast shadows and character acting. OpenAI supplied the illustrated character poses. The existing ElevenLabs narration and its original timing carry through v3.

The latest film is [Nvidia founding story, v3](../../renders/nvidia-four-trillion/nvidia-four-trillion-v3.mp4). The [shot review](staging-review-v3.md) includes both reference comparisons and the v2/v3 edits. The previous film and its [production sources](versions/v2) are available for comparison.

## Editable sources

- The episode manifest and edit timeline contain the title, selected narration and scene anchors. The camera moves and transitions live in the plan.
- The acting tracks set Jensen’s and Miko’s head, torso and arm keyframes. The illustration metadata registers their feet, the diner seating and Miko’s chip. [Acting tracks](acting-v3.json) · [Artwork](assets/staging-v3.json) · [Transparent cast poses](../../renders/nvidia-four-trillion/nvidia-cast-v3.zip)
- The cabinet, cart, stool, display stands, chips and lighting references are in the [Blender source](../../blender/nvidia-four-trillion/nvidia-sets-v3.blend). Remotion supplies the final lighting and animation. [Renderer](../../src/nvidia/NvidiaWorld.tsx)
- The sound cue sheet and source ledger specify the local selects and their timing. [Cue sheet](foley-v3.json) · [Sound sources](assets/foley-v3.json)
- The factual sources and illustration notes are in [sources.md](sources.md).

Run these commands from the repository root.

```sh
uv run --with pillow --with numpy python scripts/nvidia-assets.py
uv run --with pillow --with numpy python scripts/nvidia-staging-art.py
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python blender/scripts/nvidia_founding.py
npm run media:prepare -- nvidia-four-trillion
npm run lint
npm test
npm run check -- nvidia-four-trillion
VIDEO_RENDER_CONCURRENCY=4 npm run render -- nvidia-four-trillion --name=nvidia-four-trillion-v3
uv run --with numpy --with pillow python scripts/nvidia-export-review.py --version v3
```

The renderer reads saved local media. Audio preparation uses the episode’s Foley selects and the saved score from the brain-upload episode. Remotion Studio uses the composition `NvidiaFourTrillion`. The final export checks are in [production.json](production.json).
