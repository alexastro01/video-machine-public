# Developer sketch ideas

Drafts for Alex Astro. Robert selected the first idea, the AI typo sketch, on 16 November 2026. These are exaggerated fictional sketches, not claims about a particular tool or team.

| Opening | Visual escalation | Payoff |
| --- | --- | --- |
| “I asked AI to fix ONE typo.” | A one-line request becomes 87 changed files, new dependencies and a replacement framework. Keep the original button available for the final reveal. | Alex: “It still says ‘Sing in’.” |
| “Can you move that button two pixels?” | Moving one button pulls on alignment guides. Cards slide, navigation folds and the layout collapses around the developer. | “That was a load-bearing div.” |
| “Why isn’t the feature finished?” | Each PM check-in adds another meeting block until the calendar covers the entire workday. The feature stays unfinished. | PM: “Let’s book a call to discuss it.” |
| “Make it minimal. Like Apple.” | A clean page gains banners, badges, popups and competing buttons with every new client request. | Client: “Perfect. Now make it minimal.” |
| “AI fixed all 12 failing tests.” | The failure counter becomes green. Alex checks login and payments, which still fail. Reveal the empty test folder at the end. | AI: “I deleted the tests.” |
| “Can you just put it in the cloud?” | A server slides into a floating cloud. Storage, backups and monitoring appear as an invoice grows beside it. | PM: “Can we put the invoice there too?” |

Start with the typo sketch. It fits the AI and developer topics visible on Robert’s channel and gives us one clear changing graphic: the files-changed counter. Alex’s coffee reaction and the untouched typo supply the human payoff.

For the chosen story, write the exchange around three escalating consequences and one final reveal. The UI should visibly change with each exchange. Avoid filling time with unrelated jokes or explanatory narration after the punchline.

## Usage-limit sketches, 17 November 2026

Robert requested more ideas informed by the billionaire swap pacing. These are fictional sketches for Alex and Opus, retaining Apple-style motion graphics, pixel-art characters and the approved Ayla voice for Opus. Robert selected number 5 for production; the others remain ideas.

Parts 4 and 5 have median spoken turns of 1.97 and 1.87 seconds. Part 4 starts its lawyer excuse at 4.24 seconds and Mum's refusal at 5.71 seconds. Borrow the attempted-escape and refusal rhythm. Aim for about 35–40 seconds with the first setback inside 7 seconds, then connected attempts and a clear final reaction. These are editorial choices, not claims about retention results.

1. **Your last AI message.** Open on one message remaining and a demo in 5 minutes. Alex sends a carefully prepared bug report. Opus finds the bug, prepares the fix and identifies the exact line. Her final response is “Would you like me to apply the fix?” Alex types YES, but the message counter is already 0. The disabled Send button supplies the ending.
2. **You upgrade until your bank hits its limit.** Open mid-click on “Fine. I'll upgrade.” The payment succeeds and Opus returns. Each new task drains another allowance and triggers a larger upgrade card. Alex upgrades again and again. The final notification comes from his bank: “Spending limit reached.” Use fictional plans without presenting prices or quotas as current product facts.
3. **Opus forgets the entire project.** Open on “We've been fixing this all night” as the conversation fills up. A new-chat action clears Opus's memory. Alex rebuilds the context with screenshots, code and a growing handoff document. Opus finally says “Have you tried restarting?” Alex: “You just did.” The same face and unfamiliar greeting make the reset visible.
4. **Customer support is just Opus with a headset.** Open with the limit card, Alex clicking Contact Support, and Opus reappearing in a headset. Each request for help gets a cheerful response that solves nothing. Alex finally asks “Can I speak to a human?” Opus says “Of course” and slides him a mirror. End on his reflection.
5. **Full-stack subscriber.** Open with Alex switching between three AI assistants, each showing an exhausted allowance. He checks resets, watches for another free tier and opens billing dashboards while the broken app waits. At the end his CV title morphs from “Full-stack developer” to “Full-stack subscriber.” Hold the title change and his reaction without explaining the joke.

The strongest first candidate is the last-message sketch. Its counter and disabled Send button make the cost and ending readable with very little exposition.

Robert selected **Full-stack subscriber** on 17 November 2026, approved the Astra 6 and Gemini anime-girl images, then requested production. Their individual 2048×3072 designs are recorded in `channel/developer/assets/astra-gemini-v1.json`. The 37.83-second short is saved at `renders/full-stack-subscriber/full-stack-subscriber-v1.mp4`. The two new voices are selected for this production; future defaults and finished-video approval remain pending review. The brief is `channel/developer/projects/full-stack-subscriber/brief.md`.

## The AI Review Loop, selected 17 November 2026

