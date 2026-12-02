# UK opening renderer comparison

This experiment preserves the first 10 seconds of UK v2: the pilot sees the
runway disappear, then the picture cuts to Ireland and the start of Calais.
It changes the rendering container, not the edit or art direction.

The picture and captions use the supported **hosted** import level. Hyperframes
owns the clock and waits for each Three.js canvas to finish before capture.
The original mix is a **media** import on a normal editable audio track. There
is no rendered video inside the picture clip.

The runtime, layout, audio and caption contrast checks pass with zero errors.
The retained warnings are React Three Fiber's Three.Clock deprecation and a
short closing line warning for “CALAIS NOW”. That line is mid-story: the test
ends at 10 seconds, while the complete episode continues.

The initial adapter measured transformed canvas bounds and cropped the pilot
and map. Fixed canvas dimensions and offset-size measurement restore the
original camera framing. This was an adapter defect, not a problem in the
source video. Full-resolution matching stills now show the same framing.

Reviewed the beat sheet, phone sheet and paired full-resolution cockpit and
Ireland frames. Miko, the runway, readable lower captions, falling blocks and
the island remain visible. The runway close-up remains the weakest inherited
shot: midway through the disappearance it reads as scattered cubes. A future
creative revision could preserve more runway markings during that moment.
This comparison deliberately keeps it intact.

The final MP4 is 1080×1920 at 30 fps, exactly 300 frames and 10.000 seconds,
with H.264/BT.709 picture and AAC audio. It decodes without errors. Hyperframes
reported 11.1 seconds for the render pipeline; the full CLI invocation took
12.587 seconds. This is not a speed comparison: the Remotion reference was an
existing export, not a fresh timed render.

The whole-clip comparison passes across all 300 frames: mean SSIM 0.9947,
5th percentile 0.9885 and minimum 0.9636. All three cuts match at 2.867, 5.733
and 9.233 seconds; no missing-content spans were detected. Inspected the
decoded comparison's four worst moments, including the runway breakup and
Calais entrance. The result preserves the original rather than improving its
visual quality. Detailed output is in `renders/hyperframes-comparison/diff/`.
The delivered side-by-side is `renders/hyperframes-comparison/comparison.mp4`,
with Remotion on the left and Hyperframes on the right. The CLI's `--range`
scopes its scores but not its side-by-side export, so the delivered comparison
was trimmed to exactly the tested 10 seconds.

Sound is measured, not heard: -13.67 LUFS integrated, -1.02 dBTP, and no silence
of at least 0.5 seconds below -45 dB. No new voice, music or image generations
were needed. The active UK export's SHA-256 still matches its original value.

Repository lint and TypeScript checks pass. React Doctor's full scan includes
archival engine snapshots and the generated vendor bundle. Its experiment
warnings flag synchronous React updates, changing context values and UUID
generation in bundled Three.js. Synchronous updates and a new clock context
per seek are intentional for frame capture; the vendor UUID is not a security
token. No production refactor was made to address archival findings.
