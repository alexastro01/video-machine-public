import { useMemo } from "react";
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { wordBounce } from "../developer/word-bounce";
import { progressiveCaptionCues } from "../engine/progressive-captions";
import type { PresenterEdit } from "./schema";
import "../born-yesterday/film.css";
import "./presenter.css";
import { AdviceTrack } from "./AdviceTrack";
import { CommentCard } from "./CommentCard";
import { DashboardTrack } from "./DashboardTrack";
import { PermissionStack } from "./PermissionStack";

type Shot = PresenterEdit["shots"][number];
const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const ease = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const glideFrames = 12;

function cameraAt(shot: Shot, frame: number) {
  const next = shot.camera.findIndex((key) => key.frame > frame);
  if (next === 0) return shot.camera[0];
  if (next < 0) return shot.camera[shot.camera.length - 1];
  const a = shot.camera[next - 1], b = shot.camera[next];
  const t = ease((frame - a.frame) / (b.frame - a.frame));
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), zoom: mix(a.zoom, b.zoom, t) };
}

function Evidence({ shot, frame, fps, root, incoming, outgoing }: {
  shot: Shot; frame: number; fps: number; root: string; incoming: boolean; outgoing: number;
}) {
  const addressHeight = shot.address ? 62 : 0;
  const width = shot.width - 4, height = shot.height - addressHeight - 4;
  const camera = cameraAt(shot, frame);
  const scale = Math.max(width / shot.pixels[0], height / shot.pixels[1]) * camera.zoom;
  const w = shot.pixels[0] * scale, h = shot.pixels[1] * scale;
  const x = clamp(width * 0.5 - w * camera.x, width - w, 0);
  const y = clamp(height * 0.5 - h * camera.y, height - h, 0);
  const age = frame - shot.start;
  const number = Math.min(shot.frames, 1 + Math.floor(Math.max(0, age) * shot.rate * shot.speed / fps));
  const picture = shot.frames ? shot.file + "/" + String(number).padStart(5, "0") + ".jpg" : shot.file;
  const p = incoming ? ease(age / glideFrames) : 1;
  const dx = (shot.cutStyle === "slide" ? 1 - p : 0) * 1080 - outgoing * 1080;
  const mark = shot.mark;
  const markAge = mark ? frame - mark.frame : -1;
  const ripple = clamp(markAge / 27);
  return <div className="ap-card" style={{
    width: shot.width, height: shot.height, left: (1080 - shot.width) / 2,
    top: 505 - shot.height / 2, transform: 'translateX(' + dx + 'px)',
    clipPath: incoming && shot.cutStyle === "wipe" && p < 1 ? 'inset(0 ' + ((1-p)*100) + '% 0 0 round 39px)' : undefined,
  }}>
    {shot.address && <div className="ap-address">{shot.address}</div>}
    <div className="ap-window">
      <div className="ap-picture" style={{width: w, height: h, transform: 'translate(' + x + 'px,' + y + 'px)'}}>
        <Img src={staticFile(root + picture)} style={{width:"100%", height:"100%", display:"block"}} />
        {mark && markAge >= 0 && mark.kind === "underline" && <div className="ap-underline" style={{
          left: mark.x*w, top: mark.y*h, width: mark.width*w*ease((markAge+1)/13),
        }}/>}
        {mark && markAge >= 0 && mark.kind === "tap" && ripple < 1 && <div className="ap-tap" style={{
          left: mark.x*w, top: mark.y*h, width: mark.width*w, height: mark.width*w,
          opacity: (1 - ripple)**1.2, transform: 'translate(-50%,-50%) scale(' + (.25 + ripple*1.9) + ')',
        }}/>}
      </div>
    </div>
  </div>;
}

