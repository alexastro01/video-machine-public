# Pixel characters in a 3D world

For new videos, first read [the default motion and pixel style](motion-pixel-style.md), approved by Robert on 14 November 2026. This document preserves the earlier 3D-world workflow and its asset-specific lessons.

The latest 1500 v4 review supersedes the older centered captions, extreme angles and silent tools pause described below. Use `TudorImmersiveWorld.tsx` for this revision. Generated pixel backgrounds supply the cottage, lane, market, square and barber's room; characters, floor shadows, straw, sparks and ankle stocks remain in a transparent 3D stage. Asset paths and exact built-in image-tool prompts are in `tudor-assets-v4.json`.

Use scene-matched muted wipe colours. The lighter and matchbox are separate generated illustrations, crossed out and aligned to their spoken phrases through `storyItems` in the episode manifest. Keep modern illustrations separate from physical Tudor props.

Keep the camera nearly frontal and orthographic so flat sprites retain their proportions. Place the full character within the environment rather than above a large empty floor. Both current action sheets have four poses. Reuse their measured bounds and align each pose's center and foot pivot in the renderer. Keep faces sharp; this revision has no depth blur.

Captions occupy the lower band, about 70% down the frame, with a small move to 76% during the eating shot to keep the bowl visible. They stay above platform controls. The medical narration continues through the germ, future-anaesthetic and reaction shots. A quiet beat must retain audible sound and a visible action.

This is the active direction from Robert's 9 November 2026 brief. The supplied image is a reference for compact RPG character proportions, visible square pixels and readable poses. It does not supply animation or camera measurements. Keep Miko original rather than copying a named character from the reference.

The later November review in `../learnings.md` overrides the older camera, caption and Foley defaults below. The active 1500 v2 renderer is `TudorReviewWorld.tsx`: 2–4-second shots, snap zooms, short whip transitions and voxel wipes. Center captions in 1–2-word chunks, white with a black outline and selective gold/red words. Use digits and no caption box or top banner. Leave the quiet shot caption-free.

`miko-tudor-actions.png` adds eight action poses, mapped in `miko-tudor-actions.json` under `channel/`. Miko wakes, shivers, strikes flint, speaks, eats, sits in stocks, clutches his hand and braces for treatment. Keep his scarf more saturated than the surrounding world. `Sprite.tsx` provides the scarf treatment and muted supporting characters. Use the original RPG sheet for the standing and walk poses.

The review renderer adds low golden-hour keys, cool fill, rim accents, drifting dust, light shafts, pale glowing emitters and depth-based shallow focus on close-ups. Keep faces above the center caption band. The medical beat has a two-second inserted narration pause, followed by a red reaction shot. Use a closing line that completes the opening when replayed. Every cut and visible impact gets a timed sound cue.

## Character asset

`public/pixel/miko-rpg-atlas.png` is the active rebuilt artwork after Robert asked for cleaner pixel faces and outlines. `miko-atlas.png` retains the original artwork, and `miko-clean-atlas.png` retains the intermediate cleanup. It has eight poses in a four-by-two arrangement: idle, three walk poses, point, think, surprise and reach. Miko has dark navy hair and trousers, brown skin, a teal jacket and a coral scarf. The digital copy uses the same sheet with a cool material tint. Nova's older illustrated rig remains available; a pixel Nova sheet has not been made.

The bitmap is 1774×887. Its generated cell boundaries are fractional, so `scripts/sprite-bounds.ts` measures integer origins and the largest opaque connected character in each cell. It writes the selected atlas metadata JSON without changing the image. The renderer uses common crop dimensions, nearest filtering, no mipmaps and an alpha cutoff of 0.65. Low-opacity speckles outside the silhouettes are discarded.

The selected artwork prompt is saved in `channel/pixel-sprite-rpg-prompt.txt`; earlier prompts are retained. The supplied style image is saved in `channel/references/pixel-character-style.jpg`. Reuse the saved character as an image reference when adding poses or cast members. Check outfit, face, scale and foot baseline across the sheet before using it.

## World and camera

Use actual Three.js geometry for the floor, walls, furniture and props. Characters are upright flat planes with alpha-tested depth materials, so their silhouettes cast shadows into the world. Keep characters facing the camera horizontally. Use the same crop and world height across poses.

The shared voxel kit uses dark blue outlines, teal equipment, muted coral objects, cream trim and amber highlights. A warm directional key and cool hemisphere fill produce blue shadow areas. Geometry receives real shadows. Keep the character face clear of consoles, props and captions.

