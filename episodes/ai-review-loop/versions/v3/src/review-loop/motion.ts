import { Easing } from "remotion";
import raw from "../../episodes/ai-review-loop/edit.json";
export const edit = raw;
export const e = edit.events;
export const ui = edit.ui;
export type Role = "opus" | "gemini" | "astra";
export type CodeState = "original" | "simplified" | "architecture";
export type ActorId = keyof typeof edit.actors;
export const unit = (n: number) => Math.max(0, Math.min(1, n));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const enter = (t: number, at: number, duration = 0.3) =>
  ease(unit((t - at) / duration));
export const roleColors = {
  opus: "#bd7758",
  gemini: "#4679d4",
  astra: "#7c65ae",
};
export const roles: Role[] = ["opus", "gemini", "astra"];
export const codeChanges: { at: number; state: CodeState; role: Role }[] = [
  { at: 0, state: "original", role: "astra" },
  { at: e.opusEdit, state: "simplified", role: "opus" },
  { at: e.geminiEdit, state: "architecture", role: "gemini" },
  { at: e.astraEdit, state: "original", role: "astra" },
  { at: e.simplify, state: "simplified", role: "opus" },
  { at: e.rebuild, state: "architecture", role: "gemini" },
  { at: e.restart, state: "original", role: "astra" },
  ...e.fastHandoffs.map((h, i) => ({
    at: h.at + h.duration * 0.82,
    state: (["simplified", "architecture", "original"] as CodeState[])[i % 3],
    role: h.role as Role,
  })),
];
export const codeAt = (t: number) => {
  const i = codeChanges.reduce(
    (last, x, index) => (t >= x.at ? index : last),
    0,
  );
  return {
    current: codeChanges[Math.max(0, i)],
    previous: codeChanges[Math.max(0, i - 1)],
    progress: enter(t, codeChanges[Math.max(0, i)].at, 0.26),
  };
};
export const wideAt = (t: number) => t >= e.again && t < e.compare;
export const loopAt = (t: number) =>
  enter(t, e.loopStart, 0.16) * (1 - enter(t, e.loopEnd - 0.14, 0.14));
export const editorOpacityAt = (t: number) => 1 - enter(t, e.loopStart, 0.16);
export const comparisonStart = e.fastHandoffs.at(-1)!.at;
export const orbitAt = (t: number, index: number) => {
  const p = unit((t - e.loopStart) / (e.loopEnd - e.loopStart));
  const theta =
    (index * Math.PI * 2) / 3 + Math.PI * 4 * (0.35 * p + 0.65 * p * p);
  return {
    x: 540 + Math.sin(theta) * 300,
    y: 465 + Math.cos(theta) * 110,
    rotation: -Math.sin(theta) * 10,
    scale: 0.9 + Math.cos(theta) * 0.1,
    z: Math.round((Math.cos(theta) + 1) * 10),
  };
};
export const comparisonAt = (t: number) => {
  const from = orbitAt(comparisonStart, roles.indexOf("astra"));
  const progress = enter(t, comparisonStart, e.compare + 0.3 - comparisonStart);
  return {
    visible: t >= comparisonStart,
    left: mix(from.x - 185, 70, progress),
    top: mix(from.y - 145, 160, progress),
    width: mix(370, 940, progress),
    height: mix(290, 635, progress),
    scale: mix(from.scale, 1, progress),
    rotation: mix(from.rotation, 0, progress),
    originalOpacity: 1 - enter(t, comparisonStart + 0.05, 0.12),
    comparisonOpacity: enter(t, e.compare, 0.24),
  };
};
export const currentRoleAt = (t: number): Role =>
  t < e.gemini_request
    ? "opus"
    : t < e.astra_request
      ? "gemini"
      : t < e.compare
        ? "astra"
        : "opus";
export type Placement = {
  id: ActorId;
  center: number;
  foot: number;
  height: number;
  opacity: number;
  arrival: number;
};
export const castAt = (t: number): Placement[] => {
  if (wideAt(t))
    return roles.map((role, i) => ({
      id: `${role}-present` as ActorId,
      center: [190, 540, 890][i],
      foot: 1480,
      height: 640,
      opacity: 1,
      arrival: enter(t, e.again, 0.2),
    }));
  const role = currentRoleAt(t);
  const at =
    t >= e.compare
      ? e.compare
      : role === "opus"
        ? 0
        : role === "gemini"
          ? e.gemini_request
          : e.astra_request;
  return [
    {
      id: t >= e.hours ? "alex-frustrated" : "alex-explain",
      center: 230,
      foot: 1480,
      height: 660,
      opacity: 1,
      arrival: 1,
    },
    {
      id: t >= e.cleaner ? "opus-proud" : (`${role}-present` as ActorId),
      center: 790,
      foot: 1480,
      height: 760,
      opacity: 1,
      arrival: enter(t, at, 0.2),
    },
  ];
};
export const placedBounds = (p: Placement) => {
  const actor = edit.actors[p.id],
    scale = p.height / actor.bodyHeight;
  const centerOffset =
    ((actor.bounds[0] + actor.bounds[2]) / 2 - actor.pivotX) * scale;
  return {
    actor,
    scale,
    x: p.center - centerOffset,
    left: p.center - ((actor.bounds[2] - actor.bounds[0]) * scale) / 2,
    right: p.center + ((actor.bounds[2] - actor.bounds[0]) * scale) / 2,
    top: p.foot - p.height,
  };
};
