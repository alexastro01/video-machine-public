import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { episodeSchema, type Word } from "../src/engine/schema";
import { findAnchor } from "../src/engine/align";
import { makeUkStoryEdit } from "../src/engine/uk-story-plan";
import {
  reviewCaptionAt,
  reviewCaptionPages,
} from "../src/components/ReviewCaptions";

const read = (name: string) =>
  JSON.parse(readFileSync(`episodes/uk-disappears/${name}.json`, "utf8"));
const episode = episodeSchema.parse(read("episode"));
const captions = read("captions");
test("UK story revision preserves the script and applies the selected take's time scale", () => {
  const words = read("transcript-source").words as Word[];
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[-\u2010-\u2015]/g, " ")
      .replace(/[^a-z0-9' ]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  assert.equal(
    normalize(words.map((w) => w.text).join(" ")),
    normalize(readFileSync("episodes/uk-disappears/narration.txt", "utf8")),
  );
  const prepared = read("production").prepared;
  assert.ok(prepared.speedRatio >= 1.18 && prepared.speedRatio <= 1.2);
  const anchor = findAnchor(words, "Stopped");
  assert.ok(
    Math.abs(episode.ukEdit!.events!.stopSip - anchor / prepared.speedRatio) <
      0.002,
  );
  assert.equal(captions[0].startMs, 0);
  assert.ok(captions.at(-1).endMs <= episode.duration * 1000);
});
test("UK captions reveal only spoken words through both the hook and the looping line", () => {
  const seen = new Set<number>();
  for (let frame = 0; frame < episode.duration * episode.fps; frame++) {
    const now = (frame / episode.fps) * 1000;
    const page = reviewCaptionAt(captions, now, true);
    for (const word of page?.words ?? []) {
      assert.ok(word.startMs <= now, `Early caption: ${word.text}`);
      seen.add(word.startMs);
    }
  }
  assert.equal(
    seen.size,
    captions.length,
    "Every narration word appears on screen",
  );
  assert.equal(reviewCaptionAt(captions, 0, true)?.words[0].text, "You're");
  const finalWord = captions.at(-1);
  assert.equal(
    reviewCaptionAt(captions, finalWord.startMs + 10, true)?.words.at(-1)?.text,
    "pilot…",
  );
});
test("all new story beats have contiguous shots and regeneration preserves their event timing", () => {
  assert.equal(episode.aspectRatio, "9:16");
  assert.equal(episode.ukEdit!.style, "story-v6");
  assert.equal(episode.ukEdit!.quietDuration, 0);
  let end = 0;
  for (const s of episode.ukEdit!.shots) {
    assert.ok(Math.abs(s.start - end) < 1 / episode.fps);
    assert.ok(s.duration >= 1.4 && s.duration <= 4);
    assert.notEqual(s.view, "sea");
    end = s.start + s.duration;
  }
  assert.ok(Math.abs(end - episode.duration) < 0.001);
  assert.deepEqual(makeUkStoryEdit(episode, captions), episode.ukEdit);
  assert.ok(reviewCaptionPages(captions).every((p) => p.words.length <= 2));
  assert.ok(episode.scenes.some((s) => s.id === "league"));
  assert.ok(episode.scenes.some((s) => s.id === "dublin"));
});
