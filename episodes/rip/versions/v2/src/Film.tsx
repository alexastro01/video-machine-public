import { Audio } from "@remotion/media";
import type { Caption } from "@remotion/captions";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Episode } from "../engine/schema";
import { LavaBackground } from "../human-in-the-loop/LavaBackground";
import { BuildCaption, BuildCast } from "./BuildCast";
import { BuildScreen, DraftWindow, PostingStrip } from "./LaptopUI";
import { StockEvidence } from "./StockEvidence";
import { plan, smooth } from "./buildMotion";
import "./build.css";

loadFont({
  family: "Rip Inter",
  url: staticFile("episodes/ai-review-loop/fonts/InterVariable.woff2"),
  weight: "100 900",
});

export function RipFilm({
  episode,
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
  const scene = episode.scenes.find(
    (s) =>
      f >= Math.round(s.start * 60) &&
      f < Math.round((s.start + s.duration) * 60),
  );
  const isDual = scene?.id === "wait" || scene?.id === "security";
  const showLegal = scene?.id === "legal" && f >= 392;
  const draft =
    (f >= 178 && f < 408) ||
    scene?.action === "edit-claim" ||
    (f >= 1260 && f < plan.cues.failed);
  const draftOpacity = f >= 392 && f < 408 ? 1 - smooth(f, 394, 408) : 1;
  const fadeIn = f < 310 ? smooth(f, 177, 189) : 1;
  return (
    <AbsoluteFill style={{ background: "#19191a", overflow: "hidden" }}>
      <div
        className="bf-film"
        style={{
          transform: `translate(-50%,-50%) scale(${Math.min(width / 1080, height / 1920)})`,
        }}
      >
        <LavaBackground className="bf-lava" />
        {scene?.id === "ibm" && (
          <StockEvidence f={f} dual={false} legal={false} />
        )}
        {showLegal && <StockEvidence f={f} dual={false} legal />}
        {isDual && <StockEvidence f={f} dual legal={false} />}
        {draft && (
          <div
            className="bf-ui-layer"
            style={{
              opacity: draftOpacity * fadeIn,
              transform: `translateY(${(1 - fadeIn) * 14}px)`,
            }}
          >
            <DraftWindow f={f} />
          </div>
        )}
        {f >= 778 && f < 831 && <PostingStrip f={f} />}
        {f >= plan.cues.failed && <BuildScreen f={f} />}
        <BuildCast f={f} />
        {showCaptions && <BuildCaption f={f} />}
      </div>
      {audioEnabled && <Audio src={staticFile("episodes/rip/mix.wav")} />}
    </AbsoluteFill>
  );
}
