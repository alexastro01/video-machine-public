# What If You Were Immortal?

A planned 6–8 minute, 1920×1080 film starring the red-scarf character as Norbert. The first production checkpoint is exported: [89.6-second opening sample](../../renders/immortal/immortal-sample-v1.mp4), 30 fps, natural-speed dialogue. The full film remains in preproduction.

Norbert uses the younger Kai voice Robert selected. The narrator is Amara; the recurring witch and her officer disguise use Jessica. Four-pose cast sheets, clean alpha sprites, native GIF sources, matching location views and prompts are saved for reuse.

- [Current sample timeline](timeline.json)
- [Editable HyperFrames project](hyperframes/index.html)
- [Selected voices](voice-plan.json)
- [Cast poses](assets/poses-v1.json) and [animation registry](assets/animations-v1.json)
- [Full-film script](script-v1.md), [visual plan](visual-plan.md), [confirmed brief](brief.json)
- [Sample cost breakdown](sample-spend.md), [spend ledger](spend-ledger.json), [budget](budget.md), [historical sources](sources.md)
- [Production review](review.md)

The US$15 cap covers this sample, including auditions and discarded attempts. OpenAI still-image costs are held conservatively because the bundled CLI does not save returned usage. ElevenLabs reported charges and native GIF usage calculations remain separate. No full-film spending cap has been approved.

Rebuild the sample from saved media, without credentials:

```sh
npm run media:prepare -- immortal
npm run lint
npm test
npm run check -- immortal
npm run render -- immortal --landscape --name=immortal-sample-v1
```

`media:prepare` aligns the saved selected dialogue, rebuilds the mix and captions, and bundles the deterministic Three.js scene into HyperFrames. It does not generate paid media. If source character art or GIFs change, run `uv run --no-project --with numpy --with scipy --with pillow -- python scripts/immortal-assets.py` first, then prepare again. The GIF planning helper preserves reviewed source selections and existing prompts.

Original script and thumbnail are preserved under `references/`. The initial 88-second written plan and CLI scaffold are planning history; `timeline.json` is the actual audio-aligned edit.
