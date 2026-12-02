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

function runPythonRecipe(
  args: string[],
  {
    packages = ["numpy"],
    version,
    python,
  }: { packages?: string[]; version?: string; python?: string } = {},
) {
  if (python) {
    command(python, args);
    return;
  }
  command("uv", [
    "run",
    "--quiet",
    ...(version ? ["--python", version] : []),
    ...packages.flatMap((name) => ["--with", name]),
    "python",
    ...args,
  ]);
}

function runTypeScriptRecipe(file: string) {
  command(process.execPath, ["--import", "tsx", file]);
}

const python = process.env.VIDEO_MACHINE_PYTHON;
const id = episodeId(process.argv[2]);
if (id === "alex-astro-remote-job") {
  runPythonRecipe([`episodes/${id}/prepare.py`], { version: "3.11" });
  checkpoint(id, "prepared", { fps: 60, timing: "Aligned to Alex’s selected hackathon take" });
  process.exit(0);
}
if (id === "alex-astro-four-interviews") {
  command("python3", [`episodes/${id}/prepare.py`]);
  checkpoint(id, "prepared", { fps: 60, timing: "Selected cast recordings and word-aligned interview cues" });
  process.exit(0);
}
const episode = loadEpisode(id);
if (episode.world === "explained-by-cats") {
  const dir = `episodes/${id}`;
  const edit = episode.catEdit;
  if (!edit) throw new Error("Missing cat edit in episode.json");
  command("python3", [`${dir}/prepare-audio.py`]);
  const mixSeconds = duration(`public/${dir}/mix.wav`);
  const source = json<{ words: Word[] }>(`${dir}/transcript-source.json`);
  const aligned = alignEpisode({
    ...episode,
    duration: Math.round(mixSeconds * episode.fps) / episode.fps,
  }, source.words, 1);
  if (edit.intro) {
    const [intro, body] = aligned.episode.scenes;
    const cut = edit.intro.bodyStartFrame / episode.fps;
    if (intro.id !== "intro" || !body || cut <= edit.intro.zoomFrame / episode.fps || cut > body.start)
      throw new Error("The cat intro must finish its zoom before the original narration starts.");
    intro.duration = cut;
    body.duration += body.start - cut;
    body.start = cut;
  }
  episodeSchema.parse(aligned.episode);
  const starts = edit.phraseStarts;
  if (Object.values(edit.wordCues).some((index) => index >= aligned.captions.length))
    throw new Error("A cat animation cue is past the final spoken word.");
  if (starts[0] !== 0 || starts.some((start, i) =>
    !Number.isInteger(start) || start >= aligned.captions.length || (i > 0 && start <= starts[i - 1])))
    throw new Error("Caption phrase starts must cover the selected take in order.");
  const pageOnsets = starts.map((start, i) =>
    i === 0 ? 0 : edit.intro && start === edit.wordCues.bodyFirstWord
      ? edit.intro.bodyStartFrame / episode.fps : aligned.captions[start].startMs / 1000);
  const phrases = starts.map((start, i) => ({
    text: aligned.captions.slice(start, starts[i + 1]).map((word) => word.text).join("").trim(),
    start: pageOnsets[i],
    end: pageOnsets[i + 1] ?? aligned.episode.duration,
  }));
  writeJson(`${dir}/episode.json`, aligned.episode);
  writeJson(`${dir}/captions.json`, aligned.captions);
  writeJson(`${dir}/caption-phrases.json`, phrases);
  writeJson(`${dir}/studio-props.json`, aligned);
  checkpoint(id, "prepared", { fps: episode.fps, frames: Math.round(mixSeconds * episode.fps), captionWords: aligned.captions.length, captionPhrases: phrases.length });
  process.exit(0);
}
if (episode.world === "tier-board") {
  command("python3", [`episodes/${id}/prepare.py`]);
  checkpoint(id, "prepared", { fps: episode.fps, timing: "Word boundaries from the conformed Alex and Opus takes" });
  process.exit(0);
}
if (episode.world === "share-ledger") {
  runPythonRecipe([`episodes/${id}/prepare.py`]);
  checkpoint(id, "prepared", { fps: episode.fps, timing: "Kai’s recorded opening, aligned after the silence trims" });
  process.exit(0);
}
if (episode.world === "lecture-hall-rpg") {
  const recipe = episode.lectureFull ? "full/prepare.py" : "prepare.py";
  runPythonRecipe([`episodes/${id}/${recipe}`], { version: "3.11" });
  checkpoint(id, "prepared", { fps: episode.fps, timing: "Word alignment for the conformed narration and both reflected words" });
  process.exit(0);
}
if (episode.world === "job-market-rpg") {
  const recipe = episode.jobMarketFull ? "full/prepare.py" : "prepare.py";
  runPythonRecipe([`episodes/${id}/${recipe}`], { version: "3.11" });
  checkpoint(id, "prepared", { fps: episode.fps, timing: "Recorded word boundaries from the conformed Alex and Opus takes" });
  process.exit(0);
}
if (episode.world === "instagram-rpg") {
  const recipe = `episodes/${id}/${episode.rpgCut === "quest" ? "full/prepare.py" : "prepare-opening.py"}`;
  runPythonRecipe([recipe], { python });
  checkpoint(id, "prepared", { fps: episode.fps, timing: episode.rpgCut === "quest" ? "Recorded Alex and Jessica dialogue, aligned after the full edit" : "Alex and Opus onsets from the conformed opening" });
  process.exit(0);
}
if (episode.world === "claude-design") {
  const recipe = episode.claudeEdit?.flat ? "prepare-v2.py" : "prepare.py";
  command("python3", [`episodes/${id}/${recipe}`]);
  checkpoint(id, "prepared", { fps: episode.fps, timing: "selected Alex take aligned after timecode conform" });
  console.log(`Prepared ${id} from the recorded script and cue sheet.`);
  process.exit(0);
}
if (episode.world === "alex-presenter") {
  const variant = process.argv.find((arg) => arg.startsWith("--variant="))?.slice(10);
  if (variant) episodeId(variant);
  const episodeRecipe = `episodes/${id}/prepare.py`;
  const recipe = variant ? "scripts/alex-presenter-comment.py" :
    existsSync(episodeRecipe) ? episodeRecipe : "scripts/alex-presenter-media.py";
  const recipeArgs = variant ? [recipe, id, variant] : [recipe, id];
  runPythonRecipe(recipeArgs, { packages: ["numpy", "pillow"], python });
  checkpoint(id, variant ? `variantPrepared-${variant}` : "prepared", { timing: "selected narration, aligned after pacing edit", fps: episode.fps });
  process.exit(0);
}
if (["inbox-png", "human-in-the-loop", "astra-born-yesterday", "make-no-mistakes", "make-no-mistakes-story", "absolutely-right", "rip", "final-round"].includes(episode.world)) {
  const recipe = `scripts/${episode.world}-media.py`;
  runPythonRecipe([recipe], { python });
  checkpoint(id, "prepared", { timing: "selected source takes", fps: episode.fps });
  process.exit(0);
}
if (episode.world === "astra-quick-test") {
  runPythonRecipe(["scripts/astra-quick-test-media.py"]);
  process.exit(0);
}
if (id === "is-coffee-actually-a-drug") {
  runPythonRecipe(["scripts/coffee-media.py"]);
  process.exit(0);
}
if (id === "beer-feels-good") {
  runPythonRecipe(["scripts/beer-media.py"]);
  console.log(
    "Prepared the selected Kai take, flat Miko actions, beer diagrams and local sound.",
  );
  process.exit(0);
}
if (episode.world === "nvidia") {
  runPythonRecipe(["scripts/nvidia-media.py"]);
  console.log(
    "Prepared Nvidia exact-take narration, progressive captions, Blender timeline and local audio master.",
  );
  process.exit(0);
}
if (id === "ai-review-loop") {
  runPythonRecipe(["scripts/review-loop-media.py"], { python });
  console.log(
    "Prepared review-loop dialogue, code handoffs and local audio master.",
  );
  process.exit(0);
}
if (episode.world === "subscriber") {
  runPythonRecipe(["scripts/subscriber-media.py"], { python });
  console.log(
    "Prepared subscriber voices, captions, interface actions and clean local mix.",
  );
  process.exit(0);
}
if (episode.world === "ai-typo") {
  runPythonRecipe(["scripts/ai-typo-media.py"], { python });
  console.log(
    "Prepared Alex/Opus dialogue, exact captions, interface motion and local sound.",
  );
  process.exit(0);
}
if (id === "billionaire-body-swap-5") {
  runPythonRecipe(["scripts/swap5-media.py"], { python });
  console.log(
    "Prepared Part 5 exact voices, phone, shoebox, vault and local sound.",
  );
  process.exit(0);
}
if (id === "billionaire-body-swap-4") {
  runPythonRecipe(["scripts/swap4-media.py"], { python });
  console.log(
    "Prepared Part 4 dialogue, parents’ evening actions and local sound.",
  );
  process.exit(0);
}
if (id === "billionaire-body-swap-3") {
  runPythonRecipe(["scripts/swap3-media.py"], { python });
  console.log(
    "Prepared the saved Part 3 dialogue, physical actions and local sound.",
  );
  process.exit(0);
}
if (episode.world === "start-task") {
  const taskPlan = json<{ revision?: number }>(`episodes/${id}/plan.json`);
  const taskScript =
    taskPlan.revision === 3
      ? "scripts/start-task-v3-media.py"
      : "scripts/start-task-media.py";
  runPythonRecipe([taskScript], { python });
  console.log(
    "Prepared the exact Kai take, Blender study, native pixel animation and local action sounds.",
  );
  process.exit(0);
}
if (id === "billionaire-body-swap-2") {
  runPythonRecipe(["scripts/swap2-media.py"], { python });
  runTypeScriptRecipe("scripts/swap2-hyperframes.ts");
  console.log(
    "Prepared the billionaire sequel from exact cast takes, saved Blender assets and local sound.",
  );
  process.exit(0);
}
if (episode.world === "profile-motion") {
  runPythonRecipe(["scripts/profile-checks-media.py"], { python });
  console.log(
    "Prepared profile checks from the selected Kai take and local action sounds.",
  );
  process.exit(0);
}
if (episode.world === "lonely-motion") {
  runPythonRecipe(["scripts/lonely-media.py"], { packages: ["numpy", "scipy"], python });
  console.log(
    "Prepared the selected loneliness dialogue, captions and sound cues.",
  );
  process.exit(0);
}
if (episode.world === "shower-motion") {
  runPythonRecipe(["scripts/shower-media.py"], { packages: ["numpy", "scipy"] });
  console.log(
    "Prepared shower acoustics from the exact narrator take and one shared vocal source.",
  );
  process.exit(0);
}
if (episode.world === "ok-motion") {
  runPythonRecipe(["scripts/ok-motion-media.py", id]);
  console.log(
    "Prepared the full motion-graphics and pixel-character edit from the selected speech takes.",
  );
  process.exit(0);
}
if (episode.world === "ok-message") {
  runPythonRecipe(["scripts/ok-media.py"]);
  console.log(
    "Prepared the nine-second Remotion chat-to-room sample from the selected takes and local sound library.",
  );
  process.exit(0);
}
if (episode.world === "body-swap" && episode.renderer === "hyperframes") {
  runPythonRecipe(["scripts/swap-media.py"]);
  runTypeScriptRecipe("scripts/swap-hyperframes.ts");
  console.log(
    "Prepared billionaire swap: exact dialogue, first-seven-second rewards, local-library sound and hybrid scene assets.",
  );
  process.exit(0);
}
if (episode.world === "lying-money" && episode.renderer === "hyperframes") {
  runPythonRecipe(["scripts/paid-media.py"]);
  runTypeScriptRecipe("scripts/paid-hyperframes.ts");
  console.log(
    "Prepared paid-for-lying: exact dialogue, first-seven-second payouts, fixed countdown and local hybrid scene assets.",
  );
  process.exit(0);
}
if (id === "where-did-my-year-go" && episode.renderer === "hyperframes") {
  runPythonRecipe(["scripts/illustrated-short-media.py", id], { packages: ["numpy", "scipy"] });
  runPythonRecipe(["scripts/year-assets-prepare.py"], { packages: ["pillow"] });
  command("python3", ["scripts/illustrated-short-project.py", id]);
  console.log(
    "Prepared the exact two-voice story, finite actions, memory shelf, local sound and editable HyperFrames project.",
  );
  process.exit(0);
}
if (episode.world === "memory" && episode.renderer === "hyperframes") {
  runPythonRecipe(["scripts/time-prepare.py"]);
  runPythonRecipe(["scripts/time-assets-prepare.py"], { packages: ["pillow"] });
  runPythonRecipe(["scripts/time-sound.py"], { packages: ["numpy", "scipy"] });
  command("python3", ["scripts/time-hyperframes.py"]);
  console.log(
    "Prepared time-speeds-up: exact-take phrase edit, native finite actions, memory jars and local lo-fi stems.",
  );
  process.exit(0);
}
if (episode.world === "immortal" && episode.renderer === "hyperframes") {
  runPythonRecipe(["scripts/immortal-film-media.py"]);
  runTypeScriptRecipe("scripts/immortal-hyperframes.ts");
  console.log(
    "Prepared the complete immortal film from exact dialogue timings, finite performances, local scenery and chapter-aware sound.",
  );
  process.exit(0);
}
if (episode.world === "spy-test" && episode.renderer === "hyperframes") {
  runPythonRecipe(["scripts/spy-media.py"]);
  runTypeScriptRecipe("scripts/spy-hyperframes.ts");
  console.log(
    "Prepared spy comedy dialogue, exact-take captions, finite native GIFs and Three.js sets.",
  );
  process.exit(0);
}
if (episode.world === "fate" && episode.renderer === "hyperframes") {
  runPythonRecipe(["scripts/fate-media.py"]);
  runTypeScriptRecipe("scripts/fate-hyperframes.ts");
  console.log(
    "Prepared fate dialogue, exact-take captions, local sound and native Three.js HyperFrames scenes.",
  );
  process.exit(0);
}
if (episode.world === "deja-vu" && episode.renderer === "hyperframes") {
  command("python3", ["scripts/deja-vu-voice.py", "1.2"]);
  runPythonRecipe(["scripts/deja-vu-align.py"], { packages: ["stable-ts"] });
  command("python3", ["scripts/deja-vu-prepare.py"]);
  runPythonRecipe(["scripts/deja-vu-sound.py"], { packages: ["numpy", "scipy"] });
  command("python3", ["scripts/deja-vu-hyperframes.py"]);
  console.log(
    "Prepared deja-vu: two-voice line edit at 1.2x, aligned captions, seamless-loop sound and HyperFrames project.",
  );
  process.exit(0);
}
if (episode.world === "neat" && episode.renderer === "hyperframes") {
  runTypeScriptRecipe("scripts/restless-prepare.ts");
  runPythonRecipe(["scripts/restless-sound.py"]);
  command("python3", ["scripts/restless-hyperframes.py"]);
  console.log(
    "Prepared restless-friend: selected-take captions, local sound and editable HyperFrames shots.",
  );
  process.exit(0);
}
if (episode.world === "inventions" && episode.renderer === "hyperframes") {
  command("python3", ["scripts/inventions-prepare.py"]);
  runPythonRecipe(["scripts/inventions-sound.py"], { packages: ["numpy", "scipy"] });
  command("python3", ["scripts/inventions-hyperframes.py"]);
  console.log(
    "Prepared landscape inventions: selected-take captions, local chapter audio and editable HyperFrames shots.",
  );
  process.exit(0);
}
if (id === "microwave") {
  runTypeScriptRecipe("scripts/microwave-prepare.ts");
  command("python3", ["scripts/microwave-sound.py"]);
  runTypeScriptRecipe("scripts/microwave-hyperframes.ts");
  console.log(
    "Prepared microwave: exact 1.2x speech, edited-take captions and local HyperFrames media.",
  );
  process.exit(0);
}
if (episode.renderer === "hyperframes" && episode.world === "guitar") {
  runTypeScriptRecipe("scripts/guitar-prepare.ts");
  command("python3", ["scripts/guitar-sound.py"]);
  runTypeScriptRecipe("scripts/guitar-hyperframes.ts");
  console.log(
    "Prepared guitar-pickup: exact 1.2x voice, selected-take captions, local sound and HyperFrames scenes.",
  );
  process.exit(0);
}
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
if (episode.meatProxyEdit?.musicEnabled !== false) {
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
}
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
