import type { Caption } from "@remotion/captions";
import { EpisodeFilm } from "./EpisodeFilm";
import { episodeSchema, type Episode } from "./engine/schema";
import pilot from "../episodes/one-second-ahead/episode.json";
import pilotCaptions from "../episodes/one-second-ahead/captions.json";
import brain from "../episodes/brain-upload/episode.json";
import brainCaptions from "../episodes/brain-upload/captions.json";
import tudor from "../episodes/survive-1500/episode.json";
import tudorCaptions from "../episodes/survive-1500/captions.json";
import uk from "../episodes/uk-disappears/episode.json";
import ukCaptions from "../episodes/uk-disappears/captions.json";
const episodes = {
  "uk-disappears": { episode: episodeSchema.parse(uk), captions: ukCaptions },
  "survive-1500": {
    episode: episodeSchema.parse(tudor),
    captions: tudorCaptions,
  },
  "brain-upload": {
    episode: episodeSchema.parse(brain),
    captions: brainCaptions,
  },
  "one-second-ahead": {
    episode: episodeSchema.parse(pilot),
    captions: pilotCaptions,
  },
};
export const defaultEpisode = episodes["uk-disappears"].episode;
export const getStudioEpisode = (id: string) =>
  episodes[id as keyof typeof episodes];
export type StudioFilmProps = {
  episodeId: string;
  episode?: Episode;
  captions?: Caption[];
  portrait: boolean;
  showCaptions: boolean;
  audioEnabled: boolean;
};
export const StudioFilm = ({
  episodeId,
  episode,
  captions,
  ...controls
}: StudioFilmProps) => {
  const saved = getStudioEpisode(episodeId);
  if (!episode && !saved)
    throw new Error(
      "Open this episode with its studio-props.json file. See README.md.",
    );
  return (
    <EpisodeFilm
      episode={episode ?? saved.episode}
      captions={captions ?? saved.captions}
      {...controls}
    />
  );
};
