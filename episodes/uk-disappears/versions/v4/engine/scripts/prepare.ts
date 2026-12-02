import { existsSync } from "node:fs";
import { alignEpisode, cleanWords, findAnchor } from "../src/engine/align";
import { makeReviewEdit } from "../src/engine/review-plan";
import { makeUkEdit } from "../src/engine/uk-plan";
import { episodeSchema, type Word } from "../src/engine/schema";
import {
  checkpoint,
  command,
  duration,
  episodeId,
  json,
  loadEpisode,
  writeJson,
} from "./common";
import { createFoley } from "./foley";
const id = episodeId(process.argv[2]);
const episode = loadEpisode(id);
const source = json<{ words: Word[]; sourceTake: number }>(
  `episodes/${id}/transcript-source.json`,
);
const voiceFile = `public/episodes/${id}/source-take-${source.sourceTake}.mp3`;
if (!existsSync(voiceFile))
  throw new Error(`Missing narration source: ${voiceFile}`);
const target =
  episode.duration -
  episode.audio.narrationOffset -
  episode.audio.narrationTail;
const pauses = episode.audio.pauses
  .map((p) => ({ ...p, at: findAnchor(cleanWords(source.words), p.before) }))
  .sort((a, b) => a.at - b.at);
let inputVoice = voiceFile;
if (pauses.length) {
  inputVoice = `public/episodes/${id}/source-paused.wav`;
  const filters = [
      `[0:a]asplit=${pauses.length + 1}${Array.from({ length: pauses.length + 1 }, (_, i) => `[s${i}]`).join("")}`,
    ],
    parts: string[] = [];
  for (let i = 0; i <= pauses.length; i++) {
    filters.push(
      `[s${i}]atrim=start=${i ? pauses[i - 1].at : 0}${i < pauses.length ? `:end=${pauses[i].at}` : ""},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=mono[a${i}]`,
    );
    parts.push(`[a${i}]`);
    if (i < pauses.length) {
      filters.push(
        `anullsrc=r=48000:cl=mono,atrim=duration=${pauses[i].seconds}[p${i}]`,
      );
      parts.push(`[p${i}]`);
    }
  }
  filters.push(`${parts.join("")}concat=n=${parts.length}:v=0:a=1[out]`);
  command("ffmpeg", [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-i",
    voiceFile,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "[out]",
    inputVoice,
  ]);
}
const original = duration(inputVoice);
const trimmed = original - episode.audio.narrationTrimStart;
const ratio = trimmed / target;
if (ratio < 0.8 || ratio > 1.2)
  throw new Error(
    "Narration requires more than 20% retiming. Revise the script or regenerate the voice.",
  );
command("ffmpeg", [
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  "-i",
  inputVoice,
  "-af",
  `atrim=start=${episode.audio.narrationTrimStart},asetpts=PTS-STARTPTS,atempo=${ratio},loudnorm=I=-16:TP=-1.5:LRA=11,apad`,
  "-t",
  String(target),
  "-ar",
  "48000",
  "-ac",
  "1",
  `public/${episode.audio.narration}`,
]);
const pausedWords = source.words.map((w) => ({
  ...w,
  start:
    w.start +
    pauses.filter((p) => w.start >= p.at).reduce((s, p) => s + p.seconds, 0),
  end:
    w.end +
    pauses.filter((p) => w.start >= p.at).reduce((s, p) => s + p.seconds, 0),
}));
const aligned = alignEpisode(episode, pausedWords, target / trimmed);
if (episode.world === "uk-vanish")
  aligned.episode.ukEdit = makeUkEdit(
    aligned.episode,
    aligned.captions,
    (pauses.reduce((s, p) => s + p.seconds, 0) * target) / trimmed,
  );
if (episode.reviewEdit && episode.id === "survive-1500")
  aligned.episode.reviewEdit = makeReviewEdit(
    aligned.episode,
    aligned.captions,
    (pauses.reduce((s, p) => s + p.seconds, 0) * target) / trimmed,
  );
episodeSchema.parse(aligned.episode);
writeJson(`episodes/${id}/episode.json`, aligned.episode);
writeJson(`episodes/${id}/captions.json`, aligned.captions);
writeJson(`episodes/${id}/studio-props.json`, aligned);
const scoreSource = `public/episodes/${id}/source-music.mp3`;
if (!existsSync(scoreSource))
  throw new Error(
    `Missing score: ${scoreSource}. Download the chosen ElevenLabs music take first.`,
  );
command("ffmpeg", [
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  "-stream_loop",
  "-1",
  "-i",
  scoreSource,
  "-af",
  `loudnorm=I=-20:TP=-2:LRA=7,afade=t=in:d=1,afade=t=out:st=${episode.duration - 2}:d=2`,
  "-t",
  String(episode.duration),
  "-ar",
  "48000",
  "-ac",
  "2",
  `public/${episode.audio.music}`,
]);
createFoley(aligned.episode, `public/${episode.audio.effects}`);
checkpoint(id, "prepared", {
  voiceSourceTake: source.sourceTake,
  originalVoiceSeconds: duration(voiceFile),
  voiceWithPauseSeconds: original,
  insertedPauseSeconds: pauses.reduce((s, p) => s + p.seconds, 0),
  narrationSeconds: target,
  speedRatio: ratio,
  scenes: episode.scenes.length,
  captionWords: aligned.captions.length,
});
console.log(
  `Prepared ${id}: ${episode.scenes.length} voice-aligned scenes, ${aligned.captions.length} timed words, ${episode.duration}s.`,
);
