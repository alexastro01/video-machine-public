import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { reviewCaptionAt } from "../src/components/ReviewCaptions";
const base = "episodes/guitar-pickup/";
const read = (file: string) => JSON.parse(readFileSync(base + file, "utf8"));
const e = episodeSchema.parse(read("episode.json"));
const captions = read("captions.json");
test("guitar pilot is 30 seconds and retains every narrated word at exact 1.2x timing", () => {
  assert.equal(e.renderer, "hyperframes");
  assert.equal(e.aspectRatio, "9:16");
  assert.equal(e.duration * e.fps, 900);
  const source = read("transcript-source.json");
  assert.equal(
    source.words.map((w: { text: string }) => w.text).join(" "),
    readFileSync(base + "narration.txt", "utf8")
      .trim()
      .replace(/\s+/g, " "),
  );
  for (let i = 0; i < captions.length; i++)
    assert.ok(
      Math.abs(captions[i].startMs - (source.words[i].start / 1.2) * 1000) <=
        0.5,
    );
  const seen = new Set<number>();
  for (let f = 0; f < 900; f++) {
    const now = (f / 30) * 1000;
    for (const w of reviewCaptionAt(captions, now, true)?.words ?? []) {
      assert.ok(w.startMs <= now);
      seen.add(w.startMs);
    }
  }
  assert.equal(seen.size, captions.length);
  assert.ok(e.audio.narrationTail > 2);
});
test("guitar film uses local native GIF actions and selected 16px props with source records", () => {
  for (const [dir, name] of [
    ["miko-guitar-v1", "miko-strum-v1"],
    ["miko-guitar-explore-v1", "explore"],
    ["miko-guitar-wind-v1", "wind"],
  ]) {
    const meta = JSON.parse(
      readFileSync(`output/imagegen/${dir}/${name}-atlas.json`, "utf8"),
    );
    assert.equal(meta.nativeModelMotion, true);
    assert.equal(meta.frameCount, 12);
    assert.equal(meta.frameDurationMs, 100);
    assert.ok(existsSync(`output/imagegen/${dir}/${name}.gif`));
  }
  const selected = JSON.parse(
    readFileSync("public/pixel/guitar-pickup/atlas/selected.json", "utf8"),
  );
  assert.equal(selected.rows.length, 3);
  for (const row of selected.rows) {
    assert.deepEqual(row.nativeSize, [16, 16]);
    assert.ok(existsSync(row.file));
  }
});