function Presenter({ edit, frame, fps, root }: { edit: PresenterEdit; frame: number; fps: number; root: string }) {
  const t = frame / fps;
  let nod = 0, palm = 0;
  for (const accent of edit.accents) {
    const dt = (frame - accent) / fps;
    if (dt < -.14 || dt > .85) continue;
    nod += Math.exp(-(((dt-.10)/.18)**2));
    palm += Math.exp(-(((dt-.17)/.32)**2));
  }
  const phase = Math.sin(t*.82);
  const terminal = edit.terminal;
  const drowsy = terminal && frame >= terminal.tally.start && frame < terminal.wake;
  const droop = drowsy ? ease((frame - terminal.tally.start + 4) / 27) : 0;
  const tap = terminal
    ? ease((frame - terminal.handContact + 10) / 10) * (1 - ease((frame - terminal.handContact) / 14))
    : 0;
  const jolt = terminal && frame >= terminal.wake ? Math.exp(-(frame - terminal.wake) / 8) : 0;
  const slump = terminal && frame < terminal.closeUp
    ? ease((frame - (terminal.followUp ?? terminal.reply).start) / 83)
    : 0;
  const pose = clamp(Math.round(7 + Math.sin(t*1.24)*3 + phase*2 + palm*4 - tap*12 - slump*4),0,16);
  const bodyX = Math.sin(t*.71)*8 + Math.sin(t*.28)*3;
  const bodyY = Math.sin(t*1.9)*3.1 + nod*5.8 + droop*25 + tap*10 - jolt*30 + slump*21;
  const lean = Math.sin(t*.75)*.65 + phase*.33 + nod*.34 + droop*2.7 - jolt*3.6 + slump*2;
  const blinkFrame = edit.blinks.find((time) => frame >= time && frame < time + 9);
  const blink = blinkFrame === undefined ? undefined : frame - blinkFrame;
  const lids = drowsy || (blink !== undefined && (blink<2 || blink>=6)) ? "half" :
    blink === undefined ? undefined : "shut";
  const lip = ["rest","small","mid","open"][edit.mouth[Math.min(edit.mouth.length-1, Math.floor(t*30))]];
  const dir = edit.rigDirectory ?? root + "media/alex/";
  return <div className="by-portrait ap-actor" style={{
    transform: 'translateX(-50%) translate(' + bodyX + 'px,' + bodyY + 'px) rotate(' + lean + 'deg)',
  }}>
    <Img src={staticFile(dir + "pose-" + String(pose).padStart(2,"0") + ".webp")} />
    {lip && lip !== "open" && <Img src={staticFile(dir + lip + ".webp")} style={{
      left:"41.796875%",top:"27.63671875%",width:"11.81640625%",height:"11.81640625%",
    }}/>}
    {lids && <Img src={staticFile(dir + `blink-${lids}.webp`)} style={{
      left:"35.15625%",top:"19.3359375%",width:"18.359375%",height:"8.7890625%",
    }}/>}
  </div>;
}

type PoseCue = NonNullable<PresenterEdit["poses"]>["cues"][number];
function reactionTransform(gesture: PoseCue["gesture"], age: number) {
  const settle = 1 - ease(age / 0.26);
  if (gesture === "flinch")
    return `translate(-50%, ${-Math.sin(Math.PI * clamp(age / 0.2)) * 38}px) rotate(${-2.6 * settle}deg)`;
  if (gesture === "shake") {
    const shake = Math.sin(age * Math.PI * 19) * settle;
    return `translate(calc(-50% + ${16 * shake}px), ${-10 * settle}px) rotate(${shake * 2.4}deg)`;
  }
  if (gesture === "slump")
    return `translate(-50%, ${29 * ease(age / 0.26)}px)`;
  return "translateX(-50%)";
}

function ReactionPortrait({ edit, poses, frame, fps, close }: {
  edit: PresenterEdit;
  poses: NonNullable<PresenterEdit["poses"]>;
  frame: number;
  fps: number;
  close: boolean;
}) {
  const { words, mouth } = edit;
  const next = poses.cues.findIndex(({ start }) => start > frame);
  const cue = poses.cues[next < 0 ? poses.cues.length - 1 : Math.max(0, next - 1)];
  const asset = poses.assets[cue.pose];
  const cameraScale = close ? 1.89 : 1;
  if (poses.motion !== "speech") {
    const gesture = reactionTransform(cue.gesture, (frame - cue.start) / fps);
    const lift = poses.motion === "reaction-bounce"
      ? wordBounce(frame, fps, edit.accents.map((start) => ({ start: start / fps })), poses.lift) / cameraScale
      : 0;
    return <div className="by-portrait ap-actor ap-reaction" style={{
      transform: lift ? `translateY(${-lift}px) ${gesture}` : gesture,
    }}>
      <Img src={staticFile(asset.image)} />
    </div>;
  }
  const lift = wordBounce(frame, fps, words, poses.lift) / cameraScale;
  const mouthIndex = mouth[Math.floor((frame * 30) / fps)] - 1;
  const patch = asset.mouth?.frames[mouthIndex];
  return <div className="by-portrait ap-actor ap-reaction" style={{
    transform: `translate(-50%, ${-lift}px)`,
  }}>
    <Img src={staticFile(asset.image)} />
    {patch && asset.mouth && <Img src={staticFile(patch)} style={{
      left: `${asset.mouth.box[0] * 100}%`,
      top: `${asset.mouth.box[1] * 100}%`,
      width: `${asset.mouth.box[2] * 100}%`,
      height: `${asset.mouth.box[3] * 100}%`,
    }} />}
  </div>;
}

