import {
  AbsoluteFill,
  Audio,
  Img,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { wordBounce } from "../developer/word-bounce";
import {
  Tracker,
  Portrait,
  Icon,
  Name,
  abs,
  panel,
  progress,
  cubic,
  classic,
  episode,
  font,
  mono,
  paper,
  faded,
  lilac,
  line,
} from "./Film";
import timing from "../../episodes/alex-astro-four-interviews/timing-full-v2.json";

type Word = (typeof timing.words)[number];
const b = timing.beats,
  fps = timing.fps;
const asset = (name: string) => episode + "art/" + name + ".png";
const pose = (name: string) =>
  ["rage", "joy"].includes(name) ? asset(name) : classic + name + ".png";
const words = timing.words;
const accents = Object.fromEntries(
  ["axolotl", "human"].map((speaker) => {
    const chosen: Word[] = [];
    for (const w of words) {
      if (w.speaker !== speaker) continue;
      if (
        (w.text.length >= 3 || w.text === "F—") &&
        (!chosen.length || w.start - chosen[chosen.length - 1].start >= 0.32)
      )
        chosen.push(w);
    }
    return [speaker, chosen];
  }),
) as Record<"axolotl" | "human", Word[]>;
const secondInterviewRate = 1.2;
const secondInterviewAccents = accents.axolotl.filter((w) => w.start * fps >= b.round2 && w.start * fps < b.stage3)
  .map((w) => ({ start: w.start * secondInterviewRate }));
const noAI = words.find(
  (w) =>
    w.start * fps >= b.assignment - 1 &&
    w.start * fps < b.asksAI &&
    w.text.toLowerCase().replace(/[^a-z]/g, "") === "no",
);
const noAIFrame = noAI ? Math.round(noAI.start * fps) : b.asksAI - 15;
const session = (frame: number) => {
  if (frame >= b.decision) return "mail";
  if (frame >= b.stage4) return "coding";
  if (frame >= b.humanCall) return "human";
  if (frame >= b.stage3) return "mail";
  if (frame >= b.round2) return "robot2";
  if (frame >= b.nextSteps) return "mail";
  if (frame >= timing.ai) return "robot1";
  if (frame >= timing.invite) return "mail";
  return "applications";
};
const visibleWord = (frame: number) => {
  const time = frame / fps;
  let i = words.length - 1;
  while (i >= 0 && words[i].start > time) i--;
  if (i < 0) return;
  const w = words[i],
    next = words[i + 1];
  const holding = next?.group === w.group && next?.speaker === w.speaker;
  const tail = w.text === "F—" ? 0.45 : 0.14;
  if (!holding && time > w.end + tail) return;
  return i;
};
function Captions({
  index,
  layout,
}: {
  index: number;
  layout: ReturnType<typeof session>;
}) {
  const last = words[index];
  let first = index;
  while (
    first > 0 &&
    words[first - 1].group === last.group &&
    words[first - 1].speaker === last.speaker
  )
    first--;
  const axo = last.speaker === "axolotl",
    solo = layout === "mail" || layout === "applications",
    coding = layout === "coding";
  const x = solo ? 46 : coding ? (axo ? 44 : 1405) : axo ? 62 : 768;
  const width = solo ? 1828 : coding ? 470 : axo ? 688 : 1088;
  return (
    <div
      style={{
        ...abs(x, coding ? 802 : solo ? 870 : 853, width, coding ? 145 : 106),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        fontWeight: 760,
        fontSize: solo ? 72 : coding ? 40 : 52,
        lineHeight: 1.1,
        letterSpacing: solo ? -1.8 : -1,
        textWrap: "balance",
      }}
    >
      <span>
        {words.slice(first, index + 1).map((w, i) => (
          <span
            key={w.start}
            style={{
              color:
                i === index - first ? (axo ? "#f4cf8e" : "#bce7db") : paper,
            }}
          >
            {i ? " " : ""}
            {w.text}
          </span>
        ))}
      </span>
    </div>
  );
}
function Pointer({
  frame,
  contact,
  left,
  top,
}: {
  frame: number;
  contact: number;
  left: number;
  top: number;
}) {
  if (frame < contact - 18 || frame > contact + 13) return null;
  const move = 1 - cubic(progress(frame, contact - 18, 18));
  return (
    <svg
      style={{
        ...abs(left + 155 * move, top + 90 * move, 58, 72),
        filter: "drop-shadow(0 4px 3px #0008)",
      }}
      viewBox="0 0 45 58"
    >
      <path
        d="M4 3v45l12-12 9 18 7-4-9-17 17-2z"
        fill="#fff"
        stroke="#151018"
        strokeWidth="3"
      />
    </svg>
  );
}
function Inbox({ frame }: { frame: number }) {
  const decision = frame >= b.decision,
    opened = frame >= b.rejection;
  const third = frame >= b.stage3,
    second = frame >= b.nextSteps;
  const start = decision
    ? b.decision
    : third
      ? b.stage3
      : second
        ? b.nextSteps
        : timing.invite;
  const contact = decision
    ? b.rejection
    : third
      ? b.humanCall
      : second
        ? b.round2
        : timing.join;
  const t = decision ? 1 : cubic(progress(frame, start, 11)),
    press = progress(frame, contact, 4) * (1 - progress(frame, contact + 4, 8));
  const subject = decision
    ? "Hiring decision"
    : third
      ? "Third interview"
      : second
        ? "Next steps"
        : "Interview invitation";
  return (
    <div
      style={{
        ...abs(912, 169, 890, 622),
        ...panel,
        opacity: t,
        transform: `translateY(${(1 - t) * 32}px)`,
        boxShadow: "0 26px 90px #0006",
      }}
    >
      <div
        style={{
          height: 78,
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
        <Icon name="back" size={28} />
        Inbox
      </div>
      <div style={{ padding: "34px 44px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 17,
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
            <Icon name="mail" size={30} />
          </span>
          Hiring team
        </div>
        <div
          style={{
            fontSize: opened ? 42 : 65,
            color: opened ? faded : paper,
            fontWeight: 750,
            letterSpacing: -2.5,
            margin: "27px 0 12px",
          }}
        >
          {subject}
        </div>
        {opened ? (
          <div
            style={{
              paddingTop: 26,
              marginTop: 29,
              borderTop: "1px solid " + line,
              fontSize: 58,
              lineHeight: 1.16,
              letterSpacing: -1,
              fontWeight: 610,
            }}
          >
            Sorry bro, we decided
            <br />
            to hire <strong style={{ color: "#ffd0b4" }}>my cousin.</strong>
          </div>
        ) : (
          <>
            <div style={{ fontFamily: mono, fontSize: 27, color: faded }}>
              {decision
                ? "Backend Engineer"
                : third
                  ? "Backend Engineer · Round 3"
                  : second
                    ? "Backend Engineer · Round 2"
                    : "Backend Engineer"}
            </div>
            <div
              style={{
                marginTop: 52,
                width: decision ? 315 : 390,
                height: 82,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 17,
                background: lilac,
                color: "#211729",
                borderRadius: 17,
                fontWeight: 740,
                fontSize: 33,
                transform: `scale(${1 - 0.04 * press})`,
              }}
            >
              {decision ? (
                <Icon name="mail" size={36} />
              ) : (
                <span
                  style={{
                    width: 50,
                    height: 50,
                    display: "grid",
                    placeItems: "center",
                    background: "#2b2233",
                    borderRadius: 13,
                  }}
                >
                  <Img
                    src={staticFile(asset("boop-icon"))}
                    style={{ width: 39, height: 39, objectFit: "contain" }}
                  />
                </span>
              )}
              {decision ? "Open message" : "Join on Boop"}
            </div>
          </>
        )}
      </div>
      <Pointer
        frame={frame}
        contact={contact}
        left={decision ? 291 : 343}
        top={400}
      />
    </div>
  );
}
const applicantPose = (frame: number) => {
  if (frame >= b.coffee) return "coffee-stare";
  if (frame >= b.decision) return "joy";
  if (frame >= b.admission) return "watery-eyes";
  if (frame >= b.asksAI) return "scrunch";
  if (frame >= noAIFrame) return "panic";
  if (frame >= b.stage4) return "smirk";
  if (frame >= b.understands) return "smirk";
  if (frame >= b.humanCall) return "watery-eyes";
  if (frame >= b.stage3) return "smirk";
  if (frame >= b.round2Beep) return "rage";
  if (frame >= b.round2) return "scrunch";
  if (frame >= b.nextSteps) return "smirk";
  if (frame >= timing.swear) return "scrunch";
  if (frame >= timing.ai) return "panic";
  if (frame >= timing.invite) return "joy";
  return "rage";
};
function Tile({
  x,
  width,
  height,
  file,
  label,
  active,
  lift,
  axo,
}: {
  x: number;
  width: number;
  height: number;
  file: string;
  label: string;
  active: boolean;
  lift: number;
  axo: boolean;
}) {
  // Anchor the center of each camera tile to the vertical midpoint of the 1080p frame.
  const pictureHeight = height - (axo ? 8 : 9);
  return (
    <div
      style={{
        ...abs(x, 540 - height / 2, width, height),
        ...panel,
        boxSizing: "border-box",
        background: axo
          ? "radial-gradient(ellipse at 50% 95%,#5d4263,#2d2238 75%)"
          : "radial-gradient(ellipse at 50% 35%,#51535e,#282837 85%)",
        borderColor: active ? (axo ? lilac : "#a5d3c5") : line,
      }}
    >
      <Portrait
        file={file}
        left={0}
        top={axo ? 48 : 27}
        width={width - 4}
        height={pictureHeight}
        dy={-lift}
      />
      <Name label={label} />
    </div>
  );
}
function CallHeader({
  title,
  start,
  frame,
}: {
  title: string;
  start: number;
  frame: number;
}) {
  const clockRate = start === b.round2 ? secondInterviewRate : 1;
  const elapsed = Math.max(0, Math.floor(((frame - start) * clockRate) / fps));
  return (
    <div
      style={{
        ...abs(64, 41, 1792, 84),
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 29 }}>
        <Img
          src={staticFile(asset("boop-wordmark"))}
          style={{ width: 172, height: 64, objectFit: "contain" }}
        />
        <span style={{ height: 42, width: 1, background: line }} />
        <span style={{ fontSize: 32, fontFamily: mono }}>{title}</span>
      </div>
      <div style={{ fontFamily: mono, color: faded, fontSize: 24 }}>
        {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
        {String(elapsed % 60).padStart(2, "0")}
      </div>
    </div>
  );
}
function Controls() {
  return (
    <div
      style={{
        ...abs(0, 970, 1920, 110),
        borderTop: "1px solid " + line,
        background: "#151219",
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
  );
}
function Editor({ frame }: { frame: number }) {
  const assignment = frame >= b.assignment;
  const cursor = Math.floor((frame - b.stage4) / 33) % 2 === 0;
  return (
    <div
      style={{
        ...abs(534, 223, 852, 634),
        ...panel,
        boxSizing: "border-box",
        borderColor: "#62506b",
        background: "#1b1920",
      }}
    >
      <div
        style={{
          height: 75,
          padding: "0 30px",
          display: "flex",
          alignItems: "center",
          gap: 18,
          borderBottom: "1px solid " + line,
          fontWeight: 650,
          fontSize: 31,
        }}
      >
        <span style={{ fontFamily: mono, color: lilac }}>&#60;/&#62;</span>
        Coding interview
      </div>
      {assignment && (
        <div
          style={{
            padding: "23px 30px",
            fontSize: 35,
            lineHeight: 1.23,
            fontWeight: 590,
            letterSpacing: -0.8,
            borderBottom: "1px solid " + line,
            background: "#27222b",
          }}
        >
          Implement an end-to-end backend system.
          {frame >= noAIFrame && (
            <div
              style={{
                marginTop: 16,
                fontFamily: mono,
                fontSize: 23,
                color: "#ffb6be",
              }}
            >
              No AI allowed.
            </div>
          )}
        </div>
      )}
      <div
        style={{
          fontFamily: mono,
          fontSize: 23,
          color: faded,
          padding: "19px 30px",
          borderBottom: "1px solid #44384b",
        }}
      >
        backend.ts
      </div>
      <div
        style={{
          padding: "16px 29px",
          fontFamily: mono,
          fontSize: 25,
          lineHeight: "43px",
          color: "#81798c",
        }}
      >
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            style={{ display: "flex", alignItems: "center", gap: 30 }}
          >
            {n}
            {n === 1 && (
              <span
                style={{
                  height: 29,
                  width: 3,
                  background: cursor ? "#e6d8fc" : "transparent",
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
function CallScene({
  layout,
  frame,
  speaker,
  axoLift,
  humanLift,
}: {
  layout: ReturnType<typeof session>;
  frame: number;
  speaker?: string;
  axoLift: number;
  humanLift: number;
}) {
  const coding = layout === "coding",
    human = coding || layout === "human",
    second = layout === "robot2";
  return (
    <>
      <CallHeader
        title={
          coding
            ? "Interview 4 · Live coding"
            : human
              ? "Interview 3"
              : second
                ? "Interview 2"
                : "Interview 1"
        }
        start={
          coding
            ? b.stage4
            : human
              ? b.humanCall
              : second
                ? b.round2
                : timing.ai
        }
        frame={frame}
      />
      <Tile
        x={coding ? 44 : 64}
        width={coding ? 466 : 684}
        height={coding ? 456 : 606}
        file={pose(applicantPose(frame))}
        label="You"
        active={speaker === "axolotl"}
        lift={axoLift}
        axo
      />
      {coding && <Editor frame={frame} />}
      <Tile
        x={coding ? 1410 : 772}
        width={coding ? 466 : 1084}
        height={coding ? 456 : 606}
        file={asset(human ? "human" : "ai")}
        label={human ? "Interviewer" : "AI interviewer"}
        active={speaker === (human ? "human" : "ai")}
        lift={human ? humanLift : 0}
        axo={false}
      />
      <Controls />
    </>
  );
}
export function FourInterviewsFullFilm({
  audioEnabled,
  showCaptions,
}: {
  audioEnabled: boolean;
  showCaptions: boolean;
}) {
  const frame = useCurrentFrame(),
    layout = session(frame),
    word = visibleWord(frame);
  const axoLift = layout === "robot2"
    ? wordBounce(frame * secondInterviewRate, fps, secondInterviewAccents, 40)
    : wordBounce(frame, fps, accents.axolotl, 40),
    humanLift = wordBounce(frame, fps, accents.human, 13);
  const solo = layout === "applications" || layout === "mail";
  const celebrating = frame >= b.decision && frame < b.coffee;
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
      {solo ? (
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
            file={pose(applicantPose(frame))}
            left={celebrating ? 20 : 47}
            top={celebrating ? 34 : 75}
            width={celebrating ? 885 : 836}
            height={celebrating ? 810 : 770}
            dy={-axoLift}
          />
          {layout === "applications" ? (
            <Tracker frame={frame} />
          ) : (
            <Inbox frame={frame} />
          )}
        </>
      ) : (
        <CallScene
          layout={layout}
          frame={frame}
          speaker={frame >= b.round2Beep && frame < b.disbelief ? "axolotl" : word === undefined ? undefined : words[word].speaker}
          axoLift={axoLift}
          humanLift={humanLift}
        />
      )}
      {showCaptions &&
        word !== undefined &&
        frame < b.rejection &&
        (!solo || words[word].speaker === "axolotl") &&
        (frame < b.round2Beep || frame >= b.disbelief) && (
          <Captions index={word} layout={layout} />
        )}
      {frame >= b.finalCaption && (
        <div
          style={{
            ...abs(45, 899, 1830, 100),
            display: "grid",
            placeItems: "center",
            fontSize: 58,
            fontWeight: 650,
            letterSpacing: -1.3,
          }}
        >
          based on a real story
        </div>
      )}
      {audioEnabled && <Audio src={staticFile(episode + "mix-full-v2.wav")} />}
    </AbsoluteFill>
  );
}
