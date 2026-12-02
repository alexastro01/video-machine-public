# Import levels and limits

| Part | Level | What can be edited |
| --- | --- | --- |
| UK picture, camera, particles and Miko | Hosted | Clip timing in Hyperframes; scene parameters and geometry in the original React/Three.js source |
| Narration captions | Hosted | Visibility in Variables; words and animation in the existing caption data and component |
| Existing mixed audio | Media | Track placement, trimming and gain; the original stems remain in the main engine |
| Local sprites, backgrounds and font | Media assets | Replace the files and rebuild; their pixels are not editable scene objects |

The picture uses the documented `hf-seek` adapter protocol. A small build alias
supplies `useCurrentFrame`, `useVideoConfig`, `staticFile`, `AbsoluteFill` and
`Img`; it does not run Remotion's renderer or embed its MP4. The existing
Three.js scene and caption components receive the frame derived from
Hyperframes time.

The Three.js adapter fixes each canvas at the original 540×960 internal
resolution, keeps nearest-neighbour 2× presentation, disables the automatic
render loop and waits for GPU completion on every seek. Geometry remains a
function of frame time, including backward and out-of-order seeks. Asset
decoding and the first complete frame are registered in `__hf.buildReady`.

The adapter only implements the APIs used by this episode's picture. It is
not a general Remotion replacement. A new picture component using another
Remotion API needs an explicit adapter or a native Hyperframes implementation.

No narration or sound timing was translated. A 10-second PCM extract of the
existing final mix is the only audio source. No new image generation,
color treatment or font substitution was introduced.

All cuts and captions remain inside one hosted clip. Hyperframes can move or
trim that clip, but cannot independently edit each internal shot or caption
word in its timeline. A native HTML scene per shot would be needed for that.

The visual comparison preserves existing creative weaknesses. Matching the
original is evidence of compatibility, not evidence of better art direction.
