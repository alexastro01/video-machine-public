import { useEffect, useMemo } from "react";
import type { ReactNode } from "react";
import type { Caption } from "@remotion/captions";
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { PresenterEdit } from "../alex-presenter/schema";
import { progressiveCaptionCues } from "../engine/progressive-captions";
import "./film.css";

const root = "episodes/witpath-for-stroescu/";
const screen = (name: string) => "media/screens/" + name;
const file = (name: string) => staticFile(root + name);
const limit = (n: number) => Math.max(0, Math.min(n, 1));
const glide = (n: number) => { const t = limit(n); return t * t * (3 - 2 * t); };
const between = (from: number, to: number, t: number) => from + (to - from) * glide(t);
type Shot = PresenterEdit["shots"][number];

// Preserve the exact mobile UI, moving the camera in screenshot pixel coordinates.
function Screen({ src, top, children }: { src: string; top: number; children?: ReactNode }) {
  return <div className="wit-screen">
    <div className="wit-source" style={{ transform: `scale(${1016 / 390}) translateY(${-top}px)` }}>
      <Img src={file(src)} />
      {children}
    </div>
  </div>;
}

function Dinner({ phase }: { phase: number }) {
  return <div className="wit-dinner">
    <Img src={file(screen("dinner.webp"))} style={{
      transform: `scale(${between(1, 1.075, phase)}) translateY(${-8 * phase}px)`,
    }} />
  </div>;
}

function Tap({ at, x, y, time }: { at: number; x: number; y: number; time: number }) {
  const p = (time - at) / 0.36;
  return p >= 0 && p < 1 ? <div className="wit-tap" style={{
    left: x, top: y, opacity: (1 - p) ** 1.2,
    transform: `translate(-50%, -50%) scale(${0.4 + p * 1.4})`,
  }} /> : null;
}

function Product({ shot, progress, time, openingQuestion, speech, typing, reply, saved, pep, coaching, retry }: {
  shot: Shot; progress: number; time: number; openingQuestion: number; speech: number; typing: number;
  reply: number; saved: number; pep: number; coaching: number; retry: number;
}) {
  if (shot.name === "opener") return time < openingQuestion
    ? <Dinner phase={progress} />
    : <Screen src={screen("03-role-play.png")} top={between(197, 228, (time - openingQuestion) / 1.4)} />;
  if (shot.name === "choice" && time < speech) {
    return <Screen src={screen("brief.png")} top={between(354, 365, progress * 1.9)} />;
  }
  if (shot.name === "choice" && time < typing) {
    return <Screen src={screen("03-role-play.png")} top={354}>
      <Tap time={time} at={typing - .31} x={99} y={728} />
    </Screen>;
  }
  if (shot.name === "choice" || (shot.name === "reply" && time < reply)) {
    const question = "What surprised you about the gig?";
    const count = Math.floor(question.length * limit((time - typing) / 1.12));
    return <Screen src={screen("03b-typing.png")} top={between(354, 358, (time - typing) / 2)}>
      {count < question.length && <div className="wit-typing">{question.slice(0, count)}<i /></div>}
      <Tap time={time} at={reply - .31} x={304} y={670} />
    </Screen>;
  }
  if (shot.name === "reply" || (shot.name === "saved" && time < saved + .22)) {
    return <Screen src={screen("04-reply.png")} top={between(89, 351, (time - saved + 1.03) / .77)}>
      <Tap time={time} at={saved} x={74} y={739} />
    </Screen>;
  }
  if (shot.name === "saved") return <Screen src={shot.file} top={between(345, 364, progress)} />;
  if (shot.name === "pep") {
    if (time < pep + .19) return <Screen src={screen("04-reply.png")} top={351}>
      <Tap time={time} at={pep} x={306} y={661} />
    </Screen>;
    return <Screen src={shot.file} top={between(174, 249, (time - coaching + .30) / 1.05)} />;
  }
  if (shot.name === "feedback" && time < retry - .58)
    return <Screen src={shot.file} top={between(97, 102, progress)} />;
  if (time < retry + .21) return <Screen src={screen("retry-button.png")} top={345}>
    <Tap time={time} at={retry} x={305} y={678} />
  </Screen>;
  return <Screen src={shot.file} top={between(352, 365, progress)} />;
}