function EvidenceTrack({ edit, frame, outputFrame, fps, root }: {
  edit: PresenterEdit; frame: number; outputFrame: number; fps: number; root: string;
}) {
  // End equality belongs to the new card. During a wipe, both cuts retain the
  // same size and center so the viewer can compare the underlying controls.
  const firstFuture = edit.shots.findIndex((s) => s.start > frame);
  const index = firstFuture < 0 ? edit.shots.length-1 : Math.max(0,firstFuture-1);
  const shot = edit.shots[index], prev = edit.shots[index-1];
  const transition = frame-shot.start<glideFrames && shot.cutStyle!=="cut" && Boolean(prev);
  const comment = edit.commentEnding;
  const inComment = comment !== undefined && outputFrame >= comment.start;
  const commentSlide = inComment ? ease((outputFrame - comment.start)/10) : 0;
  return <>
    {transition && <Evidence key={prev.name} shot={prev} frame={frame} fps={fps} root={root}
      incoming={false} outgoing={shot.cutStyle==="slide" ? ease((frame-shot.start)/glideFrames) : 0}/>}
    {commentSlide < 1 && <Evidence key={shot.name} shot={shot} frame={frame} fps={fps} root={root} incoming={transition} outgoing={commentSlide} />}
    {inComment && <CommentCard cue={comment} frame={outputFrame} root={root} />}
  </>;
}

type Props = { episodeId: string; edit: PresenterEdit; captions: Caption[]; showCaptions: boolean; audioEnabled: boolean };
export function PresenterFilm({episodeId, edit, captions, showCaptions, audioEnabled}: Props) {
  const outputFrame = useCurrentFrame(), { fps } = useVideoConfig();
  const frame = Math.round(outputFrame * (edit.sourceRate ?? 1));
  const root = "episodes/" + episodeId + "/";
  const cues = useMemo(() => progressiveCaptionCues(captions, edit.words), [captions, edit.words]);
  const ms = outputFrame * 1000 / fps;
  const active = showCaptions && cues.find((line) => line.startMs <= ms && ms < line.endMs);
  const text = active ? active.text.trim().split(/\s+/) : [];
  const terminal = edit.terminal;
  const close = terminal && frame >= terminal.closeUp;
  const dashboard = edit.dashboard;
  const advice = edit.advice;
  const dashboardClose = dashboard !== undefined &&
    frame >= dashboard.cues.closeUp && frame < dashboard.cues.terminal;
  const point = terminal && frame >= terminal.pointDown;
  return <AbsoluteFill className={advice ? "by-film ap-advice" : "by-film"}>
    <div className="by-paper" />
    <div className="by-tone kind" style={{opacity:ease((frame-edit.warmFrame)/35)}} />
    <div className="by-print" />
    <AbsoluteFill className={dashboardClose ? "ap-reaction-close" : close ? "ap-presenter-close" : undefined}>
      {edit.poses
        ? <ReactionPortrait edit={edit} poses={edit.poses} frame={frame} fps={fps} close={dashboardClose} />
        : <Presenter edit={edit} frame={frame} fps={fps} root={root} />}
    </AbsoluteFill>
    {edit.approvalCards
      ? !close && <PermissionStack cards={edit.approvalCards} frame={frame} terminal={terminal} />
      : dashboard
        ? <DashboardTrack edit={dashboard} frame={frame} />
        : advice
          ? <AdviceTrack track={advice} frame={frame} />
          : <EvidenceTrack edit={edit} frame={frame} outputFrame={outputFrame} fps={fps} root={root} />}
    {text.length>0 && <div className={`by-captions${close || dashboardClose ? " ap-close-captions" : ""}`}>
      <span>{text.slice(0,-1).join(" ")}{text.length>1 ? " " : ""}<b>{text[text.length-1]}</b>
        {point && <span className="ap-point-down"> 👇</span>}
      </span>
    </div>}
    {audioEnabled && <Audio src={staticFile(root + (edit.mixFile ?? "mix.wav"))} />}
  </AbsoluteFill>;
}
