import { z } from "zod";

export const actionNames = [
  "reveal",
  "wave",
  "step",
  "catch",
  "dodge",
  "stop",
  "bicycle",
  "recover",
  "wait",
  "turn",
  "meet",
  "upload",
  "specimen",
  "scan",
  "archive",
  "preserve",
  "duplicate",
  "choose",
  "wake",
  "strike",
  "puzzle",
  "eat",
  "warn",
  "treat",
  "survive",
  "approach",
  "crumble",
  "brake",
  "trade",
  "abdicate",
  "ocean",
  "serve",
  "toast",
  "cancel",
  "land",
] as const;
export const focusTargets = [
  "copy",
  "cloud",
  "worm",
  "fly",
  "brain",
  "tissue",
  "servers",
  "preservation",
  "original",
  "pair",
  "portal",
  "upload-button",
  "straw",
  "tinder",
  "villagers",
  "food",
  "stocks",
  "tools",
  "traveler",
] as const;
const focusCueSchema = z.object({
  target: z.enum(focusTargets),
  anchor: z.string().min(1),
  at: z.number().min(-0.05).default(0),
  duration: z.number().positive().max(12).default(2.4),
  zoom: z.number().min(0).max(1).default(0.6),
});
export const sceneSchema = z.object({
  id: z.string().min(1),
  set: z.enum([
    "street",
    "cafe",
    "crossing",
    "park",
    "upload-lab",
    "neuron-gallery",
    "data-vault",
    "preservation-room",
    "identity-room",
    "tudor-cottage",
    "tudor-village",
    "tudor-market",
    "tudor-square",
    "tudor-clinic",
    "uk-cockpit",
    "uk-map",
    "uk-calais",
    "uk-tunnel",
    "uk-trading",
    "uk-throne",
    "uk-sea",
    "uk-chipshop",
    "uk-pub",
    "uk-stadium",
    "uk-dublin",
  ]),
  specimen: z.enum(["none", "worm", "fly", "human", "tissue"]).default("none"),
  action: z.enum(actionNames),
  start: z.number().nonnegative(),
  duration: z.number().positive(),
  anchor: z.string().min(1),
  actionAnchor: z.string().optional(),
  actionCue: z.number().nonnegative().optional(),
  focus: z.array(focusCueSchema).default([]),
  label: z.string(),
  timeOfDay: z.enum(["day", "evening"]).default("day"),
});
const assetPath = z
  .string()
  .min(1)
  .refine(
    (p) => !p.startsWith("/") && !p.includes("..") && !p.includes("://"),
    "Use a local path inside public/",
  );
