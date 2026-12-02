import { useMemo } from "react";
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions, captionPages } from "./components/Captions";
import "./components/Typography";
import type { Episode } from "./engine/schema";
import { palette as p, tween } from "./engine/motion";
import { ReviewCaptions } from "./components/ReviewCaptions";
import { EpisodePicture } from "./EpisodePicture";

export type FilmProps = {
  episode: Episode;
  captions: Caption[];
  portrait: boolean;
  showCaptions: boolean;
  audioEnabled: boolean;
};

export const EpisodeFilm = ({
  episode,
  captions,
  portrait,
  showCaptions,
  audioEnabled,
}: FilmProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pages = useMemo(() => captionPages(captions), [captions]);
  const time = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: p.paper }}>
      <EpisodePicture episode={episode} portrait={portrait} />
      {showCaptions &&
        (episode.reviewEdit || episode.ukEdit ? (
          <ReviewCaptions
            captions={captions}
            episode={episode}
            portrait={portrait}
          />
        ) : (
          <Captions
            pages={pages}
            portrait={portrait}
            hookDuration={
              episode.hook !== "none" ? (episode.scenes[1]?.start ?? 3.4) : 0
            }
          />
        ))}
      {episode.closingFade && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: episode.renderer === "pixel3d" ? "#24314b" : p.paper,
            opacity: tween(
              time,
              episode.duration - 0.6,
              episode.duration,
              0,
              1,
            ),
          }}
        />
      )}
      {audioEnabled && (
        <>
          <Sequence
            name="Amara · narration"
            from={Math.round(episode.audio.narrationOffset * fps)}
          >
            <Audio src={staticFile(episode.audio.narration)} />
          </Sequence>
          <Audio
            name="Original score"
            src={staticFile(episode.audio.music)}
            volume={(f) =>
              ((episode.ukEdit ?? episode.reviewEdit) &&
              f / fps >= (episode.ukEdit ?? episode.reviewEdit)!.quietStart &&
              f / fps <
                (episode.ukEdit ?? episode.reviewEdit)!.quietStart +
                  (episode.ukEdit ?? episode.reviewEdit)!.quietDuration
                ? episode.ukEdit
                  ? 0
                  : 0.02
                : 1) *
              tween(
                f / fps,
                0,
                0.8,
                0,
                episode.hook !== "none" ? 0.055 : 0.15,
              ) *
              (episode.hook !== "none"
                ? tween(f / fps, 2.8, 4, 0.65, 0.15 / 0.055)
                : 1) *
              tween(f / fps, episode.duration - 2, episode.duration, 1, 0)
            }
          />
          <Audio
            name="Timed Foley"
            src={staticFile(episode.audio.effects)}
            volume={0.7}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
