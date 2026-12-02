import { useMemo, type CSSProperties } from "react";
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import edit from "../../episodes/beer-feels-good/edit.json";
import transcript from "../../episodes/beer-feels-good/transcript-source.json";
import layout from "../../episodes/beer-feels-good/assets/miko-layout.json";
import propLayout from "../../episodes/beer-feels-good/assets/blender-layout.json";
import { progressiveCaptionCues } from "../engine/progressive-captions";
import {
  Background,
  Brain,
  Canvas,
  Channel,
  Label,
  MiniMug,
  RewardNetwork,
  Star,
  Thought,
  colours as c,
  cubic,
  mix,
  out,
  smooth,
} from "./graphics";

const base = "episodes/beer-feels-good/";
const e = edit.events;
const absolute: CSSProperties = { position: "absolute" };
type Pose = keyof typeof layout.poses;
type Animation = keyof typeof layout.animations;

const Actor = ({
  t,
  pose = "relaxed",
  animation,
  at = 0,
  x = 540,
  foot = 1330,
  height = 1080,
  opacity = 1,
  rotate = 0,
}: {
  t: number;
  pose?: Pose;
  animation?: Animation;
  at?: number;
  x?: number;
  foot?: number;
  height?: number;
  opacity?: number;
  rotate?: number;
}) => {
  if (!animation) {
    const asset = layout.poses[pose];
    const scale = height / asset.bodyHeight;
    return (
      <div
        style={{
          ...absolute,
          inset: 0,
          opacity,
          transform: `rotate(${rotate}deg)`,
          transformOrigin: `${x}px ${foot}px`,
        }}
      >
        <Img
          src={staticFile(asset.file)}
          style={{
            ...absolute,
            width: asset.width * scale,
            maxWidth: "none",
            left: x - asset.pivotX * scale,
            top: foot - asset.footY * scale,
          }}
        />
      </div>
    );
  }
  const asset = layout.animations[animation];
  const index = Math.min(
    asset.frameCount - 1,
    Math.max(0, Math.floor(((t - at + 1e-7) * 1000) / asset.frameDurationMs)),
  );
  const cell = asset.cells[index];
  const crop = asset.crop;
  const scale = height / asset.bodyHeight;
  return (
    <div
      style={{
        ...absolute,
        left: x - (asset.pivotX - crop.x) * scale,
        top: foot - (cell.footY - crop.y) * scale,
        width: crop.width * scale,
        height: crop.height * scale,
        overflow: "hidden",
        opacity,
        transform: `rotate(${rotate}deg)`,
        transformOrigin: `${(asset.pivotX - crop.x) * scale}px ${(cell.footY - crop.y) * scale}px`,
      }}
    >
      <Img
        src={staticFile(asset.file)}
        style={{
          ...absolute,
          width: asset.width * scale,
          maxWidth: "none",
          left: -(cell.originX + crop.x) * scale,
          top: -(cell.originY + crop.y) * scale,
        }}
      />
    </div>
  );
};

const Molecule = ({
  t,
  x,
  y,
  size = 220,
  phase = 0,
  opacity = 1,
}: {
  t: number;
  x: number;
  y: number;
  size?: number;
  phase?: number;
  opacity?: number;
}) => {
  const frame = 1 + ((((Math.floor(t * 60) + phase) % 120) + 120) % 120);
  return (
    <Img
      src={staticFile(
        `${base}blender/molecule/frame-${String(frame).padStart(4, "0")}.png`,
      )}
      style={{
        ...absolute,
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        opacity,
      }}
    />
  );
};

