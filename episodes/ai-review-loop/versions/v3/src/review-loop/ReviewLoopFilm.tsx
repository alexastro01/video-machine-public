import { useMemo } from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import type { Caption } from "@remotion/captions";
import { abs, Card, colors, PixelActor } from "../developer/primitives";
import { progressiveCaptionCues } from "../engine/progressive-captions";
import transcript from "../../episodes/ai-review-loop/transcript-source.json";
import {
  castAt,
  codeAt,
  comparisonAt,
  comparisonStart,
  e,
  edit,
  editorOpacityAt,
  enter,
  loopAt,
  mix,
  orbitAt,
  placedBounds,
  roleColors,
  roles,
  ui,
  unit,
  type CodeState,
} from "./motion";

loadFont({
  family: "Review Inter",
  url: staticFile("episodes/ai-review-loop/fonts/InterVariable.woff2"),
  weight: "100 900",
});
const mono = 'ui-monospace,"SFMono-Regular",Menlo,monospace';
const Code = ({
  state,
  mini = false,
  elapsed = 1,
}: {
  state: CodeState;
  mini?: boolean;
  elapsed?: number;
}) => {
  if (state === "architecture")
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: mini ? 12 : 22,
        }}
      >
        {ui.modules.map((name, i) => (
          <div
            key={name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: mini ? 12 : 24,
              padding: mini ? "10px 14px" : "22px 25px",
              background: "#f4f6fc",
              borderRadius: mini ? 12 : 19,
              borderLeft: "5px solid #4679d4",
              marginLeft: i * (mini ? 7 : 25),
              fontSize: mini ? 18 : 36,
              color: "#3b61a9",
              fontWeight: 650,
              opacity: mini ? 1 : enter(elapsed, i * 0.1, 0.25),
              transform: `translateX(${mini ? 0 : 18 * (1 - enter(elapsed, i * 0.1, 0.25))}px)`,
            }}
          >
            <span style={{ fontFamily: mono, opacity: 0.6 }}>{"{}"}</span>
            {name}
          </div>
        ))}
      </div>
    );
  const lines = state === "original" ? ui.original : ui.simplified;
  return (
    <div
      style={{
        fontFamily: mono,
        fontSize: mini ? 17 : 31,
        lineHeight: 1.85,
        letterSpacing: -0.5,
        whiteSpace: "pre",
        color: colors.ink,
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            color:
              line.includes("return") || line.includes("toFixed")
                ? "#27775c"
                : "#3468bd",
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};
const CodeWindow = ({ t }: { t: number }) => {
  const state = codeAt(t),
    entering = enter(t, 0, 0.4);
  const opacity = editorOpacityAt(t);
  if (opacity <= 0) return null;
  const changes = [e.gemini_request, e.astra_request, e.again];
  const shapes = {
    original: [940, 450],
    simplified: [820, 340],
    architecture: [940, 555],
  };
  const previous = shapes[state.previous.state],
    current = shapes[state.current.state];
  const width = mix(previous[0], current[0], state.progress);
  const height = mix(previous[1], current[1], state.progress);
  const flip = changes.reduce(
    (sum, at, i) =>
      sum + Math.sin(Math.PI * unit((t - at) / 0.4)) * (i % 2 ? -1 : 1),
    0,
  );
  return (
    <Card
      style={{
        left: (1080 - width) / 2,
        top: 180,
        width,
        height,
        boxSizing: "border-box",
        opacity,
        transform: `translateX(${-45 * (1 - entering) + flip * 28}px) translateY(${18 * (1 - entering)}px) scale(${0.96 + 0.04 * entering}) rotate(${flip * 1.2}deg)`,
        transformOrigin: "center center",
      }}
    >
      <div
        style={{
          ...abs,
          left: 36,
          top: 28,
          fontSize: 30,
          fontWeight: 650,
          color: "#6a707b",
        }}
      >
        {ui.file}
      </div>
      <div
        style={{
          ...abs,
          right: 36,
          top: 29,
          fontSize: 28,
          fontWeight: 700,
          color: roleColors[state.current.role],
        }}
      >
        {ui.reviewNames[state.current.role]}
      </div>
      <div
        style={{
          ...abs,
          left: 0,
          right: 0,
          top: 93,
          height: 2,
          background: colors.border,
        }}
      />
      {[
        {
          value: state.previous,
          opacity: 1 - state.progress,
          y: -12 * state.progress,
        },
        {
          value: state.current,
          opacity: state.progress,
          y: 15 * (1 - state.progress),
        },
      ].map((layer, i) => (
        <div
          key={i}
          style={{
            ...abs,
            left: 42,
            right: 42,
            top: 140,
            opacity: layer.opacity,
            transform: `translateY(${layer.y}px)`,
          }}
        >
          <Code state={layer.value.state} elapsed={t - layer.value.at} />
        </div>
      ))}
    </Card>
  );
};
const Carousel = ({ t }: { t: number }) => {
  const opacity = loopAt(t);
  if (opacity <= 0) return null;
  return (
    <div style={{ ...abs, inset: 0, opacity }}>
      {roles.map((role, i) => {
        if (role === "astra" && t >= comparisonStart) return null;
        const p = orbitAt(t, i);
        return (
          <Card
            key={role}
            style={{
              left: p.x - 185,
              top: p.y - 145,
              width: 370,
              height: 290,
              zIndex: p.z,
              transform: `rotate(${p.rotation}deg) scale(${p.scale})`,
              borderColor: roleColors[role] + "55",
              boxShadow: "0 20px 45px #17232b16",
            }}
          >
            <div
              style={{
                padding: "18px 20px 14px",
                color: roleColors[role],
                fontSize: 23,
                fontWeight: 750,
              }}
            >
              {ui.reviewNames[role]}
            </div>
            <div style={{ padding: "8px 20px" }}>
              <Code
                state={
                  (["simplified", "architecture", "original"] as CodeState[])[i]
                }
                mini
              />
            </div>
          </Card>
        );
      })}
    </div>
  );
};
const Clock = ({ t }: { t: number }) => {
  const opacity = enter(t, e.again, 0.2) * (1 - enter(t, e.compare, 0.2));
  if (!opacity) return null;
  const p = unit((t - e.again) / (e.loopEnd - e.again)),
    angle = 1080 * p * p;
  return (
    <svg
      width={80}
      height={80}
      viewBox="0 0 80 80"
      style={{ ...abs, left: 910, top: 82, opacity }}
    >
      <circle
        cx={40}
        cy={40}
        r={31}
        stroke="#b0b6c0"
        strokeWidth={4}
        fill="white"
      />
      <line
        x1={40}
        y1={40}
        x2={40}
        y2={17}
        stroke="#777f8c"
        strokeWidth={4}
        strokeLinecap="round"
        transform={`rotate(${angle} 40 40)`}
      />
      <line
        x1={40}
        y1={40}
        x2={56}
        y2={40}
        stroke="#777f8c"
        strokeWidth={4}
        strokeLinecap="round"
        transform={`rotate(${angle / 12} 40 40)`}
      />
    </svg>
  );
};
const Characters = ({ t }: { t: number }) => (
  <>
    <div
      style={{
        ...abs,
        left: 60,
        right: 60,
        top: 1490,
        height: 2,
        background: "#eeeff2",
      }}
    />
    {castAt(t).map((p) => {
      const b = placedBounds(p);
      return (
        <div
          key={p.id}
          style={{ ...abs, inset: 0, opacity: p.opacity, isolation: "auto" }}
        >
          <div
            style={{
              ...abs,
              left: p.center - 100,
              top: p.foot - 3,
              width: 200,
              height: 20,
              borderRadius: "50%",
              background: "#17232b0b",
              transform: "scaleY(.6)",
            }}
          />
          <PixelActor
            actor={b.actor}
            x={b.x}
            foot={p.foot}
            height={p.height}
            style={{
              mixBlendMode: "multiply",
              filter: "brightness(1.01)",
              opacity: 0.68 + 0.32 * p.arrival,
            }}
          />
        </div>
      );
    })}
  </>
);
const Diff = ({ t }: { t: number }) => {
  const p = comparisonAt(t),
    zero = enter(t, e.diffReveal, 0.32);
  if (!p.visible) return null;
  return (
    <Card
      style={{
        left: p.left,
        top: p.top,
        width: p.width,
        height: p.height,
        transform: `rotate(${p.rotation}deg) scale(${p.scale})`,
        borderColor: roleColors.astra + "55",
        boxShadow: "0 20px 45px #17232b16",
        overflow: "hidden",
      }}
    >
      <div style={{ ...abs, inset: 0, opacity: p.originalOpacity }}>
        <div
          style={{
            padding: "18px 20px 14px",
            color: roleColors.astra,
            fontSize: 23,
            fontWeight: 750,
          }}
        >
          {ui.reviewNames.astra}
        </div>
        <div style={{ padding: "8px 20px" }}>
          <Code state="original" mini />
        </div>
      </div>
      <div style={{ ...abs, inset: 0, opacity: p.comparisonOpacity }}>
        <div
          style={{
            ...abs,
            left: 34,
            top: 26,
            color: colors.muted,
            fontSize: 29,
            fontWeight: 650,
          }}
        >
          {ui.file}
        </div>
        <div
          style={{
            ...abs,
            top: 93,
            left: 30,
            right: 30,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 22,
          }}
        >
          {[ui.originalLabel, ui.finalLabel].map((name) => (
            <div key={name}>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: "#666e7a",
                  marginBottom: 22,
                }}
              >
                {name}
              </div>
              <div
                style={{
                  fontFamily: mono,
                  fontSize: 21,
                  lineHeight: 1.9,
                  whiteSpace: "pre",
                  letterSpacing: -0.7,
                }}
              >
                {ui.original.map((line, i) => (
                  <div
                    key={i}
                    style={{ color: i === 1 ? "#27775c" : "#3468bd" }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            ...abs,
            top: 300,
            left: 35,
            right: 35,
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: 25,
            opacity: zero,
            transform: `translateY(${20 * (1 - zero)}px) scale(${0.88 + 0.12 * zero})`,
          }}
        >
          <span
            style={{
              fontSize: 230,
              lineHeight: 1,
              fontWeight: 800,
              color: colors.blue,
              letterSpacing: -14,
            }}
          >
            {ui.zero}
          </span>
          <span style={{ fontSize: 63, fontWeight: 700, letterSpacing: -2 }}>
            {ui.changes}
          </span>
        </div>
      </div>
    </Card>
  );
};

export const ReviewLoopFilm = ({
  captions,
  showCaptions = true,
  audioEnabled = true,
}: {
  captions: Caption[];
  showCaptions?: boolean;
  audioEnabled?: boolean;
}) => {
  const frame = useCurrentFrame(),
    { fps } = useVideoConfig(),
    t = frame / fps;
  const cues = useMemo(
    () => progressiveCaptionCues(captions, transcript.words),
    [captions],
  );
  const c = cues.find((cue) => t * 1000 >= cue.startMs && t * 1000 < cue.endMs);
  return (
    <AbsoluteFill
      style={{
        background: colors.paper,
        color: colors.ink,
        fontFamily: '"Review Inter",sans-serif',
        isolation: "isolate",
        overflow: "hidden",
      }}
    >
      <CodeWindow t={t} />
      <Carousel t={t} />
      <Clock t={t} />
      <Diff t={t} />
      <Characters t={t} />
      {showCaptions && c && (
        <div
          style={{
            ...abs,
            left: 65,
            right: 65,
            top: 1590,
            textAlign: "center",
            fontSize: 65,
            lineHeight: 1.12,
            fontWeight: 850,
            letterSpacing: -1.5,
            color: "white",
            WebkitTextStroke: "9px #20242b",
            paintOrder: "stroke fill",
          }}
        >
          {c.text.toUpperCase()}
        </div>
      )}
      {audioEnabled && <Audio src={staticFile(edit.audioMaster)} />}
    </AbsoluteFill>
  );
};
