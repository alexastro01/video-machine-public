import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { assertHyperframesDimensions } from "../src/engine/hyperframes-format";

test("HyperFrames accepts native landscape and portrait films", () => {
  assert.doesNotThrow(() =>
    assertHyperframesDimensions(
      '<div data-composition-id="main" data-width="1920" data-height="1080">',
      false,
    ),
  );
  assert.doesNotThrow(() =>
    assertHyperframesDimensions(
      "<div data-height='1920' data-width='1080' data-composition-id='main'>",
      true,
    ),
  );
});

test("A format override cannot silently crop or stretch native HTML", () => {
  assert.throws(() =>
    assertHyperframesDimensions(
      '<div data-composition-id="main" data-width="1080" data-height="1920">',
      false,
    ),
  );
  assert.throws(() =>
    assertHyperframesDimensions(
      '<div data-width="1920" data-height="1080">',
      false,
    ),
  );
});

test("a HyperFrames preview preserves the final export checkpoint", (t) => {
  const cwd = mkdtempSync(path.join(tmpdir(), "video-machine-render-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const id = "paid-for-lying";
  const episode = path.join(cwd, "episodes", id);
  mkdirSync(path.join(episode, "hyperframes"), { recursive: true });
  copyFileSync(
    `episodes/${id}/episode.json`,
    path.join(episode, "episode.json"),
  );
  writeFileSync(path.join(episode, "captions.json"), "[]");
  writeFileSync(
    path.join(episode, "hyperframes/index.html"),
    '<div data-composition-id="main" data-width="1080" data-height="1920">',
  );
  const production = path.join(episode, "production.json");
  const portraitRender = { output: `renders/${id}/portrait.mp4` };
  writeFileSync(production, JSON.stringify({ portraitRender }));

  const mock = path.join(cwd, "subprocess.cjs");
  writeFileSync(
    mock,
    `
    require("node:child_process").spawnSync = (command) => ({
      status: 0,
      stdout: command === "ffprobe" ? JSON.stringify({ streams: [
        { pix_fmt: "yuv420p", color_range: "tv", color_space: "bt709" },
      ] }) : "",
    });
    require("node:module").syncBuiltinESMExports();
  `,
  );
  execFileSync(
    process.execPath,
    [
      "--require",
      mock,
      "--import",
      import.meta.resolve("tsx"),
      path.resolve("scripts/render.ts"),
      id,
      "--preview",
    ],
    { cwd },
  );

  const saved = JSON.parse(readFileSync(production, "utf8"));
  assert.deepEqual(saved.portraitRender, portraitRender);
  assert.equal(
    saved.previewRender.output,
    `renders/${id}/portrait-preview.mp4`,
  );
});
