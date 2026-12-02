import { Composition, Still, type CalculateMetadataFunction } from "remotion";
import {
  StudioFilm,
  defaultEpisode,
  getStudioEpisode,
  type StudioEpisodeId,
  type StudioFilmProps,
} from "./StudioFilm";
import type { Episode } from "./engine/schema";
import { CharacterSheet } from "./CharacterSheet";
import { PixelCharacterSheet } from "./PixelCharacterSheet";
import { BlenderCottageTest } from "./BlenderCottageTest";
import { MistakesShort } from "./make-no-mistakes/Film";
import mistakesShortEdit from "../episodes/make-no-mistakes/short-edit.json";
import { OkVoiceVersion, voiceVersions } from "./ok-motion/OkVoiceVersions";
import {
  UkSceneryReview,
  sceneryReviewDefaults,
} from "./pixel/UkSceneryReview";

const episodeTiming = ({ duration, fps }: Episode) => ({
  durationInFrames: Math.round(duration * fps),
  fps,
});

const calculateStudioMetadata: CalculateMetadataFunction<StudioFilmProps> = ({
  props,
}) =>
  episodeTiming(
    props.episode ??
      getStudioEpisode(props.episodeId)?.episode ??
      defaultEpisode,
  );

function StudioComposition({
  id,
  episodeId,
  audioEnabled = true,
  ...controls
}: {
  id: string;
  episodeId: StudioEpisodeId;
  audioEnabled?: boolean;
  rpgPortraits?: boolean;
}) {
  const { episode } = getStudioEpisode(episodeId);
  const portrait = episode.aspectRatio === "9:16";
  return (
    <Composition
      id={id}
      component={StudioFilm}
      defaultProps={{
        episodeId,
        portrait,
        showCaptions: true,
        audioEnabled,
        ...controls,
      }}
      width={portrait ? 1080 : 1920}
      height={portrait ? 1920 : 1080}
      {...episodeTiming(episode)}
    />
  );
}

