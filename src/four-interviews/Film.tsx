import {
  AbsoluteFill,
  Audio,
  Img,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { CSSProperties } from "react";
import { wordBounce } from "../developer/word-bounce";
import clock from "../../episodes/alex-astro-four-interviews/timing.json";

export { Tracker, Portrait, Icon, Name, abs, panel, progress, cubic, classic, episode, font, mono, paper, faded, lilac, line };

type Word = {
  text: string;
  start: number;
  end: number;
  speaker: string;
  group: string;
};
const timing = clock as {
  fps: number;
  durationFrames: number;
  invite: number;
  join: number;
  ai: number;
  question: number;
  swear: number;
  beep: number;
  words: Word[];
};
const episode = "episodes/alex-astro-four-interviews/";
const classic = "episodes/alex-astro-rent-is-due/media/axolotl/";
const font = "Inter, -apple-system, BlinkMacSystemFont, Arial, sans-serif";
const mono = "Menlo, Monaco, monospace";
const paper = "#faf6fc",
  faded = "#bcb1c9",
  lilac = "#d1b7ff",
  line = "#51445d";
const panel = {
  background: "#201b27",
  border: "2px solid " + line,
  borderRadius: 28,
  overflow: "hidden",
};
const abs = (
  left: number,
  top: number,
  width: number,
  height?: number,
): CSSProperties => ({ position: "absolute", left, top, width, height });
const progress = (frame: number, from: number, length: number) =>
  Math.min(1, Math.max(0, (frame - from) / length));
const cubic = (t: number) => 1 - (1 - t) ** 3;
const actorSpeech = (word: Word) =>
  !/interviewer|robot|^ai$/i.test(word.speaker);
const bounces = timing.words
  .filter(actorSpeech)
  .reduce<Word[]>((chosen, word) => {
    const last = chosen[chosen.length - 1];
    if (
      (!last || word.start - last.start >= 0.28) &&
      (word.text.length >= 3 || word.start >= timing.swear / timing.fps)
    )
      chosen.push(word);
    return chosen;
  }, []);

type SymbolName = "mail" | "arrow" | "video" | "mic" | "end" | "case" | "back";
function Icon({
  name,
  size = 36,
  color = "currentColor",
}: {
  name: SymbolName;
  size?: number;
  color?: string;
}) {
  const paths: Record<SymbolName, React.ReactNode> = {
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </>
    ),
    video: (
      <>
        <rect x="2" y="6" width="13" height="12" rx="3" />
        <path d="m15 10 6-3v10l-6-3" />
      </>
    ),
    mic: (
      <>
        <rect x="9" y="2" width="6" height="13" rx="3" />
        <path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8" />
      </>
    ),
    end: <path d="M2 11q10-9 20 0v4l-5-1v-3q-5-3-10 0v3l-5 1z" />,
    case: (
      <>
        <rect x="2" y="7" width="20" height="14" rx="3" />
        <path d="M8 7V4h8v3M2 12q9 6 20 0" />
      </>
    ),
    back: <path d="M20 12H4m6-6-6 6 6 6" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
function Tracker({ frame }: { frame: number }) {
  return (
    <div
      style={{
        ...abs(912, 158, 886, 644),
        ...panel,
        boxShadow: "0 26px 80px #0006",
      }}
    >
      <div
        style={{
          height: 87,
          display: "flex",
          alignItems: "center",
          gap: 21,
          padding: "0 40px",
          borderBottom: "1px solid " + line,
          fontSize: 35,
          fontWeight: 650,
        }}
      >
        <Icon name="case" color={lilac} />
        Applications
        {frame < 32 && (
          <span
            style={{
              marginLeft: "auto",
              background: frame < 8 ? lilac : "#33293d",
              color: frame < 8 ? "#211727" : lilac,
              fontFamily: mono,
              fontSize: 21,
              borderRadius: 9,
              padding: "9px 18px",
              opacity: 1 - progress(frame, 20, 12),
            }}
          >
            {frame < 8 ? "Submit" : "✓ Sent"}
          </span>
        )}
      </div>
      <div
        style={{
          display: "flex",
          padding: "41px 45px 36px",
          borderBottom: "1px solid " + line,
        }}
      >
        {[
          [frame < 8 ? "999" : "1,000", "Sent"],
          ["0", "Callbacks"],
        ].map(([n, label], i) => (
          <div
            key={label}
            style={{
              width: "53%",
              borderLeft: i ? "1px solid " + line : undefined,
              paddingLeft: i ? 45 : 0,
            }}
          >
            <div
              style={{
                fontSize: 109,
                fontWeight: 760,
                lineHeight: 1,
                letterSpacing: -7,
                color: i ? "#ff929e" : paper,
              }}
            >
              {n}
            </div>
            <div
              style={{
                fontFamily: mono,
                fontSize: 24,
                marginTop: 14,
                color: faded,
              }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>
      {["Backend Engineer", "Software Engineer", "Platform Engineer"].map(
        (role, i) => (
          <div
            key={role}
            style={{
              margin: "0 40px",
              height: 79,
              borderBottom: i < 2 ? "1px solid #3b3243" : undefined,
              display: "flex",
              alignItems: "center",
              gap: 19,
            }}
          >
            <Icon name="mail" size={28} color={faded} />
            <span style={{ fontSize: 26, flex: 1 }}>{role}</span>
            <span style={{ fontFamily: mono, fontSize: 20, color: faded }}>
              Sent
            </span>
          </div>
        ),
      )}
    </div>
  );
}
function Invitation({ frame }: { frame: number }) {
  const inView = cubic(progress(frame, timing.invite, 12));
  const pressing =
    progress(frame, timing.join, 5) * (1 - progress(frame, timing.join + 5, 8));
  return (
    <div
      style={{
        ...abs(910, 177, 890, 602),
        ...panel,
        transform: "translateY(" + (1 - inView) * 40 + "px)",
        opacity: inView,
        boxShadow: "0 26px 90px #0006",
      }}
    >
      <div
        style={{
          height: 83,
          padding: "0 38px",
          display: "flex",
          alignItems: "center",
          gap: 18,
          borderBottom: "1px solid " + line,
          fontFamily: mono,
          fontSize: 25,
          color: faded,
        }}
      >
        <Icon name="back" size={29} />
        Inbox
      </div>
      <div style={{ padding: "37px 44px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 25,
            color: faded,
          }}
        >
          <span
            style={{
              display: "grid",
              placeItems: "center",
              width: 48,
              height: 48,
              borderRadius: 15,
              background: "#3e334c",
              color: lilac,
            }}
          >
            <Icon name="mail" size={29} />
          </span>
          Hiring team
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 750,
            letterSpacing: -2.5,
            margin: "23px 0 10px",
          }}
        >
          Interview invitation
        </div>
        <div style={{ fontFamily: mono, fontSize: 27, color: faded }}>
          Backend Engineer
        </div>
        <div
          style={{
            marginTop: 55,
            width: 391,
            height: 82,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            background: lilac,
            color: "#241b32",
            borderRadius: 16,
            fontWeight: 740,
            fontSize: 31,
            transform: "scale(" + (1 - 0.045 * pressing) + ")",
          }}
        >
          <Img
            src={staticFile(episode + "art/zoom.png")}
            style={{ width: 51, height: 51 }}
          />
          Join Zoom meeting
        </div>
      </div>
      {frame >= timing.join - 18 && (
        <svg
          width="58"
          height="72"
          style={{
            position: "absolute",
            left:
              350 + (1 - cubic(progress(frame, timing.join - 18, 18))) * 155,
            top: 409 + (1 - cubic(progress(frame, timing.join - 18, 18))) * 90,
            filter: "drop-shadow(0 4px 3px #0008)",
          }}
          viewBox="0 0 45 58"
        >
          <path
            d="M4 3v45l12-12 9 18 7-4-9-17 17-2z"
            fill="white"
            stroke="#151018"
            strokeWidth="3"
          />
        </svg>
      )}
    </div>
  );
}
function Portrait({
  file,
  left,
  top,
  width,
  height,
  dy = 0,
}: {
  file: string;
  left: number;
  top: number;
  width: number;
  height: number;
  dy?: number;
}) {
  return (
    <Img
      src={staticFile(file)}
      style={{
        ...abs(left, top + dy, width, height),
        objectFit: "contain",
        objectPosition: "center bottom",
      }}
    />
  );
}
function Call({ frame, lift }: { frame: number; lift: number }) {
  const axoFile =
    frame >= timing.swear ? classic + "scrunch.png" : classic + "panic.png";
  const elapsed = Math.max(0, Math.floor((frame - timing.ai) / timing.fps));
  return (
    <>
      <div
        style={{
          ...abs(66, 40, 1788, 74),
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <Img
            src={staticFile(episode + "art/zoom.png")}
            style={{ width: 100, height: 100 }}
          />
          <span style={{ height: 39, width: 1, background: line }} />
          <span style={{ fontFamily: mono, fontSize: 30 }}>Interview</span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 24, color: faded }}>
          00:{String(elapsed).padStart(2, "0")}
        </span>
      </div>
      <div
        style={{
          ...abs(64, 144, 684, 644),
          ...panel,
          background:
            "radial-gradient(ellipse at 50% 95%, #5d4263, #2d2238 75%)",
          borderColor: frame >= timing.swear ? lilac : line,
        }}
      >
        <Portrait
          file={axoFile}
          left={-5}
          top={-3}
          width={688}
          height={674}
          dy={-lift}
        />
        <Name label="You" />
      </div>
      <div
        style={{
          ...abs(772, 144, 1084, 644),
          ...panel,
          background: "radial-gradient(ellipse at 50% 40%,#525260,#252633 80%)",
          borderColor: frame < timing.swear ? "#a5d3c5" : line,
        }}
      >
        <Portrait
          file={episode + "art/ai.png"}
          left={118}
          top={-8}
          width={846}
          height={674}
        />
        <Name label="AI interviewer" />
      </div>
      <div
        style={{
          ...abs(0, 970, 1920, 110),
          background: "#151219",
          borderTop: "1px solid " + line,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
        }}
      >
        {(["mic", "video", "end"] as const).map((icon) => (
          <div
            key={icon}
            style={{
              width: 83,
              height: 58,
              borderRadius: 18,
              display: "grid",
              placeItems: "center",
              background: icon === "end" ? "#963d4e" : "#322b39",
            }}
          >
            <Icon name={icon} size={31} />
          </div>
        ))}
      </div>
    </>
  );
}
function Name({ label }: { label: string }) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 18,
        left: 20,
        background: "#18141ed9",
        borderRadius: 10,
        color: paper,
        padding: "8px 15px",
        fontFamily: mono,
        fontSize: 23,
      }}
    >
      {label}
    </div>
  );
}
function Caption({ frame }: { frame: number }) {
  const time = frame / timing.fps;
  const current = timing.words.filter((w) => w.start <= time).at(-1);
  if (!current) return null;
  let index = timing.words.indexOf(current);
  const next = timing.words[index + 1];
  const continues =
    next?.group === current.group && next.speaker === current.speaker;
  const hold = current.start >= timing.swear / timing.fps ? 0.45 : 0.18;
  if (!continues && time > current.end + hold) return null;
  while (
    index > 0 &&
    timing.words[index - 1].group === current.group &&
    timing.words[index - 1].speaker === current.speaker
  )
    index--;
  const phrase: Word[] = [];
  while (
    index < timing.words.length &&
    timing.words[index].group === current.group &&
    timing.words[index].speaker === current.speaker &&
    timing.words[index].start <= time
  ) {
    phrase.push(timing.words[index]);
    index++;
  }
  const beforeCall = frame < timing.ai,
    isActor = actorSpeech(current);
  return (
    <div
      style={{
        ...abs(
          beforeCall ? 78 : isActor ? 68 : 778,
          beforeCall ? 870 : 815,
          beforeCall ? 1740 : isActor ? 680 : 1080,
          120,
        ),
        display: "flex",
        alignItems: "center",
        justifyContent: beforeCall ? "flex-start" : "center",
        fontSize: beforeCall ? 74 : 52,
        letterSpacing: -1.8,
        fontWeight: 760,
        lineHeight: 1.12,
        textAlign: beforeCall ? "left" : "center",
      }}
    >
      <span>
        {phrase.map((w, i) => (
          <span
            key={w.start}
            style={{
              color:
                i === phrase.length - 1
                  ? isActor
                    ? "#f4cf8e"
                    : "#bce7db"
                  : paper,
            }}
          >
            {i > 0 ? " " : ""}
            {w.text}
          </span>
        ))}
      </span>
    </div>
  );
}
export function FourInterviewsFilm({
  audioEnabled,
  showCaptions,
}: {
  audioEnabled: boolean;
  showCaptions: boolean;
}) {
  const frame = useCurrentFrame();
  const lift = wordBounce(frame, timing.fps, bounces, 40);
  const isInvite = frame >= timing.invite;
  return (
    <AbsoluteFill
      style={{
        fontFamily: font,
        color: paper,
        background:
          "radial-gradient(ellipse at 17% 74%,#53334f 0,transparent 53%),linear-gradient(125deg,#231b2c,#131018 74%)",
        overflow: "hidden",
      }}
    >
      {frame < timing.ai ? (
        <>
          <div
            style={{
              ...abs(0, 0, 1920, 1080),
              backgroundImage:
                "radial-gradient(#aa8bbd2c 1px,transparent 1.5px)",
              backgroundSize: "20px 20px",
            }}
          />
          <Portrait
            file={episode + "art/" + (isInvite ? "joy" : "rage") + ".png"}
            left={47}
            top={75}
            width={836}
            height={770}
            dy={-lift}
          />
          {isInvite ? <Invitation frame={frame} /> : <Tracker frame={frame} />}
        </>
      ) : (
        <Call frame={frame} lift={lift} />
      )}
      {showCaptions && <Caption frame={frame} />}
      {audioEnabled && <Audio src={staticFile(episode + "mix.wav")} />}
    </AbsoluteFill>
  );
}