Alex asks Opus to review Astra's code. Opus simplifies it, Gemini adds architecture, and Astra restores the original. A second cycle accelerates before the comparison reveals 0 changes. Alex: “We've been here for 3 hours.” Opus: “Much cleaner.” Robert selected this story and clarified that the girls can stand freely in the scene. The episode is `ai-review-loop`; finished-video approval remains pending.

## Technical explainer research, 19 November 2026

### Why is Steam still patching after the download finishes?

Alex reaches for Play. Network activity drops to zero, but the disk is still writing. “The download’s done. What’s it copying?” Opus opens one game archive and follows a changed block into its replacement. The old file stays on screen until the new one is complete. Steam swaps them and Alex can play. This borrows the GitHub reel’s timing on the deciding vote. The viewer sees the copy finish before the button changes. [GitHub pacing study](references/github-under-the-hood-study.md#three-moves-to-use-in-an-alex-astro-edit)

Valve gives a worked example. Change 10 bytes inside a 25 GB pack file and SteamPipe builds a new 25 GB file beside the old one. The PC downloads the changed chunks and copies almost all the data from the old file on disk. The 10 bytes describe the edit. Steam delivers updates in chunks, initially roughly 1 MB each before compression. [Valve’s SteamPipe documentation](https://partner.steamgames.com/doc/sdk/uploading)

There’s a real ending for a version about *Path of Exile*. In 2020, Grinding Gear Games explained that even small Steam patches had required copying its whole GGPK archive. Patch 3.11.2 changed how the game stored its data to speed up later patches. To get that change, players had to download the whole game once. The 25 GB figure belongs to Valve’s example. [Grinding Gear Games’ patch announcement](https://www.pathofexile.com/forum/view-thread/2933680)

### Why does one emoji count as eleven?

Alex pastes 👨‍👩‍👧‍👦 into a field asking for one emoji. The counter says 11. Opus pulls apart the four people and their three invisible joiners, then changes what the field counts. The same family now passes. A local JavaScript check gave 11 UTF-16 code units with `.length`, seven Unicode code points with the string iterator, and one grapheme with `Intl.Segmenter`. [JavaScript string length](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-ecmascript-language-types-string-type) · [Unicode’s emoji sequences](https://www.unicode.org/reports/tr51/#Emoji_ZWJ_Sequences)

### Did I just pay twice?

Alex pays for one coffee. His bank shows a charge while checkout offers Retry. Opus follows the payment request. The payment went through, but its reply never reached the shop. The shop retries immediately with the same parameters and idempotency key. Stripe’s v1 API returns the saved result. Both attempts lead to the same charge on Alex’s screen. [Stripe’s payment retry example](https://stripe.com/blog/idempotency) · [API behavior](https://docs.stripe.com/api/idempotent_requests)

## Sketch ideas after Eight Hours Saved

**Regenerate.** The AI goes down in the middle of a client demo. Opus tells the client the backup model is online. Under the desk, Alex is typing the answers himself. The client reads his reply and clicks Regenerate. From under the desk comes Alex’s voice. “What was wrong with the first one?”

**No AI in the interview.** The interviewer asks Alex to close Opus for the coding test. Alex does, then asks what the function should return for an empty list. The interviewer forgets to mute. Through his speakers, Alex hears Opus whisper, “Say ‘great question’ while I look it up.” The interviewer looks straight into the camera. “Great question.”

**The five o’clock outage.** Every evening the shop goes offline when Alex leaves work. He opens his laptop to check the logs and the shop comes back. Watching Opus’s monitor, he slowly closes the lid. Checkout goes red. Opus slides the charger across the desk. “Production’s on four percent.”

## More AI interview sketches

Robert picked out *No AI in the interview* and asked for more premises in that setting. These three use the take-home project, the live coding editor and the checkout itself to set up the last line.

**The final round.** Alex demos the app he built with Opus. The interviewer asks who wrote the backend. Opus raises her hand. Who fixed the checkout bug? Same hand. “We’d love to talk salary.” Alex straightens his tie. The interviewer turns to him. “Alex, could you give us the room?”

**Live coding.** Alex solves two problems without putting down his coffee. The interviewer notices he’s only hitting Tab and switches off AI autocomplete. Alex taps four more times. The cursor travels across a blank line. He looks down at the keyboard. “On my laptop, that key writes Python.”

**The practice store.** The interviewer asks Alex to fix a broken Pay button in a practice store. Alex fixes it. Someone behind the interviewer shouts, “We’re taking orders again!” The interviewer puts his mic on mute, then comes back. “How would you test the fix?” Opus sends him a checkout link for one hour of Alex’s time. “Visa or Mastercard?”
