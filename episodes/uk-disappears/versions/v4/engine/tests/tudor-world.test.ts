import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { focusState } from "../src/pixel/focus";
import { worldState } from "../src/pixel/timeline";
import { tudorActor, tudorCamera, tudorClock } from "../src/pixel/tudor-motion";
import { captionPages } from "../src/components/Captions";
import type { Caption } from "@remotion/captions";
const e = episodeSchema.parse(
  JSON.parse(
    readFileSync("episodes/survive-1500/versions/v1/episode.json", "utf8"),
  ),
);
test("the final spoken question stays on one readable caption page", () => {
  const captions = JSON.parse(
    readFileSync("episodes/survive-1500/versions/v1/captions.json", "utf8"),
  ) as Caption[];
  const page = captionPages(captions).at(-1)!;
  assert.match(
    page.words
      .map((w) => w.text)
      .join("")
      .trim(),
    /^So, would you last a week\?$/,
  );
  assert.ok(page.words.length <= 7);
});
test("Tudor episode fits a 40-second portrait timeline with local media and correct world", () => {
  assert.equal(e.duration * e.fps, 1200);
  assert.equal(e.world, "tudor");
  assert.equal(e.aspectRatio, "9:16");
  assert.equal(worldState(e, 39).scene.action, "survive");
  assert.equal(
    JSON.parse(
      readFileSync("episodes/survive-1500/versions/v1/captions.json", "utf8"),
    )[0].startMs,
    0,
  );
});
test("new supporting sprites have valid independent poses inside the saved sheet", () => {
  const a = JSON.parse(readFileSync("public/pixel/tudor-npcs.json", "utf8"));
  assert.equal(a.cells.length, 8);
  for (const c of a.cells) {
    assert.ok(c.originX + a.crop.x + a.crop.width <= a.width);
    assert.ok(c.originY + a.crop.y + a.crop.height <= a.height);
    assert.ok(c.pixels > 10000);
  }
});
test("Tudor focus is readable and camera travel has no unmasked position jumps", () => {
  for (const s of e.scenes)
    for (const cue of s.focus) {
      let peak = 0;
      for (let t = s.start; t < s.start + s.duration; t += 1 / 30)
        peak = Math.max(peak, focusState(e, t).weights[cue.target] ?? 0);
      assert.ok(peak > 0.6, s.id);
    }
  let prior = tudorCamera(e, 0),
    priorFlash = 0;
  for (let n = 1; n < 1200; n++) {
    const clock = tudorClock(e, n / 30),
      next = tudorCamera(e, clock.worldTime);
    assert.ok(
      [...next.position, ...next.lookAt, next.fov].every(Number.isFinite),
    );
    if (clock.flash < 0.9 && priorFlash < 0.9)
      assert.ok(
        Math.hypot(...next.position.map((v, i) => v - prior.position[i])) <
          0.55,
        `jump at ${n}`,
      );
    prior = next;
    priorFlash = clock.flash;
  }
});
test("wake-up settles and replay returns to the opening framing", () => {
  assert.ok(Math.abs(tudorActor(e, 0).lean) > 0.2);
  assert.equal(tudorActor(e, 0.8).lean, 0);
  const first = tudorCamera(e, 0),
    last = tudorCamera(e, tudorClock(e, 1199 / 30).worldTime);
  assert.ok(
    Math.hypot(...first.position.map((v, i) => v - last.position[i])) < 0.001,
  );
  assert.equal(first.fov, last.fov);
});
