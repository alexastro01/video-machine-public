# How to Start the Thing You Keep Avoiding

Current export: [V3](/Users/robert/Documents/ChatGPT/video-machine/renders/start-the-task/start-the-task-v3.mp4), 20.333 seconds of picture at 1080×1920 and 60fps. [Review](/Users/robert/Documents/ChatGPT/video-machine/episodes/start-the-task/review-v3.md). User approval of the finished video remains pending.

V3 opens on three coffees and zero words, performs the first action at 5.49 seconds and completes its first sentence before the study explanation. The document retains its progress and Miko stays seated. The exact selected Kai take supplies 43 words. The replacement V2 song remains at the same fixed level.

`plan.json` holds the script, chosen take, music choice and editable UI text. `edit.json` contains exact-take timing and action cues. `StartTaskV3Film.tsx` carries the page and pixel character between the Blender study and the motion-graphics canvas. The local GLB, fonts, atlases and audio allow credential-free rendering.

```sh
VIDEO_MACHINE_PYTHON=/private/tmp/video-machine-authoring-env/bin/python npm run media:prepare -- start-the-task
npm run check -- start-the-task
npm run lint
npm test
VIDEO_RENDER_CONCURRENCY=3 npm run render -- start-the-task --name=start-the-task-v3
npm run verify -- start-the-task --name=start-the-task-v3
```

The Python authoring environment needs NumPy and SciPy. `scripts/start-task-v3-assets.py` prepares the saved native seated reaction; no image generation is needed to rebuild existing assets. `scripts/start-task-v3-review.ts` captures calibration frames. The exported frame and motion review is in `renders/start-the-task/review-v3`.

The [hook research](/Users/robert/Documents/ChatGPT/video-machine/episodes/start-the-task/hook-research-v3.md) and `sources.md` distinguish creator guidance, the previous channel audit and the study's actual findings. No audience-retention improvement has been measured for this revision yet.

V1 and the V2 music revision remain intact. Their source and media are preserved in `revisions/v1-before-new-song` and `revisions/v2-before-editorial`. The earlier `editorial-review-v2.md` describes the problems that prompted V3; `editorial-recut-proposal.md` is the historical draft, superseded by the current plan.
