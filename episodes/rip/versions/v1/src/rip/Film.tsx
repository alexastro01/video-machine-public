import { loadFont } from "@remotion/fonts";
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useMemo } from "react";
import type { Episode } from "../engine/schema";
import { progressiveCaptionCues } from "../engine/progressive-captions";
import transcript from "../../episodes/rip/transcript-source.json";
import { Market } from "./Market";
import { Hall } from "./Hall";
import { edit } from "./rig";
import "./style.css";

loadFont({
  family: "Rip Inter",
  url: staticFile("episodes/ai-review-loop/fonts/InterVariable.woff2"),
  weight: "100 900",
});

export function RipFilm({
  episode,
  captions,
  showCaptions,
  audioEnabled,
}: {
  episode: Episode;
  captions: Caption[];
  showCaptions: boolean;
  audioEnabled: boolean;
}) {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cues = useMemo(
    () => progressiveCaptionCues(captions, transcript.words),
    [captions],
  );
  const ms = (f * 1000) / edit.fps;
  const cue = showCaptions
    ? cues.find((c) => c.startMs <= ms && ms < c.endMs)
    : undefined;
  const scene = episode.scenes.find(
    (s) =>
      f >= Math.round(s.start * edit.fps) &&
      f < Math.round((s.start + s.duration) * edit.fps),
  );
  const beat =
    scene?.action === "publish-cliff"
      ? edit.beats.find((b) => b.id === scene.id)
      : undefined;
  return (
    <AbsoluteFill style={{ backgroundColor: "#e7e4d8", overflow: "hidden" }}>
      <div
        className="rip-film"
        style={{
          left: "50%",
          top: "50%",
          transform: `translate(-50%,-50%) scale(${Math.min(width / 1080, height / 1920)})`,
        }}
      >
        {beat ? <Market beat={beat} f={f} /> : <Hall f={f} />}
        {cue && (
          <div className="rip-caption" style={{ top: beat ? 1495 : 1593 }}>
            {cue.text.split(" ").map((word, i) => (
              <span
                key={i}
                style={{ fontStyle: word === "could" ? "italic" : "normal" }}
              >
                {i ? " " : ""}
                {word}
              </span>
            ))}
          </div>
        )}
      </div>
      {audioEnabled && <Audio src={staticFile("episodes/rip/mix.wav")} />}
    </AbsoluteFill>
  );
}
