import { Img, staticFile } from "remotion";
import type { CSSProperties } from "react";
import atlasData from "../../episodes/rip/art/atlases.json";
import edit from "../../episodes/rip/edit.json";
import timeline from "../../episodes/rip/timeline.json";

export { edit };
export type Beat = (typeof edit.beats)[number];
export type StoneData = {
  name: string;
  date: string;
  figure?: string;
  detail?: string;
};
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const progress = (f: number, a: number, b: number) =>
  clamp((f - a) / (b - a));
export const ease = (f: number, a: number, b: number) => {
  const t = progress(f, a, b);
  return t * t * (3 - 2 * t);
};
export const out = (f: number, a: number, b: number) =>
  1 - (1 - progress(f, a, b)) ** 3;
export const pulse = (f: number, a: number, span: number) =>
  Math.sin(Math.PI * progress(f, a, a + span));
export const art = (name: string) => staticFile("episodes/rip/art/" + name);
export const activeLine = (f: number) =>
  timeline.lines.find((l) => l.frame <= f && f < l.frame + l.mouth.length);
export function voiceLift(f: number) {
  const words = activeLine(f)?.words;
  const onset = words?.filter((w) => w.start * edit.fps <= f).at(-1)?.start;
  return onset === undefined ? 0 : 10 * pulse(f, onset * edit.fps, 15);
}

export function Mark({
  size = 52,
  color = "#bd603d",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <g stroke={color} strokeWidth="5.5" strokeLinecap="square">
        {[0, 36, 72, 108, 144].map((angle) => (
          <path key={angle} d="M24 5v38" transform={`rotate(${angle} 24 24)`} />
        ))}
      </g>
    </svg>
  );
}

/** Sample the native GIF cels against video time, including when playing the lift backwards. */
export function celAt(name: keyof typeof atlasData, ms: number, loop = false) {
  const durations = atlasData[name].ms;
  const total = durations.reduce((a, b) => a + b, 0);
  let t = loop ? Math.max(ms, 0) % total : Math.min(Math.max(0, ms), total - 1);
  for (let index = 0; index < durations.length; index++) {
    if (t < durations[index]) return index;
    t -= durations[index];
  }
  return durations.length - 1;
}

export function Cel({
  name,
  index,
  height,
  style,
}: {
  name: keyof typeof atlasData;
  index: number;
  height: number;
  style?: CSSProperties;
}) {
  const spec = atlasData[name];
  const scale = height / spec.h;
  const w = spec.w * scale;
  const slot = Math.min(spec.frames - 1, Math.max(0, index));
  return (
    <div
      style={{
        position: "absolute",
        width: w,
        height,
        overflow: "hidden",
        ...style,
      }}
    >
      <Img
        src={art(spec.file)}
        style={{
          position: "absolute",
          width: w * spec.columns,
          height: height * spec.rows,
          maxWidth: "none",
          left: -(slot % spec.columns) * w,
          top: -Math.floor(slot / spec.columns) * height,
        }}
      />
    </div>
  );
}