// Restrict the talking motion to the supplied portrait's painted mouth.
function MouthSlice({ image, from, to, top, bottom }: {
  image: string; from: number; to: number; top: number; bottom: number;
}) {
  return <div className="wit-mouth-slice" style={{ top: top + "%", height: (bottom - top) + "%" }}>
    <Img src={image} style={{ top: (-100 * from / (to - from)) + "%", height: (10000 / (to - from)) + "%" }} />
  </div>;
}

function Narrator({ edit, time, size }: { edit: PresenterEdit; time: number; size: number }) {
  const image = file("media/narrator/portrait.png");
  const word = edit.words.find(w => time >= w.start && time < w.end);
  const recorded = edit.mouth[Math.floor(time * 30)];
  const openness = recorded === undefined ? (word ? .66 + .32 * Math.cos((time - word.start) * 26) : .23) : .23 + .25 * recorded;
  const upperLip = 53.5 + 2.8 * (1 - openness);
  const lowerLip = upperLip + 9.1 * openness;
  const lift = word ? Math.sin(Math.PI * limit((time - word.start) / .23)) * 2.2 : 0;
  return <div className="wit-host" style={{ width: size, height: size }}>
    <div className="wit-host-art" style={{
      transform: `translateY(${-lift}px) rotate(${Math.sin(time * 1.7) * .7}deg) scale(1.045)`,
    }}>
      <Img className="wit-portrait" src={image} />
      <div className="wit-mouth">
        <MouthSlice image={image} from={50.5} to={53.5} top={50.5} bottom={upperLip} />
        <MouthSlice image={image} from={53.5} to={62.6} top={upperLip} bottom={lowerLip} />
        <MouthSlice image={image} from={62.6} to={66.1} top={lowerLip} bottom={66.1} />
      </div>
    </div>
  </div>;
}

type Props = { edit: PresenterEdit; captions: Caption[]; showCaptions: boolean; audioEnabled: boolean };

export function WitpathFilm({ edit, captions, showCaptions, audioEnabled }: Props) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const time = frame / fps;
  useEffect(() => {
    void loadFont({ family: "Witpath Instrument", url: file("media/fonts/instrument.ttf") });
    void loadFont({ family: "Witpath DM", url: file("media/fonts/dm.ttf"), weight: "100 1000" });
  }, []);
  const cues = useMemo(() => progressiveCaptionCues(captions, edit.words), [captions, edit.words]);
  const wordAt = (word: string) => edit.words.find(w => w.text.toLowerCase().replace(/[^a-z]/g, "") === word)?.start;
  const i = Math.max(0, edit.shots.filter(s => s.start <= frame).length - 1);
  const shot = edit.shots[i];
  const next = edit.shots[i + 1]?.start ?? durationInFrames;
  const progress = limit((frame - shot.start) / Math.max(1, next - shot.start));
  const cue = showCaptions ? cues.find(c => c.startMs <= time * 1000 && time * 1000 < c.endMs) : undefined;
  const phrase = cue && captions.find(c => c.startMs <= cue.startMs && cue.startMs < c.endMs);
  const head = cue?.text.trim().split(/\s+/).length ?? 0;
  const introEnd = (edit.shots[1]?.start ?? next) / fps;
  const exitStart = (edit.shots.find(s => s.name === "retry")?.start ?? durationInFrames) / fps;
  const portraitSize = 227 + 91 * (1 - glide((time - introEnd + .26) / .52)) + 51 * glide((time - exitStart) / .38);
  return <AbsoluteFill className="wit-film">
    <Product shot={shot} progress={progress} time={time}
      openingQuestion={wordAt("what") ?? introEnd} speech={wordAt("speak") ?? 0} typing={wordAt("type") ?? 0}
      reply={wordAt("she") ?? 0} saved={wordAt("saved") ?? 0} pep={wordAt("pep") ?? 0}
      coaching={wordAt("asking") ?? 0} retry={wordAt("try") ?? exitStart} />
    <div className="wit-dialogue">
      <Narrator edit={edit} time={time} size={portraitSize} />
      {phrase && <div className="wit-caption">
        {phrase.text.trim().split(/\s+/).map((word, index) =>
          <span key={index} style={{ visibility: index < head ? "visible" : "hidden" }}>
            {word}{" "}
          </span>)}
      </div>}
    </div>
    {audioEnabled && <Audio src={file(edit.mixFile ?? "mix.wav")} />}
  </AbsoluteFill>;
}
