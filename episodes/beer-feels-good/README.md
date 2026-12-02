# Why Does Beer Make You Feel Good?

A 39.83-second vertical science short starring Miko in the supplied reference’s flat cartoon style. The film follows alcohol into the brain and ends at the opening counter, where Miko sets his glass beside the coaster. [Current V2 render](../../renders/beer-feels-good/beer-feels-good-v2.mp4) · [Motion review](review-v2.md) · [Sources](sources.md)

Blender supplies the mug and ethanol model. The OpenAI character plates play from local atlases using Remotion frame numbers. The selected ElevenLabs Kai narration drives all 97 word onsets. Remotion assembles the edit, diagrams, captions, score and effects.

```sh
npm run media:prepare -- beer-feels-good
npm run check -- beer-feels-good
VIDEO_DISABLE_SHARED_MEMORY_CAPTURE=1 VIDEO_RENDER_CONCURRENCY=4 npm run render -- beer-feels-good --name=beer-feels-good-v2
npm run studio -- --port=3002
```

The Studio composition is `BeerFeelsGood`. The V1 export, its review and the source snapshot are available for comparison. [V1 render](../../renders/beer-feels-good/beer-feels-good-v1.mp4) · [V1 review](review.md) · [V1 source snapshot](versions/v1/)