export const RemotionRoot = () => (
  <>
    <StudioComposition id="UnlimitedPTOExplainedByCats" episodeId="unlimited-pto-explained-by-cats" audioEnabled={false} />
    <StudioComposition id="FourInterviewsOpening" episodeId="four-interviews-opening" audioEnabled={false} />
    <StudioComposition id="FourInterviewsFull" episodeId="alex-astro-four-interviews" audioEnabled={false} />
    <StudioComposition id="MeatProxy" episodeId="alex-astro-meat-proxy" audioEnabled={false} />
    <StudioComposition
      id="AIModelsTierListOpening"
      episodeId="alex-astro-ai-models-tier-list-2026"
      audioEnabled={false}
    />
    <StudioComposition
      id="BillionaireIncomeTaxOpening"
      episodeId="norbert-explains-billionaire-income-tax"
      audioEnabled={false}
    />
    <StudioComposition
      id="CSEnrollmentOpening"
      episodeId="cs-enrollment-opening"
      audioEnabled={false}
    />
    <StudioComposition
      id="CSEnrollmentFull"
      episodeId="alex-astro-cs-enrollment"
      audioEnabled={false}
    />
    <StudioComposition
      id="JobMarketJuniorTown"
      episodeId="job-market-opening"
      audioEnabled={false}
    />
    <StudioComposition
      id="JobMarketFull"
      episodeId="alex-astro-job-market-hell"
      audioEnabled={false}
    />
    <StudioComposition
      id="RemoteJobOpening"
      episodeId="alex-astro-remote-job"
      audioEnabled={false}
    />
    <StudioComposition
      id="InstagramAlgorithmQuest"
      episodeId="alex-astro-instagram-algorithm-rpg"
    />
    <StudioComposition
      id="InstagramRpgField"
      episodeId="instagram-algorithm-opening-study"
      rpgPortraits={false}
    />
    <StudioComposition
      id="InstagramRpgPortrait"
      episodeId="instagram-algorithm-opening-study"
      rpgPortraits
    />
    <StudioComposition
      id="HowClaudeCodeWorks"
      episodeId="alex-astro-how-claude-code-works"
    />
    <StudioComposition
      id="AlexAstroDesignComment12x"
      episodeId="alex-astro-design-comment-1p2x"
    />
    <StudioComposition
      id="AlexAstroDesignFixes"
      episodeId="alex-astro-ai-slop-three-fixes"
    />
    <StudioComposition
      id="AlexAstroSeniorDevOpening"
      episodeId="senior-dev-in-2026-opening"
      audioEnabled={false}
    />
    <StudioComposition
      id="AlexAstroSeniorDev2026"
      episodeId="alex-astro-senior-dev-2026"
      audioEnabled={false}
    />
    <StudioComposition
      id="AlexAstroOriginalVibeCoders"
      episodeId="alex-astro-original-vibe-coders"
      audioEnabled={false}
    />
    <StudioComposition
      id="AlexAstroRentIsDueOpening"
      episodeId="rent-is-due-opening"
      audioEnabled={false}
    />
    <StudioComposition
      id="AlexAstroRentIsDue"
      episodeId="alex-astro-rent-is-due"
      audioEnabled={false}
    />
    <StudioComposition
      id="TheFinalRound"
      episodeId="alex-astro-the-final-round"
    />
    <StudioComposition id="RIP" episodeId="rip" />
    <StudioComposition id="AbsolutelyRight" episodeId="absolutely-right" />
    <StudioComposition
      id="MakeNoMistakesStory"
      episodeId="make-no-mistakes-story"
    />
    <Composition
      id="MakeNoMistakesShort"
      component={MistakesShort}
      defaultProps={{ showCaptions: true, audioEnabled: true }}
      durationInFrames={mistakesShortEdit.frames}
      fps={60}
      width={1080}
      height={1920}
    />
    <StudioComposition id="MakeNoMistakes" episodeId="make-no-mistakes" />
    <StudioComposition
      id="AstraBornYesterday"
      episodeId="astra-born-yesterday"
    />
    <StudioComposition id="HumanInTheLoop" episodeId="human-in-the-loop" />
    <StudioComposition id="InboxDotPng" episodeId="inbox-dot-png" />
    <StudioComposition id="OneQuickTest" episodeId="astra-one-quick-test" />
    <StudioComposition
      id="IsCoffeeActuallyADrug"
      episodeId="is-coffee-actually-a-drug"
    />
    <StudioComposition id="BeerFeelsGood" episodeId="beer-feels-good" />
    <StudioComposition
      id="NvidiaFourTrillion"
      episodeId="nvidia-four-trillion"
    />
    <StudioComposition id="AIReviewLoop" episodeId="ai-review-loop" />
    <StudioComposition
      id="FullStackSubscriber"
      episodeId="full-stack-subscriber"
    />
    <StudioComposition id="AITypo" episodeId="ai-typo" />
    <StudioComposition
      id="BillionaireSwap5"
      episodeId="billionaire-body-swap-5"
    />
    <StudioComposition
      id="BillionaireSwap4"
      episodeId="billionaire-body-swap-4"
    />
    <StudioComposition
      id="BillionaireSwap3"
      episodeId="billionaire-body-swap-3"
    />
    <StudioComposition id="StartTheTask" episodeId="start-the-task" />
    <StudioComposition id="ProfileChecks" episodeId="profile-checks" />
    <StudioComposition
      id="LonelyAroundPeople"
      episodeId="lonely-around-people"
    />
    <StudioComposition id="ShowerSinging" episodeId="shower-singing" />
    <Composition
      id="OKCurrent1p2x"
      component={OkVoiceVersion}
      defaultProps={{ voice: "current" as const, audioEnabled: true }}
      durationInFrames={voiceVersions.current.speed.frames}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="OKTeen1p2x"
      component={OkVoiceVersion}
      defaultProps={{ voice: "teen" as const, audioEnabled: true }}
      durationInFrames={voiceVersions.teen.speed.frames}
      fps={60}
      width={1080}
      height={1920}
    />
    <StudioComposition id="OKMessageMotion" episodeId="ok-message-motion" />
    <StudioComposition id="OKMessageSample" episodeId="ok-message" />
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
      calculateMetadata={calculateStudioMetadata}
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
      calculateMetadata={calculateStudioMetadata}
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
