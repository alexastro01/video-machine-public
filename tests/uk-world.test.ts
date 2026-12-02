import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { ukState } from "../src/pixel/uk-state";
import { cleanWords } from "../src/engine/align";
import { reviewCaptionPages } from "../src/components/ReviewCaptions";
import cells from "../src/pixel/uk-map-cells.json";
const e = episodeSchema.parse(
  JSON.parse(readFileSync("episodes/uk-disappears/versions/v5-before-v6/episode.json", "utf8")),
);
const caps = JSON.parse(
  readFileSync("episodes/uk-disappears/versions/v5-before-v6/captions.json", "utf8"),
);
test("UK v2 covers 41 seconds with continuous narration and no empty sea hold", () => {
  assert.equal(e.duration, 41);
  assert.equal(e.aspectRatio, "9:16");
  let end = 0;
  for (const s of e.ukEdit!.shots) {
    assert.ok(Math.abs(s.start - end) < 1 / e.fps + 0.001);
    assert.ok(s.duration >= 2);
    assert.ok(s.duration <= 4.01);
    assert.notEqual(s.view, "sea");
    end = s.start + s.duration;
  }
  assert.equal(end, 41);
  assert.equal(e.ukEdit!.quietDuration, 0);
  assert.deepEqual(e.audio.pauses, []);
  for (let i = 1; i < caps.length; i++)
    assert.ok(
      caps[i].startMs - caps[i - 1].endMs < 1000,
      "Unexpected narration gap",
    );
  for (let f = 34 * e.fps; f < 37 * e.fps; f++)
    assert.ok(["closer", "cockpit"].includes(ukState(e, f / e.fps).view));
  const pages = reviewCaptionPages(caps);
  assert.ok(
    pages.some(
      (p) =>
        p.words.map((w) => w.text.toLowerCase()).join(" ") === "38 percent",
    ),
  );
  assert.ok(pages.every((p) => p.words.length <= 2));
});
test("selected narration preserves every supplied word and starts immediately", () => {
  const src = JSON.parse(
    readFileSync("episodes/uk-disappears/versions/v5-before-v6/transcript-source.json", "utf8"),
  );
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const script = readFileSync("episodes/uk-disappears/versions/v5-before-v6/narration.txt", "utf8")
    .split(/\s+/)
    .map(norm)
    .filter(Boolean);
  assert.deepEqual(
    cleanWords(src.words).map((w: { text: string }) => norm(w.text)),
    script,
  );
  assert.equal(caps[0].startMs, 0);
  assert.ok(caps.at(-1).endMs <= e.duration * 1000);
});
test("geography distinguishes Northern Ireland from the Republic and retains Donegal", () => {
  const nearest = (lon: number, lat: number) =>
    [...cells].sort(
      (a, b) =>
        Math.hypot(a.x - (lon + 4.5) * 0.57, a.z - (54 - lat)) -
        Math.hypot(b.x - (lon + 4.5) * 0.57, b.z - (54 - lat)),
    )[0];
  assert.equal(nearest(-5.93, 54.6).land, "uk");
  assert.equal(nearest(-7.32, 54.99).land, "uk");
  assert.equal(nearest(-6.26, 53.35).land, "ireland");
  assert.equal(nearest(-8.12, 54.65).land, "ireland");
});
test("replay returns to the opening cockpit and all episode artwork is local", () => {
  const a = ukState(e, 0),
    b = ukState(e, e.duration - 1 / e.fps);
  for (const key of ["view", "visualTime", "vanish", "closing"] as const)
    assert.equal(a[key], b[key]);
  const assets = JSON.parse(
    readFileSync("channel/uk-assets-v1.json", "utf8"),
  ).assets;
  for (const a of assets) assert.ok(existsSync(a.file));
  const atlas = JSON.parse(
    readFileSync("public/pixel/miko-pilot-four-v1.json", "utf8"),
  );
  assert.equal(atlas.cells.length, 4);
  for (const c of atlas.cells) {
    assert.ok(c.originX + atlas.crop.x + atlas.crop.width <= atlas.width);
    assert.ok(c.originY + atlas.crop.y + atlas.crop.height <= atlas.height);
  }
});