The world renders at 540×960 for portrait and scales exactly 2× to 1080×1920 with nearest sampling. Geometry edges use solid dark ink, with a 2048-pixel shadow map. Lossless PNG render frames and high-quality H.264 delivery preserve thin contours. Set BT.709 explicitly when rendering to avoid a second color-conversion encode. The original v1 used a coarser 360×640 world. Captions render at delivery resolution. This combines crisp text with a coarse pixel world. The outer wrapper scales the complete low-resolution canvas; changing the canvas container size alone does not scale its drawing surface.

Camera travel eases over 1.25 seconds between stage positions. Holds have slow sine-driven drift. Each scene can declare `focus` cues with a target, a narration anchor, a duration and a zoom strength. Preparation aligns the cue to the selected voice recording. The camera eases toward the subject while its materials brighten, holds for the spoken detail, then releases. Focus is delayed until stage travel finishes. Overlapping cues blend their camera target rather than snapping between objects. All positions, poses, scan lights and particles depend on Remotion frame time. No animation depends on wall-clock time.

## Production checks

Use the `pixel3d` renderer and `pixelArt: "rpg"` in the episode manifest. `pixelArt: "v1"` keeps the earlier sheet available. Reuse `PixelSprite`, the voxel props and `worldState`; add sets and actions when a story needs them. The existing seven stations support this laboratory story, not every possible subject.

Do not wrap the scene in an extra Suspense boundary inside `ThreeCanvas`. The canvas's own loading boundary must hold rendering until the sprite texture is ready. An inner boundary caused black standalone stills during calibration.

Render a short calibration clip, inspect a frame from every station, and check the final encoded movie. Check the left and right silhouettes at portrait size, directional-light targets during travel, shadow cutouts, pose changes and the final caption. Use a matching cutout depth material for every pose. Keep narration captions as the only overlay.

## Opening and replay

The v3 brain-upload hook opens close to Miko and his digital copy, with a pixel-transfer arc already in progress. A short lens push starts immediately, followed by a pull back into the laboratory. Preserve readable faces when tightening the framing. Brightening a sprite must use its texture as the emissive map so the glow preserves facial contrast.

The first narration word starts on frame zero. The first two caption phrases are larger and higher in the safe area, with no additional headline. A short impact and whoosh mark the opening; the score is ducked beneath the question. The ending uses a brief transmission flash to conceal a return to the opening framing. Its final camera position matches frame one, allowing the question to repeat without a fade to black.

Review the hook at normal speed and on mute. A more active opening is a creative choice, not evidence of improved retention. Check publication metrics before making performance claims.

Robert explicitly chose to keep pixel art after the close-up review. Prefer coherent flat shade ramps, clear pupils, a clean hair silhouette and solid outlines. Check a face close-up before rendering the complete film. Preserve costume and pose identity across the atlas. A new reaching pose may face the opposite direction from the previous sheet; check mirroring against the physical button.

The digital copy uses the sprite's luminance to drive a cyan material, preserving the dark hair and pupils. Directly multiplying warm skin by a blue tint produced an olive face. Keep the source texture as the emissive map and preserve its internal contrast when adding highlights.

## Tudor world

`TudorWorld.tsx` reuses the pixel protagonist, sprite lighting, shadow materials and shared block kit. Its dirt floor, straw, timber-and-plaster buildings, fire-making tools, food, ankle stocks and barber’s props are real 3D geometry. Four new supporting characters share one locally saved atlas, with pose IDs in `channel/tudor-cast.json`. Use `world: "tudor"` and `hook: "tudor-awakening"` for this scene layer. Keep period claims sourced and surgery implied. Read the episode sources for historical qualifications.


## Native resolution and explanatory graphics, November 2026

Robert flagged softness across the inventions bedroom, including the 3D set. Prefer native delivery-resolution worlds when a low-resolution render makes geometry or lighting look soft. The older 2× nearest-sampling setup above describes the original pixel-world implementation; it is not a requirement to enlarge all backgrounds or 3D video. Keep nearest sampling on intentional character pixels. Inspect geometric edges and shadows in the final encoded frame.

For long-form explanatory graphics, use a neutral sans serif, generous space, aligned labels and one dominant fact. The inventions v2 system uses local Inter Variable, Lucide generic SVG icons and canonical product logos. Keep the existing narration captions readable below the centre. Follow the legibility and hierarchy principles in Apple’s Human Interface Guidelines without filling the film with app controls. See `episodes/inventions-since-2000/VISUAL-REVISION-V2.md` for source links, dimensions and matte settings.