const Opening = ({ t }: { t: number }) => {
  if (t < e.sip) {
    const frame = Math.min(64, Math.floor(t * 60) + 1);
    const size = mix(1580, 1420, out(t, 0, e.sip));
    return (
      <>
        <Canvas>
          <rect x={0} y={1190} width={1080} height={730} fill="#bd541d" />
          <ellipse
            cx={540}
            cy={1250}
            rx={300}
            ry={44}
            fill="#7c281d"
            opacity={0.35}
          />
        </Canvas>
        <Img
          src={staticFile(
            `${base}blender/mug/frame-${String(frame).padStart(4, "0")}.png`,
          )}
          style={{
            ...absolute,
            width: size,
            height: size,
            left: 540 - size / 2,
            top: 1245 - (propLayout.mug.frames[frame - 1].footY / 1080) * size,
            transform: "scaleX(-1)",
          }}
        />
      </>
    );
  }
  return (
    <>
      <Canvas>
        <ellipse
          cx={540}
          cy={1350}
          rx={260}
          ry={35}
          fill="#080623"
          opacity={0.35}
        />
      </Canvas>
      <Actor t={t} animation="sip" at={e.sip} height={1140} foot={1345} />
      <Canvas>
        {[0, 1, 2].map((i) => (
          <Star
            key={i}
            x={275 + i * 265}
            y={250 - (i % 2) * 65}
            size={mix(0, 28, out(t, e.sip + 0.26 + i * 0.08, 0.3))}
            fill={c.yellow}
            opacity={0.6}
          />
        ))}
      </Canvas>
    </>
  );
};

const Bloodstream = ({ t }: { t: number }) => {
  const p = smooth(t, e.blood, e.signals - e.blood - 0.35);
  const brain = out(t, e.blood + 0.42, 0.52);
  const [x, y] = cubic(p, [170, 1300], [960, 1350], [100, 690], [590, 520]);
  return (
    <>
      <Canvas>
        <path
          d="M170 1300C960 1350 100 690 590 520"
          fill="none"
          stroke="#711945"
          strokeWidth={162}
          strokeLinecap="round"
        />
        <path
          d="M170 1300C960 1350 100 690 590 520"
          fill="none"
          stroke="#ac2858"
          strokeWidth={112}
          strokeLinecap="round"
        />
        {Array.from({ length: 8 }, (_, i) => {
          const q = ((t - e.blood) * 0.32 + i / 8) % 1;
          const v = cubic(q, [170, 1300], [960, 1350], [100, 690], [590, 520]);
          return (
            <ellipse
              key={i}
              cx={v[0]}
              cy={v[1]}
              rx={25}
              ry={12}
              fill="#ec6275"
              transform={`rotate(-24 ${v[0]} ${v[1]})`}
            />
          );
        })}
        <g opacity={brain}>
          <Brain
            x={565}
            y={510}
            size={1.25}
            glow={smooth(t, e.blood + 1.4, 0.5)}
          />
        </g>
        <Label
          x={260}
          y={1050}
          text="Alcohol"
          colour="#a86c14"
          opacity={out(t, e.blood + 0.15, 0.25)}
        />
      </Canvas>
      <Molecule t={t} x={x} y={y} size={mix(320, 230, p)} />
      <Canvas>
        <circle
          cx={590}
          cy={520}
          r={120 + 70 * out(t, e.signals - 0.4, 0.35)}
          fill="none"
          stroke={c.yellow}
          strokeWidth={8}
          opacity={
            (1 - out(t, e.signals - 0.2, 0.18)) *
            smooth(t, e.signals - 0.45, 0.15)
          }
        />
      </Canvas>
    </>
  );
};

const Signals = ({ t }: { t: number }) => (
  <Canvas>
    <Channel
      y={610}
      t={t}
      label="GABA"
      calming
      strength={mix(0.3, 1, smooth(t, e.boost - 0.05, 0.5))}
    />
    <Channel
      y={1110}
      t={t}
      label="Glutamate"
      calming={false}
      strength={mix(0.75, 0.12, smooth(t, e.dampen, 0.6))}
    />
    <path
      d="M540 780V860"
      stroke="#8464a5"
      strokeWidth={8}
      strokeDasharray="10 18"
      strokeLinecap="round"
    />
  </Canvas>
);

