# The AI Review Loop

Alex asks Opus to help review Astra’s price formatter. Opus simplifies it, Gemini wants a proper architecture and Astra restores the function they started with. After one more review Alex asks “Any change?” Opus gets the last word with “Much cleaner.”

## Video and editor

V5 runs 22.63 seconds at 1080×1920 and 60 fps. A colored light follows the person speaking. [V5 export](../../renders/ai-review-loop/ai-review-loop-v5.mp4) · [Script](script.md) · [Pacing and speaker review](review-v5.md) · [Local Remotion editor](http://localhost:3070/AIReviewLoop)

## Editing

`dialogue.json` stores each selected source window, word alignment, playback rate and pause. The opening question and the last three lines play at the recorded pace. The nine intervening lines use pitch-preserving 1.12× playback. The audience hears Chris as Alex, Ayla as Opus, Tilly as Gemini and Layla as Astra. [Opening recording](voice-pickup-v5.json) · [Original voices](voice-provenance.json)

`plan.json` stores the code, its output and the cast colors. Media preparation derives the captions, shot boundaries, time for each character’s light, handoffs and sound cues. The frame-driven animation lives in `src/review-loop`. To rebuild the five reviewer cutouts from their original artwork, run `/usr/bin/python3 scripts/review-loop-mattes.py` with SciPy and Pillow installed.

Run these commands from the repository root. The Python interpreter needs NumPy for media preparation and Pillow for frame review.

```sh
VIDEO_MACHINE_PYTHON=/usr/bin/python3 npm run media:prepare -- ai-review-loop
npm run lint
npm test
npm run check -- ai-review-loop
VIDEO_DISABLE_SHARED_MEMORY_CAPTURE=1 VIDEO_RENDER_CONCURRENCY=2 npm run render -- ai-review-loop --name=ai-review-loop-v5
npm run verify -- ai-review-loop --name=ai-review-loop-v5
/usr/bin/python3 scripts/review-loop-export-review.py --name ai-review-loop-v5 --version v5
```

[V4 export](../../renders/ai-review-loop/ai-review-loop-v4.mp4) · [V4 snapshot](versions/v4/snapshot.json) · [V3 export](../../renders/ai-review-loop/ai-review-loop-v3.mp4) · [V3 snapshot](versions/v3/snapshot.json)
