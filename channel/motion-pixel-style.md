# Norbert Explains video style

Robert approved this style for Norbert Explains on 14 November 2026 after reviewing the polished OK message short. Use it for new Norbert Explains videos unless he requests another direction. [Approved v3 export](../renders/ok-message-motion/ok-message-teen-boy-voice-1p2x-v3.mp4) · [Motion review](../episodes/ok-message-motion-teen/motion-review.md)

## Visual language

Use clean motion graphics with crisp pixel-art characters. Animated messages, diagrams, objects and typography explain the idea; Miko and the supporting cast act out its human consequences. Keep his red scarf and established identity. Match new supporting characters to the saved cast references.

Use an off-white background, dark text, blue accents, muted red for imagined danger or conflict, and muted green for reassuring context. Soft card shadows and a few overlapping layers supply depth. Use an SF Pro-style sans serif with locally saved Inter available for rendering, local SVG icons and story-specific UI. Render graphics and text at delivery resolution. Preserve intentional square character pixels.

The normal short is 1080×1920, 9:16, with graphic movement rendered at 60fps. Use the episode's aspect ratio when another format is requested. Choose length from the story. Keep Kai's approved youthful male voice as the default for shorts; select long-form narration per project. The OK episode's 1.2× speed is an episode choice, not an automatic speed rule.

## Scripting and hooks

Give the viewer a situation they can recognize in the first picture and a reason to stay for the answer. Robert’s November hook review asks whether someone could describe the central question after the first two or three seconds. A face making a specific accusation can do that. So can an object behaving strangely. Start the voice with the opening action. [Norbert hook review](../learnings.md#hooks-and-the-first-few-seconds)

- **Everyday mystery.** “Unplug an electric guitar. Barely a plink. Where’s the roar?” The viewer hears the quiet strum before hearing any physics. The script follows that vibration through the pickup, cable, amp and speaker. Plugging the guitar back in lets the viewer hear the answer. [Guitar narration](../episodes/guitar-pickup/narration.txt)
- **What-if.** “You get paid for lying.” The first lie earns cash. One of the early lies is “I passed my exams!” When the money exposes it, “You FAILED your exams?” makes the ending personal. For a new story, choose an opening action whose consequence can return at the end. [Paid for Lying narration](../episodes/paid-for-lying/narration.txt)

Check the moment the premise gives way to explanation. Several Norbert shorts in the 15 November audit had drops around 4–8 seconds. Use that window to look for a repeated setup and try showing the next consequence there. The sample identifies a place to test. [Sampled retention curves](analytics/2026-11-15/report.md#where-the-retention-curves-fall)

## Motion and storytelling

- When a hook builds one word at a time, show its subject and a developing action during that build. The question can remain the hook without delaying the picture until its last word.
- Carry a recognisable object through connected beats. A message can enlarge, lose its tone cues, become a draft and resolve into a reply. Choose the object for each story.
- Give movement a cause, destination and settle. Use strong ease-out entrances, ease-in-out travel and a small starting scale. Stagger dependent details and let viewers register a reveal.
- Keep one dominant focal point. Time highlights and colour changes to the spoken subject. Interpolate colour changes and keep the palette restrained.
- Align a travelling object with its drawn route. Trigger press feedback, ripples and sound at contact. Inspect preparation, action and recovery at the final playback speed.
- Use scene-specific character reactions and finite actions. Keep feet and pivots stable. Preserve native animation cadence; hold a useful pose after an action.
- Use Blender or Three.js when physical depth or a mechanism helps explain the idea. Remotion owns the complete edit, graphic choreography, captions and audio.
- If an exact loop is wanted, design the closing action and picture to match the opening.

## Text and sound

Use narration captions in short, usually 1–2-word chunks, between the centre and bottom. Keep bold white text with a dark outline clear of faces, hands and important objects. Show additional text only when it belongs to the story or is necessary to understand the explanation. Keep the opening free of duplicate headings and banners.

Reveal each word on its recorded onset. `src/engine/progressive-captions.ts` turns short chunks and exact-take word timings into shared display and SRT states. Check pauses within a chunk so the second word does not appear while the first word is still being spoken.

Use Robert's local sound library for message arrivals, typing, movement and contact. Give each authored moving action a synchronized effect, with small UI cues quieter than the main reveal. Preserve full word edges and natural speaker handoffs. Keep an audible music bed throughout ordinary explainers, below the narrator; remove it only when a deliberate sound demonstration needs silence. Check for rests and existing fades in the source. Prepare captions and visual cues from the selected recording; a new voice needs its own timings.

## Production and review

Keep story text and timing in the episode. Reuse the helpers and measured character assets from `src/ok-motion/` without inheriting the OK script or setting. A legacy CLI draft is a scaffold; author the new episode's Remotion composition and shot plan before final rendering.

Robert requested Remotion review instead of desktop screen sharing on 15 November 2026. Use Remotion renders, exported motion sequences, frame and timing checks, and encoded-media verification for video reviews. Access his desktop only if he explicitly requests it.

Derive every animation from frame numbers, save media locally and inspect normal-speed motion as well as frames. Review the first seconds on mute, the reveal, speaker handoffs, contact feedback and the complete ending. Run the project's lint, tests and episode checks after relevant code changes. Record approval only when Robert gives it.

After publication, compare entry and viewing depth separately and retain each platform's metric definitions. Use similar upload ages, flag fresh or missing data, and keep the approved visual style consistent while testing the opening structure.

Older voxel-world guides and renderer tokens remain available for deliberate alternatives and existing episodes.
