import { useMemo } from "react";
import type { Caption } from "@remotion/captions";
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Episode, Scene } from "../engine/schema";
import { Calendar, FocusOutline, Mark, MessageCard, Node, Packet, Portrait, Track } from "./Graphics";
import { arrive, cubicRoute, progress, type Point } from "./motion";
import "./film.css";

loadFont({
  family: "Proxy Inter",
  url: staticFile("episodes/ok-message-motion/fonts/InterVariable.woff2"),
});

type Edit = NonNullable<Episode["meatProxyEdit"]>;
type ViewProps = { frame: number; start: number; edit: Edit };

const human: Point = [202, 766];
const relay: Point = [540, 891];
const ai: Point = [878, 766];
const calendar: Point = [540, 1161];
const requestRoute = cubicRoute([289, 758], [379, 758], [377, 872], [453, 872]);
const aiRoute = cubicRoute([627, 872], [703, 872], [701, 758], [791, 758]);
const calendarRoute = cubicRoute([627, 924], [807, 946], [807, 1132], [627, 1157]);
const mailDock: Point = [673, 958];
const openingIn = cubicRoute([851, 731], [851, 855], [774, 918], mailDock);
const openingOut = cubicRoute(mailDock, [672, 1110], [727, 1270], [811, 1289]);
const finishRoute = cubicRoute([285, 970], [388, 1200], [701, 1200], [790, 970]);
const routeDrawFrames = 18;
const routeLeadFrames = 20;
const crossingFrames = 60;

const dock = (frame: number, landed: number) =>
  frame < landed ? 0 : 1 - progress(frame, landed + 3, 32);

const cardEntrance = (frame: number, at: number) => {
  const p = arrive(frame, at);
  return { opacity: p, translate: "0 " + 44 * (1 - p) + "px", scale: 0.965 + 0.035 * p };
};

