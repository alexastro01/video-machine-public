import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { episodeId, json, loadEpisode, writeJson } from "./common";
import profile from "../channel/profile.json";
const [operation = "list", slug, ...args] = process.argv.slice(2);
if (operation === "list") {
  for (const id of readdirSync("episodes"))
    if (existsSync(`episodes/${id}/episode.json`)) {
      const e = loadEpisode(id);
      console.log(`${id} | ${e.duration}s | ${e.title}`);
    }
} else if (operation === "status") {
  const id = episodeId(slug);
  console.log(JSON.stringify(json(`episodes/${id}/production.json`), null, 2));
} else if (operation === "new") {
  if (!slug)
    throw new Error(
      'Usage: npm run episode -- new episode-slug --title "What if…?"',
    );
  const id = episodeId(slug);
  if (existsSync(`episodes/${id}`))
    throw new Error("Episode already exists; refusing to overwrite it.");
  const titleFlag = args.indexOf("--title");
  const title = titleFlag >= 0 ? args[titleFlag + 1] : undefined;
  if (!title?.trim()) throw new Error("Pass the episode title with --title");
  const template = loadEpisode("one-second-ahead");
  const pixel = !args.includes("--illustrated");
  const world =
    args.find((a) => a.startsWith("--world="))?.slice(8) ?? "brain-lab";
  if (!["brain-lab", "tudor", "uk-vanish"].includes(world))
    throw new Error(
      "Choose --world=brain-lab, --world=tudor or --world=uk-vanish",
    );
  if (!pixel && world !== "brain-lab")
    throw new Error("The Tudor and UK worlds use the pixel renderer");
  mkdirSync(`public/episodes/${id}`, { recursive: true });
  writeJson(`episodes/${id}/episode.json`, {
    ...template,
    renderer: pixel ? "pixel3d" : "illustrated2d",
    pixelArt: pixel ? "rpg" : "v1",
    world,
    hook:
      world === "tudor"
        ? "tudor-awakening"
        : world === "uk-vanish"
          ? "uk-vanish"
          : "none",
    duration: profile.defaultDurationSeconds,
    aspectRatio: profile.primaryAspectRatio,
    id,
    number: readdirSync("episodes").length + 1,
    title,
    shadowLeadSeconds: 0,
    premise: title,
    audio: {
      ...template.audio,
      narration: `episodes/${id}/narration.wav`,
      music: `episodes/${id}/music.wav`,
      effects: `episodes/${id}/effects.wav`,
    },
    scenes: [
      {
        id: "opening",
        set:
          world === "tudor"
            ? "tudor-cottage"
            : world === "uk-vanish"
              ? "uk-cockpit"
              : pixel
                ? "upload-lab"
                : "street",
        action:
          world === "tudor"
            ? "wake"
            : world === "uk-vanish"
              ? "approach"
              : pixel
                ? "upload"
                : "reveal",
        start: 0,
        duration: profile.defaultDurationSeconds,
        anchor: "What if",
        label: "Opening question",
        timeOfDay: "day",
      },
    ],
  });
  writeJson(`episodes/${id}/captions.json`, []);
  writeJson(`episodes/${id}/production.json`, {
    draft: {
      title,
      next: "Write narration, choose scene anchors, generate and import audio, then run media:prepare.",
    },
  });
  writeFileSync(`episodes/${id}/narration.txt`, "");
  console.log(
    `Created episodes/${id}. Ask Codex to use the video-machine skill to develop it.`,
  );
} else throw new Error('Commands: list, status <slug>, new <slug> --title "…"');
