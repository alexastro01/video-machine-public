# The Billionaire Wants His Body Back

The longer V2 is a 34.2-second, 1080×1920 sequel to the pancake ending of `billionaire-body-swap`. Robert selected the original Blender and pixel-art world for this episode. The channel's default motion-graphics style is unchanged.

The viewer still occupies the adult billionaire body and wears the red scarf. The former billionaire still occupies the young body, without the scarf. Chris and Charlie remain the voices of those bodies. Kai narrates the premise, and Jessica voices Mum. A mutual handshake would reverse the swap; the offered hands stay apart throughout this film.

Mum assigns homework, dishes and bins. The former billionaire invokes his 5000 employees, threatens to call his lawyer, then discovers he has £4 in pocket money. He asks to swap back. The viewer refuses. Tomorrow's maths assignment and a defeated reaction finish the joke. There is no additional swap, title card or comment prompt.

The Blender source extends the original set with a physical schoolbook, used dishes, a wheeled bin and four pound coins. Three.js renders the local GLB inside HyperFrames 0.9.33. Character actions use saved finite GIF atlases and registered transparent poses; no Blender frame rendering is required. A new four-pose young-character sheet was made through the OpenAI image API using the bundled imagegen CLI. Its full prompt, model and source image are recorded in `assets/image-ledger.json` and `asset-prompts/young-reactions.txt`.

The Mosquito track from part 1 runs at the same constant gain, using a longer local excerpt so it continues through the ending. Effects are copied from the previously selected local library clips; their original paths and hashes are in `assets/sfx-ledger.json`. The voices were transcribed independently, with ElevenLabs Scribe resolving isolated Mum-word timings from the exact selected recording. Captions and the SRT use the same progressive display states. Quiet edit handles preserve word endings and space between replies.

Rebuild from the repository root:

```sh
# Optional: rebuild the GLB after editing its modelling script.
/Applications/Blender.app/Contents/MacOS/Blender --background --python blender/scripts/billionaire_swap_2.py

# Reassemble saved recordings and the local video project.
VIDEO_MACHINE_PYTHON=/private/tmp/video-machine-authoring-env/bin/python npm run media:prepare -- billionaire-body-swap-2
npm run check -- billionaire-body-swap-2
npm run lint
npm test
npm run render -- billionaire-body-swap-2 --name=billionaire-body-swap-2-v2-longer
npm run verify -- billionaire-body-swap-2 --name=billionaire-body-swap-2-v2-longer
```

Use a Python environment with NumPy, SciPy and Pillow for preparation. Rendering saved assets requires no generation credentials. The Blender source is `blender/billionaire-body-swap-2/billionaire-swap-2.blend`; the scene code is `src/swap2/world.ts`. Story-specific speech and timing live in this episode's plan and timeline.

Reported voice-generation cost is US$0.2065248 across 16 saved takes, plus US$0.00584 for the Mum Scribe pass. The image CLI did not return a billed price, so its ledger leaves that cost unknown. These figures exclude the separate independent transcription API calls. Finished-video approval remains pending Robert's review.

The new image assets were made in the imagegen skill’s OpenAI API fallback mode. Saved [source sheet](/Users/robert/Documents/ChatGPT/video-machine/output/imagegen/billionaire-swap-2/young-reactions.png), [exact prompt](/Users/robert/Documents/ChatGPT/video-machine/episodes/billionaire-body-swap-2/asset-prompts/young-reactions.txt) and [prepared pose metadata](/Users/robert/Documents/ChatGPT/video-machine/episodes/billionaire-body-swap-2/assets/poses.json).

V2 adds six dialogue lines and a staged four-coin reveal. The opening, original body voices and final maths joke are retained. The selected additional takes have their own source files and exact-recording timestamps; `plan.json.performances` assigns each line to its recording. The additional TTS cost reported by ElevenLabs is US$0.0967176 across four saved takes.

The original 18.6-second [V1 export](/Users/robert/Documents/ChatGPT/video-machine/renders/billionaire-body-swap-2/billionaire-body-swap-2-v1.mp4) is preserved. Its authoring data, scene source, geometry and audio stems are saved in `revisions/v1/`.

Verified [longer V2 export](/Users/robert/Documents/ChatGPT/video-machine/renders/billionaire-body-swap-2/billionaire-body-swap-2-v2-longer.mp4): 34.2 seconds, 1026 frames, 1080×1920. [Review and checks](/Users/robert/Documents/ChatGPT/video-machine/episodes/billionaire-body-swap-2/review.md). No additional image generation was needed for this revision.
