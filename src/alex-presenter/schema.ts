import { z } from "zod";

const frame = z.number().int().nonnegative();
const position = z.number().min(0).max(1);
const camera = z.object({ frame, x: position, y: position, zoom: z.number().positive() });
const approvalCard = z.object({
  title: z.string().min(1),
  start: frame,
  clicks: z.array(frame).min(1),
  tool: z.string().min(1).optional(),
  danger: z.boolean().optional(),
});
const terminalReply = z.object({
  start: frame,
  speaker: z.string().min(1),
  text: z.string().min(1),
});
const terminalEnding = z.object({
  tally: z.object({ start: frame, text: z.string().min(1) }),
  handContact: frame,
  wake: frame,
  reply: terminalReply,
  followUp: terminalReply.pick({ start: true, text: true }).optional(),
  closeUp: frame,
  pointDown: frame,
});
const portraitFile = z.string().regex(/^episodes\/[\w-]+\/media\/[\w-]+\/[\w-]+\.(webp|png)$/);
const poseTrack = z.object({
  assets: z.record(z.string(), z.object({
    image: portraitFile,
    mouth: z.object({
      box: z.tuple([position, position, position, position]),
      frames: z.tuple([portraitFile, portraitFile, portraitFile]),
    }).optional(),
  })),
  cues: z.array(z.object({
    start: frame,
    pose: z.string(),
    gesture: z.enum(["flinch", "shake", "slump"]).optional(),
  })).min(1),
  motion: z.enum(["speech", "reaction", "reaction-bounce"]).default("speech"),
  lift: z.number().positive().max(40).default(16),
}).refine(({ assets, cues }) =>
  cues[0].start === 0 && cues.every((cue, index) =>
    Object.hasOwn(assets, cue.pose) && (index === 0 || cue.start > cues[index - 1].start),
  ),
  "Pose cues must start at frame zero, increase, and name an available portrait",
);
const dashboardEdit = z.object({
  request: z.string().min(1),
  title: z.string().min(1),
  series: z.string().min(1),
  filters: z.array(z.string().min(1)).min(1),
  bars: z.array(position).length(7),
  critique: z.string().min(1),
  approval: z.string().min(1),
  assistant: z.string().min(1),
  cues: z.object({
    open: frame,
    build: frame,
    preview: frame,
    feedback: frame,
    revise: frame,
    copy: frame,
    refresh: frame,
    approve: frame,
    closeUp: frame,
    terminal: frame,
    type: frame,
    submit: frame,
  }),
}).refine(({ cues }) => {
  const times = Object.values(cues);
  return times[0] > 0 && times.every((time, index) => index === 0 || time > times[index - 1]);
}, "Dashboard cues must follow the order of the edit");

const adviceGraphic = z.object({
  file: z.string().regex(/^episodes\/[\w-]+\/media\/(icons|logos)\/[\w-]+\.(svg|png|webp)$/),
  size: z.number().min(24).max(156).default(53),
});
const adviceTrack = z.object({
  cards: z.array(z.object({
    start: frame,
    label: z.string().min(1),
    mark: z.string().min(1).optional(),
    graphics: z.array(adviceGraphic).min(1).max(2).optional(),
    accent: z.string().regex(/^#[a-f\d]{6}$/i),
    resetStack: z.boolean().optional(),
  }).refine(({ mark, graphics }) => Boolean(mark) !== Boolean(graphics),
    "Supply a card mark or graphics",
  )).min(1),
}).refine(({ cards }) => cards[0].start === 0 &&
  cards.every((card, index) => index === 0 || card.start > cards[index - 1].start),
  "Advice cards must start at frame zero and follow the order of the edit",
);

export const presenterEditSchema = z.object({
  shots: z.array(z.object({
    name: z.string(),
    file: z.string().regex(/^media\/[\w./-]+$/).refine((p) => !p.includes("..")),
    pixels: z.tuple([z.number().positive(), z.number().positive()]),
    frames: frame, rate: z.number().nonnegative(), start: frame,
    width: z.number().positive(), height: z.number().positive(), speed: z.number().positive(),
    cutStyle: z.enum(["cut", "slide", "wipe"]), address: z.string(),
    camera: z.array(camera).min(1),
    mark: z.object({ kind: z.enum(["underline", "tap"]), frame, x: position, y: position, width: position }).optional(),
  })).default([]),
  approvalCards: z.array(approvalCard).min(1).optional(),
  terminal: terminalEnding.optional(),
  dashboard: dashboardEdit.optional(),
  advice: adviceTrack.optional(),
  poses: poseTrack.optional(),
  rigDirectory: z.string().regex(/^episodes\/[\w-]+\/media\/alex\/$/).optional(),
  words: z.array(z.object({ text: z.string(), start: z.number(), end: z.number() })).min(1),
  mouth: z.array(z.number().int().min(0).max(3)),
  accents: z.array(frame),
  blinks: z.array(frame),
  warmFrame: frame,
  sourceRate: z.number().positive().optional(),
  mixFile: z.string().regex(/^[\w/-]+\.wav$/).optional(),
  commentEnding: z.object({
    start: frame, typingFrames: z.array(frame).min(1), postFrame: frame, fileFrame: frame,
    keyword: z.string().min(1), speaker: z.string(), fileTitle: z.string(), fileDetail: z.string(),
    thumbnail: z.string().regex(/^media\/[\w/-]+\.jpg$/), backThumbnail: z.string().regex(/^media\/[\w/-]+\.jpg$/),
  }).optional(),
}).refine(
  (edit) => [edit.shots.length > 0, Boolean(edit.approvalCards), Boolean(edit.dashboard), Boolean(edit.advice)]
    .filter(Boolean).length === 1,
  "Specify exactly one of shots, approvalCards, dashboard, or advice",
).refine(
  (edit) => !edit.terminal || Boolean(edit.approvalCards),
  "A terminal edit needs approval cards",
);
export type ApprovalCard = z.infer<typeof approvalCard>;
export type TerminalEnding = z.infer<typeof terminalEnding>;
export type PresenterEdit = z.infer<typeof presenterEditSchema>;
export type PresenterDashboardEdit = z.infer<typeof dashboardEdit>;
export type PresenterAdviceTrack = z.infer<typeof adviceTrack>;
