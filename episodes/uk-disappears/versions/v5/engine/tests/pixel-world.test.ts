import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { stageX, worldState } from "../src/pixel/timeline";
const episode = episodeSchema.parse(
  JSON.parse(readFileSync("episodes/brain-upload/episode.json", "utf8")),
);
test("pixel episode retains a continuous 55-second portrait timeline", () => {
  assert.equal(episode.duration * episode.fps, 1650);
  assert.equal(episode.aspectRatio, "9:16");
  assert.equal(episode.renderer, "pixel3d");
  assert.equal(worldState(episode, 54).scene.action, "choose");
});
test("camera travel is continuous and settles at each new stage", () => {
  for (let i = 1; i < episode.scenes.length; i++) {
    const s = episode.scenes[i];
    const before = worldState(episode, s.start - 1e-5);
    const after = worldState(episode, s.start + 1e-5);
    assert.ok(Math.abs(before.x - after.x) < 0.001);
    assert.equal(worldState(episode, s.start + 1.3).x, stageX(s));
  }
  assert.deepEqual(worldState(episode, 10.15), worldState(episode, 10.15));
});
test("all generated sprite crops stay within the saved source bitmap", () => {
  const atlasFile =
    episode.pixelArt === "rpg"
      ? "miko-rpg-atlas.json"
      : episode.pixelArt === "clean"
        ? "miko-clean-atlas.json"
        : "miko-atlas.json";
  const a = JSON.parse(readFileSync(`public/pixel/${atlasFile}`, "utf8"));
  assert.equal(a.cells.length, 8);
  for (const c of a.cells) {
    assert.ok(c.originX + a.crop.x >= 0);
    assert.ok(c.originY + a.crop.y >= 0);
    assert.ok(c.originX + a.crop.x + a.crop.width <= a.width);
    assert.ok(c.originY + a.crop.y + a.crop.height <= a.height);
    assert.ok(c.pixels > 10000);
  }
});

test("spoken focus cues become visible and the camera moves continuously", async () => {
  const { focusState, cameraState, loopState } =
    await import("../src/pixel/focus");
  for (const scene of episode.scenes)
    for (const cue of scene.focus) {
      let peak = 0;
      for (let t = scene.start; t < scene.start + scene.duration; t += 1 / 30)
        peak = Math.max(peak, focusState(episode, t).weights[cue.target] ?? 0);
      assert.ok(
        peak > 0.6,
        `${scene.id}/${cue.target} never gets a visible focus hold`,
      );
    }
  let previous = cameraState(episode, 0),
    priorFlash = 0;
  for (let frame = 1; frame < 1650; frame++) {
    const loop = loopState(episode, frame / 30),
      next = cameraState(episode, loop.worldTime);
    assert.ok(
      [...next.position, ...next.lookAt, next.fov].every(Number.isFinite),
    );
    if (loop.flash < 0.9 && priorFlash < 0.9) {
      assert.ok(
        Math.hypot(...next.position.map((v, i) => v - previous.position[i])) <
          0.5,
        `camera jump at ${frame}`,
      );
      assert.ok(
        Math.abs(next.fov - previous.fov) < 1.4,
        `lens jump at ${frame}`,
      );
    }
    previous = next;
    priorFlash = loop.flash;
  }
});
test("the end returns to the opening camera without a fade to black", async () => {
  const { cameraState, loopState } = await import("../src/pixel/focus");
  const first = cameraState(episode, 0),
    last = cameraState(episode, loopState(episode, 1649 / 30).worldTime);
  assert.ok(
    Math.hypot(...first.position.map((v, i) => v - last.position[i])) < 0.001,
  );
  assert.ok(Math.abs(first.fov - last.fov) < 0.001);
  assert.equal(episode.closingFade, false);
});
test("narration begins on the opening frame and named exports cannot escape the output folder", async () => {
  const { exportStem } = await import("../scripts/common");
  const captions = JSON.parse(
    readFileSync("episodes/brain-upload/captions.json", "utf8"),
  );
  assert.equal(captions[0].startMs, 0);
  assert.ok(captions[0].endMs > 0);
  assert.equal(exportStem("brain-upload-v3", "portrait"), "brain-upload-v3");
  assert.throws(() => exportStem("../brain-upload-v1", "portrait"));
});
