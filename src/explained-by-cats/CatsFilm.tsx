import type { Caption } from "@remotion/captions";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import type { Episode } from "../engine/schema";
import {
  box,
  Calendar,
  Cursor,
  Cutout,
  ease,
  FridayCard,
  hand,
  hop,
  ramp,
} from "./Props";

loadFont({
  family: "Cat Hand",
  url: staticFile("fonts/comicneue-bold.ttf"),
  weight: "700",
});

type Times = (cue: string) => number;
type CatEdit = NonNullable<Episode["catEdit"]>;
type ShotProps = { id: string; time: number; at: Times };

function Intro({
  id,
  frame,
  zoomFrame,
  captions,
  bylineWord,
  bodyWord,
  fps,
  showCaptions,
}: {
  id: string;
  frame: number;
  zoomFrame: number;
  captions: Caption[];
  bylineWord: number;
  bodyWord: number;
  fps: number;
  showCaptions: boolean;
}) {
  const punch = ease(frame, zoomFrame - 3.5, 7);
  const height = 810 + 1340 * punch;
  const width = (height * 426) / 589;
  // Keep the face between the two screen edges as the off-center portrait fills the shot.
  const x = 535 - 0.16 * width * punch;
  const feet = 1510 + 1260 * punch;
  const words = (start: number, end: number) =>
    captions
      .slice(start, end)
      .map((word) => word.text.trim())
      .join(" ")
      .replace(/[.,!?]+$/, "");
  const bylineAt = Math.round((captions[bylineWord].startMs * fps) / 1000);
  return (
    <>
      <Cutout
        id={id}
        art="hero"
        x={x}
        feet={feet}
        width={width}
        height={height}
      />
      {showCaptions && (
        <div
          style={{
            ...box(48, 290, 984, 314),
            textAlign: "center",
            fontFamily: hand,
            fontWeight: 700,
            color: "#161615",
            lineHeight: 1.05,
          }}
        >
          <div
            style={{ fontSize: 92, letterSpacing: "-3px", textWrap: "balance" }}
          >
            {words(0, bylineWord)}
          </div>
          {frame >= bylineAt && (
            <div
              style={{ marginTop: 24, fontSize: 70, letterSpacing: "-1.5px" }}
            >
              {words(bylineWord, bodyWord).replace(/^./, (ch) =>
                ch.toLowerCase(),
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function NarrationCaption({
  captions,
  time,
  edit,
}: {
  captions: Caption[];
  time: number;
  edit: CatEdit;
}) {
  const { phraseStarts, italicStarts } = edit;
  const page = phraseStarts.reduce(
    (last, start, i) =>
      (captions[start]?.startMs ?? Infinity) <= time * 1000 ? i : last,
    0,
  );
  const start = phraseStarts[page];
  const end = phraseStarts[page + 1] ?? captions.length;
  const phrase = captions
    .slice(start, end)
    .map((c) => c.text.trim())
    .join(" ");
  return (
    <div
      style={{
        ...box(55, 312, 970, 162),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#161615",
        fontFamily: hand,
        fontWeight: 700,
        fontSize: phrase.length > 22 ? 75 : 82,
        lineHeight: 1.04,
        textAlign: "center",
        letterSpacing: "-2px",
        textWrap: "balance",
      }}
    >
      <span
        style={{
          fontStyle: italicStarts.includes(start) ? "italic" : "normal",
        }}
      >
        {phrase}
      </span>
    </div>
  );
}

function SuitcasePacking({
  id,
  time,
  at,
  opening,
}: ShotProps & { opening: boolean }) {
  const caseX = 711,
    feet = 1472,
    caseW = 575,
    caseH = 534;
  const firstCan = opening ? 1 : ramp(time, at("firstTin") - 0.1, 0.26);
  const spare = opening
    ? ramp(time, -0.09, 0.57)
    : ramp(time, at("secondTin") - 0.23, 0.25);
  const glasses = opening ? 0 : ramp(time, at("glasses") - 0.15, 0.29);
  const tossX = (p: number, target: number) => 390 + (target - 390) * p;
  const tossFeet = (p: number, target: number) =>
    1160 + (target - 1160) * p - 160 * Math.sin(p * Math.PI);
  const impact = opening
    ? hop(time, 0.47, 0.18)
    : hop(time, at("secondTin") + 0.02, 0.17);
  const landing = opening ? 0 : hop(time, at("pack"), 0.39);
  const rotation = opening
    ? -4 * hop(time, -0.05, 0.44)
    : -4 * landing - 3 * hop(time, at("backup"), 0.35);
  return (
    <>
      <Cutout
        id={id}
        art="hero"
        x={300 + 12 * landing}
        feet={1444}
        width={500}
        height={690}
        angle={rotation}
      />
      {opening && (
        <Cutout
          id={id}
          art="laptop"
          x={181}
          feet={1496}
          width={320}
          height={167}
        />
      )}
      <Cutout
        id={id}
        art="suitcase"
        x={caseX}
        feet={feet + impact * 6}
        width={caseW}
        height={caseH}
      />
      {glasses > 0 && (
        <Cutout
          id={id}
          art="sunglasses"
          x={tossX(glasses, 618)}
          feet={tossFeet(glasses, feet - 110)}
          width={222}
          height={102}
          angle={-32 + 21 * glasses}
        />
      )}
      {firstCan > 0 && (
        <Cutout
          id={id}
          art="tuna"
          x={tossX(firstCan, 740)}
          feet={tossFeet(firstCan, feet - 88)}
          width={130}
          height={151}
          angle={-17 * (1 - firstCan) - 5}
        />
      )}
      {spare > 0 && (
        <Cutout
          id={id}
          art="tuna"
          x={tossX(spare, 835)}
          feet={tossFeet(spare, feet - 87)}
          width={134}
          height={155}
          angle={-39 + 46 * spare}
        />
      )}
      <Cutout
        id={id}
        art="suitcase"
        x={caseX}
        feet={feet + impact * 6}
        width={caseW}
        height={caseH}
        style={{
          clipPath:
            "polygon(0 70%, 9% 74%, 91% 74%, 100% 70%, 100% 100%, 0 100%)",
        }}
      />
    </>
  );
}

function Job({ id, time, at, bodyStart }: ShotProps & { bodyStart: number }) {
  if (time < at("offer"))
    return <SuitcasePacking id={id} time={time - bodyStart} at={at} opening />;
  const reveal = ease(time, at("offer"), 0.21);
  const paid = ease(time, at("showPay") - 0.05, 0.24);
  const react =
    hop(time, at("timeOff"), 0.32) + hop(time, at("paycheck"), 0.37);
  return (
    <>
      <Cutout
        id={id}
        art="hero"
        x={338}
        feet={1490 - react * 16}
        width={495}
        height={684}
        angle={-2 * react}
      />
      <div
        style={{
          ...box(549, 853 + 90 * (1 - reveal), 401, 384),
          opacity: reveal * (1 - paid),
          transform: `rotate(${5 - (1 - reveal) * 13}deg) scale(${1 - 0.16 * paid})`,
          border: "4px solid #34322c",
          borderRadius: 16,
          background: "#fffdf7",
          boxShadow: "0 8px 0 #d6d2c7, 1px 14px 15px #40341b17",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: 80,
            display: "grid",
            placeItems: "center",
            background: "#ca482e",
            color: "#fff9e9",
            font: '700 40px "DM Sans"',
          }}
        >
          Days off
        </div>
        <div
          style={{
            display: "grid",
            placeItems: "center",
            height: 260,
            fontFamily: "Arial, sans-serif",
            fontWeight: 700,
            fontSize: 187,
            color: "#217d70",
            lineHeight: 1,
          }}
        >
          ∞
        </div>
      </div>
      {paid > 0 && (
        <div
          style={{
            ...box(512 + 130 * (1 - paid), 946, 461, 212),
            opacity: paid,
            transform: `rotate(${-8 + 12 * (1 - paid)}deg)`,
            background: "#d4e6cf",
            border: "5px double #476a54",
            borderRadius: 9,
            boxShadow: "4px 8px 0 #b2c8aa, 1px 14px 14px #22332120",
            color: "#355740",
          }}
        >
          <div style={{ ...box(23, 17, 250, 44), font: '700 32px "DM Sans"' }}>
            PAYCHECK
          </div>
          <div style={{ ...box(24, 91, 160, 65), font: `700 40px ${hand}` }}>
            Cat
          </div>
          <div style={{ ...box(22, 147, 270, 2), background: "#7f9b82" }} />
          <div
            style={{
              ...box(325, 40, 99, 99),
              border: "3px solid #698a6d",
              borderRadius: "50%",
              textAlign: "center",
              font: "700 65px/95px Georgia",
            }}
          >
            $
          </div>
        </div>
      )}
    </>
  );
}

function CalendarShot({
  id,
  time,
  at,
  shrink,
}: ShotProps & { shrink: boolean }) {
  const arrive = ease(
    time,
    shrink ? at("shortenRequest") : at("openCalendar"),
    0.22,
  );
  const select1 = ease(time, at("selectFirstWeek") - 0.06, 0.28);
  const select2 = ease(time, at("selectSecondWeek") - 0.04, 0.32);
  const one = shrink ? ease(time, at("keepOneWeek") - 0.09, 0.26) : 0;
  const day = shrink ? ease(time, at("keepFriday") - 0.1, 0.27) : 0;
  const remove = shrink ? ease(time, at("deleteFriday"), 0.17) : 0;
  const hover = shrink ? 0 : ease(time, at("approachSend") - 0.16, 0.45);
  const backAway = shrink ? 0 : ease(time, at("checkCalendar"), 0.42);
  const x = shrink ? 234 : 274;
  const y = shrink ? 664 : 668;
  const size = shrink ? 1.09 : 1.01;
  const tilt = shrink ? 1 : 3.1;
  const moving =
    hop(time, at("send") - 0.07, 0.25) + hop(time, at("deleteFriday"), 0.23);
  // Cursor follows the physical selection, then pauses over the unsent request.
  const cursorX = shrink
    ? 490 + day * 23 + remove * 13
    : 86 + 395 * select1 + 110 * hover - 128 * backAway;
  const cursorY = shrink
    ? 363 - 70 * one - 18 * day - 9 * remove
    : 285 + 70 * select2 + 201 * hover - 135 * backAway;
  return (
    <>
      <div
        style={{
          ...box(x, y + (1 - arrive) * 52, 700, 622),
          transformOrigin: "center center",
          transform: `rotate(${tilt + (1 - arrive) * 2}deg) scale(${size})`,
        }}
      >
        <Calendar
          first={select1 * (1 - day)}
          second={select2 * (1 - one)}
          friday={select1 * (1 - remove)}
          sendHover={hover * (1 - backAway)}
        />
        <Cursor x={cursorX} y={cursorY} scale={1 - moving * 0.14} />
      </div>
      <Cutout
        id={id}
        art="hero"
        x={199 + arrive * 7}
        feet={1523 - 9 * moving}
        width={365}
        height={505}
        angle={-2 - moving * 4}
      />
    </>
  );
}

function Colleague({
  id,
  time,
  at,
  art,
}: ShotProps & { art: "tabby" | "mittens" }) {
  const half = art === "mittens";
  const start = half ? at("mittens") : at("tabby");
  const on = ease(time, start - 0.03, 0.17);
  const drop = ease(
    time,
    (half ? at("secondCard") : at("fridayCard")) - 0.1,
    0.27,
  );
  const flip = half ? ease(time, at("halfDay") - 0.04, 0.26) : 0;
  return (
    <>
      <Cutout
        id={id}
        art={art}
        x={385 - 20 * (1 - on)}
        feet={1485 - 14 * hop(time, start, 0.28)}
        width={520}
        height={718}
        angle={-3 * (1 - on)}
      />
      <div
        style={{
          ...box(631 + 70 * (1 - drop), 933 - 40 * (1 - drop), 278, 338),
          opacity: drop,
          transform: `rotate(${7 + 16 * (1 - drop) + 3 * hop(time, at("halfDay"), 0.29)}deg)`,
        }}
      >
        <FridayCard half={half} fold={flip} />
      </div>
    </>
  );
}

function Meeting({ id, time, at }: ShotProps) {
  const join = at("joinedMeeting") - 0.035;
  if (time < join) {
    const inChair = ease(time, at("boss") - 0.025, 0.22);
    return (
      <Cutout
        id={id}
        art="boss"
        x={542}
        feet={1460 + 23 * (1 - inChair)}
        width={632}
        height={729}
        angle={1.4 * (1 - inChair)}
      />
    );
  }
  const meeting = ease(time, join, 0.22);
  const wide = ease(time, at("cone") - 0.06, 0.25);
  const nod = hop(time, at("cone"), 0.38);
  const bossHeight = 730 - 265 * wide;
  const bossTop = -19 + 30 * wide;
  const tile = (art: "hero" | "tabby" | "mittens", i: number) => (
    <div
      key={art}
      style={{
        position: "relative",
        width: 111,
        height: 77,
        overflow: "hidden",
        background: "#f1f0ed",
        borderRadius: 6,
      }}
    >
      <Cutout
        id={id}
        art={art}
        x={55}
        feet={143 - i * 6}
        width={105}
        height={144}
      />
    </div>
  );
  return (
    <>
      <div
        style={{
          ...box(117, 680 + 34 * (1 - meeting), 846, 777),
          transform: `rotate(${-2 * meeting}deg)`,
        }}
      >
        <div
          style={{
            ...box(0, 120, 846, 570),
            background: "#242824",
            borderRadius: 30,
            boxShadow: "1px 10px 18px #332c251c",
          }}
        />
        <div
          style={{
            ...box(15, 136, 816, 505),
            overflow: "hidden",
            borderRadius: 18,
            background: "#ecebe4",
          }}
        >
          <Cutout
            id={id}
            art="boss"
            x={412}
            feet={bossTop + bossHeight - 8 * nod}
            width={(bossHeight * 558) / 643}
            height={bossHeight}
            angle={-3 * nod}
          />
        </div>
        <div
          style={{
            ...box(17, 581, 815, 106),
            opacity: meeting,
            display: "flex",
            justifyContent: "center",
            gap: 12,
            alignItems: "end",
            paddingBottom: 5,
            boxSizing: "border-box",
          }}
        >
          {(["hero", "tabby", "mittens"] as const).map(tile)}
        </div>
        <div
          style={{
            ...box(362, 708, 126, 57),
            background: "#db5445",
            borderRadius: 31,
            opacity: meeting,
            display: "grid",
            placeItems: "center",
            boxShadow: "0 4px 0 #ac362b",
          }}
        >
          <svg viewBox="0 0 50 27" width="50" aria-hidden>
            <path
              d="M4 20Q2 12 7 9Q25 0 43 9Q48 12 46 20L37 22L34 15Q24 11 16 15L14 22Z"
              fill="white"
            />
          </svg>
        </div>
      </div>
    </>
  );
}

function Ending({ id, time, at }: ShotProps) {
  const widen = ease(time, at("deskReveal") - 0.07, 0.5);
  const close = 1.82 + 0.15 * ease(time, at("fridayComes"), 3.4);
  const zoom = close + (1 - close) * widen;
  return (
    <div style={{ ...box(0, 564, 1080, 1050), overflow: "hidden" }}>
      <div
        style={{
          ...box(0, 0, 1080, 1000),
          transformOrigin: "540px 660px",
          transform: `scale(${zoom})`,
        }}
      >
        {widen > 0 && (
          <>
            <Cutout
              id={id}
              art="desk"
              x={540}
              feet={858}
              width={1130}
              height={702}
              style={{ objectFit: "fill" }}
            />
            <Cutout
              id={id}
              art="laptop"
              x={686}
              feet={223}
              width={293}
              height={153}
            />
          </>
        )}
        <Cutout
          id={id}
          art="finale"
          x={535}
          feet={844}
          width={568}
          height={528}
        />
      </div>
    </div>
  );
}

export function CatsFilm({
  episode,
  frame,
  captions,
  showCaptions = true,
}: {
  episode: Episode;
  frame: number;
  captions: Caption[];
  showCaptions?: boolean;
}) {
  const { width, height } = useVideoConfig();
  const time = frame / episode.fps;
  const scene = episode.scenes.reduce(
    (active, candidate) =>
      Math.round(candidate.start * episode.fps) <= frame ? candidate : active,
    episode.scenes[0],
  );
  const edit = episode.catEdit;
  if (!edit)
    throw new Error("Missing cutout timing in the cat episode manifest.");
  const at: Times = (cue) => {
    const word = captions[edit.wordCues[cue]];
    if (!word) throw new Error(`Missing caption timing for ${cue}`);
    return word.startMs / 1000;
  };
  const props = { id: episode.id, time, at };
  const scale = Math.min(width / 1080, height / 1920);
  let picture;
  switch (scene.id) {
    case "intro":
      if (!edit.intro)
        throw new Error("Missing timing for the cat introduction.");
      picture = (
        <Intro
          id={episode.id}
          frame={frame}
          zoomFrame={edit.intro.zoomFrame}
          captions={captions}
          bylineWord={edit.wordCues.introByline}
          bodyWord={edit.wordCues.bodyFirstWord}
          fps={episode.fps}
          showCaptions={showCaptions}
        />
      );
      break;
    case "job":
      picture = (
        <Job
          {...props}
          bodyStart={(edit.intro?.bodyStartFrame ?? 0) / episode.fps}
        />
      );
      break;
    case "pack":
      picture = <SuitcasePacking {...props} opening={false} />;
      break;
    case "calendar":
      picture = <CalendarShot {...props} shrink={false} />;
      break;
    case "tabby":
    case "mittens":
      picture = <Colleague {...props} art={scene.id} />;
      break;
    case "boss":
      picture = <Meeting {...props} />;
      break;
    case "shrink":
      picture = <CalendarShot {...props} shrink />;
      break;
    case "suitcase":
    case "desk":
      picture = <Ending {...props} />;
      break;
  }
  return (
    <AbsoluteFill style={{ background: "white", overflow: "hidden" }}>
      <div
        style={{
          ...box(
            (width - 1080 * scale) / 2,
            (height - 1920 * scale) / 2,
            1080,
            1920,
          ),
          transformOrigin: "0 0",
          transform: `scale(${scale})`,
          color: "#242321",
          fontFamily: hand,
        }}
      >
        {picture}
        {showCaptions && scene.id !== "intro" && (
          <NarrationCaption
            captions={captions}
            time={
              scene.id === "job" && edit.intro
                ? Math.max(time, at("bodyFirstWord"))
                : time
            }
            edit={edit}
          />
        )}
      </div>
    </AbsoluteFill>
  );
}
