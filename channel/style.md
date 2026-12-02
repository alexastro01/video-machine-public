# Norbert Explains story and production notes

Robert chose OK message v3 as the reference for new Norbert Explains videos on 14 November 2026. Use its [motion graphics and pixel-character direction](motion-pixel-style.md). The illustrated and 3D-world settings below belong to earlier episodes or requested alternatives.

For reference-led art direction, read [reference-review.md](reference-review.md). Start with a calibration clip and measured comparisons before changing the shared style.

Read `../learnings.md` for the latest review rules. They supersede the older slow camera, boxed captions and sparse-Foley guidance in this document. The channel is @norbertexplains; current shorts target 40–50 seconds, vertical 9:16.

## Story

For a fictional what-if, tell one story around one impossible rule. Establish the rule, show a useful consequence, introduce a cost or surprise, then resolve it through a character choice. Use ordinary places and tangible actions. For a factual explainer, open on something the viewer can see or hear and follow it through to the answer. [Norbert scripting examples](motion-pixel-style.md#scripting-and-hooks)

Miko is curious and impulsive. Nova is observant and patient. Both use the same drawing rig, with different colors. Keep those proportions, outfits and personalities consistent between episodes unless the story calls for a deliberate change.

The pilot's moving shadow is fictional. Future episodes that include real scientific or historical claims need a source list beside the script. Keep real facts distinguishable from the invented premise.

## Picture

Use the current [motion and pixel style guide](motion-pixel-style.md) for new videos. [Pixel-style.md](pixel-style.md) documents the earlier 3D-world workflow. Three.js and Blender remain useful when physical depth explains the subject.

Use warm paper, dark blue outlines, muted teal, rust, mustard and lilac. Fraunces is the headline face; DM Sans is for labels and captions. Fonts are local so rendering needs no font service.

Characters have large expressive heads, compact bodies, simple clothing and a scarf that follows movement. Feet anchor the rig. Use a few readable poses and clear silhouettes. Avoid adding detail that disappears at phone size.

Settings are stage-like illustrations with enough detail to identify the location. Keep the face and hands readable against them. Compose for one action at a time. Keep captions away from faces, hands and the decisive prop. Use on-screen text only for narration captions or a story-essential detail. Keep branding, chapter labels, title/end cards, decorative callouts, footers and progress bars out of the film. See `../LESSONS.md` for the standing preferences.

The main format is 9:16 at 1080×1920. An optional landscape version is 1920×1080. The portrait composition has its own framing and safe areas. Inspect each requested format; a successful landscape frame does not establish that the portrait frame works.

## Motion review

Use the traditional animation principles discussed by John Lasseter as concrete review questions:

- Does the action have a readable preparation, action and settle?
- Does the character's pose establish the intent before movement starts?
- Do hands and heads follow arcs rather than abrupt position changes?
- Does the scarf follow the body instead of moving as a separate rigid shape?
- Are pauses long enough to understand the reaction?
- Do feet stay close to the ground during a walk?
- Does squash or stretch preserve the character's apparent volume?
- Does the camera help reveal the action?
- Does each frame have a clear focal point?

The pilot uses the shadow's earlier action as anticipation. Ordinary episodes set `shadowLeadSeconds` to zero. All movement is a pure function of the frame. CSS animations, wall-clock timers and unseeded randomness do not belong in the render.

## Voice and sound

Use the narrator in `profile.json` for future shorts unless the user changes it. On 14 November 2026, Robert selected Kai's teenage-boy voice from the OK message comparison as the default. Preserve existing episodes' saved recordings. Choose long-form narration per project. Start with about 110–125 spoken words for a minute, then measure the generated recording. Use sparse delivery tags. Remove those tags from captions.

The recurring witch and her Jessica voice were approved by Robert on 11 November 2026. Reuse her design and the voice settings in `cast.json`. Her delivery is young, playful and energetic, with natural phrasing. Avoid stretched syllables and pauses that separate a connective phrase from the sentence it introduces.

Prepare narration at -16 LUFS, with a peak target of -1.5 dBTP. Retiming is limited to 20%; rewrite or regenerate if the recording needs more. The music stays well below the narrator. Foley should mark a few visible actions rather than every cut.

Import the transcription for the exact audio take selected. Word timings drive scene anchors and captions. Keep provider IDs and reported costs; signed download links are temporary and do not belong in project files.

## Review evidence

Render a storyboard before the final export. Watch short clips around fast actions, turns and transitions; stills cannot establish that motion is smooth. Check the final duration, video and audio streams, caption ending, audio peaks and several frames across the exported file. Record concrete findings and fixes in the episode review. An agent review does not imply that the user has approved the film.
