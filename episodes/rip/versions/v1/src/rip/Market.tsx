import type { CSSProperties } from "react";
import { Img } from "remotion";
import {
  art,
  Cel,
  celAt,
  clamp,
  ease,
  edit,
  Mark,
  out,
  progress,
  pulse,
  voiceLift,
  activeLine,
  type Beat,
  type StoneData,
} from "./rig";

function Composer({ beat, f }: { beat: Beat; f: number }) {
  const start = beat.start;
  const prefix = beat.post.split(" ")[0].length + (beat.id === "legal" ? 6 : 0);
  const chars = Math.min(
    beat.post.length,
    Math.floor(
      prefix + (beat.post.length - prefix) * progress(f, start, beat.typed),
    ),
  );
  const approach = ease(
    f,
    beat.typed - 9,
    beat.id === "cobol" ? beat.typed + 17 : beat.publish - 3,
  );
  const hesitation = beat.id === "cobol" ? pulse(f, beat.typed + 18, 31) : 0;
  const pressed = pulse(f, beat.publish - 2, 10);
  const contacted = f >= beat.publish;
  const click = progress(f, beat.publish, beat.publish + 22);
  const x = 503 + approach * 384 - hesitation * 35;
  const y = 156 + approach * 104 - hesitation * 12;
  return (
    <div
      className="rip-compose"
      style={{
        transform: `translateY(${(1 - out(f, start, start + 14)) * (start === 0 ? 0 : 9)}px)`,
      }}
    >
      <div className="rip-app-mark">
        <Mark size={45} />
      </div>
      <div className="rip-menu-dots">
        <i />
        <i />
        <i />
      </div>
      <div className="rip-post">
        {beat.post.slice(0, chars)}
        <i style={{ opacity: contacted ? 0 : 1 }} />
      </div>
      <div
        className="rip-publish"
        style={{
          transform: `scale(${1 - pressed * 0.065})`,
          backgroundColor: contacted ? "#794739" : "#9d4934",
        }}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={contacted ? "m5 16 7 7L27 8" : "M16 25V7m-8 8 8-8 8 8"} />
        </svg>
        {edit.publishLabel}
      </div>
      {click > 0 && click < 1 && (
        <div
          className="rip-contact"
          style={{
            left: 891,
            top: 263,
            opacity: 1 - click,
            transform: `scale(${0.18 + click * 1.4})`,
          }}
        />
      )}
      <svg
        className="rip-pointer"
        style={{
          left: x,
          top: y,
          opacity: 1 - ease(f, beat.publish + 5, beat.publish + 21),
        }}
        width="49"
        height="59"
        viewBox="0 0 49 59"
      >
        <path
          d="m4 3 37 28-16 2 7 16-9 4-7-16-9 10z"
          fill="#242426"
          stroke="#fffaf1"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function Stone({
  s,
  f,
  at,
  center,
  ground,
  compact,
}: {
  s: StoneData;
  f: number;
  at: number;
  center: number;
  ground: number;
  compact: boolean;
}) {
  if (f < at) return null;
  const arrival = out(f, at, at + 17);
  const bob = pulse(f, at + 5, 15);
  const scale = 0.15 + 0.85 * arrival + 0.028 * bob;
  const h = s.detail && s.figure ? 283 : compact ? 178 : 224;
  const w = compact ? 363 : 456;
  const l = -w / 2,
    r = w / 2;
  const face = `M${l},-10 L${l},${-h + 63} Q${l},${-h + 37} ${l + 42},${-h + 34} Q${-w * 0.24},${-h - 2} 0,${-h - 2} Q${w * 0.24},${-h - 2} ${r - 42},${-h + 34} Q${r},${-h + 38} ${r},${-h + 63} L${r},-10 Z`;
  const nameY = -h + (compact ? 66 : 82);
  return (
    <g transform={`translate(${center} ${ground + 5}) scale(${scale})`}>
      <ellipse cy="10" rx={w * 0.6} ry="12" fill="#424742" opacity=".16" />
      <path
        d={face}
        transform="translate(11 3)"
        fill="#838981"
        stroke="#636e68"
        strokeWidth="3"
      />
      <path
        d={face}
        fill="url(#rip-limestone)"
        stroke="#69766c"
        strokeWidth="3.5"
      />
      <path
        d={`M${l + 14} -17 V${-h + 67} Q${l + 14} ${-h + 48} ${l + 49} ${-h + 46} Q0 ${-h - 20} ${r - 49} ${-h + 46} Q${r - 14} ${-h + 48} ${r - 14} ${-h + 67} V-17`}
        fill="none"
        stroke="#fbf7e8"
        strokeWidth="3.5"
      />
      <g opacity={ease(f, at + 3, at + 12)} textAnchor="middle">
        <text
          y={nameY}
          fill="#26392f"
          fontFamily="Georgia, serif"
          fontSize={compact ? 42 : s.name.length > 13 ? 43 : 47}
          fontWeight="bold"
        >
          {s.name}
        </text>
        {s.figure && (
          <text
            y={nameY + (compact ? 46 : 61)}
            fontSize={compact ? 45 : 55}
            fontWeight="750"
            letterSpacing="-2.5"
            fill="#853c32"
          >
            {s.figure}
          </text>
        )}
        {s.detail && (
          <text
            y={nameY + (s.figure ? 107 : 49)}
            fontSize={34}
            fontWeight="590"
            fill="#354237"
            letterSpacing="-1.2"
          >
            {s.detail}
          </text>
        )}
        {!compact && <path d="M-48 -66 H48" stroke="#808b7f" strokeWidth="2" />}
        <text
          y="-27"
          fontSize={33}
          fontWeight="635"
          fill="#37453c"
          letterSpacing="-1"
        >
          {s.date}
        </text>
      </g>
      <path
        d={`M${l - 12} -12h${w + 24}l8 12h-${w + 39}z`}
        fill="#b7bdab"
        stroke="#707b72"
        strokeWidth="2.5"
      />
      <path d={`M${l - 19} 0h${w + 39}v8h-${w + 39}z`} fill="#929e90" />
    </g>
  );
}

function Cliff({
  beat,
  f,
  index,
  h,
}: {
  beat: Beat;
  f: number;
  index: number;
  h: number;
}) {
  const two = beat.stones.length === 2;
  const giant = beat.id === "cobol";
  const at = beat.impact[index];
  const fallStart = beat.publish + 3 + index * 19;
  const t = progress(f, fallStart, at);
  const rock = ease(f, fallStart + 1, at - 3);
  const y = two ? 64 : giant ? 69 : 151;
  const base = h - (two ? 25 : 44);
  const edge = two ? 416 + index * 37 : giant ? 462 : 430;
  const end = two ? 765 - index * 7 : 766;
  const offset = index * 24;
  const line = `M-12 ${y + 30} L38 ${y + 37} 72 ${y + 14} 101 ${y + 22} 150 ${y - 4 + offset} 188 ${y + 9} 229 ${y - 12} 255 ${y - 1} 286 ${y - 22} 310 ${y - 15 + offset} 352 ${y - 31} ${edge - 33} ${y - 21} ${edge} ${y - 36}`;
  const bottom = `L${edge + 16} ${y + 3} ${edge + 20} ${base * 0.47} ${edge + 38} ${base * 0.52} ${edge + 49} ${base * 0.84} ${edge + 77} ${base - 13} ${edge + 116} ${base - 1} ${edge + 152} ${base - 7} ${end} ${base}`;
  const fallPath = `M${edge} ${y - 36} ${bottom}`;
  const rockFace = line + bottom + ` L1095 ${base + 4} V${h + 45}H-12Z`;
  const id = "rip-" + beat.id + index;
  const trace = 0.73 + 0.27 * out(f, beat.start - 2, beat.typed + 2);
  const stageTop = two ? 498 + index * 278 : giant ? 495 : 526;
  const shake =
    f >= at && f < at + 14
      ? Math.sin((f - at) * 1.08) * Math.exp(-(f - at) / 4) * (giant ? 6 : 3)
      : 0;
  const tipX = edge + (end - edge) * t;
  return (
    <svg
      className="rip-chart"
      width="1080"
      height={h + 18}
      viewBox={`0 0 1080 ${h + 18}`}
      style={{ top: stageTop, transform: `translateY(${shake}px)` }}
    >
      <defs>
        <clipPath id={id}>
          <path d={rockFace} />
        </clipPath>
      </defs>
      <path
        d={line + `V${h - 15}H-12Z`}
        fill="#abc3aa"
        opacity={0.12 * (1 - rock)}
      />
      <g stroke="#918c78" opacity=".3" strokeWidth="1.5">
        {[120, 310, 500, 690, 880].map((x) => (
          <path key={x} d={`M${x} 19 V${h - 8}`} strokeDasharray="2 12" />
        ))}
        {[0, 1, 2, 3].map((j) => (
          <path
            key={j}
            d={`M47 ${((j + 1) * h) / 5}H1034`}
            strokeDasharray="3 11"
          />
        ))}
      </g>
      <g clipPath={`url(#${id})`} opacity={rock}>
        <rect width="1080" height={h + 45} fill="url(#rip-rock)" />
        <path
          d={
            line +
            ` L${edge - 38} ${y + 64} ${edge - 85} ${y + 132} ${edge - 141} ${base - 6} H-12Z`
          }
          fill="#9b9e87"
        />
        <path
          d={`M${edge - 74} ${y - 16}l36 62 -41 89 -23 5 -36 98 -45 38 41 -112 29 -53z`}
          fill="#d8d2b6"
          opacity=".8"
        />
        <path
          d={`M${edge - 10} ${y - 18}l21 59 9 89 -30 17 -9 -55 14 -27 -13 -62z`}
          fill="#707e70"
        />
        <path
          d={`M${edge - 42} ${y + 86}l-16 83 14 22 21 81 -10 67 56 30 -27 -101 -13 -73 -16 -31z`}
          fill="#899481"
        />
        <path
          d={`M-10 ${base - 48}l112 -65 57 23 95 -74 29 22 60 -21 -66 58 -91 34 -52 -12 -77 67z`}
          fill="#c3bea4"
        />
        <g stroke="#6c7869" strokeWidth="2.5" fill="none" opacity=".42">
          {Array.from({ length: 7 }, (_, j) => (
            <path
              key={j}
              d={`M-12 ${y + 43 + j * 31} l94 -13 47 8 82 -25 52 12 48 -21 32 9 39 -23`}
            />
          ))}
        </g>
        <rect
          width="1080"
          height={h + 45}
          fill="url(#rip-engrave)"
          opacity=".3"
        />
      </g>
      <path
        d={line}
        stroke="#4e5149"
        opacity={0.19 * (1 - rock)}
        transform="translate(0 10)"
        strokeWidth="6"
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d={line}
        fill="none"
        stroke="#3f7164"
        pathLength="1"
        strokeDasharray={`${trace} 1.01`}
        strokeWidth={two ? 6 : 8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {t === 0 && trace > 0.995 && (
        <circle
          cx={edge}
          cy={y - 36}
          r={8 + 2 * Math.sin(f / 12)}
          fill="#3f7164"
          stroke="#faf7ec"
          strokeWidth="3"
        />
      )}
      {t > 0 && (
        <path
          d={fallPath}
          pathLength="1"
          strokeDasharray={`${t} 1.02`}
          fill="none"
          stroke="#ac4537"
          strokeWidth={giant ? 12 : 8}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {t > 0 && t < 1 && (
        <g opacity={Math.sin(t * Math.PI) * 0.84} fill="#b8906d">
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${edge + 15 + i * 17} ${y - 8 + t * t * (base - y) * (1 - i * 0.08) + i * 6}l10 2 -6 9z`}
            />
          ))}
        </g>
      )}
      {t > 0 && t < 1 && (
        <path
          d={`M${tipX - 60} ${base + 2} h50`}
          opacity={t * 0.27}
          stroke="#8e8770"
          strokeWidth="3"
        />
      )}
      <Stone
        s={beat.stones[index]}
        f={f}
        at={at}
        center={end}
        ground={base}
        compact={two}
      />
    </svg>
  );
}

function DeskActor({ beat, f }: { beat: Beat; f: number }) {
  const age = f - beat.start;
  const isSmug = beat.id === "cobol" && f > beat.voiceAt + 39;
  const after = f >= beat.impact[0] - 4;
  const holding =
    f > beat.typed + 3 && f < beat.publish - 1 && beat.id === "cobol";
  const native = !after && !holding;
  const height =
    905 + (after ? out(f, beat.impact[0], beat.impact[0] + 26) * 33 : 0);
  const lift = voiceLift(f);
  const move = `translateX(-50%) translateY(${-lift}px) rotate(${after ? -pulse(f, beat.impact[0], 23) * 1.5 : 0}deg)`;
  const style: CSSProperties = {
    left:
      beat.id === "cobol"
        ? 540 - 80 * ease(f, beat.publish, beat.impact[0] + 18)
        : 540,
    bottom: -52,
    transform: move,
    transformOrigin: "53% 100%",
  };
  const line = activeLine(f);
  const jaw = line?.mouth[f - line.frame] ?? 0;
  const blink =
    after && !isSmug
      ? Math.max(
          pulse(f, beat.impact[0] + 11, 10),
          pulse(f, beat.voiceAt + 63, 9),
        )
      : 0;
  return native ? (
    <Cel
      name="typing"
      index={celAt("typing", (age * 1000) / 60, true)}
      height={height}
      style={style}
    />
  ) : (
    <div
      className="rip-desk-actor"
      style={{
        ...style,
        height,
        width: height * (isSmug ? 495 / 663 : 484 / 661),
      }}
    >
      <Img src={art(isSmug ? "smug.webp" : "surprise.webp")} />
      <svg
        viewBox={isSmug ? "0 0 495 663" : "0 0 484 661"}
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0 }}
      >
        {!isSmug && (
          <g opacity={clamp(blink * 1.18)}>
            <path
              d="M186 199q8-15 24-5 13 12 13 28 -7 13-17 7-14-9-20-30zM250 196q4-17 26-18 18 2 20 14 -3 23-24 30-23 0-22-26z"
              fill="#f2c8ad"
            />
            <path
              d="M190 207q15 15 29 12m35-13q21 7 39-10"
              fill="none"
              stroke="#483028"
              strokeWidth="3.8"
              strokeLinecap="round"
            />
          </g>
        )}
        {isSmug && jaw > 0.14 && (
          <path
            d={`M239 251q13 5 25-7-6 ${10 + jaw * 6} -16 ${10 + jaw * 5}z`}
            fill="#976053"
            stroke="#68463b"
            strokeWidth=".75"
          />
        )}
        {!isSmug && jaw > 0.09 && (
          <ellipse
            cx="248.2"
            cy="255.5"
            rx={3 + jaw * 1.6}
            ry={2.7 + jaw * 3.2}
            fill="#975e51"
          />
        )}
      </svg>
    </div>
  );
}

export function Market({ beat, f }: { beat: Beat; f: number }) {
  return (
    <>
      <div className="rip-market-set" />
      <div className="rip-paper-grain" />
      <div className="rip-work-light" />
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <linearGradient
            id="rip-rock"
            x2=".85"
            y2="1"
            gradientUnits="objectBoundingBox"
          >
            <stop stopColor="#bab9a0" />
            <stop offset=".65" stopColor="#a6ad94" />
            <stop offset="1" stopColor="#d6c9ab" />
          </linearGradient>
          <linearGradient id="rip-limestone" x1="0" y1="0" x2=".75" y2="1">
            <stop stopColor="#f9f4e3" />
            <stop offset=".67" stopColor="#e0e1cc" />
            <stop offset="1" stopColor="#ccd1bc" />
          </linearGradient>
          <pattern
            id="rip-engrave"
            width="13"
            height="13"
            patternUnits="userSpaceOnUse"
          >
            <path d="M-3 13 13 -3m-2 18 4-4" stroke="#697767" strokeWidth="1" />
            <circle cx="4" cy="10" r="1" fill="#60675b" />
          </pattern>
        </defs>
      </svg>
      <Composer beat={beat} f={f} />
      {beat.stones.map((s, i) => (
        <Cliff
          key={s.name}
          beat={beat}
          f={f}
          index={i}
          h={beat.stones.length === 2 ? 276 : beat.id === "cobol" ? 635 : 489}
        />
      ))}
      <div className="rip-desk-light" />
      <DeskActor beat={beat} f={f} />
      <div className="rip-desk-front" />
    </>
  );
}
