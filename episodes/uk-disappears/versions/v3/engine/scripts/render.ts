import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Caption } from "@remotion/captions";
import { bundle } from "@remotion/bundler";
import {
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";
import {
  checkpoint,
  command,
  episodeId,
  json,
  loadEpisode,
  portraitFormat,
  exportStem,
} from "./common";
import { browserExecutable } from "./browser";
import { normalizeDelivery } from "./delivery";
const id = episodeId(process.argv[2]);
const flags = new Set(process.argv.slice(3));
const episode = loadEpisode(id);
const concurrency = Number(
  process.env.VIDEO_RENDER_CONCURRENCY ??
    (episode.renderer === "pixel3d" ? 2 : 4),
);
if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 16)
  throw new Error("VIDEO_RENDER_CONCURRENCY must be an integer from 1 to 16");
command(process.execPath, ["--import", "tsx", "scripts/check.ts", id]);
const captions = json<Caption[]>(`episodes/${id}/captions.json`);
const portrait = portraitFormat(episode.aspectRatio, flags);
const named = [...flags].find((f) => f.startsWith("--name="))?.slice(7);
const stem = exportStem(named, portrait ? "portrait" : "landscape");
const range = [...flags]
  .find((f) => f.startsWith("--range="))
  ?.slice(8)
  .split(":")
  .map(Number);
if (
  range &&
  (range.length !== 2 ||
    range.some((n) => !Number.isInteger(n)) ||
    range[0] < 0 ||
    range[1] < range[0] ||
    range[1] >= episode.duration * episode.fps)
)
  throw new Error("Range must be start:end frame numbers inside the episode");
const inputProps = {
  episode,
  captions,
  portrait,
  showCaptions: true,
  audioEnabled: true,
};
const out = path.resolve("renders", id);
const storyboard = `${out}/storyboard${named ? `-${stem}` : portrait ? "-portrait" : ""}`;
mkdirSync(storyboard, { recursive: true });
console.log("Bundling reusable scene engine…");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({
  serveUrl,
  id: portrait ? "Portrait" : "Landscape",
  inputProps,
  browserExecutable,
});
const singleFrame = [...flags].find((f) => f.startsWith("--frame="));
if (singleFrame) {
  const frame = Number(singleFrame.split("=")[1]);
  if (
    !Number.isInteger(frame) ||
    frame < 0 ||
    frame >= composition.durationInFrames
  )
    throw new Error("Frame must be inside the episode");
  await renderStill({
    serveUrl,
    composition,
    inputProps: { ...inputProps, audioEnabled: false },
    output: `${out}/${named ? `${stem}-` : ""}frame-${frame}.png`,
    frame,
    imageFormat: "png",
    browserExecutable,
  });
  console.log(`${out}/${named ? `${stem}-` : ""}frame-${frame}.png`);
} else if (flags.has("--stills")) {
  const frames =
    episode.ukEdit?.shots.map((s, i) => ({
      id: s.view,
      label: `Shot ${i + 1}: ${s.view}`,
      start: s.start,
      duration: s.duration,
      action: "review",
    })) ??
    episode.reviewEdit?.shots.map((s, i) => ({
      id: `${s.activity}-${s.angle}`,
      label: `Shot ${i + 1}: ${s.activity}, ${s.angle}`,
      start: s.start,
      duration: s.duration,
      action: "review",
    })) ??
    episode.scenes;
  for (const [i, scene] of frames.entries()) {
    const frame = Math.round(
      (scene.start +
        (scene.action === "bicycle" ? 0.9 : Math.min(2, scene.duration / 2))) *
        episode.fps,
    );
    const file = `${storyboard}/${String(i + 1).padStart(2, "0")}-${scene.id}.png`;
    await renderStill({
      serveUrl,
      composition,
      inputProps: { ...inputProps, audioEnabled: false },
      output: file,
      frame,
      imageFormat: "png",
      browserExecutable,
    });
    console.log(`Frame ${frame}: ${scene.label}`);
  }
  const cast = await selectComposition({
    serveUrl,
    id: episode.renderer === "pixel3d" ? "Cast" : "IllustratedCast",
    browserExecutable,
  });
  await renderStill({
    serveUrl,
    composition: cast,
    output: `${out}/cast.png`,
    imageFormat: "png",
    browserExecutable,
  });
  await renderStill({
    serveUrl,
    composition,
    inputProps: { ...inputProps, audioEnabled: false, showCaptions: false },
    output: `${out}/thumbnail${named ? `-${stem}` : portrait ? "-portrait" : ""}.png`,
    frame: 60,
    imageFormat: "png",
    browserExecutable,
  });
  checkpoint(id, "storyboard", {
    format: portrait ? "portrait" : "landscape",
    images: frames.length,
  });
} else {
  const output = `${out}/${stem}${range ? "-segment" : flags.has("--calibration") ? "-calibration" : flags.has("--preview") ? "-preview" : ""}.mp4`;
  let reported = -1;
  await renderMedia({
    serveUrl,
    composition,
    inputProps,
    outputLocation: output,
    browserExecutable,
    codec: "h264",
    crf: flags.has("--preview") ? 23 : episode.renderer === "pixel3d" ? 16 : 19,
    imageFormat: episode.renderer === "pixel3d" ? "png" : "jpeg",
    pixelFormat: "yuv420p",
    colorSpace: "bt709",
    scale: flags.has("--preview") ? 0.5 : 1,
    concurrency,
    ...(range
      ? { frameRange: range as [number, number] }
      : flags.has("--calibration")
        ? { frameRange: [0, 179] as [number, number] }
        : {}),
    onProgress: ({ progress }) => {
      const percent = Math.floor(progress * 10) * 10;
      if (percent > reported) {
        reported = percent;
        console.log(`Rendering ${percent}%`);
      }
    },
  });
  normalizeDelivery(output);
  checkpoint(
    id,
    range
      ? "segmentRender"
      : flags.has("--calibration")
        ? "calibrationRender"
        : flags.has("--preview")
          ? "previewRender"
          : portrait
            ? "portraitRender"
            : "landscapeRender",
    {
      output: path.relative(process.cwd(), output),
      preview: flags.has("--preview"),
      format: portrait ? "portrait" : "landscape",
    },
  );
  console.log(output);
}
