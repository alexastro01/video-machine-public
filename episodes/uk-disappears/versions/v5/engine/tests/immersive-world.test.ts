import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { immersiveState, sceneBackplates } from "../src/pixel/immersive-state";
import { captionVerticalPercent } from "../src/components/ReviewCaptions";
const episode = episodeSchema.parse(
  JSON.parse(readFileSync("episodes/survive-1500/episode.json", "utf8")),
);
test("v3 keeps narration continuous and removes the inserted tools pause", () => {
  assert.equal(episode.duration, 43);
  assert.deepEqual(episode.audio.pauses, []);
  assert.equal(episode.reviewEdit!.quietDuration, 0);
  assert.ok(
    episode.reviewEdit!.shots.every(
      (s) => s.angle !== "top" && s.angle !== "low" && s.angle !== "quiet",
    ),
  );
  const caps = JSON.parse(
    readFileSync("episodes/survive-1500/captions.json", "utf8"),
  );
  for (let i = 1; i < caps.length; i++)
    assert.ok(
      caps[i].startMs - caps[i - 1].endMs < 1000,
      "unexpected long voice gap",
    );
});
test("immersive camera stays gentle and replay returns to the same actor and background", () => {
  for (let n = 0; n < episode.duration * episode.fps; n++) {
    const s = immersiveState(episode, n / episode.fps),
      p = s.camera.position,
      t = s.camera.target;
    assert.ok(s.camera.zoom >= 1 && s.camera.zoom <= 1.08);
    const direction = p.map((x, i) => x - t[i]);
    assert.ok(
      direction[2] / Math.hypot(...direction) > 0.98,
      "camera would squash a flat sprite",
    );
    assert.ok([...p, ...t, s.hero.height, s.hero.lean].every(Number.isFinite));
    assert.ok(captionVerticalPercent(episode, n / episode.fps) >= 65);
  }
  const a = immersiveState(episode, 0),
    b = immersiveState(episode, episode.duration - 1 / episode.fps);
  assert.deepEqual(a.hero, b.hero);
  assert.deepEqual(a.camera, b.camera);
  assert.equal(a.backplate, b.backplate);
  assert.equal(b.visualTime, 0);
});
test("all scene backplates and both four-pose character sheets are local", () => {
  for (const key of new Set(Object.values(sceneBackplates)))
    assert.ok(existsSync(`public/pixel/tudor-scenes/${key}-v1.png`));
  for (const name of ["miko-actions-four-v1", "miko-actions-four-extra-v1"]) {
    const a = JSON.parse(readFileSync(`public/pixel/${name}.json`, "utf8"));
    assert.equal(a.cells.length, 4);
    for (const c of a.cells) {
      assert.ok(c.originX + a.crop.x + a.crop.width <= a.width);
      assert.ok(c.originY + a.crop.y + a.crop.height <= a.height);
    }
  }
});