function FieldCaption({ captions, hook, frame, fps }: { captions: Caption[]; hook: boolean; frame: number; fps: number }) {
  const groups = useMemo(() => {
    const rows: Caption[][] = [];
    let group: Caption[] = [];
    for (const word of captions.slice(7)) {
      const previous = group.at(-1);
      const closesSentence = /[.!?][”"]?$/.test(word.text);
      if (previous && (group.length >= (closesSentence ? 6 : 5) || word.startMs - previous.endMs >= 360)) {
        rows.push(group);
        group = [];
      }
      group.push(word);
      if (closesSentence) {
        rows.push(group);
        group = [];
      }
    }
    if (group.length) rows.push(group);
    return rows.reverse();
  }, [captions]);
  const time = frame * 1000 / fps;
  const page = groups.find((row) => time >= row[0].startMs);
  const dim = hook ? 0.34 : 0.25;
  const line = (words: Caption[], emphasized = false) => words.map((word, index) => (
    <span key={word.startMs} style={{
      color: emphasized && index < 2 ? "var(--mp-hook-highlight)" : undefined,
      opacity: dim + (1 - dim) * arrive(frame, Math.round(word.startMs * fps / 1000), 6),
    }}>{index > 0 ? " " : ""}{word.text.trim()}</span>
  ));
  if (hook) return <div className="mp-hook-caption">
    <div>{line(captions.slice(0, 4))}</div>
    <div>{line(captions.slice(4, 7), true)}</div>
  </div>;
  return page ? <div className="mp-field-caption">{line(page)}</div> : null;
}

function Opening({ frame, start, edit }: ViewProps) {
  const elapsed = frame - start;
  const timing = edit.opening ?? { receive: 37, route: 56, deliver: 131 };
  const receive = start + timing.receive;
  const route = start + timing.route;
  const delivery = start + timing.deliver;
  const departure = route + routeLeadFrames;
  const settled = arrive(elapsed, 0, 46);
  const targetIn = arrive(frame, route - 3, 23);
  const receipt = dock(frame, receive);
  const sent = frame >= delivery;
  return <>
    <div className="mp-hook-shape" style={{ scale: 1.04 - 0.04 * settled }} />
    <Portrait source={edit.portraits.relay} look="relay" style={{
      left: 83, top: 518, width: 606, height: 904, rotate: "-6deg",
      translate: 15 * (1 - settled) + "px " + 25 * (1 - settled) + "px",
    }} />
    <svg className="mp-tracks" viewBox="0 0 1080 1920">
      <Track route={openingIn} draw={1} color="#c1caff" width={8} />
      <Track route={openingOut} draw={progress(frame, route, routeDrawFrames)} color="#edff9d" width={9} />
    </svg>
    <div className="mp-hook-icon" style={{ rotate: 8 - settled * 8 + "deg" }}>
      <Mark kind="spark" />
      <FocusOutline frame={frame} at={start - 5} hold={22} radius={48} color="#edff9d" />
    </div>
    <div className="mp-hook-dock" style={{ left: mailDock[0], top: mailDock[1], scale: 1 + 0.16 * receipt }}>
      <FocusOutline frame={frame} at={receive} hold={24} radius={40} color="#faf8f2" />
    </div>
    <div className="mp-hook-message" style={{ ...cardEntrance(frame, receive), rotate: "-5deg" }}>
      <MessageCard text={edit.copy.draft} label={sent ? "Sent reply" : "AI draft"}
        focus={{ frame, at: sent ? delivery : receive + 5, hold: 30, color: "#edff9d" }} />
    </div>
    <div className="mp-hook-recipient" style={{
      opacity: targetIn, scale: 0.9 + 0.1 * targetIn + 0.065 * dock(frame, delivery),
    }}>
      <Portrait source={edit.portraits.teammate} look="teammate" />
      <FocusOutline frame={frame} at={delivery} hold={29} radius={41} color="#edff9d" />
    </div>
    <Packet route={openingIn} frame={frame} start={start - 15} length={timing.receive + 15} trail />
    <Packet route={openingOut} frame={frame} start={departure} length={delivery - departure} trail />
  </>;
}

function RouteView({ frame, start, edit, replay }: ViewProps & { replay: boolean }) {
  const cue = edit.beats;
  const questionStart = cue.ask + 2;
  const promptStart = cue.paste + 4;
  const draftStart = (replay ? cue.redraft : cue.draft) + 12;
  const sendStart = cue.send + 5;
  const branchStart = cue.route + routeLeadFrames;
  const branchEnd = branchStart + crossingFrames;
  const requested = frame < (replay ? cue.redraft : cue.draft);
  const revised = replay && frame >= cue.rewrite;
  const ahead = replay ? "#5d795e" : "#4a4771";
  const accent = replay ? "#2c813d" : "#a5b7ff";
  const emphasis = edit.emphasis ?? { teammate: start + 6, ai: cue.paste + 68, replayAi: cue.redraft, finishAi: 1987, finishAnswer: 2096 };
  const areaIn = arrive(frame, start, 27);
  const activeRequest = replay ? 0 : progress(frame, cue.ask - routeLeadFrames, routeDrawFrames);
  const activeAi = replay ? 1 : progress(frame, cue.paste - 16, routeDrawFrames);
  const cardShownAt = requested ? start + 12 : revised ? cue.rewrite : replay ? cue.redraft : cue.draft;
  const cardFocusAt = requested ? replay ? start + 12 : cue.ask : revised ? cue.rewrite : replay ? cue.redraft : cue.draft;
  const teammateFocus = frame < cue.send ? emphasis.teammate : sendStart + 60;
  const relayFocus = frame < cue.send ? cue.paste : cue.send;
  return <div className="mp-route-layer" style={{ translate: "0 " + 35 * (1 - areaIn) + "px" }}>
    <div className="mp-diagram-panel" style={{ opacity: areaIn }} />
    <svg className="mp-tracks" viewBox="0 0 1080 1920">
      <Track route={requestRoute} draw={1} color={ahead} width={5} />
      <Track route={aiRoute} draw={1} color={ahead} width={5} />
      <Track route={requestRoute} draw={activeRequest} color={accent} />
      <Track route={aiRoute} draw={activeAi} color={replay ? ahead : accent} />
      {replay && <Track route={calendarRoute} draw={progress(frame, cue.route, routeDrawFrames)} color="#2d973f" width={10} />}
    </svg>
    <Node at={human} label="Teammate" visual="teammate" asset={edit.portraits.teammate} accent={accent}
      hit={replay ? 0 : Math.max(dock(frame, cue.ask - 11), dock(frame, sendStart + 60))}
      focus={replay ? undefined : { frame, at: teammateFocus, hold: 52, color: accent }} />
    <Node at={relay} label="You" visual="relay" asset={edit.portraits.relay} accent={accent}
      hit={Math.max(replay ? 0 : dock(frame, questionStart + 58), dock(frame, draftStart + 48))}
      focus={{ frame, at: replay ? draftStart + 48 : relayFocus, hold: 39, color: accent }} />
    <Node at={ai} label="AI" visual="spark" accent={accent}
      hit={dock(frame, replay ? cue.redraft : promptStart + 53)}
      focus={{ frame, at: replay ? emphasis.replayAi : emphasis.ai, hold: 62, color: accent }} />
    {replay && <Node at={calendar} label="Calendar" visual="calendar" accent="#338c41"
      opacity={arrive(frame, cue.route, routeDrawFrames)}
      labelOpacity={1 - arrive(frame, branchEnd, 18)}
      hit={dock(frame, branchEnd)}
      focus={{ frame, at: branchEnd, hold: 26, color: accent }} />}
    {!replay && <Packet route={requestRoute} frame={frame} start={questionStart} length={58} />}
    {!replay && <Packet route={aiRoute} frame={frame} start={promptStart} length={53} />}
    <Packet route={aiRoute} frame={frame} start={draftStart} length={48} reverse />
    {!replay && <Packet route={requestRoute} frame={frame} start={sendStart} reverse />}
    {replay && <Packet route={calendarRoute} frame={frame} start={branchStart} length={crossingFrames} trail />}
    <div className="mp-route-message" style={cardEntrance(frame, cardShownAt)}>
      <MessageCard
        text={requested ? edit.copy.question : revised ? edit.copy.corrected : edit.copy.draft}
        label={requested ? undefined : revised ? "Checked reply" : frame >= sendStart + 60 && !replay ? "Sent reply" : "AI draft"}
        confirmed={revised}
        focus={{ frame, at: cardFocusAt, hold: 51, color: accent }}
      />
    </div>
    {replay && frame >= branchEnd && <div className="mp-route-calendar" style={cardEntrance(frame, branchEnd)}>
      <Calendar frame={frame} focusAt={branchEnd + 8} mondayAt={cue.monday} compact />
    </div>}
  </div>;
}

function Freeze({ frame, start, edit }: ViewProps) {
  const p = arrive(frame, edit.beats.open, 31);
  return <>
    <div className="mp-freeze-ring" style={{ scale: 0.94 + 0.1 * p }} />
    <div className="mp-freeze-message" style={cardEntrance(frame, start + 4)}>
      <MessageCard text={edit.copy.draft} label="Sent reply" />
    </div>
    <div className="mp-freeze-board" style={{
      ...cardEntrance(frame, edit.beats.open),
      rotate: 7 * (1 - p) + "deg",
    }}>
      <Calendar frame={frame} focusAt={edit.beats.frozen} />
      <FocusOutline frame={frame} at={edit.beats.open + 20} hold={57} color="#9c3029" radius={61} />
    </div>
  </>;
}

function Explain({ frame, start, edit }: ViewProps) {
  const a = arrive(frame, start + 10, 36);
  const b = arrive(frame, edit.beats.same, 18);
  const c = arrive(frame, edit.beats.checking, 27);
  return <>
    <div className="mp-explain-plate" style={{ scale: 0.94 + a * 0.06 }}>
      <Portrait source={edit.portraits.relay} look="relay" />
      <FocusOutline frame={frame} at={start + 23} color="#4b43b3" radius={74} />
    </div>
    <div className="mp-explain-draft" style={cardEntrance(frame, start + 12)}>
      <MessageCard text={edit.copy.draft} label="AI draft" focus={{ frame, at: edit.beats.same, color: "#615ad0" }} />
    </div>
    <div className="mp-explain-copy" style={cardEntrance(frame, edit.beats.forward + 18)}>
      <MessageCard text={edit.copy.draft} label="Sent reply" focus={{ frame, at: edit.beats.same + 6, color: "#615ad0" }} />
    </div>
    <div className="mp-equals" style={{ opacity: b * (1 - c), scale: 0.66 + 0.34 * b }}>=</div>
    <div className="mp-extra-check" style={{ ...cardEntrance(frame, edit.beats.checking), scale: 0.82 + 0.18 * c }}>
      <Portrait source={edit.portraits.teammate} look="teammate" />
      <div className="mp-extra-check-mark">
        <Mark kind="calendar" />
        <FocusOutline frame={frame} at={edit.beats.checking + 10} color="#573d8f" radius={29} />
      </div>
    </div>
  </>;
}

function Payoff({ frame, start, edit }: ViewProps) {
  const landing = start + 79;
  const seen = arrive(frame, start, 30);
  const sameAi = edit.emphasis?.finishAi ?? start + 72;
  const result = edit.emphasis?.finishAnswer ?? landing + 103;
  return <>
    <div className="mp-finish-question" style={cardEntrance(frame, start + 1)}>
      <MessageCard text={edit.copy.question} focus={{ frame, at: start + 8, color: "#386236" }} />
    </div>
    <svg className="mp-tracks" viewBox="0 0 1080 1920">
      <Track route={finishRoute} draw={progress(frame, start - 1, routeDrawFrames)} color="#385c37" width={11} />
    </svg>
    <Portrait source={edit.portraits.relay} look="relay" style={{ left: 92, top: 478, width: 401, height: 533, rotate: "-5deg", translate: 26 * (1 - seen) + "px 0" }} />
    <Portrait source={edit.portraits.teammate} look="teammate" style={{ left: 588, top: 478, width: 400, height: 533, rotate: "5deg", translate: -26 * (1 - seen) + "px 0" }} />
    <div className="mp-finish-ai" style={cardEntrance(frame, sameAi)}>
      <Mark kind="spark" />
      <FocusOutline frame={frame} at={sameAi + 8} color="#386236" radius={37} />
    </div>
    <Packet route={finishRoute} frame={frame} start={start + routeLeadFrames} length={59} confirmed />
    <div className="mp-finish-reply" style={cardEntrance(frame, landing)}>
      <MessageCard text={edit.copy.corrected} confirmed focus={{ frame, at: result, hold: 75, color: "#386236" }} />
    </div>
  </>;
}

const view = (scene: Scene, props: ViewProps) => {
  switch (scene.id) {
    case "hook": return <Opening {...props} />;
    case "relay": return <RouteView {...props} replay={false} />;
    case "freeze": return <Freeze {...props} />;
    case "proxy": return <Explain {...props} />;
    case "replay": return <RouteView {...props} replay />;
    case "payoff": return <Payoff {...props} />;
    default: throw new Error("Unknown Meat Proxy scene " + scene.id);
  }
};

export function MeatProxyFilm({ episode, captions, showCaptions, audioEnabled }: {
  episode: Episode; captions: Caption[]; showCaptions: boolean; audioEnabled: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const scale = Math.min(width / 1080, height / 1920);
  const edit = episode.meatProxyEdit!;
  const scene = episode.scenes.find((part) => frame < Math.round((part.start + part.duration) * fps))!;
  return <AbsoluteFill style={{ background: "#17162a" }}>
    <div className="mp-film" style={{
      left: (width - 1080 * scale) / 2, top: (height - 1920 * scale) / 2,
      transform: "scale(" + scale + ")", transformOrigin: "top left",
    }}>
      {episode.scenes.map((part) => {
        const start = Math.round(part.start * fps);
        return <Sequence key={part.id} name={part.label} from={start} durationInFrames={Math.round(part.duration * fps)}>
          <AbsoluteFill className={"mp-scene mp-scene--" + part.id}>
            <div className="mp-grid" />
            {frame >= start && frame < start + Math.round(part.duration * fps) && view(part, { frame, start, edit })}
          </AbsoluteFill>
        </Sequence>;
      })}
      {showCaptions && <div className={"mp-caption-layer mp-copy--" + scene.id}>
        <FieldCaption captions={captions} hook={scene.id === "hook"} frame={frame} fps={fps} />
      </div>}
    </div>
    {audioEnabled && <>
      <Audio src={staticFile(episode.audio.narration)} volume={0.91} />
      {edit.musicEnabled !== false && <Audio src={staticFile(episode.audio.music)} volume={0.18} />}
      <Audio src={staticFile(episode.audio.effects)} />
    </>}
  </AbsoluteFill>;
}