const Calm = ({ t }: { t: number }) => {
  const escape = smooth(t, e.calm + 0.25, 1.2);
  const latch = smooth(t, e.inhibitions, 0.5);
  return (
    <>
      <Canvas>
        <ellipse
          cx={540}
          cy={1350}
          rx={260}
          ry={36}
          fill="#130d35"
          opacity={0.26}
        />
        <Thought
          x={mix(230, 100, escape)}
          y={mix(390, 190, escape)}
          size={mix(1, 0.5, escape)}
          opacity={1 - escape}
        />
        <circle cx={800} cy={495} r={123} fill="#36135d" opacity={0.8} />
        <path
          d={`M756 ${488 - latch * 45}V443C756 380 851 380 851 443V${488 - latch * 45}`}
          fill="none"
          stroke={c.green}
          strokeWidth={23}
          strokeLinecap="round"
          transform={`rotate(${-latch * 24} 755 489)`}
        />
        <rect x={727} y={485} width={155} height={122} rx={22} fill={c.green} />
        <circle cx={804} cy={537} r={15} fill="#176e76" />
        {Array.from({ length: 6 }, (_, i) => (
          <circle
            key={i}
            cx={120 + i * 178}
            cy={800 + Math.sin(i) * 250 - (t - e.calm) * 17}
            r={40 + (i % 3) * 22}
            fill={c.pale}
            opacity={0.1}
          />
        ))}
      </Canvas>
      <Actor
        t={t}
        animation="relax"
        at={e.calm}
        height={1050}
        foot={1340}
        x={530}
      />
    </>
  );
};

const Learning = ({ t }: { t: number }) => {
  const p = out(t, e.learn, 0.5);
  const draw = smooth(t, e.again, 0.8);
  const [x, y] =
    draw < 0.5
      ? cubic(draw * 2, [540, 450], [960, 450], [1000, 1030], [540, 1080])
      : cubic(
          (draw - 0.5) * 2,
          [540, 1080],
          [80, 1070],
          [115, 450],
          [540, 450],
        );
  return (
    <>
      <Canvas>
        <Brain x={540} y={710} size={1.35} glow={0.9} />
        <path
          d="M540 450C960 450 1000 1030 540 1080 80 1070 115 450 540 450"
          fill="none"
          stroke="#67488b"
          strokeWidth={23}
          pathLength={1}
        />
        <path
          d="M540 450C960 450 1000 1030 540 1080 80 1070 115 450 540 450"
          fill="none"
          stroke={c.yellow}
          strokeWidth={23}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
        <MiniMug x={540} y={1180 - p * 30} scale={1.1} />
        <Label x={540} y={275} text="Dopamine" colour="#d49917" size={47} />
        <Star x={x} y={y} size={33} fill={c.yellow} opacity={p} />
      </Canvas>
    </>
  );
};

const Costs = ({ t }: { t: number }) => {
  const late = smooth(t, e.slow, 1.15);
  const warning = out(t, e.judgment + 0.05, 0.25);
  const [x, y] = cubic(late, [135, 650], [370, 400], [660, 850], [945, 650]);
  return (
    <>
      <Canvas>
        <path
          d="M135 650C370 400 660 850 945 650"
          fill="none"
          stroke="#3b3a89"
          strokeWidth={46}
          strokeLinecap="round"
        />
        <circle cx={x} cy={y} r={30} fill={c.yellow} />
        <circle cx={930} cy={650} r={73} fill={c.teal} opacity={0.5} />
        <path
          d="M930 603V658M930 682V685"
          stroke="white"
          strokeWidth={12}
          strokeLinecap="round"
          opacity={warning}
        />
        <Thought x={810} y={1020} size={1.05} opacity={warning} danger />
        <Label
          x={540}
          y={360}
          text="Brain signals"
          colour="#464188"
          size={43}
        />
      </Canvas>
      <Actor
        t={t}
        pose="worried"
        x={375}
        height={680}
        foot={1330}
        rotate={mix(0, -2, smooth(t, e.cost, 0.6))}
      />
    </>
  );
};

