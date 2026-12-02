# “OK.” teenage-boy voice comparison

This episode reuses the motion graphics, pixel characters, script, score and sound effects from `ok-message-motion`. Its narrator is Kai, the younger male voice previously used for Norbert. Jessica's imagined annoyed “Okay” stays in both versions.

The selected local source is `source-narrator-take-1.mp3`. `voice-provenance.json` records all four generated alternatives and their reported total cost of US$0.326. On 14 November 2026, Robert approved this narrator for the episode and as the default for future shorts. The selection is recorded in that provenance file and in `channel/profile.json`.

The native edit is 32.033 seconds. Its own transcript, recorded pauses and word timings drive the captions and animation. At the requested 1.2× speed, the comparison is 26.700 seconds, 1080×1920 at 60fps. Pitch is preserved by FFmpeg's `atempo` filter.

```sh
npm run media:prepare -- ok-message-motion-teen
python3 scripts/ok-voice-speed.py
npm run check -- ok-message-motion-teen
node --import tsx scripts/render-ok-voice.ts teen --name=ok-message-teen-boy-voice-1p2x-new
```

`OKTeen1p2x` is the speed comparison's Remotion Studio composition. The scene receives its intended source frame directly so the shorter output composition cannot clamp it before the payoff. The earlier teenage v1 export failed this ending check and is excluded from delivery.

The motion review corrects the email's path, smooths the colour changes and synchronises the keyboard press, ripple and click with fingertip contact. These timing constants live in `motion-plan.json`. The earlier v2 export and its source snapshot remain available for comparison.

The polished export is [ok-message-teen-boy-voice-1p2x-v3.mp4](/Users/robert/Documents/ChatGPT/video-machine/renders/ok-message-motion/ok-message-teen-boy-voice-1p2x-v3.mp4). The [motion review](/Users/robert/Documents/ChatGPT/video-machine/episodes/ok-message-motion-teen/motion-review.md) records findings, corrections and remaining creative opportunities. `delivery-teen-1p2x-v3-check.json` records the complete frame scan, metadata and independent final-audio transcription of all 75 words.
