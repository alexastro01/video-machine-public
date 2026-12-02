# Inbox.png

Alex has one unread email. His inbox has taken eight seconds to load it. Opus gets it open, Gemini tries to delete the spam, and Astra discovers what Opus shipped.

[Watch the Reel](../../renders/inbox-dot-png/inbox-dot-png-v1.mp4) · [Instagram caption](instagram-caption.txt) · [Cover](../../renders/inbox-dot-png/inbox-dot-png-cover.jpg) · [Remotion editor](http://localhost:3070/InboxDotPng)

## Dialogue

| Speaker | Line |
| --- | --- |
| Alex | Eight seconds and my inbox is still loading? |
| Opus | Try it now. |
| Alex | Whoa. Gemini, delete that spam. |
| Gemini | I've clicked the trash three times. |
| Alex | Astra, try dragging the email. |
| Astra | Why is the trash coming with it? |
| Alex | Opus. Is my inbox a screenshot? |
| Opus | I made a dark one too. |

## Editing

The episode plan holds the dialogue, interface copy, source-take windows and words that trigger each action. The edit uses the four cast recordings and the same matted character artwork as *AI Review Loop* V5. The mail images are local PNGs rendered at twice their on-screen size. [Episode plan](plan.json) · [Voice records](voice-provenance.json) · [Production review](review.md)

To rebuild locally from the repository root, run the first command after editing the mailbox design. Media preparation uses the saved recordings, word alignments, sound effects and music.

```sh
node --import tsx scripts/inbox-png-images.tsx
npm run media:prepare -- inbox-dot-png
npm run check -- inbox-dot-png
VIDEO_DISABLE_SHARED_MEMORY_CAPTURE=1 VIDEO_RENDER_CONCURRENCY=3 npm run render -- inbox-dot-png --name=inbox-dot-png-v1
npm run verify -- inbox-dot-png --name=inbox-dot-png-v1
```