const WearingOff = ({ t }: { t: number }) => {
  const p = smooth(t, e.wears, e.sleep - e.wears);
  return (
    <>
      <Canvas>
        <Brain x={540} y={640} size={1.25} glow={1 - p} />
        {Array.from({ length: 12 }, (_, i) => {
          const angle = i * 2.39996;
          const radius = mix(120 + (i % 3) * 20, 550 + (i % 4) * 30, p);
          return (
            <circle
              key={i}
              cx={540 + Math.cos(angle) * radius}
              cy={640 + Math.sin(angle) * radius * 0.7 + p * 180}
              r={13 + (i % 3) * 6}
              fill={i % 2 ? c.green : c.yellow}
              opacity={1 - p * 0.88}
            />
          );
        })}
        <path
          d="M180 1120C250 1120 270 1030 310 1120S365 1210 402 1120 460 1035 500 1120 560 1210 600 1120 665 1030 710 1120 780 1190 895 1120"
          fill="none"
          stroke={c.pale}
          strokeWidth={16}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - out(t, e.wears + 0.15, 0.6)}
        />
      </Canvas>
    </>
  );
};

const Sleep = ({ t }: { t: number }) => {
  const broken = smooth(t, e.sleep + 0.2, 0.4);
  const anxious = smooth(t, e.anxiety, 0.35);
  return (
    <>
      <Canvas>
        <circle cx={770} cy={410} r={104} fill="#f1dda1" />
        <circle cx={814} cy={369} r={96} fill="#10183f" />
        <Star x={650} y={300} size={17} fill="#ddd0fd" />
        <Star x={930} y={520} size={13} fill="#ddd0fd" />
        <g transform="translate(730 1000)">
          <rect
            x={-190}
            y={-140}
            width={380}
            height={190}
            rx={27}
            fill="#52439c"
          />
          <rect
            x={-155}
            y={-120}
            width={120}
            height={77}
            rx={21}
            fill="#d6c6f3"
          />
          <path d="M-184-32H184V54H-184Z" fill="#8c69ce" />
          <path
            d="M-205-163V101M205-43V101M-205 56H205"
            fill="none"
            stroke="#b49adb"
            strokeWidth={24}
            strokeLinecap="round"
          />
        </g>
        <path
          d={`M570 738C600 700 630 776 660 738S720 700 750 738M${775 + broken * 28} 738C835 700 866 776 900 738H930`}
          fill="none"
          stroke={mix(0, 1, anxious) > 0.1 ? c.red : c.pale}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Thought x={420} y={520} size={0.72} opacity={anxious} danger />
      </Canvas>
      <Actor t={t} pose="worried" x={285} height={720} foot={1330} />
    </>
  );
};

const Recap = ({ t }: { t: number }) => {
  const p = smooth(t, e.recap, e.confidence - e.recap);
  return (
    <>
      <Canvas>
        <Brain x={540} y={700} size={1.55} glow={0.3} />
        <path
          d="M210 1170C360 1040 720 1310 900 1130"
          fill="none"
          stroke="#3c6987"
          strokeWidth={30}
          strokeLinecap="round"
        />
        {Array.from({ length: 7 }, (_, i) => {
          const q = (p + i / 7) % 1;
          const [x, y] = cubic(
            q,
            [210, 1170],
            [360, 1040],
            [720, 1310],
            [900, 1130],
          );
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={15}
              fill={i % 2 ? c.green : c.yellow}
              opacity={0.55}
            />
          );
        })}
      </Canvas>
      <Molecule
        t={t}
        x={750 - p * 380}
        y={580 - p * 170}
        size={220}
        opacity={1 - p * 0.75}
      />
    </>
  );
};

