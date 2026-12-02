---
name: video-machine
description: Make or revise Norbert Explains and Alex Astro videos. Use the in-chat creative brief for new episodes and the saved edit for revisions.
---

# Produce a Video Machine episode

Work from the repository root. The [project registry](../../../channel/projects.json) points to each project’s style guide, profile and cast. Once the project is known, use the [lesson index](../../../LESSONS.md#find-a-production-lesson) and [dated notes](../../../learnings.md) to find the relevant script, review or reference study **before pitching or drafting**. Start with Robert’s current direction, then the episode’s saved choices, then the project defaults.

## Start in chat

- **New video or sequel.** Use the short form below. For a sequel, carry over the cast, voices and story state from the named installment.
- **Revision or continuation.** Look up the named episode with `npm run episode -- status <id>`. Open its project guide, saved brief, review and exact cut. Use the lessons for the requested change. A timing or caption edit keeps the chosen words. Ask only if a missing decision would change the edit. For a new story borrowing the look of a previous cut, use the new-video form.
- **Ideas only.** Establish the project, read its scripting examples and use the [script pass](../../../LESSONS.md#draft-the-hook-and-script) to pair each pitch’s opening with an ending it can deliver. Let Robert choose the story before starting production.

### New-video form

For “make a new video,” the first reply is one short form in chat. Fill in what the request, attachments and current conversation already settle. Ask the unanswered creative questions together with `request_user_input_async` when available, or a short numbered list in plain chat. Offer concrete choices and accept a free-text answer. Wait for the choices needed for this episode before making assets or rendering. If Robert has already answered or explicitly delegated those choices, proceed.

| When the choice is open | What to ask |
| --- | --- |
| Project | Which project is this for? Offer the registered projects by name. Describe Alex Astro as anime developer sketches and technical explainers, and Norbert Explains as pixel-character explainers and what-ifs. Use an explicitly named project or the established project of a named episode. A tech topic alone could fit either. |
| Story and reference | Do you have a topic, opening line, script or reference in mind, or would you like me to pitch? Accept a supplied hook, a request for options or a topic with the writing left to you. Once the project is known, suggest a relevant cut and what you would borrow. If Robert wants ideas, offer two or three for that project, each with an opening action and an ending. |
| Next review | What would you like to see next? Offer **the script**, **the script and a playable opening**, or **the finished video**. Robert wants to choose for each new video, including sequels. If he already specified a checkpoint for this episode, use that answer. Otherwise ask, even when the rest of the brief is complete. |

When Robert has chosen the project, show its relevant preset in one line. Take cast, voice, captions, frame rate, aspect ratio and reference cuts from that project. Borrow a specific element from another project when Robert asks, keeping the destination project’s other choices. Check `npm run episode -- list --project <project>` before pitching. If he explicitly delegates the project choice, name your selection and why it fits.

After the direction is settled, run `npm run episode -- brief <slug> --project <project> --title "<title>"`. Its folder name is the episode ID to use for media, renders and checks. Save Robert’s exact lines, links and review choice there. Fill in the proposed treatment yourself as you write. An existing user brief remains the record for its episode. Carry later corrections into that record. Put the full episode ID, project ID and timing in `episode.json` and the spoken script in `narration.txt`.

Keep feedback on an individual cut in its episode review. When a review yields a reusable lesson, add the observed change and a link to the cut in the [dated notes](../../../learnings.md). When Robert adopts a choice for future videos, update that project’s existing style, cast or voice record. A retention result belongs to its published cut and platform.

When Robert asks to add a project, give it its own profile, style guide and cast or narrator record. Register their paths in `channel/projects.json`. For its first script, use the project brief with a supplied reference or a shared writing lesson. A new episode within an existing series uses the series’ project.

## Norbert Explains defaults

Use the [approved OK v3 direction and scripting examples](../../../channel/motion-pixel-style.md#scripting-and-hooks), [profile](../../../channel/profile.json), [cast](../../../channel/cast.json) and [story notes](../../../channel/style.md). New shorts use clean Remotion motion graphics, crisp pixel characters and Kai’s teenage-boy narration. Choose a narrator separately for long-form.

## Alex Astro

Use the [Alex Astro scripting examples and reference cuts](../../../channel/developer/style.md#scripting-and-hooks), [developer profile](../../../channel/developer/profile.json) and [cast and voice records](../../../channel/developer/cast.json). Build around the anime cast’s dialogue and a visible software action. Match the exact reference Robert names, including any episode-specific voice choice.

## Make and review the cut

1. **Write the story.** Use the [hook and script pass](../../../LESSONS.md#draft-the-hook-and-script) with the selected project’s examples. Fill in the opening line and picture, the first consequence and the detail that earns the ending. In the brief, link the earlier review or study you used and say which line, action or reveal it changed. Preserve Robert’s fixed wording. Keep sources for factual claims beside the script. If he chose a script review, send the actual script with its opening action in chat and wait before generating voices or artwork.
2. **Build from the reference.** Open the chosen edit and its review. Pick the shot, transition or performance to match. Author this episode’s manifest and Remotion composition using the selected channel’s components. For a supplied clip or unfamiliar style, use the [reference review workflow](../../../channel/reference-review.md). The [older world recipes](references/legacy-worlds.md) cover an explicitly selected world or an existing episode built with it.
3. **Time the edit to the performance.** Use the selected role’s voice and provider. For ElevenLabs, check availability and the estimate, start generation once, and retrieve that run. Save the selected recordings locally, import their word timings and run `npm run media:prepare -- <slug>` after changing narration. Keep provider settings and generation IDs in media provenance. Use the [FASTEDITOR cue guide](../sfx-finder/SKILL.md) for effects. Keep the channel’s captions and story-essential text in the picture.
4. **Review the opening before the full render.** Watch it at phone size on mute. Can you identify the situation from the first picture? Play it with sound through the first consequence in the brief. If the script promises a file opening, find the frame where it opens. Compare the named reference trait in motion and fix any mismatch. For a script and playable opening review, send both and wait for feedback. For a finished-video request, do this check yourself and continue.
5. **Watch the exported cut.** At normal playback speed, check that the payoff answers the opening, progress survives each cut, words are audible and captions clear the action. Rewatch decisive contacts, speaker handoffs and the ending. In `episodes/<slug>/review.md`, record where the first consequence and payoff actually land, with timestamps and any fixes. Run `npm run lint`, `npm test`, `npm run check -- <slug>`, and verify the named export. Preserve earlier cuts and deliver the MP4 and editor URL. Record Robert’s approval only when he gives it.

Use `npm run render -- <slug> --calibration` for the first six seconds, `--range=<first>:<last>` for a particular beat, `--stills` for the storyboard and `--preview` for a smaller full cut. Named exports use `--name=<slug>-v<n>`. The manifest supplies the aspect ratio. Render any requested alternative in its own framing.