const reviewEditSchema = z.object({
  style: z.literal("nov-2026"),
  scenery: z.enum(["geometry", "pixel-village-v1"]).default("geometry"),
  wipeColors: z
    .tuple([
      z.string().regex(/^#[0-9a-fA-F]{6}$/),
      z.string().regex(/^#[0-9a-fA-F]{6}$/),
    ])
    .optional(),
  quietStart: z.number().nonnegative(),
  quietDuration: z.number().nonnegative(),
  commentStart: z.number().nonnegative(),
  shots: z
    .array(
      z.object({
        start: z.number().nonnegative(),
        duration: z.number().positive(),
        sceneId: z.string(),
        angle: z.enum([
          "wake",
          "face",
          "wide",
          "top",
          "detail",
          "low",
          "quiet",
          "loop",
        ]),
        activity: z.enum([
          "wake",
          "cold",
          "strike",
          "speak",
          "years",
          "search",
          "eat",
          "stocks",
          "cut",
          "tools",
          "brace",
          "comment",
          "loop",
        ]),
        mood: z.enum(["warm", "cold", "danger"]),
        cutStyle: z.enum(["snap", "whip", "wipe"]),
      }),
    )
    .min(1),
});
export const episodeSchema = z
  .object({
    version: z.literal(1),
    renderer: z.enum(["illustrated2d", "pixel3d"]).default("illustrated2d"),
    hook: z
      .enum(["none", "pixel-transfer", "tudor-awakening", "uk-vanish"])
      .default("none"),
    world: z.enum(["brain-lab", "tudor", "uk-vanish"]).default("brain-lab"),
    pixelArt: z.enum(["v1", "clean", "rpg"]).default("v1"),
    closingFade: z.boolean().default(true),
    reviewEdit: reviewEditSchema.optional(),
    ukEdit: z
      .object({
        style: z.literal("story-v6").optional(),
        soundDesign: z.literal("story-v7").optional(),
        soundLayers: z
          .array(
            z.object({
              file: z.string().min(1),
              start: z.number().nonnegative(),
              duration: z.number().positive(),
              sourceOffset: z.number().nonnegative().default(0),
              gain: z.number().nonnegative().max(2),
            }),
          )
          .optional(),
        events: z.record(z.string(), z.number().nonnegative()).optional(),
        quietStart: z.number().nonnegative(),
        quietDuration: z.number().nonnegative(),
        commentStart: z.number().nonnegative(),
        pilotAnimation: z
          .object({
            asset: z.literal("pilot-reaction-v2"),
            height: z.number().positive().max(4),
            openingAt: z.number().nonnegative(),
            openingHoldFrame: z.number().int().min(0).max(11),
            closingAt: z.number().nonnegative(),
          })
          .optional(),
        mikoGifs: z
          .array(
            z.object({
              view: z.enum([
                "coast",
                "train",
                "rails",
                "coin",
                "coin-break",
                "network",
                "network-close",
                "throne",
                "crown",
              ]),
              asset: z.enum([
                "miko-coast-gif-v1",
                "miko-tunnel-gif-v1",
                "miko-trading-gif-v1",
                "miko-throne-gif-v1",
              ]),
              at: z.number().nonnegative(),
              endFrame: z.number().int().min(0).max(15),
              holdFrame: z.number().int().min(0).max(15),
              x: z.number().min(-3).max(3),
              y: z.number().min(0).max(3),
              z: z.number().min(-2).max(3),
              height: z.number().positive().max(4),
              mirror: z.boolean().optional(),
            }),
          )
          .optional(),
        shots: z
          .array(
            z.object({
              start: z.number().nonnegative(),
              duration: z.number().positive(),
              sceneId: z.string(),
              view: z.enum([
                "cockpit",
                "runway",
                "ireland",
                "coast",
                "train",
                "rails",
                "coin",
                "coin-break",
                "network",
                "network-close",
                "throne",
                "crown",
                "sea",
                "closer",
                "map-whole",
                "question",
                "fish",
                "fish-detail",
                "pints",
                "pints-close",
                "screens",
                "stadium",
                "ball",
                "approach-dublin",
                "dublin",
              ]),
              cut: z.enum(["snap", "whip", "blocks", "quiet"]),
            }),
          )
          .min(1),
      })
      .optional(),
    storyItems: z
      .array(
        z.object({
          file: assetPath,
          anchor: z.string().min(1),
          start: z.number().nonnegative(),
          duration: z.number().positive(),
          x: z.number().min(0).max(100),
          y: z.number().min(0).max(100),
          size: z.number().positive().max(100),
          unavailable: z.boolean().default(false),
        }),
      )
      .optional(),
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    number: z.number().int().positive().default(1),
    shadowLeadSeconds: z.number().min(0).max(5).default(0),
    premise: z.string().min(1),
    fiction: z.literal(true),
    duration: z.number().positive().max(1200),
    aspectRatio: z.enum(["9:16", "16:9"]).default("9:16"),
    fps: z.number().int().min(24).max(60),
    cast: z.tuple([z.enum(["miko", "nova"]), z.enum(["miko", "nova"])]),
    audio: z.object({
      narration: assetPath,
      music: assetPath,
      effects: assetPath,
      narrationOffset: z.number().nonnegative(),
      narrationTail: z.number().nonnegative().default(3.2),
      narrationTrimStart: z.number().nonnegative().default(0),
      pauses: z
        .array(
          z.object({
            before: z.string().min(1),
            seconds: z.number().positive().max(5),
          }),
        )
        .default([]),
    }),
    scenes: z.array(sceneSchema).min(1),
  })
  .superRefine((episode, ctx) => {
    for (const [i, item] of (episode.storyItems ?? []).entries()) {
      if (item.start + item.duration > episode.duration)
        ctx.addIssue({
          code: "custom",
          path: ["storyItems", i],
          message: "Story item must fit within the episode",
        });
    }
    let end = 0;
    const ids = new Set<string>();
    for (const [i, scene] of episode.scenes.entries()) {
      if (ids.has(scene.id))
        ctx.addIssue({
          code: "custom",
          path: ["scenes", i, "id"],
          message: "Scene IDs must be unique",
        });
      ids.add(scene.id);
      if (Math.abs(scene.start - end) > 1 / episode.fps + 0.001)
        ctx.addIssue({
          code: "custom",
          path: ["scenes", i, "start"],
          message:
            "Scene timeline must be contiguous, without gaps or overlaps",
        });
      end = scene.start + scene.duration;
    }
    if (Math.abs(end - episode.duration) > 1 / episode.fps + 0.001)
      ctx.addIssue({
        code: "custom",
        path: ["duration"],
        message: "Scenes must cover the complete episode",
      });
  });
export type Episode = z.infer<typeof episodeSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type Action = (typeof actionNames)[number];
export type FocusTarget = (typeof focusTargets)[number];
export type Word = { text: string; start: number; end: number };
