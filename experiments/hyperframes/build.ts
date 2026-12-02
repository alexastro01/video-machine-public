import { build } from "esbuild";
import { access, copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const project = resolve(here, "../..");
const artifacts = resolve(project, "renders/hyperframes-comparison");
await mkdir(artifacts, { recursive: true });
for (const file of ["pixel/miko-pilot-four-v1.png", "pixel/uk-scenes/cockpit-frame-v1.png", "pixel/uk-scenes/calais-v1.png", "fonts/dmsans.ttf", "fonts/dmsans-OFL.txt"]) {
  const source = resolve(project, "public", file);
  const target = resolve(here, "assets", file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(source, target);
}
// Both renderers use the exact existing mix, with no new voice generation.
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", resolve(project, "renders/uk-disappears/uk-disappears-v2.mp4"), "-t", "10", "-vn", "-c:a", "pcm_s24le", resolve(here, "assets/uk-opening.wav")]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", resolve(project, "renders/uk-disappears/uk-disappears-v2.mp4"), "-frames:v", "300", "-t", "10", "-c:v", "libx264", "-crf", "0", "-preset", "fast", "-c:a", "copy", resolve(artifacts, "remotion-opening.mp4")]);
await build({
  entryPoints: [resolve(here, "hosted.tsx")],
  outfile: resolve(here, "assets/hosted.js"),
  bundle: true, minify: true, sourcemap: true, format: "iife", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { remotion: resolve(here, "bridge.tsx"), "@remotion/three": resolve(here, "three-bridge.tsx") },
});
const hfPackage = process.env.HYPERFRAMES_PACKAGE_PATH;
await mkdir(resolve(here, "assets/vendor"), { recursive: true });
const gsap = resolve(here, "assets/vendor/gsap.min.js");
if (hfPackage) await copyFile(resolve(hfPackage, "dist/vendor/npm/gsap@3.15.0/dist/gsap.min.js"), gsap);
await access(gsap);
await writeFile(resolve(here, "build-info.json"), JSON.stringify({ cli: "0.9.20", three: "0.187.0", source: "episodes/uk-disappears/episode.json", sourceFilm: "renders/uk-disappears/uk-disappears-v2.mp4", importLevel: "hosted", duration: 10, fps: 30, canvas: [1080, 1920] }, null, 2) + "\n");
console.log("Built isolated Hyperframes UK opening and Remotion reference.");
