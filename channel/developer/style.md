# Alex Astro

Alex Astro makes developer sketches and technical explainers. Stage the story around something a developer can recognize on screen, such as a failed build, an unread reply or a request waiting for a GPU. Let Alex, Opus, Astra or Gemini act on it. In a sketch, the result sets up the next line. In an explainer, keep the same request or object visible as its state changes.

## Channel visual identity

Robert chose the field-caption pixel treatment on 21 November 2026. Use the recurring cast as expressive pixel characters, with clear captions near the speaker. For dialogue close-ups, place the speaking character’s full-color anime portrait on the left and the words on the right over a neutral backdrop with an 85% blur blend. Keep large visual changes for story events. In a game scene, put the party, boss and headline on the road’s centerline. Show counters, maps and credits when the viewer needs them. [Selected opening and production brief](../../episodes/alex-astro-instagram-algorithm-rpg/brief.md)

Use the first 6.4 seconds of *Job Market* as a pacing reference for the whole pixel-art short. Envelopes hit the road while Alex asks his question. The chat head switches to Opus for her answer, then Alex raises two fingers on “two.” Give the middle scenes and the ending that same rhythm. Time character gestures and prop movement to the dialogue, and bring back the active speaker’s chat head for later exchanges and the final joke. [Play the opening](../../renders/alex-astro-job-market-hell/junior-town-hook-v3.mp4) · [Robert’s feedback](../../episodes/alex-astro-job-market-hell/review.md#feedback-after-posting)

## Scripting and hooks

- **Developer sketch.** Open on a request someone in the scene has a reason to make. In AI Review Loop, Alex asks Opus to review Astra’s code while the screen already shows a working £5.00 result. Each reviewer changes the implementation and hands it on. The second round takes only a few words. The audience sees **0 changes** before Alex mentions the three hours and Opus says “Much cleaner.” Write what the viewer will know just before the last line. [Script](../../episodes/ai-review-loop/script.md) · [V5 timing review](../../episodes/ai-review-loop/review-v5.md)
- **Explainer.** Give Alex one identifiable request, job or object to follow and a question about what happens to it. Use GitHub for a request moving through a system, the 4 GB laptop for a familiar failure, or the Mac vs. PC race for a surprising comparison. In the GitHub reference, the third replica votes before the branch changes. Give that deciding step enough time to read. [Explainer references and directing guide](references/explainer/README.md) · [GitHub vote timing](references/github-under-the-hood-study.md#three-moves-to-use-in-an-alex-astro-edit)

For a dialogue rewrite, read each role’s lines in order and check what the character has just seen. In Inbox.png the trash icon moves with the dragged email. That gives Alex a reason to ask whether his inbox is a screenshot and earns “I made a dark one too.” [Inbox.png dialogue](../../episodes/inbox-dot-png/narration.txt)

## Cast and voices

Base sprites and reaction portraits on the project’s character designs. Use each character’s selected voice. Cast the people the scene calls for. They can share the room with Alex or appear in an interface when the story puts them there. A reaction starts when the character sees or hears its cause. The cast record distinguishes standing voice approvals from a take selected for one episode. For a revision, use the named edit’s artwork, recordings and voice provenance. [Project profile](profile.json) · [Cast and voice records](cast.json) · [Character cutouts](../../episodes/ai-review-loop/assets/actors.json)

## Choose a reference for the shot

| When the story needs | What to look at |
| --- | --- |
| A change of speaker | In AI Review Loop v5, Gemini is visible while Alex finishes. The light moves to her when she answers. [V5 review](../../episodes/ai-review-loop/review-v5.md) |
| A joke told through the UI | In Inbox.png the email action lands on the spoken cue. Time the action first, then give the characters time to see the result. [Inbox.png](../../renders/inbox-dot-png/inbox-dot-png-v1.mp4) |
| A technical explanation | Follow one commit through GitHub, one browser tab into a storage drawer or one document between processors. Pick the reference that shows the change your viewer needs to understand. [Explainer collection](references/explainer/README.md) |
| A sequence of comparisons | The anime profile-picture study shows each input, reading and verdict in the same layout. [Timing study](references/anime-pfp-study.md) |

Use the project’s Remotion cast components for speaker focus, gesture timing and UI actions. Match the named reference at phone size in playback. Watch the speaker handoff with sound and check that the viewer can read the result before the reaction or final line. [Remotion components](../../src/developer/primitives.tsx)

## Time and review software actions

- Robert asked to carry the Claude Code reel’s synchronization into new styles. Align captions to the final spoken words, time the physical contact and its sound together, and check the encoded opening on a phone-size player. In the Instagram RPG this carries through to the speaking sprite, the rhyme and the boss split. [Claude Code review](../../episodes/alex-astro-how-claude-code-works/review.md) · [Instagram RPG brief](../../episodes/alex-astro-instagram-algorithm-rpg/brief.md)
- For a new UI action, put the click or state change on its recorded cue. LottieFiles gives a card entrance 200–350 ms, or 12–21 frames at 60 fps. Use that as a starting point when choosing how the card settles. [Motion design skill](../../.agents/skills/motion-design/SKILL.md) · [Timing and easing tables](../../.agents/skills/motion-design/reference/timing-easing-tables.md)
- When matching a reference, extract both shots at the same frame rate and start them on the same cue. Crop to the control or cursor and run Reanimate’s `compare.ts` with `--offset 0`. Its default auto-alignment can hide a late response. For a one-frame tolerance at 60 fps, add `--motion-threshold 0.017`. [Reanimate](../../.agents/skills/reanimate/SKILL.md) · [Comparison guide](../../.agents/skills/reanimate/references/verify.md)
- To choose between two edits, run the blind review player with an output directory under `renders/`, followed by `--round`, a round name and both MP4 paths. Scrub the cuts together in the generated `index.html`. Mute both the browser and the player for local QA. Decode the soundtrack to check dialogue and effects timing. [Review player](../../scripts/vendor/motionmaxxing/blind_review.py) · [Upstream version](https://github.com/Tejashmakwana/motionmaxxing/blob/8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c/scripts/blind_review.py)

On a fresh checkout, install Reanimate’s locked dependencies and its capture browser from the repository root.

```sh
(cd .agents/skills/reanimate/scripts && npm exec --yes --package=bun@1.4.4 -- sh -c 'bun install --frozen-lockfile && bash setup.sh')
```