const Ending = ({ t }: { t: number }) => {
  const up = smooth(t, e.up, 0.42);
  const down = smooth(t, e.balance + 0.15, 0.5);
  return (
    <>
      <Canvas>
        <ellipse
          cx={540}
          cy={1346}
          rx={250}
          ry={32}
          fill="#0b092c"
          opacity={0.4}
        />
        <Label x={300} y={285} text="Confidence" colour="#168b79" size={40} />
        <Label x={780} y={285} text="Coordination" colour="#c44e69" size={39} />
        <g transform={`translate(170 ${mix(755, 570, up)})`}>
          <path
            d="M0 82V-70M-48-20 0-75 48-20"
            fill="none"
            stroke={c.green}
            strokeWidth={25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g
          transform={`translate(925 ${mix(800, 1060, down)})`}
          opacity={out(t, e.balance, 0.2)}
        >
          <path
            d="M0-82V70M-48 20 0 75 48 20"
            fill="none"
            stroke={c.red}
            strokeWidth={25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </Canvas>
      {t < e.balance ? (
        <Actor
          t={t}
          animation="relax"
          at={e.confidence}
          height={905}
          foot={1330}
        />
      ) : (
        <Actor
          t={t}
          animation="wobble"
          at={e.balance + 0.08}
          height={905}
          foot={1330}
        />
      )}
    </>
  );
};

export const BeerFilm = ({
  captions,
  showCaptions,
  audioEnabled,
}: {
  captions: Caption[];
  showCaptions: boolean;
  audioEnabled: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const deliveryGain = 10 ** (edit.deliveryGainDb / 20);
  const cues = useMemo(
    () => progressiveCaptionCues(captions, transcript.words),
    [captions],
  );
  const cue = cues.find(
    (item) =>
      frame >= Math.ceil((item.startMs / 1000) * fps - 1e-7) &&
      frame < Math.ceil((item.endMs / 1000) * fps - 1e-7),
  );
  const shot =
    [...edit.shots]
      .reverse()
      .find((item) => frame >= Math.round(item.start * fps))?.id ?? "hook";
  const night = ["wears", "sleep"].includes(shot);
  const warm = ["hook", "calm", "confidence", "balance"].includes(shot);
  return (
    <AbsoluteFill
      style={{
        background: c.background,
        overflow: "hidden",
        fontFamily: "DM Sans",
      }}
    >
      <Background t={t} mood={night ? "night" : warm ? "warm" : "normal"} />
      {shot === "hook" ? (
        <Opening t={t} />
      ) : shot === "blood" ? (
        <Bloodstream t={t} />
      ) : shot === "signals" ? (
        <Signals t={t} />
      ) : shot === "calm" ? (
        <Calm t={t} />
      ) : shot === "reward" ? (
        <RewardNetwork
          t={t}
          start={e.reward}
          bright={out(t, e.reward + 0.15, 0.8)}
          labelAt={e.dopamine}
        />
      ) : shot === "learn" ? (
        <Learning t={t} />
      ) : shot === "cost" ? (
        <Costs t={t} />
      ) : shot === "wears" ? (
        <WearingOff t={t} />
      ) : shot === "sleep" ? (
        <Sleep t={t} />
      ) : shot === "recap" ? (
        <Recap t={t} />
      ) : (
        <Ending t={t} />
      )}
      {showCaptions && cue ? (
        <div
          style={{
            ...absolute,
            top: edit.captionY,
            left: 95,
            width: 890,
            minHeight: 100,
            textAlign: "center",
            color: "white",
            fontSize: 68,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: -0.8,
            WebkitTextStroke: "7px #130b29",
            paintOrder: "stroke fill",
            textShadow: "0 3px 0 #130b29",
          }}
        >
          {cue.text}
        </div>
      ) : null}
      {audioEnabled ? (
        <>
          <Audio
            src={staticFile(base + "narration.wav")}
            volume={deliveryGain}
          />
          <Audio src={staticFile(base + "music.wav")} volume={deliveryGain} />
          <Audio src={staticFile(base + "effects.wav")} volume={deliveryGain} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
