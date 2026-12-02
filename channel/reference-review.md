# Lessons for reference studies

The supplied tutorial describes a hybrid style: flat characters in a lit 3D world, outlined geometry, warm highlights, cool shadows and camera moves between moments. The original shadow pilot uses illustrated SVG sets. The brain-upload episode now implements the hybrid direction in Three.js with pixel sprites. Its supplied character image establishes a visual target; it cannot establish camera speed or motion quality. See `pixel-style.md` for the implementation and calibration fixes.

## Before matching a style

Work from actual clips. A transcript, thumbnail or description cannot establish camera speed, character proportions or shadow behavior. Write a short target brief, then render a 5–10 second calibration clip with the intended character, set, lighting and camera move. Compare it with the reference before producing an episode.

Measure the reference and the calibration clip with the same tools and settings. Save contact sheets, measured values and comparison notes. Keep observations separate from assumptions.

```sh
npm run analyze -- /path/to/reference.mp4 --dense
npm run analyze -- /path/to/calibration.mp4 --dense
```

The analyzer records per-frame luma, saturation and frame differences through FFmpeg signalstats. Dense sheets keep consecutive source frames, grouped into roughly two-second images. These measurements describe the pixels after resizing; they do not grade the film or identify camera motion by themselves.

Use the sheets to find moments worth inspecting. Check full-resolution frames and short motion clips for fine outlines, lighting and facial movement.

## Validate the measuring tool

The tutorial's first camera estimate missed slow pushes. Its first character notes also got the head shape wrong. Treat a metric as a claim to test. Check a camera estimator against known still, pan and zoom clips before trusting its output. Low frame differences can come from slow motion; a large difference can come from a cut, lighting change or character action.

For proportion and color comparisons, use the same frame crop, resolution and color conversion. Inspect several poses and lighting conditions. Record how many frames were measured. Do not turn a few frames into a universal style rule.

## Production decisions

Open with a clear hook, escalate the situation and deliver a payoff. Match speaking speed to the particular format; the transcript's fast delivery is a reference observation, not a default for every story. Verify factual claims before narration and check that the transcript comes from the intended language track.

Review color, outlines, light, shadows, textures, character shape, depth, framing, motion and sound separately. A final combined render can expose interactions that isolated previews miss, such as blur weakening outlines.

Render at delivery resolution after approving the calibration and motion preview. Keep the character model, materials, motion functions and style decisions reusable. Record each demonstrated fix in the shared guide.

If parallel agent work is requested for a later production, assign file ownership or isolated worktrees before edits.
