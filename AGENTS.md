# Video Machine

Video Machine hosts independent video projects. For a new video, start with the [in-chat creative brief](.agents/skills/video-machine/SKILL.md#new-video-form). Use the project Robert named. If the request or its context leaves that open, ask him to choose a project before pitching a style. Ask when he wants to review this video each time, using any answer already given for this episode. For a revision or sequel, use the named episode’s project. The [project registry](channel/projects.json) identifies each project’s profile, cast, style guide and earlier episodes.

Start with the [lesson index](LESSONS.md#find-a-production-lesson) and [dated reviews](learnings.md) for the selected project. Before pitching or drafting, apply the [hook and script pass](LESSONS.md#draft-the-hook-and-script) with that project’s examples and record the choice it informed in the episode brief. The November review supersedes older camera, caption, lighting and sound defaults for the episodes it covers. [Norbert Explains](channel/motion-pixel-style.md) uses clean Remotion graphics, crisp pixel characters and the approved teenage-boy narrator for shorts. [Alex Astro](channel/developer/style.md) uses the developer cast in pixel art with captions by the speaker, occasional full-color anime portraits, role-specific voices and actions timed to the dialogue.

The main format is 9:16 at 1080×1920. Use the episode's `aspectRatio`; pass `--landscape` only for a requested alternative.

- Keep the shared rig and settings reusable. Store story-specific text and timing in the episode manifest.
- Keep the exported video focused on the story. Use narration captions and necessary in-world text. Keep branding, chapter labels, episode counters, decorative callouts, title cards and production notes out of the video.
- Animate from Remotion frame numbers. Use local assets for final renders.
- Robert wants local preview and playback checks muted. Mute the browser and player before playback. Check exported sound by decoding, transcription and metering. Deliver the video with its mixed soundtrack.
- When a new video or an edit needs sound effects, start with Robert’s FASTEDITOR library. Use the [SFX Finder cue guide](.agents/skills/sfx-finder/SKILL.md) and his saved preferences to choose clips and time them to the action.
- Import timestamps for the selected narration take; run `npm run media:prepare -- <slug>` after changing narration.
- Validate with `npm run lint`, `npm test`, and `npm run check -- <slug>` after relevant changes. Inspect rendered frames and motion before describing a video as finished.
- For a new shot action, update the schema and scene renderer together.
- The connected ElevenLabs MCP generates media during authoring. The CLI renders saved media without credentials.
- Keep `production.json` factual. Mark user approval only when the user has given it.
