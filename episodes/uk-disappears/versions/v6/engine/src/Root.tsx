import { Composition, Still } from "remotion";
import { StudioFilm, defaultEpisode, getStudioEpisode } from "./StudioFilm";
import { CharacterSheet } from "./CharacterSheet";
import { PixelCharacterSheet } from "./PixelCharacterSheet";
import { BlenderCottageTest } from "./BlenderCottageTest";
import {
  UkSceneryReview,
  sceneryReviewDefaults,
} from "./pixel/UkSceneryReview";
export const RemotionRoot = () => (
  <>
    <Composition
      id="BlenderCottageTest"
      component={BlenderCottageTest}
      defaultProps={{ audioEnabled: true }}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Still
      id="SceneryReview"
      component={UkSceneryReview}
      defaultProps={sceneryReviewDefaults}
      width={1080}
      height={1920}
    />
    <Composition
      id="Portrait"
      component={StudioFilm}
      defaultProps={{
        episodeId: "uk-disappears",
        portrait: true,
        showCaptions: true,
        audioEnabled: true,
      }}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.round(
          (
            props.episode ??
            getStudioEpisode(props.episodeId)?.episode ??
            defaultEpisode
          ).duration *
            (
              props.episode ??
              getStudioEpisode(props.episodeId)?.episode ??
              defaultEpisode
            ).fps,
        ),
        fps: (
          props.episode ??
          getStudioEpisode(props.episodeId)?.episode ??
          defaultEpisode
        ).fps,
      })}
    />
    <Composition
      id="Landscape"
      component={StudioFilm}
      defaultProps={{
        episodeId: "uk-disappears",
        portrait: false,
        showCaptions: true,
        audioEnabled: true,
      }}
      durationInFrames={1800}
      fps={30}
      width={1920}
      height={1080}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.round(
          (
            props.episode ??
            getStudioEpisode(props.episodeId)?.episode ??
            defaultEpisode
          ).duration *
            (
              props.episode ??
              getStudioEpisode(props.episodeId)?.episode ??
              defaultEpisode
            ).fps,
        ),
        fps: (
          props.episode ??
          getStudioEpisode(props.episodeId)?.episode ??
          defaultEpisode
        ).fps,
      })}
    />
    <Still
      id="Thumbnail"
      component={StudioFilm}
      defaultProps={{
        episodeId: "uk-disappears",
        portrait: true,
        showCaptions: false,
        audioEnabled: false,
      }}
      width={1080}
      height={1920}
    />
    <Still
      id="Cast"
      component={PixelCharacterSheet}
      width={1920}
      height={1080}
    />
    <Still
      id="IllustratedCast"
      component={CharacterSheet}
      width={1920}
      height={1080}
    />
  </>
);
