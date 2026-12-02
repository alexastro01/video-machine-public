# Video production learnings

Use the [lesson index](LESSONS.md#find-a-production-lesson) to find notes for the decision you’re making. The OK v3, Miko and teenage-narrator defaults belong to [Norbert Explains](channel/motion-pixel-style.md). Use [Alex Astro](channel/developer/style.md) for the developer cast, voices and reference cuts. Apply an individual episode’s timing or music choice to another video when its brief calls for it.

## Route-first diagram motion, 22 November 2026

Robert singled out the bypass animation in The Agile Monkeys’ *Meat Proxy* reel. The route starts drawing at 35.23 seconds and takes about 0.30 seconds to appear. The packet leaves at about 35.57 seconds, covers nearly half its horizontal distance in the middle 0.20 seconds and settles at 36.57 seconds. Leave that order intact when using the reference for a diagram handoff. [Original reel](https://www.instagram.com/reel/DgAvOBERqkj/) · [Reusable animation lesson](LESSONS.md#draw-the-route-before-moving-the-packet)

## Alex Astro pixel-art pacing, 21 November 2026

Robert called the pacing of the 32-second *CS Enrollment* cut “perfect.” Both echoes still play. Alex starts “BUT WHY?!” 0.12 seconds after the second echo ends, 0.72 seconds earlier than in the opening preview. [Full cut](renders/alex-astro-cs-enrollment/cs-enrollment-full-v1.mp4)

In his CapCut edit, Robert used the same “Fahhhh” pickup on the first empty-hall echo and on “works” just before the trophy. The second hit recalls the opening joke. The Vine boom starts just after “I’m between jobs” and carries into the quest board. The study-group exchange gets six seconds with its original door slams and dialogue. For another Alex Astro comedy beat, use this cut as a reference for where to start a reaction, where to bring one back, and when to let a line land on its own. [Six timed cues](episodes/alex-astro-cs-enrollment/review.md#roberts-capcut-sound-edit) · [Robert’s meme sound effects](</Users/robert/Downloads/meme sound effects/>)

In the posted *Job Market* cut, the talking portraits follow Alex and Opus through the first 6.4 seconds and drop out when the castle appears. Robert wants the animation rhythm he liked at the gate to carry through the ending. For the next pixel-art short, plan gestures, reactions and speaking portraits for the later exchanges when laying out the opening. [Posted cut and feedback](episodes/alex-astro-job-market-hell/review.md#feedback-after-posting)

## Alex Astro field captions, 21 November 2026

Robert chose pixel characters with field captions as the channel identity after comparing the two Instagram RPG openings. He wanted fewer permanent HUD elements, larger readable type and all four characters on the dry road. Use full-color portraits occasionally for dialogue that benefits from a close-up. [Episode brief](episodes/alex-astro-instagram-algorithm-rpg/brief.md)


## Alex Astro dialogue and effects, 21 November 2026

Robert liked the synchronization of the Claude Code reel’s voice, captions, effects and animation, and asked to carry that timing into the Instagram RPG. Align captions to the final selected performance, place each impact on the frame of contact, then check the delivered file at phone size. In the RPG, a word onset moves the speaker, the last rhyme pops and its visual consequence has its own sound. [Claude Code review](episodes/alex-astro-how-claude-code-works/review.md) · [Instagram RPG brief](episodes/alex-astro-instagram-algorithm-rpg/brief.md)

## Alex Astro Explainer references, 20 November 2026

Robert selected three @speedy_devv Reels for the Explainer style. The GitHub push shows how to follow one request through a system. The 4 GB laptop turns a frozen browser into a question about where a tab went. The Mac vs. PC race makes the cost of moving one document visible. Each study is saved with the full source video and a reviewed REA breakdown. [Explainer reference collection](channel/developer/references/explainer/README.md)

## Alex Astro on Instagram, 20 November 2026

About two thirds of viewers were still watching *You’re Absolutely Right!* at three seconds, when Opus has fixed line 12 and agreed with Alex. About one third were still watching *Three Design Mistakes* at the same point, when Alex is midway through the $1,000 Claude setup. Both received about 86% of their views from the Reels tab. View counts and post ages are unknown. For the next design reel, test the paywall from the last tip as the opening picture. Give viewers two seconds to find the purchase button, then show what changes when the rating badge goes away and the button gets darker. [Sketch retention](episodes/absolutely-right/review.md#instagram-retention-shared-20-november-2026) · [Design reel retention](episodes/alex-astro-ai-slop-three-fixes/review.md#instagram-retention-shared-20-november-2026)

## Alex Astro sketch openings, 19 November 2026

Kallaway puts a red dot on the path a viewer expects, then draws a branch as his example turns. Adilet shows a folder at 0:04.50 and opens it around 0:30, when its 221 files explain the work behind one prompt. For a sketch like *Human in the Loop*, try giving Alex one visible reason to expect a good outcome. Bring that object back when the joke changes what it means. [Two-reel study and source frames](channel/developer/references/kallaway-adilet-hook-study.md)

## Reaction memes, 19 November 2026

Robert wants us to search Google for reaction memes when a scene calls for one. Search for the expression that fits the moment, such as `IShowSpeed disbelief reaction` when a confident fix fails or `trying not to laugh reaction GIF` when someone has to keep a straight face. Use the still, GIF or clip in the video if it makes the moment funnier or captures what the character is feeling. Let viewers see what prompted the reaction before cutting to it.

## Alex Astro technical explainers, 19 November 2026

The GitHub reel previews four actions in 3.2 seconds, spends 74 seconds following one push, then replays the four familiar diagrams in 7.1 seconds. In the storage shot, three green checks arrive six source frames apart. After the third, the proposed commit becomes the branch’s current hash. For Alex Astro, carry one named change through the interface, give its deciding step time to read and reuse the diagram when a later problem depends on it. [GitHub pacing study, source frames and motion excerpts](channel/developer/references/github-under-the-hood-study.md)

## Reels Robert stayed for, 18 November 2026

Robert liked Mayu’s soft voice and the way her captions appear word by word. He picked Remon and Anthony for their steady delivery of useful information. [Reel study with Mayu’s caption sequence and passages for tapping along](channel/references/2026-11-18-reel-study.md)

## Character bounce on spoken words, 18 November 2026

In “Why does your phone get hot?”, Mayu bobs twice on “Feel that?” Her face and shoulders rise together at 34.40 s for “Feel.” At 34.60 s she resets for “that,” rises again and settles at 34.87 s. The desk stays still. [Source clip](</Users/robert/Documents/ChatGPT/job -hunting/job-scout/data/browser-runs/2026-11-15-antijobboard/why does your phone get hot no engine, nothing moves… (˶ᵔ ᵕ ᵔ˶)your phones chip is basically a .mp4>)

To reuse it, start one vertical bounce on the speaking character at each word’s start time in the selected voice take. Use a half-sine curve. At 30 fps, the character rises about 11 px in four frames and returns to rest in four more. That’s about 16 px of lift at 1080×1920, with the same 0.27 s duration as the 720×1280 source. If the next word arrives early, restart the bounce from rest on that frame. Hold the offset at zero through pauses.

## Alex Astro pacing and avatar animation, 18 November 2026

The anime profile picture reference uses 28 main layouts in 82.53 seconds, with a median of 2.8 seconds per layout. Its two agent cards process five avatars in about 2.5 seconds. Each avatar gets two readings before a verdict appears. The AtCoder chart takes 0.5 seconds to count to 8× and holds the result for about 2.7 seconds while the captions advance.

For Alex Astro comparisons, keep the test and the cast in place as the inputs change. Show the evidence, land the result, then give the character a reaction. The source’s late profile swap shows how a quick flip can reveal a new state without moving the speaker or captions. [Timecoded study and source frames](channel/developer/references/anime-pfp-study.md)

## Procrastination editorial review, 15 November 2026

Robert requested a review of animations, pacing, message, hook and viewer reward in `start-the-task` V2. The audit and proposed replacement are saved in `episodes/start-the-task/editorial-review-v2.md` and `editorial-recut-proposal.md`. The proposed cut is not generated or user-approved.

- Technical verification is one gate. Caption completeness, frame coverage, source headroom and many motion cues do not establish good storytelling. Review the opening conflict, progress and final reward before calling an edit finished.
- A button or label appearing is not the same as performing the promised action. V2 showed an OPEN FILE cue at 6.9s but did not open the folder until 15.28s. For this story, show the first useful action during the early body and put the research explanation after a visible result.
- Preserve progress across representations. V2 completed a sentence around 17.44s, returned to an empty page at 22.38s and typed it again from 23.54s. A diagram-to-world transition must carry the completed work forward rather than restart the example.
- Inspect both sides of every animation handoff. V2's actor jumped from seated in front of the desk to standing behind it at 24.96s. Safe source margins do not prevent a position, scale or pose discontinuity in the composite.
- A finite action needs a useful hold and a recovery. The facepalm finished at 3.88s and held until 6.9s; counting it as continuing character animation concealed a long frozen reaction.
- Contact feedback must be visible. A blue click ring on the same blue folder had no useful contrast, and the folder response waited about 0.36s after contact.
- Judge the reward at phone size. Shrinking the completed sentence while repeating instructions makes the result harder to register. Establish the coffee count in the hook if the ending refers to three cups. End on useful progress and a prepared callback.
- These are editorial findings about this cut. Its audience retention has not been measured, and no improvement from the proposed recut has been demonstrated.

## Default visual style approved, 14 November 2026

Robert said he really liked the polished OK message video and requested this style as the default from now on. Use clean motion graphics with crisp pixel-art characters for new videos. The primary guide is `channel/motion-pixel-style.md`; the reference is `renders/ok-message-motion/ok-message-teen-boy-voice-1p2x-v3.mp4`. Reuse the readable UI, typography, restrained accents, shared-object transitions, timed sound and character reactions. Use Remotion for the edit, with Blender or Three.js where physical depth serves the explanation. Preserve earlier films and their saved assets. This approval concerns the visual style and selected v3 video; it does not make every future video use the OK script or its 1.2× rate.

## Default shorts voice approved, 14 November 2026

Robert selected the teenage-boy narrator in `ok-message-motion-teen` for this video and requested it as the default for future shorts. Use ElevenLabs Kai - Energetic Anime Hero, voice ID `S0ypc51SmsvcKXTWvjqJ`, model `eleven_v4`, with youthful conversational delivery. `channel/profile.json` is the source of the default. Preserve existing episodes' saved audio and choose long-form narration per project. Keep Jessica for the imagined annoyed “Okay” and for the recurring witch where appropriate. The 1.2× rate remains this episode's requested speed, not a new automatic speed rule for future videos.

## Motion graphics review findings, 14 November 2026

- For the OK short's UI style, use easing, restrained colour, readable typography, soft card shadows and a clear order of actions as the visual polish. Keep the message recognisable throughout its movement and leave pixel faces sharp.
- A graphic travelling along a displayed route must use that route's geometry. The email icon and its dashed line originally used different curves; the review made the icon follow the cubic path.
- An impact should trigger its feedback. The keyboard click, key press and expanding ring now occur when the pointer reaches the key, on the spoken “finger.” Check the approach, contact and settle separately, including after a speed change.
- Interpolate changes in the imagined tone, icon emphasis and message colour over brief intervals. Threshold-based colour swaps made these otherwise smooth movements snap.
- Apply interactive UI guidance to a film with care. Response delays, hover handling and interruptibility concern live interfaces; explanatory travel can take longer when viewers need to follow it. Keep offline video animation deterministic from frame numbers.
- For future films, plan more scene-specific listening, reconsideration and relief actions. Carry an explanatory object through a layout change when its path helps connect the ideas. A return to the opening setting does not establish a frame-identical loop; plan the closing action separately if an exact loop is required.

## OK message: motion graphics and pixel characters, 14 November 2026

Robert asked what the black sphere represented in the initial sample, then requested a full version in the chat intro's motion-graphics style. He clarified the final mix as motion graphics plus pixel-art characters. For this episode, keep the animated chat, typography and diagrams as the main visual language; use pixel characters for reactions and the sender reveal. Keep the first sample as its own file.

Keep a visual metaphor recognisable as it changes. The large glossy sphere obscured its origin as a full stop. In this version, “OK.” stays readable while its bubble moves through the explanation. This is a direction for the OK episode, not a change to every existing film's style.

Production finding: a transcript can contain a word even when its start timestamp is late or its duration is zero. The first full edit trimmed the starts of “Text” and “So” despite including both words in captions. Cut dialogue within measured recorded pauses, preserve the surrounding audio, and independently transcribe the mixed result. The corrected mix matched all 75 intended words. Also inspect section boundaries for single-frame white flashes when one graphic disappears before the next becomes visible.

Read this together with `LESSONS.md` before every episode. The November review below supersedes older camera, caption, lighting and sound guidance where they conflict. Apply it first to the current `survive-1500` revision. Robert corrected the earlier pasted next-video instruction to apply to the 1500 revision. On 9 November he separately requested the UK-disappearance episode as the next video.

For new scripts, apply the planning checks under [Channel review: hooks, pacing and punchlines, 13 November 2026](#channel-review-hooks-pacing-and-punchlines-13-november-2026). Treat the performance explanations there as working hypotheses.

## Production finding: native character animation in a 3D set

For UK v4, Robert requested the generated Miko reaction in the cockpit while keeping the approved v3 map and runway zoom. Preserve those scenery files and camera settings when testing character motion.

- Keep the original generated GIF and provenance. Package its decoded transparent frames as a local atlas and select frames from Remotion time. Browser GIF playback can drift when rendering or seeking out of order.
- Use one common crop and a fixed horizontal body pivot. A moving scarf changes the silhouette bounds; recentering each frame would make the whole character slide. Align the foot baseline separately.
- Preserve the source cadence. This asset has 12 frames at 100 ms each, so every source frame lasts three frames in the 30fps export. No interpolated frames were added.
- Time one reaction to the action, then hold a useful pose. Avoid cycling panic every 1.2 seconds. Let the closer settle to the exact opening sprite before the world resets; do not drive the face with a camera clock that rewinds for the loop.
- Store asset, size and cue timing in the episode manifest, and preserve them when preparing media again. Check the face, scarf, controls and loop in the actual shot. Generated head and face variations remain an asset limitation, even when the body is anchored.

These are production findings from this integration, not recorded user approval of the v4 export.

## UK v5: GIF actions across the story

Robert requested GIF animation for Miko in the remaining scenes while preserving the approved map and runway zoom. The cockpit keeps its v4 GIF; four new native GIFs supply the coast reaction, tunnel brace, trading-floor flinch and throne-room shrug. Their source files, references, prompts and provenance are saved separately, one action per GIF.

- Choose the action for the setting. The tunnel palm reaches toward the train; the trading character looks toward the coin; the throne reaction is a puzzled shrug. Store mirroring, position, height and timing in the episode manifest.
- Place feet against the actual background floor or platform. The first trading placement overlapped a filing cabinet; moving Miko to the clear floor on the right fixed the staging. Keep faces and gestures above the lower caption band and the main story prop readable.
- Keep flags and other explanatory illustrations clear of the character. V5 groups the 14 flags above the throne so the lower row does not cover Miko's face.
- Use each GIF as a finite action with a deliberate final hold. The 12 source frames play at 10fps, selected deterministically from the 30fps edit. Fixed body pivots and per-frame foot alignment prevent silhouette changes from shifting the whole sprite. The source still contains small shape variations.
- Preserve the original native GIF and a transparent GIF for reuse, alongside the render atlas. A GIF's decoded frames can be used on a lit 3D character plane without relying on browser playback timing.

These are production notes for v5. User approval of the completed export remains a separate event.

## England Blender calibration: 10 November 2026

Robert approved a ten-second cottage test before extending Blender work across the England episode. Keep the current full export and prepared audio intact. The test combines a modeled Eevee cottage, three native GIF actions and the existing captions, illustrations and audio mix.

- Build and save one reusable set with real window openings, timber framing, straw, a cold hearth, furniture and an exterior beyond the doorway. Keep furniture clear of the face and flint. The hearth stays unlit while the character is struggling to make fire.
- Keep the pixel character upright, with yaw toward the camera and a measured ground baseline. Bake GIF atlas selection into Blender frame numbers. Pack the three atlas images into the `.blend` so the scene can render without credentials or provider calls.
- Inspect stills before rendering the sequence. The first lighting pass had visible grain and greenish floor/shadow tones. Direct warm and cool lights, neutral plaster, warmer dirt, thinner atmosphere and 64 samples improved the test stills; screen-space fast GI was disabled.
- Adapt explanatory item placement to the new framing. The test's lighter and matches move higher to clear Miko's hair during the flint close-up. Keep the existing spoken timing and muted wipe palette.
- Check the final captions over the actual rendered hands. The flint close-up needed a 76% caption position to clear the tools; the other shots keep 70%. Use the shared caption component's optional position override for a specific staging need.
- State the world resolution separately from delivery size. This test renders the world at 540×960 and scales it exactly 2× with nearest sampling; captions render at 1080×1920.
- Measure process resident memory, elapsed render time and GPU counters separately. Mac GPU counters are system-wide, and reserved GPU address space is not the same as memory in use. Do not add process RSS to shared graphics-memory counters or present a small cottage test as a benchmark for a detailed city.

The accepted scope is the test, not approval of its finished appearance or the full Blender episode.

## Learnings from video reviews: Nov 2026

Channel: @norbertexplains. Short what-if videos about history, weird facts, science and tech. 3D pixel-art/voxel style, 40–50 seconds, vertical 9:16.

### Pacing and camera

- Never use one continuous shot. New shot or angle every 2–4 seconds; each beat gets its own location or angle: close-up, wide, top-down or low angle.
- Transitions are snap-zooms, whip-pans or object wipes, such as falling blocks, never slow pans.
- Hold one slow, quiet shot right before the ending payoff so the fast cuts around it hit harder.

### First 3 seconds

- Open mid-action on frame 1, such as eyes snapping open or blocks already crumbling. Never a still scene or title card.
- Voiceover starts at 0:00.
- No banner or static text at the top of the screen.

### Character

- One recurring voxel character with a red scarf acts out every beat instead of pointing at objects.
- Give his reactions close-ups; they are the strongest part.
- His red scarf is always the most saturated thing on screen.

### Show, don't tell

- Turn every fact into one visual scene or analogy, never a list of facts.
- Show scale with camera moves: a tiny object, then pull back to something huge.

### Captions

- One position: centre of screen. 1–2 words per chunk, popping in timed to the voice.
- Bold white text, heavy black outline, no dark box behind it.
- Colour the key word of each beat: gold or warm green for the subject, red for losses or danger.
- Write numbers as digits: 1500, not “fifteen hundred”.
- No captions during the quiet shot.

### Colour and lighting

- Golden hour, dawn or night. Never flat midday light.
- Two opposing main colours per scene, such as teal/orange or purple/gold; everything else muted.
- No muddy browns: push wood, straw and dirt warmer and brighter.
- Shift the colour grade with the mood: warm, then cold blue when things go wrong, red tint for danger.

### Eye candy

- Light shafts with floating dust, glow on anything that emits light, thin background fog for depth, rim light on the character, shallow focus on close-ups.
- Something always drifts in frame: embers, dust, sparks or falling blocks.
- Effects on big moments: screen shake on impacts, colour flash on pain, smoke or ember bursts.
- Test: any paused frame should work as a phone wallpaper.

### Sound

- A sound effect on every cut and every visual impact.
- Music fits the setting; voiceover energetic and clear.

### Ending and loop

- Last frame visually matches the first frame.
- Last spoken line runs straight into the first line so the video loops seamlessly.
- End on an on-screen comment prompt viewers can finish, such as “YES / NO / ONLY WITH...” or “COMMENT THE NEXT COUNTRY”, not a plain yes/no question.

### Implementation notes from the 1500 revision

- Keep faces above the fixed center caption band. Correct the camera framing when text covers a face.
- Inspect the beginning and end of a fast pullback. A midpoint still can miss a foreground prop crossing a supporting character's face.
- Insert quiet intervals into narration and shift its timestamps before preparing the edit. Save the finished version's prepared audio with its authoring snapshot.

### Follow-up review: scenery, framing and audio

- Generate scene-specific pixel-art environments when the simple 3D set feels empty. Use separate village, market, cottage and medical-room views that match the scene and camera.
- Check generated scenery against the action. A fire-making scene should not already have a roaring fire available in the background.
- Frame the whole vertical scene. Keep the character within the environment and avoid placing the action at the top above a large empty floor.
- Preserve sprite proportions. Prefer frontal and gentle three-quarter views; avoid steep top-down or extreme low angles that squash a flat character.
- Use a close-up when it reveals a reaction or a story detail. Keep enough setting visible to explain the action.
- Make each prop's meaning clear. The Shakespeare reference needs a direct visual; remove the ambiguous cube stack and cradle.
- The 35–37-second silent tools shot in v2 read as broken audio. Remove the inserted gap. A quieter beat should keep audible ambience or music and a visible character action.
- Generate important story items too, including magnified germs or a clearly unavailable modern anaesthetic. Suitable online assets are also allowed. Keep modern items visibly separate from the historical setting.
- Test character sheets in four-pose batches. The first comparison used nearly equal total pixel counts and gave each pose about twice the cell area. Inspect equal-size source crops and pose alignment before integration.

Robert's later caption correction overrides the centered-caption rule above: place captions between the middle and bottom, around the lower third, above platform controls. Keep faces, hands and the important story item clear.

### Follow-up review: transition colour and missing items

- Preserve a transition's movement when it works. Match its brightness and saturation to the adjacent scenes. The pale wipe around 00:19 in v3 felt too flashy against the village and market; use muted timber and teal tones instead.
- Give named, important objects a clear visual. The opening fire-making beat felt empty without the lighter and matches. Generate separate, readable pixel-art items and reveal each on its spoken phrase.
- Show unavailable modern items as crossed-out explanatory images, separate from physical props in the historical world. Keep them away from the character and captions.
- Robert liked the overall v3 result. Keep its scenery, character proportions, framing and pacing while making these local corrections.

### UK episode: deliberate pauses and story objects

- Robert's UK brief deliberately requests a quiet sea shot with low wind, no captions, no voiceover and no music. Give such pauses a named timeline interval and verify the ambience is audible. The earlier 1500 correction concerned a pause that looked and sounded broken.
- Production finding: use geographic source data for a story that depends on a national border. Generated scenery establishes the setting; the Ireland map must preserve the Republic and Donegal while Northern Ireland disappears.
- Production finding: inspect story objects at phone size. The first native train and £ coin were too plain; generate readable pixel-art items when that better conveys the subject, then animate their movement and breakup.

### UK v2 review: remove the empty sea hold

Robert reported 00:34–00:37 as blank again. The four-second sea image with only low wind still read as dead time. Remove that hold and keep narration, captions and the character moving into the closing cockpit. The corrected edit is 41 seconds with the same words and speaking pace.

This correction supersedes the earlier UK quiet-shot instruction above. Default to continuous narration and visible story action. A nearly static landscape plus faint ambience does not satisfy the earlier lesson about keeping a quieter beat active. Review the actual encoded interval and check for unintended narration gaps before delivery.

### UK scenery v3: improve the authored geometry

Robert found little visual difference in the renderer comparison and asked for a better Three.js runway and Ireland map, with the linked Three.js graphics skill pack as guidance.

- Establish a recognizable whole before breaking it. Runways need threshold markings, a centerline, edge lights and airport structures; scattered cubes alone lose the subject.
- Use continuous geographic surfaces for an island silhouette. Keep fracture geometry confined to the region that disappears, using the real border. Preserve the Republic and Donegal.
- Drive attached details from the same collapse field and transform as their support. Paint and lights must fall with the slab, and an assembled building must fall together.
- Follow a moving collapse edge when a fixed camera would leave most of the shot empty. Keep the remaining object and decisive action readable.
- Validate important meshes and the encoded motion. Check topology, source-footprint coverage, near/far views, fixed seeds, attachment, shoreline effects and replay.
- Production finding: random colors on long triangulated faces create streaks. Use shared geographic colors and coherent relief normals; keep foliage rooted within the land boundary and avoid regular grids of identical foam particles.

These sets are native Three.js geometry. The improvement comes from their construction, staging and lighting. The renderer comparison is a separate compatibility test.

### Confirmed preference: UK v3 map and runway zoom

Robert explicitly said he loves the new Ireland map and the runway zoom-in. Use these two shots from `renders/uk-disappears/uk-disappears-v3.mp4` as approved visual references for future videos.

- For future geographic scenes, reuse the map's continuous 3D land surface, readable silhouette, cliff depth and controlled breakup along the relevant border. Keep the geographic change clear at phone size.
- Reuse the runway shot's purposeful zoom-in and camera follow: move closer to the action, then track the changing edge while keeping the subject readable. Time this movement to the story beat and narration.
- Preserve enough surrounding context for viewers to understand what they are seeing. Apply the same attention-guiding camera approach to other important objects when the scene calls for it.

### Winning Tickets reference review: 10 November 2026

Robert supplied a reference clip for frame-by-frame review and said he was unsure about the Blender result. Blender remains optional when it serves the shot. The review is saved in `channel/winning-tickets-analysis.md`; all 1,898 reference frames were inspected in consecutive sheets, with a closer examination of the first 150 frames. These are production findings, not approval of a new video or a change to Miko's pixel-art design.

- Plan actions with visible consequences: place, move, uncover, remove, reach, fail, recover. A facial reaction, drifting dust and a camera push do not replace that sequence.
- Animate the movement between poses when it carries the story. In the England Blender test, the change at 2.7 seconds skips the rise from the floor to standing. Replacing one pose with another does not show that action.
- Coordinate the character's attention, hands, prop state, lighting and camera around the same event. Preserve object changes between gestures. Use separate controllable props and body parts, or an animation authored for the specific interaction, when whole-body GIFs cannot provide it.
- Review the period after a short GIF finishes. A held pose can give viewers time to read, but it needs a reason and a planned next action. Do not stretch one reaction across an entire shot by default.
- Distinguish action beats from cuts. The reference opening has several linked events in one setting. Keep the existing shot/angle guidance, and stage meaningful changes inside each shot instead of adding cuts or zooms merely to increase activity.
- Use camera moves to hand attention from the character to an acted-on prop, then to its important detail. A carried or moved object can connect scenes more clearly than an unrelated wipe.
- Use effects to explain the event: localized winner light, loser haze, contact marks, revealed surfaces. Keep effects within the scene's brightness range and avoid washing out the important detail.
- Animate secondary motion with a purpose, such as a box settling after a fall or a machine advancing the paper it prints. Atmosphere alone does not show progress in the story.
- Let explanation shots hold when needed. Sequential highlights on a stable diagram can carry new information without changing location. This does not reinstate the empty silent landscape hold rejected in earlier reviews.
- Validate a short action sequence in motion before investing in the full set. Renderer changes and added geometry can improve the setting while leaving character choreography unchanged.
- Keep the approved Ireland map and runway zoom as positive references. Their object changes and camera attention already support the story.
- Do not turn pixel-difference statistics into animation counts, camera speeds or quality ratios. Do not infer audience retention or production software from the reference alone.

### UK v6 rebuild: 10 November 2026

Robert supplied a revised UK story with fish and chips, Friday pints, the Premier League and a Dublin landing, replacing the Channel Tunnel, Calais and monarchy beats. He asked for a rebuild where useful and narration accelerated to about 1.2×. The old named exports remain available. This revision uses Three.js/Remotion, generated scene backgrounds and an articulated pixel character; Blender was not needed for these shots.

- Carry a character's problem across the story. The disappearing runway opens a question that the Dublin landing answers before the closing prompt.
- Use ordinary consequences as acted scenes: serve food, lose the garnish, lift the remaining fish; raise a pint, sip, stop the hand and cup together. Keep a visible subject and continuous narration in the sea setup.
- Use sourced numbers where they explain the scale. The BIS 2025 survey puts sterling fourth and UK trading desks at approximately 38% of global FX turnover. The 38% is a location share, not sterling's share. The shutdown and everyday consequences are the video's fictional premise.
- Apply the voice speed change with pitch-preserving time stretching, then derive scene cues and captions from that same selected take. This take uses about 1.197× for 44.4 seconds. Approximate shot timings in a written brief must yield to the actual spoken timing.
- Keep the character artwork recognizable while giving important props stable hand contacts. The v6 rig keeps the saved pilot head and uses separate torso, arm, hand and scarf controls. Cups move around their handle grip; the yoke's two grips drive the hands together. Treat this rig as a production implementation, not a user-approved replacement for the cast design.
- Place a vendor or seated character relative to the counter or table surface. Hide the legs where the furniture occludes them. Check the start, contact and end of a gesture at delivery size.
- Validate generated transparency over the actual set. The first fish asset had residual translucent white outside its outline. An image-generation edit supplied a clean cutout. A transparency request alone is not evidence that the delivered alpha is clean.
- Give each generated background a named scene context, working surface and clear area for moving characters and props. Save the source prompts and the selected local files.
- Match map fragmentation to the visible scale. The first whole-UK cell grid looked like tiny pillars; source-clipped larger fragments keep a continuous recognizable landmass before it falls. Preserve the existing Ireland close-up and runway construction.
- Frame the entire geographic subject before using a close-up. Keep the aircraft inside the portrait camera during the sea and holding-pattern shots.
- During a toast, separate the other glasses after contact so the main character's sip and reaction stay readable. Keep captions below the hands; the pub uses the lower 76% band.
- Reference viewing counts and explanations of retention remain hypotheses unless the relevant analytics are available. Save observed image timing separately from claims in a supplied review.
- Give each shot ownership of its camera projection. The first v6 full export reused a perspective camera when the Ireland shot requested orthographic projection, retaining a large zoom and hiding the following sea shot. Standalone stills did not reproduce the fault. Remount the picture by shot identity, reset perspective zoom, and verify an encoded sequence across the handoff. `scripts/uk-story-review.ts` checks that Ireland contains both sea and land and that the question shot contains a visible aircraft. It rejected the faulty export and passed the corrected calibration.

### UK v7 review: captions, football and sound

Robert liked the v6 video and requested matching captions, a better football and more sound effects, especially in the intro.

- Caption every spoken phrase, including the hook and loop. Fixed PILOT / RUNWAY / GONE labels and a closing prompt must not replace words the audience is hearing. Reveal the second word in a two-word chunk at its own spoken timestamp. Export the SRT from the same caption states as the burned-in version.
- A football needs black panels on a continuous spherical shell. The v6 boxes looked like protruding pegs. Use flush pentagons and hexagons, preserve its location across camera cuts, and derive roll from distance travelled. A stop must hold the current angle rather than multiply the rotation back toward zero.
- Give the intro several distinct sound events tied to visible actions: opening hit, cockpit caution, relay clicks, camera rush, runway fracture and a final drop. Add recognizable cues for the plate, pint toast, sip stop, market power-down and stadium. Duck effects under speech.
- Check an effect through its complete duration. The older cue envelope became zero after the first quarter, which made the track too weak. Review stem levels as well as the final mix.
- Robert supplied the Pixel Art Atlas dataset. It is recorded in `channel/asset-sources.md` for small props and background tiles. Inspect selected 16×16 sprites at delivery size; keep the larger character art for close-ups. No atlas tile is used in this correction.

### Guitar pilot: Blender skill review and motion checks

Robert requested a 30-second guitar explainer using HyperFrames, Blender, the existing lessons, the pixel atlas, GIF animation and image generation, with 1.2× voice playback. During production he asked for Blender skills. The evaluated sources and installed subset are recorded in `channel/blender-skill-shortlist.md`.

- Use Blender camera, lighting, animation and QA skills for the work they cover. Use motion-state inspection to read the saved scene's transforms and opaque-pixel contacts, then confirm in rendered frames. Popularity alone does not establish that a skill is suitable.
- Read a saved .blend without the authoring function running. A render can look correct while reopening the file fails: static viewport visibility prevented hidden character objects from evaluating their animation. Key viewport visibility alongside render visibility.
- Measure a sprite's visible sole, not the bottom of its transparent rectangle. Keep one horizontal pivot, compensate the vertical alpha margin and preserve planned foot support through native GIF actions.
- Check the start, middle and end of a camera dive. The first test cropped the explorer at the end, even though the midpoint was usable.
- A small 16×16 atlas is useful for workshop props; use larger authored geometry for the guitar, pickup and speaker, and higher-resolution character art for faces. Keep row IDs and source credits.
- A broad ASR result may contain zero-duration words. Check for them before caption grouping. Keep the exact take and raw transcript, use forced alignment to the actual spoken script, and document any fallback onset from the original ASR. Do not silently show both words early or omit the instantaneous word.
- Check the full character silhouette and face against captions. A foot-in-frame audit can pass while an arm is clipped or a caption covers the face. Stage the character around the established caption band.
- Show a cable's connected state, including the bend between plug and floor. Moving a detached metal tip toward a sprite is not enough to explain the connection.
- For a material comparison, change one variable in the same position. The nylon strand replaces the steel strand over the pickup; the magnetic field remains, but the coil signal stops. Keep schematic field lines visibly different from real strings.
- Preserve action geometry in the saved Blender file. Flexible leads need baked curve points as well as keyed object transforms. Inspect the reopened file and the encoded sequence.

### Guitar v1 review: 11–19 seconds

Robert liked the other animations but found the pickup section boring. Its repeated bouncing read as an unintended sexual motion. He also found the strings too high above the guitar.

- Review repeated motion for unintended meanings at normal speed. A crouched character beside rounded props and rhythmic up-and-down effects can read badly together. Use a steady supported stance; animate the mechanism in the direction it actually moves. Remove decorative pumping or bobbing.
- Keep strings close to the pickup and guitar. Check the gap in the wide view and in close-ups. Magnification can exaggerate a tiny movement; it should not make the strings look like suspended power cables.
- Break a long explanation into visible events tied to the narration. For this section, hand attention from magnet to string, field, then copper coil through focused detail shots, local lighting and progressive highlights.
- Use warm and cool accents to isolate the current subject. Preserve the set's exposure and the red scarf. Avoid full-frame brightness flashes, arbitrary strobing and several objects pulsing on the same sine wave.
- Keep the animations Robert liked when revising a weak section. Record the exact requested interval and inspect the new motion, not only attractive stills.

Production checks from the v2 revision: reduce pickup height together with string height so the wire clears the pole tips. Use separate light cues for the magnet, string, field and copper instead of one repeating pulse. During the nylon control, keep the static magnetic field visible and remove the coil signal. Move the character clear of that evidence rather than letting his head hide it.

### Confirmed preference: guitar animation, 10 November 2026

Robert liked the zoom, cable ride, speaker, amplifier and the animations in general. Keep these as positive references for future explainers: a zoom that reveals scale, a character carried along a signal path, a growing amplifier waveform, and a speaker cone with air fronts and scarf reaction. Their existing camera and action timing should survive small corrections elsewhere.

He flagged a string crossing Miko's head at about 00:05. Check the whole head and hair against foreground wires through the full action, not only the feet and frame bounds. Stage the character beside the mechanism with a visible gap. Preserve the strings' new low height instead of raising them again to work around the character.

### Microwave production checks, 10 November 2026

- Check the actual caption band with the character in every shot. A phone review caught the magnetron and soup captions covering Miko. Move his supported standing place above the band while keeping caption placement consistent. Keep the turntable rider on a visible outer arc so the bowl cannot hide his body. Hide a sprite while a moving cover intersects its plane, then start the visible gesture once the cover clears it.
- Check factual simplifications before voice generation. At 2.45 GHz, the electric field completes 2.45 billion cycles each second; direction reversals are a different count. Show molecular motion in deliberate slow motion with lag. Keep the magnetron outside the cooking cavity and show the waveguide connection.
- For a liquid-versus-solid explanation, reuse the same molecule design. Change its constraints and response so the viewer can compare the two states directly.
- If a chosen take is slightly long, shorten measured pauses and apply the exact same edit map to the word timestamps before the established 1.2x playback. Keep the untouched take and every removed interval. Do not trim spoken syllables to hit the target length.
- A sprite can fit the camera rectangle and still be hidden by a foreground bowl or machine. Check projected opaque bounds, depth and actual rendered frames at the action extremes. Recheck after rotating a parent object; its child's world position changes.
- Give a tiny character a visible, supported standing place beside large machinery. Avoid placing him behind the mechanism to fit the frame. Miko stands on the magnetron’s upper cooling fin; the soup shot places Miko outside the rotating bowl's swept path and above the caption band.
- When a character rides a rotating support, use the same angular clock for the character and the other objects on it. A matching height alone does not prevent sliding. Keep the standing point fixed in the support's coordinates.
- A closed microwave can be shown in cutaway without implying that it operates with the door open. Treat visible wavefronts, enlarged mesh holes and molecular motion as explanatory diagrams, not literal scale.


## Long-form production: 10 November 2026

- Robert requested native 16:9 long-form episodes with generated art, source images and selected Blender sequences. Keep the shared short-form default intact; use the episode aspect ratio.
- Measure supplied narration before accepting an estimated runtime. Robert chose to retain this script at roughly 6–7 minutes instead of expanding it to 11 minutes. Keep runtime-dependent paid production pending when that choice is unresolved. Do not stretch a script with dead footage.
- Generate and select narration by chapter, then use the selected take for all timestamps. Save the take ID and playback rate. Pad normalized chapter WAVs to their exact target sample count before concatenation: resampling can otherwise shorten tails and accumulate caption drift.
- Use four clean poses per character sheet. Generate useful prop illustrations and context-specific environments as well as characters. Keep native GIF actions finite, with planted feet and clear hand/prop contact.
- Inspect internet images before using them. Broad filename searches returned unrelated cars and people; choose explicit source files, verify identity, and retain author/license links and crop notes. Historical narration does not make a modern reference photo a historical event photograph.
- Landscape captions stay below the middle and clear of faces. Counters and scientific qualifiers need enough size for a reduced preview; 64px at 1920px width is about 12px at 360px. Do not drop an estimate qualifier to make a number more dramatic.
- Diagram actions must show the mechanism. A Cas9 cut needs an unmistakable gap in both DNA backbones before repair. Somatic editing should be shown on a patient, with a separate child and a blocked inheritance path.
- A seated character needs a chair and a keyboard aligned to the fingertips. Trace map vehicles along the road rather than diagonally between endpoints.
- The landscape render path checks the native HTML dimensions, preventing accidental portrait crops. Inspect hero moves, chapter handovers, the final loop, full-length audio and black intervals before delivery.


### Inventions review: resolution, logos and graphic design, 10 November 2026

Robert found green character fringes and soft rendering across the bedroom. He approved real company logos, asked for an open-source icon library, and requested Apple-inspired typography and layout for explanatory visuals.

- Inspect the whole frame at delivery size. A 1080p export can still contain an enlarged 540p world. Render important 3D scenes at native delivery resolution when their edges or shadows look soft. Preserve deliberate character pixels; avoid imposing pixelated sampling on every background or video.
- Remove chroma spill as well as the green background. The imagegen helper’s hard-key path leaves surviving pixels opaque, which can cause its despill stage to skip them. Use a soft matte with despill, then inspect the outline on light and dark fields. Preserve feet, pivots and native GIF frame durations. Do not blur the artwork to hide a fringe.
- Use a maintained open-source SVG icon set for generic symbols. The inventions revision uses Lucide. Keep the icon weight, size and alignment consistent and save the license locally.
- Real company and product logos are welcome when identifying the thing being discussed. Save canonical artwork locally, retain its proportions, and choose a readable light or dark variant. Keep brand marks separate from generic icons, and do not invent a company logo for a concept such as CRISPR.
- For diagrams, interfaces, comparisons and counters, use clear typography, generous space, aligned elements and one dominant fact. Apple’s Human Interface Guidelines are a useful reference for hierarchy, legibility, grouping and brief, purposeful motion. Adapt the principles to the video instead of adding app controls or decorative panels.
- Use a neutral, readable sans serif with a suitable distribution license. Inter Variable supplies the SF Pro-like direction in the inventions film. Keep the established narration captions legible and below the centre.
- Improve the weak layer while preserving approved camera moves, narration, captions, sound and story timing. Save earlier named exports.

- Review the state of a visual against the spoken words. Keep a wrong answer visibly wrong during the warning; reveal the correction when the narration moves to checking it. A green correct answer under the word “wrong” reverses the message.
- Recompose images for small portrait screens inside the film. A centre crop of a landscape background can remove the character and leave an empty room. Put the relevant actor or action inside the visible crop, and give phone maps a portrait layout instead of letterboxing a landscape diagram.
- Protect a number’s unit from busy imagery. The uploads comparison uses a dark field and a 64 px unit so the quantity still means something in the phone review.

- Keep review frame sequences outside the HyperFrames render project, or in its ignored artifact directory. The v2 opening test hit the 2 GB plan cap because 1.7 GB of review PNGs were being copied into the bundle. Moving them to the episode render folder preserved the evidence and reduced the compiled project.
- Render only the 3D frame ranges used by the edit when the rest is unused. Save their original source times in a clip registry, adjust playback offsets, and retain the complete keyed Blender scene for future changes. Verify every trimmed clip against its actual encoded duration.


### Logo contrast and speed trials, 10 November 2026

- Choose a logo variant against the pixels directly behind it. Robert found the white Wikipedia mark difficult to see over the bright bedroom window. Use the black mark in that layout, including its repeated scene, and retain white marks on dark fields.
- Treat a requested speed experiment as a delivery variant. Preserve the original edit, change the complete picture and audio by the same factor, preserve audio pitch, and keep the caption time map with the delivery. Verify short caption cues still survive frame sampling.
- Record the source and delivery timebases. A 1.2× trial maps a delivery timestamp back to the editable source by multiplying it by 1.2. Do not make it a permanent channel default unless the user chooses it.

### Restless friend production, 11 November 2026

- Check a study's actual endpoints before recording. Here, 0.36–4.23 kg describes fat gain and +692 kcal/day is one participant's increase across everyday movement. NEAT is part of energy expenditure; this study does not rule out genes or make leg tapping a 692-calorie promise. Keep those qualifications in the spoken explanation and the graphic.
- Choose a chroma colour that the props do not use. Magenta preserved Miko's green salad. Four poses per 2048-pixel sheet, a soft matte and despill gave clean faces and outlines. Inspect native GIF source frames individually; hold the last complete standing pose rather than displaying the clipped final frame.
- Preserve the waveform onset when removing pauses. The first aligner timestamp began after the first syllable. Retain the measured leading sound, document every silence cut, and apply the same edit map before the requested narration speed. Confirm that every short caption still receives an output frame.
- Count the visible people in a study scene. Sixteen modeled participants are not sixteen visible participants if a wall hides the back row. Check the completed camera view and move the wall when needed.
- Draw comparative bars from one baseline with proportional heights. Animate SVG y and height explicitly when scale transforms give the wrong origin. Keep both endpoints visible immediately, then reveal their values with the narration.
- Review an object's identity before adding mechanical detail. The first modeled ankle insert looked like columns on blocks. Kai's generated pixel-art legs and sneakers read clearly. Frame the complete moving shoe, including its forward toe, and keep captions below it. Match heel Foley to the native GIF phase.
- Leave a visible gap between data units and moving hair. Raising the +692 group fixed the standing scene, but the taller walking pose entered it later. End the graphic at that camera cut after the number has been spoken, then show the everyday-movement explanation. Check every pose and camera segment in the graphic's lifetime.

### Restless friend revisions: writing, source crops and voice trials

Robert requested a writing animation for the scientist, flagged Miko's missing hair, and asked for 1.1× versions with an OpenAI male voice trial.

- A supporting character holding a clipboard should visibly use it. Animate pen contact, short strokes, a glance down and a blink while keeping the feet and torso steady. Match quiet pen Foley to the native GIF phase.
- Audit static pose crops as well as animation frames. Miko's standing image was already clipped at its top border. Camera changes cannot restore missing pixels. Regenerate the complete silhouette with clear margins and retain the rejected source separately.
- Compare voices with timestamps from each actual take. Preserve the script, science qualifiers, sets and actions; adapt camera/action anchors, captions and Foley to the new delivery. Store the narration speed and picture time map separately. A voice trial does not change the channel default.
- At 30 fps, a very short progressive caption prefix may fall between frames. Keep its word in the next visible two-word state, with neither word shown before its onset. Record the skipped prefix state and verify that every display token still appears. Never remove a spoken word to clear a timing check.

Robert found the doctor's writing too repetitive. The 1.2-second GIF was restarting about five times during the lab scene. Supporting actions should have a purpose and an ending: wait for the relevant narration, write one short note, glance up and hold. Store the finite source-frame schedule in the asset manifest and trigger pen Foley only during the visible strokes. Review the whole scene at delivery speed, including the settled portion. Intentional fidgeting can retain its cycles.

### Whatif.sim reference: story, lighting and object motion, 11 November 2026

Robert supplied `v12044gd0000dbh42kvog65qe75sqvig.MP4`, clarified that the whole uploaded edit was the reference, and requested lighting, effects and 3D animation analysis. The timestamped findings and comparison with restless-friend v4 are saved in [channel/whatif-sim-reference-analysis.md](channel/whatif-sim-reference-analysis.md). This is a reference study, not approval of a new film or a change to Miko's design.

- Build a question and visible answer across adjacent shots. In the reference, an objection from the human motivates the assistant's next demonstration. Give our leads an intention and a response to what changes; avoid leaving every connection to the narrator.
- Measure pacing through new information as well as cuts. The reference holds its first shot for about 4 seconds and averages roughly 140 spoken words per minute across its spoken section, compared with about 155 for our Cedar short. Expressions, reveals and results supply the beats. Faster playback and more cuts alone do not reproduce this direction.
- Reserve screen area and strong contrast for the current face, hand or explanatory object. Keep backgrounds identifiable but quieter. Our restless-friend opening spends substantial area on bright wall and floor; the reference's close face and darker surroundings give the emotion more space.
- Treat character lighting separately from set lighting. Our restless-friend actors use self-lit emission sprite materials, so room lights cannot relight their drawn faces or clothes. Test authored lighting states, controlled rim/contact shading or separately controllable parts when needed. More room lights alone cannot fix this integration.
- Stage an important prop's entrance, its change in prominence and its reading interval. The reference screen rises from behind the actors before becoming dominant. Use occlusion, scale and framing to pass attention between actors and objects; keep captions independent and readable.
- Give construction and population effects a sequence. In the city demonstration, the street exists first, buildings rise in staggered groups, then cars fill lanes as a counter increases. Keep attachments and ground contact stable, preserve the central subject and let the completed state remain visible.
- Couple a number to the visible quantity or change it describes. Cars and the car count increase together; progress indicators describe one render job. Keep study graphics proportional and retain factual qualifications. Avoid unrelated counters added only for activity.
- Separate the character's gaze, expression, gesture and prop state when the interaction requires it. A finite, purpose-built GIF can work; a generic whole-body loop cannot respond to a new target or preserve a newly changed object by itself. Some parts can hold while another acts.
- Prefer effects that explain a state change before adding atmosphere. Checks, rejection stamps, assembly, accumulating objects and before/after results communicate something. Dust, background points and glow should support those events and preserve crisp edges.
- Keep observations distinct from implementation guesses. The reference shows shaded volume, soft background points and staggered object motion; the finished pixels do not identify its renderer, exact rig, easing equation or lighting setup. Promotional view counts, costs and render-time claims are not verified benchmarks.
- Preserve current caption placement, minimal text and requested story loops. A promotional reference's duplicate top labels, tiny code panels and sales ending do not override those preferences.

### Fate supporting cast: parallel image generation, 11 November 2026

Robert requested a witch and a girl in Miko's style and explicitly selected the OpenAI image API with concurrent generation. Two separate high-quality 2048×2048 four-pose sheets share Miko and Dr Ada as style references. The prompts, raw images, transparent atlases, individual poses and preparation records are retained in the happens-for-a-reason character asset pack.

- Generate distinct supporting characters in concurrent requests with their own prompts. Keep the same style references and four poses per sheet; do not crowd several character designs into one image.
- Measure generated layout before cropping. The girl's fourth pose crossed the nominal row boundary. Repacking complete source figures into equal cells preserved her hair, then allowed reliable atlas crops and foot baselines without rescaling the artwork.
- Protect original colors inside the silhouette when removing a key color. Global magenta despill affected some purple fabric pixels. Restore source RGB and opacity in the interior, retaining cleanup near the boundary, and inspect the result on both light and dark backgrounds.
- Keep acted-on props separate when their state drives the story. The witch's book-presenting pose leaves room for the Book of Fate; smoke, pages and the brain can change independently of her expression and gesture. A pose sheet is not a finished action animation.

### Fate short production, 11 November 2026

- Reserve the reaction face while staging a foreground prop. The open book read clearly on its own but covered Miko's mouth in the reaction close-up and both faces in the wider answer. Lower and reduce it for the dialogue shots; retain the large blank-page insert.
- Establish which side of a window a character occupies. A bus bench behind the witch made the closing reaction look like she had boarded. Foreground window geometry, a sill and the rainy street behind her make the intended viewpoint clear.
- Match native GIF sampling to the source frame duration. Twelve 100 ms frames need three delivery frames each at 30 fps, followed by a held final pose. Do not stretch the source sequence across the whole scene or restart it for incidental motion.
- Keep overlay subcompositions transparent. A full-frame background on a captions or shot-overlay document can cover the native 3D world and produce an apparently blank render even while the world is drawing correctly.
- Normalize and resample audio before padding to the final sample count. Loudness processing changed a stem to 192 kHz; padding with a 48 kHz sample count shortened it to one quarter of the film. Measure every saved stem's duration before export.

### Fate v2 review: voice, props and music ending

- Robert wants a younger, more energetic female voice for this witch. The mature Andrea trial was superseded by Jessica's playful delivery. This is a character preference for this episode, not a change to the channel narrator.
- Keep text clear of an open book's gutter. “0 REASONS” crossing a thick central strip looked awkward. Put the punchline beneath the open pages and use an authored book mesh with page curvature and a thin natural gutter.
- Look for suitable openly licensed 3D models before building an important hero prop from primitives. Inspect the downloaded model itself, preserve its license and creator, and retain an editable Blender preparation file. Check normals, open surfaces, scale and material values after import.
- A cloud-face example should suggest an interpretation. Robert found the attached glowing eyes and smile scary. Keep the cloud natural and use only a brief, subtle profile cue. Avoid an emoji face or a creature expression.
- Let the music ending resolve over time. The 0.12-second ending fade felt abrupt at 00:28. The revision uses a 2.2-second curved fade while the final line remains clear. Measure the last seconds of the actual saved stem.
- Check where the signal ends, not just the file duration. A 29-second music stem contained zeros after 26.282 seconds. A saved, normalized 48 kHz intermediate before ducking kept the music through the planned fade. The final 100 ms now tapers to about −68 dBFS RMS and ends at zero.
- When a new voice take creates a questionable word, check the audio transcript before changing the caption. Two local recognizers read “and clouds” in one take. A separate, clearer “IN clouds” line replaced that interval, with the source edit and word time map retained.

### Fate v3: approved recurring cast and spoken flow

- Robert approved the witch's design and Jessica's young, energetic voice for future videos on 11 November 2026. Reuse this pairing from `channel/cast.json`. This approval covers the character and voice; it does not approve an entire video export.
- He found the pause after “Afterwards” empty and the drawn-out “clouds” pronunciation awkward. Use the continuous phrasing “You write the reason yourself. After all, your brain sees faces in clouds.” Record connected sentences together, use ordinary capitalization and keep the word's natural duration.
- Remove the opening “Does everything happen for a reason?” heading. Let the missed bus, Miko's reaction and the lower dialogue captions carry the opening. Avoid a duplicate topic question at the top.


### Talking mouth and direct-to-viewer challenge: 11 November 2026

Robert requested native GIFs with Miko visibly speaking, followed by a quick image cut to his finger pointing directly at the viewer. Use the spoken challenge as the cue for that gesture. This is a direction for character acting, not approval of the completed spy-test export.

- Animate the mouth during the line, with a planted body and small purposeful eyebrow, pen and blink actions. A talking GIF is not automatically phoneme-accurate lip sync. Keep the source and timing records.
- Give the final deadpan line its own short speaking action. Match the source duration to the actual selected recording rather than stretching a long loop over two words.
- Keep hero hardware and laptops below the speaker’s chin; inspect the whole face at every camera angle. Keep in-world place names clear of lights and other foreground geometry.
- A departure needs a visible turn, travel, a result and a settle. Move the running sprite through an actual opening and animate the door around its attached hinge. Localized smoke supports that action.
- The native GIF endpoint rejected 16 frames at 768×768 because the backing sheet exceeded its pixel budget. Twelve frames preserved the per-frame resolution and fit. Retain rejected request records separately and validate the actual returned frame count and cadence.


### Spy-test v2 review: speech clarity, music and comic pacing

- Robert found the 19.6-second 1.1× spy sketch too fast and “Relax” unclear. Review dialogue sketches at natural speed before applying acceleration. Give check marks and the final reaction time to read; a fast opening can coexist with room for the punchline.
- Replace an unclear short pickup with a clean recording, using plain spoken text. Preserve the complete opening of that take so a quiet first consonant cannot be removed by a waveform threshold. Rebuild captions from its actual timestamps.
- Keep competing sound below the important first word. Use a smooth music dip and quieter cut Foley around “Relax,” then restore the bed gradually.
- Check current music charts rather than treating an older familiar song as currently trending. Record the chart update date, music ID and reported use flags. Separate a weekly chart snapshot from a more recent detail ranking, and keep platform rights separate from cross-platform rights.
- A slower edit still needs purposeful action. One finite typing sequence can carry the server beat; keep the bar camera continuous through its check and alarm rather than adding an unnecessary camera reset.

### Immortal long-form brief: 11 November 2026

Robert answered a detailed questionnaire before starting this larger project. The confirmed choices are saved in `episodes/immortal/brief.json`. These choices apply to this film; they do not replace the short-form defaults.

- Develop the supplied plot and ending into a 6–8 minute, 1920×1080 film. Use a continuous narrator alongside character dialogue, with natural delivery and no selected global speed-up.
- Use the supplied thumbnail as a strong finish reference while retaining useful parts of the current video style. OpenAI-generated scenery, important items, finite character GIFs and useful environmental loops are welcome. Use Blender when the shot benefits from it.
- Keep Miko's face, hair and red scarf, call him Norbert in the story, and change clothing by era. Create distinctive Marcus and Anna designs. Preserve the approved witch/Jessica pairing.
- Use lower-third captions of roughly 3–6 words. Show dates and numbers only when they help the story. Faster comedy can sit beside longer emotional reactions.
- The rock can make a few tiny, easily missed reactions before its final clear blink. Do not turn it into an openly expressive sidekick from the start.
- Prepare an outline and cost estimate before paid generation, then let Robert set the spending cap. The first agreed production checkpoint is a finished 60–90 second sample covering the airport and a historical scene.
- A supplied runtime label is not a measured duration. The original attachment contains about 310 quoted words; expand meaningful narration and acted scenes rather than filling the requested length with empty holds.

## Immortal sample: matching scenery angles and physical actions

- Generate a location as matching wide, reverse and side views, with fixed landmarks and a clear floor. Keep people out of backgrounds when separately animated characters will occupy that space.
- Remove a story prop from the backplate when its animated 3D version will be added. A baked table or scanner plus a second native one reads as doubled furniture.
- A short background GIF can add subtle parallax and ambient firelight. Preserve the floor plan, use a small finite move, and hold its final frame rather than jumping back to a still or resetting the room. Larger viewpoint changes need another matching view or actual 3D geometry.
- Inspect physical contact at the decisive frame: the rock reaches the palm, the quill reaches the parchment, and ink appears during the signature. Use a clear generated close-up when a simple modeled hand fails to read naturally.
- When two animated characters touch, they can become one connected silhouette. Atlas extraction must not mistake transparent label 0 for a second actor and crop the full frame. Keep both actors, their shared object and the complete hair/scarf silhouette.

- Inspect the decisive contact at full delivery size in the encoded video. A contact sheet can hide a small gap under a rock or a pen that misses the paper. For a difficult hand-and-prop interaction, one coherent generated scene animation can preserve the contact through signing and lifting the same sheet.

## Immortal sample review: clearer cause and stable rooms

Robert asked to remove the portrait border from the airport comparison and replace “It started with turnips” with “It started a long time ago.” Keep the farming scene, but make the danger and the pact’s life-saving consequence easy to follow. A joke should not obscure the story’s cause.

- Match a running sprite’s facing direction to its travel. Inspect the exterior chase and the reverse interior entry; they can need opposite mirroring.
- Keep the witch’s room background static. The generated room camera move felt dizzy. Use clear cuts between stable views and let character/prop actions supply movement. This supersedes the earlier positive room-parallax test for this film.
- Keep the witch’s eyes naturally open and attentive during neutral dialogue. Avoid resting or holding on half-closed frames that look awkward. Preserve her identity and approved Jessica voice.

## Immortal full-film production checks

- Check the held expression against the spoken line. A laughing game frame weakens a serious admission; use a quiet, open-eyed reaction for that passage.
- Correct a narrow-eyed source drawing before animating it. A GIF prompt alone may preserve the source expression.
- Make an invitation visible before a character sits: show the empty place, the child making room and the hesitation to stay.
- Place physical documents on the desk surface. Use a clear high-angle insert for readable pages; keep rails, hands and book gutters away from important text.
- Use Blender for props that benefit from real depth and mechanical movement. Save the reusable model and references, then stage it in the existing renderer.

- Check new foreground props against the backplate before export. Use an existing background doorway when it already tells the scene; a separate door standing in the lane breaks the location.
- Select shots by integer frame boundaries. Floating-point sums of second-based timings can leave the previous shot visible for one frame after its captions have advanced. Inspect the frames immediately before and after a replacement edit in the encoded file.

## Immortal review: dialogue handoffs and viewer perspective

- Robert found a resetting scan line distracting and easel supports crossing the painting. Remove decorative scan loops when they obscure the face. Put physical supports behind the canvas and inspect the whole displayed painting.
- For a premise addressed to the viewer, such as “What would happen if you became immortal?”, tell the story in the second person. The red-scarf character represents the viewer. Supporting characters can keep their names; avoid assigning the viewer a fixed protagonist name.
- Remove the pet-rock subplot from this film. Keep the portrait, records and photographs as the recurring identity trail, and let the final friendship carry the ending.
- Do not trim character dialogue by amplitude alone. Soft opening and closing words can fall below the threshold. Keep complete spoken lines with verified word boundaries, generous surrounding silence and a response beat before the next speaker. Skip tempo processing at 1.0×.
- Rebuild captions, cuts and sound cues after changing dialogue. Compare the original recordings with the edit, and inspect the actual handoffs from the encoded file. Machine transcription and loudness checks do not establish that the sound was listened to.

- If a generated take itself ends during an active sound, record a trailing production phrase after a long pause. Remove that phrase at a measured quiet gap, independently transcribe the isolated story line, and retain its complete quiet tail. Never export the production phrase. Recheck caption timestamps after isolation because a long pause can distort ASR word timing.
- Review continuity across reaction cuts: keep the same era outfit, keep seated characters seated, and do not bring an actor back after an exit. A reused group photograph must not introduce the later reveal character or the future first meeting early.


## Immortal v3 review: matching props and readable cuts

Robert accepted the rest of v2 and requested these local corrections on 12 November 2026.

- A third-of-a-second insert on “you're 22” interrupts the farming action. Keep that phrase in the established shot. A new fact does not require its own cut, especially if the shot ends before the viewer can understand it.
- Do not layer plain polygon leaves over a detailed pixel-art field. The same extra foliage also appeared on the winter backplate. Let the painted environment supply the crops and snow; add foreground depth only when its texture, perspective and silhouette match the art.
- Remove a smooth floating 3D turnip when the scene and character artwork already establish turnips. An extra primitive can weaken an otherwise clear scene. Also remove duplicate floating baskets when a character already holds one in the artwork.
- Keep props clear of the character's silhouette. The haystack-like cone covered the witch's lower body and did not read as scenery; remove it.
- For a family-tree screen in this style, use a coherent flat pixel-art illustration with matching portrait cards and drawn connectors. Keep connectors outside faces. Do not construct the diagram from 3D rods crossing portraits.
- Use the requested American English spelling “aging” in captions. This spelling adjustment does not need a new spoken take.

## Time perception short: quiet pacing and frame review, 12 November 2026

This episode follows Robert's explicit quiet, nostalgic lo-fi brief. It is a production finding, not approval of the finished short.

- Keep a strong visible opening action without importing the louder alarm, bass-drop and whip-pan treatment from the comedy episodes. The candle has three finite blow/reset events; quieter pauses retain a visible phone, jar or relationship action and audible music.
- Build distinct memory images around the story. The camera-roll counts, birthday and one-week outcome are fictional personal examples. Jars are a metaphor; do not claim that routine is literally never stored or that novelty is a proven single explanation for aging-related time perception. Label proportional life fractions as one theory.
- Use an acted decision. A still phone hold did not show choosing to change a routine. The replacement lowers the phone, places it on the bed, releases it and looks up.
- Inspect every generated action frame for anatomy. The rooftop GIF acquired an extra pair of child hands when he sat down. Keep the usable climb and hold its last clean two-hand pose. Switching to a separately corrected frontal image caused a pose jump under the same camera, so use the matching decoded native frame. Inspect both sides of the handoff.
- Three portrait native GIFs in this batch had incorrect horizontal cell boundaries inside their returned frames. Rejoining each four-window row and reslicing the original 512px cells recovered the intended poses. The lake, roof and phone-set-down GIFs did not need this treatment. Preserve the originals and verify each asset independently; do not assume every GIF needs the same correction.
- Use dedicated prop inserts when a small camera crop does not actually bring the named object forward. The laptop, ordinary meal and scrolling phone now have separate matched views without a partially cropped face.
- Labels need room inside their physical props. Keep the memory photograph separate from the jar's paper label; shorten secondary labels when needed for phone readability.
- Move the hook caption slightly above the usual band when it would otherwise cover the cake's age. Check caption, face, candle and age together. Match the closing cake to frame zero by clearing the age before the last frame.
- Set a single requested variation before running a media node when only one is needed. The music tool's default produced four variants here. Save them, count all four and do not regenerate to hide the extra takes.

## Where Did My Year Go: production findings, 12 November 2026

These are production findings from the new standalone brief. The finished film awaits Robert's review.

- When a story revisits an experience, save an outcome for the return. The first montage shows the turn, unfamiliar soup and connecting call; the recollections add getting lost, the grimace and the warm response to Grandma. Replaying the same action would leave the discovery to the narration alone.
- Match the shelf angle and jar style across the empty-year and full-week views. Keep the later jars hidden through the apparent failure. Put labels on the jars in the compositor, clear of the shelf edge.
- Inspect every native GIF frame and its encoded version for repeated scenery strips. A contact sheet can hide them. Two assets in this batch needed different corrections: row-cell recovery for the call and inspected column crops for Sunday. Preserve the source GIFs, record the processing and check the resulting framing and pose handoffs.
- Use decoded native poses for a pause, then resume the same finite action when the story motivates it. Verify both sides of the resume frame. Keep the room still during the quiet pause.
- Independently transcribe the edited narration without a supplied transcript. Both recognition passes heard the original “week” as “leak”; a four-word pickup fixed the unclear line. Rebuild its captions from the selected pickup and verify the complete 71-word edit again.
- Caption clearance includes resting hands, phones and bowls. Check phone-size frames at the actual spoken moment; a generic lower caption position does not fit every composition.

## Where Did My Year Go v2: emotional motivation

Robert requested a sad admission between the WORK answer and the decision to try a different week: “All I do is work… I feel like time is passing by too fast.” Give that feeling a visible reaction before moving into the experiment. Keep the phone in his hands during the admission, so putting it down remains a clear choice in the next shot.

## Channel review: hooks, pacing and punchlines, 13 November 2026

Robert requested that these findings guide future videos. The evidence is his nine-post screenshot, the episode scripts and opening frames at 0.1, 1, 2 and 3 seconds from selected local exports. The screenshot shows spy test at 1,618 views, isekai at 1,595, guitar at 1,539 and brain upload at 1,269; the other five posts show 126–359. Upload ages and retention were unavailable, and local revisions may differ from the posted files. Only the isekai premise was visible; its opening sequence, pacing and ending were not reviewed. These observations suggest tests, not proven causes of performance or guaranteed results.

### Hooks and the first few seconds

- Make the central question understandable within the first 2–3 seconds. Coordinate a readable situation in frame one, a specific first sentence and an action that begins developing that question. Keep the relevant face, object or contradiction large enough to understand on a phone.
- Open on the unusual situation before explaining its mechanism. The guitar strum establishes the unexpectedly quiet instrument. Two versions of the same character establish duplication while “Is the copy you… or did you just die?” introduces the personal stakes.
- A direct address can carry a simple visual opening. The spy test begins with Miko talking and holding a clipboard; the specific accusation and “Quick test” promise invite participation. The pointing pose around 3 seconds reinforces that invitation. Elaborate animation is not required in every hook.
- Several stronger openings remain in one setting for most of the first 3 seconds. Use meaningful actions and reveals within a shot; do not add cuts merely to make the opening busier. Preserve the existing rules against duplicate top headings and unnecessary text.
- Reveal the particular subject early. “Put the phone down” establishes an interruption before viewers know the story concerns an unremembered year. “Why does this always happen to me?” conveys frustration before introducing the question about fate. Test openings that establish those particular problems sooner.
- For a microwave hook revision, test a tight opening on hot soup beside intact ice, with the spoken question addressing their different response. The current opening establishes the appliance before reaching “But ice?” This is a proposed test, not a completed or approved revision.
- Keep counterexamples in the review. Restless friend already opens with a relatable contradiction, a friend eating pizza and staying lean while Miko eats salad, yet has fewer views in this snapshot. Hook quality alone cannot explain the counts.

### Pacing and progression

- Plan what changes at each beat: a clue, an object's state, the character's understanding, a consequence or the question the viewer wants answered. Use cuts and camera moves to direct attention to that change.
- Keep adjacent scenes connected. The spy checklist increases suspicion before the reversal. The guitar follows vibration through pickup, cable, amp and speaker. Brain upload builds technical obstacles toward a personal identity dilemma.
- Give explanations a continuing problem to solve. The 1500 survival facts and the microwave's several mechanisms can become separate lessons; connect each fact to the character's problem and the next visible consequence.
- Judge pacing through progress, comprehension and anticipation. More cuts and faster playback alone do not establish them. Leave enough time to read a clue and register a reaction or comic reversal, including the beat between “integrated graphics” and the girlfriend's exit.
- Preserve quieter emotional delivery when the story calls for it. Establish the specific feeling or problem promptly, then let the reaction develop at a suitable pace.

### Punchlines and payoffs

- Establish something early that the ending rewards. In the spy sketch, the GPU clue makes “My laptop has integrated graphics” meaningful, and the girlfriend's disappearance completes the joke visually.
- A payoff can be a joke, a demonstration or a sharper dilemma. The guitar earns the final loud chord by tracing its signal. Brain upload returns the choice to the viewer after showing why the copy's identity is uncertain. Do not force every subject into comedy.
- Make the result specific to this story. Show the consequence and let viewers register it before moving on. A general moral or an unrelated closing fact gives a weaker connection to the opening promise.

### Subject selection and planning checks

- Test two promising directions: personal scenarios involving relationships, identity or fantasy; and everyday mysteries with a visible or audible demonstration. The screenshot does not establish one winning genre or show that history, psychology or quieter stories cannot work.
- Before generating assets, check whether a viewer could repeat the central question after 2 seconds, whether each beat changes the situation, and whether the ending rewards something established near the beginning.
- Compare results at the same time after upload. Use opening retention, average percentage viewed, completion and sharing where available to test these hypotheses. Do not turn raw view counts into claims about why viewers stayed or left.

## Pyramid reference and lying-money direction, 13 November 2026

Robert highlighted how much the supplied pyramid short communicates in seven seconds and proposed a faster lying-money opening with three payouts and a five-minute spending catch. The study is saved in [channel/useless-pyramid-reference-analysis.md](channel/useless-pyramid-reference-analysis.md), with the working treatment in [channel/paid-for-lying-treatment.md](channel/paid-for-lying-treatment.md).

- In the reference's first seven seconds, about 24 recognized words establish a king returning from Egypt, his decision to build a pyramid, his court's ridicule and the rain-based objection. The boat, pyramid, drawing, hall, faces and window supply context that does not need separate dialogue. Aim for several connected developments, with a clear job for each picture.
- Use a recurring object to connect actions. The Egyptian pyramid becomes a drawing, then a plan presented at court; later its apparent waste becomes shelter. An opening prop should remain useful to the story and the ending.
- A quick demonstration sequence can establish a rule efficiently. For the proposed money short, preserve Robert's rhythm: “I love Mondays,” “I passed my exams,” “I have no debt,” with cash hits and notes accumulating in one persistent stack. Move promptly from the reward into the catch and an attempt to spend it.
- A deadline needs visible state and a concrete consequence. Track remaining cash and elapsed time, stage an obstacle such as a cashless shop, and show an affected person's reaction when a lie is exposed. Define whether the timer is shared or per payment before building the payoff; the current shared-clock treatment is a drafting proposal, not a user-confirmed rule.
- The reference's ASR rate is about 202 words per minute over the clip. This is an observation, not a default narration speed or a request for automatic 1.2× playback. Preserve intelligibility, cash-impact reading time and the final reaction.
- Robert explicitly selected the Blender and pixel-art mix in `girlfriend-spy-test` as the preferred visual reference for the next short. Reuse its clean pixel-character finish, expressive faces, readable proportions and integration with shaded 3D props and sets. Use Blender where depth and physical object motion help. This approval concerns the visual combination; it does not approve a new script, cast change or completed export.

## Paid for Lying: production findings, 13 November 2026

These findings come from production checks. On 13 November, Robert reported that the published short was performing well. No view counts, retention data or comparison period were supplied, so the report does not establish which creative choices caused the result.

- Time the fast demonstration from the selected voice takes. The three lies and their payouts complete by 6.446 seconds; the body retains its natural delivery. A global speed change was not needed.
- Keep a recurring reward physically consistent through the obstacle and purchase. Check the apparent empty-hand success before introducing a final new obligation.
- Give the last few seconds a readable clock insert. A small timer that is technically present does not communicate urgency at phone size. Hold zero before showing the consequence.
- Budget portrait width for complete silhouettes and keep the register away from a speaking cashier's mouth. Move useful background objects into the actual camera view.
- Inspect GLB coordinates after export. Blender depth becomes the browser's Z axis; a cash drawer must slide toward the buyer while retaining its counter height.
- Establish who heard the lie when the payoff involves that person. The exam boast includes a visible call to Mum before her later accusation.
- A motivated close-up can introduce the detail the next line depends on, such as the cashier's haircut. Preserve the same character design in its reaction animation.

## Local sound effects library, 13 November 2026

Robert supplied this library path, verified as an existing directory:

`/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX`

- Search this library for suitable effects before generating or downloading new ones. Select sounds for the action and mood, then time them to the visible event and keep dialogue clear.
- The [cinematic pack map](channel/references/fasteditor-cinematic-sfx.json) lists clip durations, search terms and past episode cues. Save Robert’s picks for future videos in `channelPreferences`. The [SFX Finder cue guide](.agents/skills/sfx-finder/SKILL.md#pops-and-whooshes) pairs pops and whooshes with screen actions.
- Copy selected clips into the episode's local assets and record their original source paths so final renders remain portable. The directory's existence does not establish licensing terms; preserve any included license or attribution information with selected assets.

## Voice and speed comparisons, 14 November 2026

- A new narrator needs timestamps from the selected take, including its pauses and speaker handoffs. Retiming the old narrator's captions leaves the new voice out of sync. Keep the story and assets shared while storing each take's audio, captions and event cues in its own episode.
- Apply the requested playback rate to the complete picture and mix, preserving pitch. Two voices at the same playback rate can have different finished lengths because their recorded deliveries differ.
- Check the complete ending after accelerating a frame-driven composition. Remotion's `Freeze` clamps its clock to the output duration, which can freeze the source before the payoff. Pass the intended source frame into the scene's shared clock and inspect the encoded final frames.

## Controlled sound demonstrations, 14 November 2026

- Use the same source performance for a before/after sound comparison. Preserve pitch and timing, match levels over the source interval, and leave space for the audible effect. In the shower short, music drops out while one vocal plays with and without room reverb.
- Draw explanatory sound paths from the character's mouth. Pulses must reach a surface before its contact highlight appears. Reflect the direction consistently, and reduce returning energy when the surface becomes absorptive.
- Register alternate mouth poses to measured foot anchors. Allow a one-pixel crop difference after chroma-key cleanup while keeping the on-screen feet stable.
- Inspect dark chroma fringes as well as the bright background colour. Remove the keyed edge pixels without replacing the character's outline colour. Keep the generated source image and record the processing.
- Keep a continuing diagram mounted across adjacent spoken beats. Resetting its entrance animation can cause a distracting blink even when each individual shot looks correct.
- Robert found the shower short's “Apparently, I can sing” setup too long. Begin this sound-led premise on the actual performance. The revised cut uses a quick push and vocal-driven rings, with the dry reveal before 2 seconds at the requested 1.2× speed. This is a review choice, not evidence of improved audience retention.


## Remotion review and word-onset captions, 15 November 2026

- Robert requested video review through Remotion instead of desktop screen sharing. Use local renders, motion frame sequences and export checks. Do not access his desktop for this workflow unless he explicitly requests it.
- A two-word chunk can reveal its second word too early when the recording pauses inside it. In the loneliness short, “Honestly? It's” needed separate onsets. Keep the canonical words and chunks, derive progressive display states from the selected recording, and export the SRT from those same states. The reusable helper is `src/engine/progressive-captions.ts`.
- Keep characters clear of a message's complete flight path. The seated pair in this short enters after the sent bubble reaches its destination, so the moving message cannot cross their faces.

## Loneliness hook and sound review, 15 November 2026

- Robert chose the question itself as this short's hook: WHY / DO / YOU / FEEL / ALONE, replacing one word at a time. A direct question can carry the opening without an extra setup anecdote. This is his creative choice, not a measured retention result.
- On the important word, make the picture and sound reinforce the same feeling. Here, ALONE triggers a black-gray-blue background, a brief text shake and people icons surrounding sad Miko. Carry that composition smoothly into the explainer.
- Give each authored moving action a synchronized sound cue. Keep small UI movements quieter than the main reveal and protect the spoken words. Store the movement and sound schedule together so later timing edits do not leave silent actions.
- Keep an audible music bed throughout ordinary explainers. Check the source for long rests and an existing fade, not just whether the audio track spans the timeline. A controlled sound comparison can still deliberately remove music when its premise needs that silence.
- Check anatomy in every character pose, especially eating and hand gestures. Mia's bite pose had an extra arm. Replace the faulty artwork and inspect the new pose in the finished composition, including transitions into and out of it.
- Draw connection bars behind opaque portrait cards so they cannot cross the characters' faces. Size explanatory diagrams for a phone screen. A brief shimmer and sparkle cue can emphasize a spoken phrase; preserve the visible gap when that gap is the point of the explanation.

## Own-channel analytics review, 15 November 2026

Robert requested an owner-dashboard review in Firefox before starting the next short, while retaining the approved Apple-style morphing graphics and pixel-art characters. The [full audit](channel/analytics/2026-11-15/report.md) preserves the data, charts, methods and editing proposals. Ten public YouTube Shorts, 12 established TikTok posts and seven detailed Instagram records were reviewed. Upload ages and metric definitions differ; these observations suggest tests rather than proving causes.

- Separate entry from viewing depth. NEAT has the highest YouTube stayed-to-watch rate in this set, 70.5%, with 69.5% average viewed. OK has 30.3% stayed-to-watch and 73.8% average viewed among only 72 engaged views. YouTube's latter measure is conditional on staying past the opening, not a completion rate. Test OK's opening while keeping its approved visual treatment.
- Inspect the first explanation as closely as the hook. Approximate YouTube curve drops cluster around 4–6 seconds for NEAT and brain upload, and 6–8 seconds for guitar and fate. The published NEAT preview has become study setup around 5 seconds. The brain preview around 6 seconds mentions a worm while still showing humans and the upload machine. Match the named subject and let the mechanism produce a visible consequence before adding dates or secondary facts.
- Avoid repeating the premise after the hook. Carry a recognisable object into a new state during the 4–8-second transition. This is an editing hypothesis from this sample, not a required cut rate. A word-at-a-time question can retain its rhythm while the subject and action are already visible.
- Paid for lying has the highest full-watch percentage among the established TikTok posts inspected, 35.3%. Its sampled retention falls 8 points from about 5 to 10 seconds, compared with guitar's 20-point fall. Test a visible rule, early cost, attempt and consequence. Billionaire's fast montage still loses viewers, so speed alone is not the prescription.
- The posted OK preview begins with “See you tonight?”; TikTok has about 48% remaining at 3 seconds and 41% at 5 seconds. Test starting directly on the troubling OK reply. Do not infer an exact YouTube exit time: its per-second report had insufficient data.
- Platform results differ. Spy has the strongest visible Instagram engagement, with 56 likes, four saves and 81 engaged accounts, but weak TikTok watch time. Billionaire has the most Instagram views among the detailed recent reels, 1,776, with 14 likes. OK and guitar both have about a 2.7% Instagram like-to-view rate, with a much smaller OK sample. Raw reach does not establish which style viewers prefer.
- Keep missing data explicit. Instagram web insights exposed no retention curve. Comments and shares were sparse, and some Instagram interaction totals did not reconcile with their visible components. Do not manufacture a combined engagement score or an Instagram exit timestamp.
- Exclude the fresh loneliness upload from established rankings until its processed fields agree. There is only one established upload in the approved motion style, plus this new one; the sample cannot establish a style effect. Record the next posts at 24 and 72 hours on each platform, retaining denominators and upload ages.

## Profile checks short: production review, 15 November 2026

These are production findings from the new fictional profile-counter short, not audience results or approval of the finished video. The [review and evidence](episodes/profile-checks/review.md) cover the 24.3-second export.

- Make the cost legible while the hook is still being spoken. The counter appears in frame one, increments on a tap, and shows “Visible to Mia” on “see” at about 1.32 seconds. The same card becomes the notification before six seconds. This applies the channel audit's opening test without changing the approved graphic style.
- A curve suited to a small button can make a large card resize too sharply. Inspect successive frames through substantial width and height changes. Use a gentler ease-in-out curve for the shared card while retaining quicker contact feedback.
- Clear a portrait's destination before another face enters it. Delay Mia's arrival until Miko has moved right, and fade the old label before it crosses their path. Check the expression too: a reused sad avatar weakened a mutual-crush reveal.
- Independent transcription can omit an isolated repeated word. Check its audio crop before changing the script or captions. The crop recovered the second Delete here; the final encoded mix independently recognized all 49 words. Keep raw transcripts and correction provenance.
- For a music-only remix of a saved Remotion export, copy the video stream and compare its hash to preserve picture and caption timing. Match channel routing too: FFmpeg's automatic mono-to-stereo conversion lowered the effect stem by 3 dB. Explicitly copying that stem to both channels preserved the original mix level. Save the selected music and gain in the episode plan so preparation keeps the choice.
- Robert found the reused original music too dull for this short and requested a new generated score. For the comparison, use an immediate rhythmic motif and a steady playful groove beneath the voice. Check the saved source for rests and fades: three generated alternatives weakened near the end of the used interval, while the selected take kept its pulse. This is feedback on this episode's music, not measured evidence about retention.
- Robert found the ending animation abrupt. V4 keeps the avatar and counter as moving elements during the return, rolls the digit into place and moves the name around the portrait. The card returns over 0.95 seconds, the character pose blends over 0.42 seconds, and the picture holds for 0.3 seconds. Keep character pivots stable and preserve their opacity during a dissolve. Inspect the return at playback cadence and its settled final frames; matching the first frame alone did not prevent the earlier pose snap.
- Keep digit spacing and clipping width separate in rolling counters. V4 used a 104 px advance as the second digit's viewport width at a 182 px font size, trimming the right edge of the 8. V5 gives the glyph a full em of horizontal space while retaining the same spacing and vertical roll. Inspect the complete number at full resolution before, during and after the transition.

## Billionaire sequel: production review, 15 November 2026

These are editing findings from part 2, not audience results. Robert chose the original Blender and pixel-art world for this sequel; the approved channel default remains motion graphics with pixel-art characters.

- A prop can reveal a punchline too soon. The schoolbook initially displayed TOMORROW during the chores montage. Keep the maths exercises visible, then reveal the deadline with the final spoken line.
- Check the emotion of a reused animation against its new line. An angry talking pose weakened a pleased refusal. Use a pose that communicates the intended reaction, keep offered hands visibly apart, and leave room for the other character's final response.
- In a body-swap sequel, preserve both body voices and the visual identity cue across scenes. Here the red scarf stays with the adult body, and the unaccepted handshake means no second swap occurs.
- Robert requested a longer sequel. V2 adds failed escape attempts and reactions between the existing setup and maths ending. Save per-recording line assignments so new dialogue can reuse the original performances around it.
- Preserve sub-millisecond word timing until caption display states are quantized to delivery frames. Rounding the Keep onset to 30.667 seconds put it just after frame 920 at 30 fps. Keeping the source precision and deriving the first displayed frame fixed the one-frame delay in V2.
- Keep a staged object hidden before its entrance. The four pocket-money coins initially appeared in Mum's setup shot and then restarted their drop after the cut. Hide them in the setup, then introduce them once during the existing staggered landing.

## Procrastination V3: implementing the editorial review

- Robert requested V3 with a stronger researched hook, revised script, corrected pacing and animation, the same teenage-boy voice and the replacement V2 song. The implemented opening establishes three cups and zero words in frame zero. The new file contact is at 5.49 seconds and the first sentence finishes at 8.69 seconds, before the 8.97-second research line.
- Carry completed work into the result. This cut keeps its first sentence and adds a second one; the counter reaches 12 without clearing the page. One seated actor and a shared crop/foot anchor prevent the previous seated-to-standing position jump.
- Contrast feedback against its actual surface. A white click ring is readable over the blue folder. Check singular/plural UI wording during rapid typing, not only on the completed page.
- Hook advice from YouTube and TikTok informs a test, not a guarantee. V3 has no audience-retention measurement yet. See `episodes/start-the-task/hook-research-v3.md` and `review-v3.md`.

## Billionaire series, Part 3: continuity and selective animation

- Robert requested Part 3 and a ten-part series plan. The continuation keeps the red scarf on the adult viewer body, Chris and Charlie as the established body voices, Kai narrating, and the series music at constant gain. Future parts need their own complete comic payoff, with the actual swap planned for Part 9.
- Check generated motion for extra props and duplicate anatomy even when its frame bounds pass. Both teacher GIF candidates were rejected after visual inspection; the clear two-hand pose from the four-pose sheet gives a better question shot. Three clean caller/wave actions remain animated.
- Keep shared phone previews above the faces. Use a motivated cut between phone-holding poses when a detached 3D prop crosses the face or appears to fly without a hand. Preserve complete character gestures and a final reaction hold.
- The final file has 779 decoded frames at 1080×1920/30fps. All 60 spoken words were checked against source timing and an independent encoded transcript, with homophone/number spellings recorded. This is production verification; audience retention for the new episode is not measured yet.

## Billionaire series length, 16 November 2026

Robert requested about 40 seconds from Part 4 onward. Use the extra time for failed attempts and reactions that build the joke. Keep new developments in the first seven seconds and let the final reaction finish. This length target applies to the billionaire swap series.

## Billionaire Part 5: caption and asset checks, 16 November 2026

- Break short caption chunks at sentence endings. Keep a proper name such as Mr Nibbles together so its prefix remains readable during a pause. The selected ASR gave Mr a short interval; grouping it with Nibbles preserved the recorded onsets and made the name readable.
- Inspect generated sheets as whole images before assuming a fixed grid. The lower adult row crossed the nominal cell boundary; extracting connected subjects from the original pixels recovered the complete head and chair.
- For a readable phone insert, use a close camera on a phone placed on the desk. Check the desk edge against the entire screen and buttons.
- Inspect a running action’s last source frame. This hamster’s final frame began another stride, so the edit holds the preceding settled pose.

## Billionaire Part 5: shorter phone opening, 17 November 2026

- Robert found the 6.38-second phone-only opening too slow. Keep a UI insert brief and move to the character's problem as soon as the screen establishes it.
- V2 shows the account value during a 1.1-second face-unlock insert, then cuts to the caller. A second 0.65-second insert shows the pet question. The question starts at 2.16 seconds and the first reply at 4.04 seconds.
- Remove setup that repeats visible information. This edit cuts the opening “Eight billion pounds. Then the bank asks this.” and keeps the existing question and final £8 billion payoff. These are editing changes following Robert's review; audience results are not measured yet.

## AI Review Loop: ending hold, 17 November 2026

Robert found the 2.1-second pause after “Much cleaner” too long. V2 leaves about 0.33 seconds after the last word and closes the music smoothly. For fast developer comedy, start with a brief reaction beat after the punchline and check the actual gesture before adding a longer hold.

## AI Review Loop: transition flicker, 17 November 2026

Robert spotted a glitch around 0:20. The carousel exit exposed the previous full-size editor while its code was still changing, then crossfaded that text with the comparison. Keep one card through the handoff: Astra's final card expands into the comparison, and its old text clears before the new layout appears. The earlier editor stays hidden after the carousel begins.

The render review also caught an isolated capture with a black lower section, despite regular PNG capture. A near-uniform-frame check misses this because the visible upper section still contains detail. For this light-background episode, check every decoded frame for large near-black areas as well as uniform frames, and rerender any damaged capture before delivery.

## Billionaire Part 4 opening, 16 November 2026

Robert wants Part 4 to start on the former billionaire’s side of the swap, facing parents’ evening in the young body. State the swap in the opening line so someone arriving at this instalment understands the premise, then move straight into the lawyer excuse and Mum’s reply.

## Billionaire Part 4 viewer question, 16 November 2026

Robert selected “What part of YOUR life would break this billionaire?” to invite viewers to help write future situations. Let Mum’s punchline and the teacher’s reaction finish first, then ask the question. This is an editorial choice; no audience result is recorded yet.

## Alex Astro: Opus character and UI review, 16 November 2026

These preferences apply to the separate developer channel. Robert selected a kawaii pixel-art anime girl for Opus 5.5, combining Astra’s long-haired anime styling with the warm brown, cream and charcoal Opus reference palette. He approved the design and requested opus with 5.5 beneath it on her shirt. Generate individual high-quality poses; the selected final assets are native 2048×3072 images. Keep this cast separate from Norbert Explains.

Production review findings: wrap mixed inline button lettering in one whitespace-preserving span so flex layout does not remove the space in Sing in. Check message panels against the character’s hair before export. Measure sprite pivots from the feet rather than an extended hand. Normalize portrait framing to the actor’s body height so a higher-resolution asset does not produce an accidental tighter crop. The Opus entrance is tied to sending the request and occurs before 2 seconds. These are editing checks, not audience-retention results.

When zooming a character inside a clipped window, interpolate complete position-and-scale endpoints. Reusing an interpolated scale inside the starting position calculation briefly cropped Opus’s head between otherwise correct poses. Check the silhouette bounds through the whole transition, including the return to the wider view.

An encoded review caught one partially missing browser frame that the near-uniform-frame check did not flag. Compare repeated renders at matching frame numbers and inspect the lowest-detail frame. For this export, regular PNG capture through `VIDEO_DISABLE_SHARED_MEMORY_CAPTURE=1` fixed the installed browser’s shared-memory capture defect. Keep this as an available rendering fallback.

## Voice processing headroom, 17 November 2026

Robert liked the younger Opus voice but heard lower quality. The source and export formats were adequate; the audio pipeline had clipped transients during RMS matching before final loudness normalization. A safe final true peak does not prove that an earlier stage was undamaged. Preserve the waveform with uniform headroom attenuation or floating-point intermediates, then normalize loudness. Check the intermediate audio as well as the delivery. Compare changes at matching loudness and retain the liked voice take before spending credits on replacements. The dialogue regression fixture now checks unequal loud transients and quiet speech edges.

## Opus voice default approved, 17 November 2026

Robert approved Ayla, Bubbly, Cute & Expressive (ElevenLabs voice ID `b8JMPeNuVrqqWExQc8e9`), for Opus in future videos. Keep the youthful, expressive kawaii delivery and the corrected headroom processing from `ai-typo-v3-clean-audio.mp4`. Use `eleven_v4` and the developer-channel cast/profile records. This approval applies to Opus; the Norbert narrator and Alex’s future voice default are unchanged.

## Astra 6 and Gemini designs approved, 17 November 2026

Robert approved the two individual 2048×3072 pixel-art anime designs for the full-stack subscriber short. Astra 6 keeps dark hair, gold star details and a charcoal/ivory outfit; Gemini uses periwinkle-blue hair and a cobalt/lavender outfit. Keep their rendering finish consistent with Opus and use the approved assets in `channel/developer/assets/astra-gemini-v1.json` as identity references for later poses. Their voices have not been selected.

## Beer reference adaptation, 17 November 2026

Robert requested a 30–60 second beer explainer using Blender, Remotion, the OpenAI API and ElevenLabs MCP. During production he clarified that Miko could be regenerated in the reference's flat cartoon style. Treat that as this episode's direction, with the dark hair, teal outfit and red scarf retained. It does not record approval of the generated character assets or finished export.

- Calculate calibration length from the episode's fps. The CLI's fixed 180-frame range produced three seconds at 60fps. It now renders up to six seconds and stays within the episode duration.
- Measure the generated score before selecting its in/out points. This 42-second source had long quiet decays and an early fade; its active middle section supplied a steadier bed through short crossfades. Save both the original and the chosen edit.
- A final volume correction can preserve the picture exactly. This delivery used uniform gain with a copied video stream and verified matching video-stream hashes. Keep the same gain in the source composition and measure the final true peak.

## 17 November 2026: Nvidia reference motion review

Robert requested a Nvidia founding short based on the roller coaster reference, with Miko and Jensen in matching nonpixel cartoon artwork. This direction applies to this episode and does not change the channel default.

- Let an action change a prop before the character reacts. The revised opening shows a working CRT, a failed chip and then Jensen’s worried pose. Dedicated phone and working poses make the Sega call and recovery readable.
- Check the entire travel path of an assembling object. Raising a PCB and its components at the same time placed them across Jensen’s face. Shorter vertical moves kept the assembly below his chin.
- Keep a shared camera move continuous across adjacent explanation shots. Restarting the same move at each narration anchor caused a visible backward jump.
- Reserve short dissolves for changes in time or setting. Keep consequence shots direct, and keep narration captions above the transition layers.
- Face repeated equipment toward the camera’s usable view. Front-facing server panels were outside the portrait crop; panels facing the aisle made the hall readable.
- Measure a music bed through the entire edit. The first reused source had 40 half-second windows below −50 dBFS after mixing; the replacement active section, joined with a one-second crossfade, had none.
- Measure the playback channel layout before setting delivery gain. Duplicating this mono master into stereo raised its integrated level by about 3 dB. Saving a measured stereo master brought the encoded export to −16.03 LUFS and kept the editor consistent with the delivery.

- In the Nvidia v2 cash insert, the tray crossed Jensen’s legs. V3 keeps the cabinet visible, shows the hand releasing the handle and holds the open drawer for a beat. Compare the closed, moving and fully open frames from the delivery camera. Check that the tray still overlaps both runners at full travel.
- Register seated artwork at the hips as well as the shoes. In the diner, moving Jensen toward the centre made both cofounders visible. Keeping the saucer in the set let him lift the cup without taking the saucer with it.

## Beer V2 | Matching the mug and landing the last word, 17 November 2026

- When matching a Blender prop to a drawn grip, compare the base, rim, handle side and counter on the frames either side of the cut. The first dissolve in this revision made the glass transparent. A cut between opaque views kept the glass readable while the camera pulled back.
- For a generated set-down, track the prop separately from the character. Across the final five source cells, the mug base moved four pixels sideways as Miko let go. Registering the plate to the settled glass kept it planted while his hand and eyes finished the reaction.
- Use the recorded word that names the outcome. In the beer closing, “goes” begins at 38.28 seconds and “down” begins at 38.86. The wrist starts descending before “down.” The first table contact and both contact sounds belong on the latter word.
