import type { CSSProperties } from "react";
import { Img, staticFile } from "remotion";
import { arrive, pointOnRoute, progress, type Point, type Route } from "./motion";

type Focus = { frame: number; at: number; hold?: number; color: string };

export function FocusOutline({
  frame, at, hold = 44, color, radius = 39, inside = false,
}: Focus & { radius?: number; inside?: boolean }) {
  const draw = progress(frame, at, 19);
  const opacity = 1 - progress(frame, at + hold, 18);
  if (draw === 0 || opacity === 0) return null;
  return <svg className={"mp-focus-outline" + (inside ? " mp-focus-outline--inside" : "")} aria-hidden>
    <rect x="2%" y="3%" width="96%" height="94%" rx={radius} ry={radius}
      fill="none" stroke={color} strokeWidth={5} opacity={opacity}
      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
  </svg>;
}

export function Mark({ kind }: { kind: "mail" | "spark" | "calendar" | "check" | "lock" }) {
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {kind === "mail" && <><rect x="6" y="10" width="36" height="28" rx="6" /><path d="m8 15 16 13 16-13" /></>}
      {kind === "spark" && <path fill="currentColor" stroke="none" d="M24 1c2.5 14.3 8.7 20.5 23 23-14.3 2.5-20.5 8.7-23 23C21.5 32.7 15.3 26.5 1 24 15.3 21.5 21.5 15.3 24 1Z" />}
      {kind === "calendar" && <><rect x="7" y="9" width="34" height="32" rx="5" /><path d="M7 20h34M16 5v8m16-8v8M17 29h4m6 0h4m-14 6h4" /></>}
      {kind === "check" && <path d="m11 25 9 9 18-20" strokeWidth="5.2" />}
      {kind === "lock" && <><rect x="11" y="20" width="26" height="20" rx="4" /><path d="M16 20v-7a8 8 0 1 1 16 0v7m-8 8v5" /></>}
    </svg>
  );
}

export function Portrait({ source, look, style }: { source: string; look: "relay" | "teammate"; style?: CSSProperties }) {
  return <div className={"mp-portrait mp-portrait--" + look} style={style}><Img src={staticFile(source)} /></div>;
}

export function MessageCard({
  text,
  label,
  confirmed = false,
  style,
  focus,
}: {
  text: string;
  label?: string;
  confirmed?: boolean;
  style?: CSSProperties;
  focus?: Focus;
}) {
  return <div className={"mp-message" + (confirmed ? " mp-message--confirmed" : "")} style={style}>
    <div className="mp-message-icon"><Mark kind={confirmed ? "check" : "mail"} /></div>
    <div>
      {label && <div className="mp-message-label">{label}</div>}
      <div className="mp-message-text">{text}</div>
    </div>
    {focus && <FocusOutline {...focus} />}
  </div>;
}

export function Track({ route, draw, color, width = 8 }: { route: Route; draw: number; color: string; width?: number }) {
  return <path d={route.d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
    pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={draw > 0 ? 1 : 0} />;
}

export function Packet({
  route, frame, start, length = 60, reverse = false, confirmed = false, trail = false,
}: {
  route: Route; frame: number; start: number; length?: number; reverse?: boolean; confirmed?: boolean; trail?: boolean;
}) {
  if (frame < start || frame > start + length + 7) return null;
  const p = progress(frame, start, length);
  const [x, y] = pointOnRoute(route, reverse ? 1 - p : p);
  const seal = arrive(frame, start + length, 7);
  return <>
    {trail && [5, 10].map((delay, index) => {
      const t = progress(frame - delay, start, length);
      const [left, top] = pointOnRoute(route, reverse ? 1 - t : t);
      return <div key={delay} className="mp-packet-trail" style={{
        left, top, opacity: (1 - seal) * (index === 0 ? 0.58 : 0.32),
      }} />;
    })}
    <div className={"mp-packet" + (confirmed ? " mp-packet--confirmed" : "")}
      style={{ left: x, top: y, opacity: 1 - seal, scale: (0.82 + 0.18 * arrive(frame, start, 9)) * (1 - seal * 0.22) }}>
      <Mark kind={confirmed ? "check" : "mail"} />
    </div>
  </>;
}

export function Node({
  at, label, visual, asset, accent, opacity = 1, hit = 0, focus, labelOpacity = 1,
}: {
  at: Point; label: string; visual: "relay" | "teammate" | "spark" | "calendar";
  asset?: string; accent: string; opacity?: number; hit?: number; focus?: Focus; labelOpacity?: number;
}) {
  const [x, y] = at;
  return <div className="mp-node" style={{ left: x, top: y, opacity }}>
    <div className="mp-node-ring" style={{ borderColor: accent, opacity: 0.68 * hit, scale: 1 + 0.24 * (1 - hit) }} />
    <div className={"mp-node-face mp-node-face--" + visual} style={{ scale: 1 + 0.045 * hit }}>
      {visual === "relay" || visual === "teammate"
        ? <Portrait look={visual} source={asset!} />
        : <Mark kind={visual} />}
    </div>
    {focus && <FocusOutline {...focus} radius={47} />}
    <div className="mp-node-label" style={{ opacity: labelOpacity }}>{label}</div>
  </div>;
}

export function Calendar({ frame, focusAt, mondayAt, compact = false }: {
  frame: number; focusAt: number; mondayAt?: number; compact?: boolean;
}) {
  const blocked = arrive(frame, focusAt, 19);
  const clear = mondayAt === undefined ? 0 : arrive(frame, mondayAt, 19);
  return <div className={"mp-calendar" + (compact ? " mp-calendar--compact" : "")}>
    <div className="mp-calendar-title">
      <div className="mp-calendar-icon"><Mark kind="calendar" /></div>
      <div>Release calendar</div>
    </div>
    <div className="mp-calendar-days">
      <div className="mp-day">
        <div className="mp-day-bg mp-day-bg--blocked" style={{ opacity: blocked }} />
        <div className="mp-day-name">Fri</div>
        <div className="mp-day-status" style={{ opacity: blocked, translate: "0 " + (14 * (1 - blocked)) + "px" }}>
          <Mark kind="lock" /><span>Release freeze</span>
        </div>
        <FocusOutline frame={frame} at={focusAt} color="#b23b35" radius={compact ? 16 : 28} inside />
      </div>
      <div className="mp-day">
        <div className="mp-day-bg mp-day-bg--clear" style={{ opacity: clear }} />
        <div className="mp-day-name">Mon</div>
        <div className="mp-day-status" style={{ opacity: clear, translate: "0 " + (14 * (1 - clear)) + "px" }}>
          <Mark kind="check" /><span>Clear to ship</span>
        </div>
        {mondayAt !== undefined && <FocusOutline frame={frame} at={mondayAt} color="#3e762f" radius={compact ? 16 : 28} inside />}
      </div>
    </div>
  </div>;
}
