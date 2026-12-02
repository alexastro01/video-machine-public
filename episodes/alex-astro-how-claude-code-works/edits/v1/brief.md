# How Does Claude Code Actually Handle All Your Work?

Alex Astro narrates Robert’s technical explainer. The finished reel follows his ten spoken beats, from “Let’s design Claude Code” through the send line. An exploded view opens on the first phrase. One bug then carries the viewer from the prompt to a passing test. The first consequence is visible when Alex says “fixed.” The model-only diagram continues through 0:07. Robert removed the statistics counter from the cut. [Narration](narration.txt) · [Timing and screen direction](direction.json)

## Creative decisions

Use Alex’s established Chris voice for the entire reel. His sole appearance is the physical keyboard press that selects **No**. The remaining shots give the whole screen to the program. Format is 1080 × 1920, 60 fps. Robert approved production of this script and will review the finished reel.

In the two retention curves Robert shared, the stronger reel already had a visible result in its opening seconds. That informed the decision to open the terminal on Alex’s first line and show the passing test before the first cut. The GitHub breakdown informed the opening exploded view. The Stripe reel follows one payment between stages. Here the same call, `add("2", 3)`, connects the test, the retry and the ending. The elevator reference informed the word-by-word tool entries. The RAM and Mac references informed the cut back to the same prompt. [Hook and script lessons](../../LESSONS.md#draft-the-hook-and-script) · [Project reviews](../../learnings.md) · [Explainer references](../../channel/developer/references/explainer/README.md) · [Stripe motion study](../../channel/developer/references/explainer/stripe-under-the-hood.md)

## Picture and sound

| Time | Action |
| --- | --- |
| 0:00 | Copper terminal opens into four layers. Type “fix this bug.” The status flips to passed on “fixed.” |
| 0:05 | The model and the laptop sit on opposite sides of a broken link. A text response appears under the model. |
| 0:09 | Search for the function, match the filename and open the return line. Grep, Glob and Read each register on screen. |
| 0:16 | One test expects 5. Subtraction returns −1. Ordinary addition returns the string “23.” Converting the inputs produces the number 5. Each response travels back to Claude. |
| 0:24 | The permission prompt waits. Alex reaches for the key. The press selects No. The command is denied. |
| 0:30 | A fresh session opens. The developer’s project instruction goes on CLAUDE.md. Claude’s own observation goes on MEMORY.md. |
| 0:36 | Earlier chat turns fold into a summary. A new turn opens below it. |
| 0:40 | Read, act, check and repeat light up on the spoken words. |
| 0:44 | Return to the original prompt and show the tested change in src/math.js. |
| 0:47 | A file crosses to a developer friend while Alex delivers the last line. |

The sound mix pairs the recorded word onsets with individual key touches, two distinct failed-test beats, the passing result and Alex’s key press. The notes in this example reflect Anthropic’s distinction between project instructions and auto memory. The default-mode prompt illustrates a local permission decision. [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works) · [Memory](https://code.claude.com/docs/en/memory) · [Permissions](https://code.claude.com/docs/en/permissions) · [Test results](test-results.json)
