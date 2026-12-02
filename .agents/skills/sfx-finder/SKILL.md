---
name: sfx-finder
description: Choose and time sound effects from Robert’s local FASTEDITOR library for Video Machine edits. Use for pops, whooshes, other screen actions, or finding a sound similar to a reference clip.
---

# SFX Finder for Video Machine

Start with the action on screen. Check Robert’s saved `channelPreferences` in the [cinematic pack map](../../../channel/references/fasteditor-cinematic-sfx.json) for choices that apply to this shot.

## Pops and whooshes

These six IDs match the [listening reel](../../../renders/sfx-finder/pops-and-whooshes.mp4). The source times below are measured from the start of the original recording.

| ID | Screen action | File inside the cinematic pack | How to place it |
| --- | --- | --- | --- |
| P1 | One message or icon appears | `mix/floraphonic-ui-pop-up-5-197889.mp3` | Take the first pulse, from 0.010 to 0.088 s. Land it on the frame the bubble appears. The full file has three pulses. |
| P2 | Three dots or reactions appear in sequence | `mix/multi-pop-6-188170.mp3` | Reveal the three items on the existing hits around 0.04, 0.14 and 0.27 s. If the edit needs wider spacing, place individual hits. |
| P3 | A progress meter fills in steps | `mix/ui-pop-up-15-197897.mp3` | The eight pulses are about 0.10 s apart. Match each step to a pulse. Try `mix/ui-pop-up-14-197900.mp3` for the same rhythm in a lower register. |
| W1 | A card flicks off screen | `Swishes/Sharp swoosh.wav` | Put the accent around 0.18 s on the fastest part of the flick. The sound is short enough to settle before the next action. |
| W2 | One panel slides past and another takes its place | `mix/Fast whip.wav` | Let the sound rise as the panels move. Line up the accent around 0.32 s with the midpoint of the slide. |
| W3 | A covered answer is about to be revealed | `Swishes/Reverse riser 01.wav` | Start the trimmed swell about one second before the reveal. Uncover the answer on the crest at 1.40 s in the original and let the tail play. |

The OK message edit used the P1 source for UI appearances and the W2 source for moving between views. The reel demonstrates suggested edits for all six. The map’s `editCues` contains the trims and accent times. To put a trimmed clip on a timeline, subtract the time from its trim start to its chosen accent from the visual event time.

For a keypress, the OK short used `Clicks/Click_02.wav` on finger contact. The full-stack subscriber episode used `mix/dragon-studio-cash-register-kaching-376867.mp3` for money and `mix/dragon-studio-clock-ticking-down-376897.mp3` for the clock. The pack map records further examples under `episodeCues`.

Choose the level against the narrator in the actual scene. When Robert picks a sound for future videos, save the exact relative path, the screen action and his direction in `channelPreferences`. Keep feedback about one shot with that episode.

## Finding alternatives

Run these commands from the Video Machine repository root. Reference search works well for variations on a known pop. A tag narrows a description search to the matching files in the pack map.

```sh
.cache/sfx-finder-venv/bin/python .agents/skills/sfx-finder/scripts/search_sfx.py --tag pop --ref public/episodes/ok-message-motion-teen/sfx/pop.mp3 --top 4
.cache/sfx-finder-venv/bin/python .agents/skills/sfx-finder/scripts/search_sfx.py --tag whoosh --text "a quick sweep of air passing by" --top 4
```

Omit the tag to search the whole indexed library. The audio model compares the first ten seconds of each source. For a useful moment later in a long recording, audition the original. Copy the chosen file into the episode’s local assets and record the source path and trim with its cues.

After adding audio, run `.cache/sfx-finder-venv/bin/python .agents/skills/sfx-finder/scripts/index_sfx.py` to refresh the audio index. Tagged searches cover the files listed in the pack map. On a fresh checkout, create the environment with `uv venv --python 3.11 .cache/sfx-finder-venv`, then use `uv pip install --python .cache/sfx-finder-venv/bin/python -r .agents/skills/sfx-finder/requirements.txt 'torch>=2.6' 'transformers==5.23.0'`. Set `library_dir` in `~/.sfx-finder/config.json` to the map’s `libraryRoot` before the first index run.

Local audio search comes from [SFX Finder](https://github.com/thedomid/sfx-finder/tree/37a921817afeacb69910694244936cfcdd632e3b).
