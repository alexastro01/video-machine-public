import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  castAt,
  codeAt,
  comparisonAt,
  comparisonStart,
  e,
  edit,
  editorOpacityAt,
  orbitAt,
  placedBounds,
  ui,
} from "../src/review-loop/motion";
import captions from "../episodes/ai-review-loop/captions.json";
import transcript from "../episodes/ai-review-loop/transcript-source.json";
import sounds from "../episodes/ai-review-loop/audio-events.json";
import master from "../episodes/ai-review-loop/audio-master.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("the review loop returns to the same code before revealing zero changes", () => {
  assert.equal(codeAt(0).current.state, "original");
  assert.equal(codeAt(e.opusEdit + 0.3).current.state, "simplified");
  assert.equal(codeAt(e.geminiEdit + 0.3).current.state, "architecture");
  assert.equal(codeAt(e.astraEdit + 0.3).current.state, "original");
  assert.equal(codeAt(e.compare).current.state, "original");
  assert.equal(ui.zero, "0");
  assert.ok(
    e.diffReveal >
      edit.lines.find((l) => l.id === "compare")!.words.at(-1)!.end,
  );
  assert.ok(e.diffReveal < e.hours);
  assert.ok(e.gemini_request < 7);
});

test("the carousel opens directly into comparison without flashing a previous editor", () => {
  const from = orbitAt(comparisonStart, 2);
  const start = comparisonAt(comparisonStart);
  assert.equal(start.left, from.x - 185);
  assert.equal(start.top, from.y - 145);
  assert.equal(start.width, 370);
  assert.equal(start.rotation, from.rotation);
  for (
    let frame = Math.ceil((e.loopStart + 0.16) * 60);
    frame < edit.duration * 60;
    frame++
  ) {
    const t = frame / 60;
    assert.equal(editorOpacityAt(t), 0, `stale editor at ${t}s`);
    const card = comparisonAt(t);
    assert.ok(
      card.originalOpacity === 0 || card.comparisonOpacity === 0,
      `overlapping code layouts at ${t}s`,
    );
    if (t >= comparisonStart) assert.equal(card.visible, true);
  }
  const settled = comparisonAt(e.compare + 0.3);
  assert.equal(settled.left, 70);
  assert.equal(settled.top, 160);
  assert.equal(settled.width, 940);
  assert.equal(settled.height, 635);
  assert.equal(settled.scale, 1);
  assert.equal(settled.rotation, 0);
  assert.equal(settled.comparisonOpacity, 1);
});

test("all free-standing characters and moving code cards fit the portrait", () => {
  for (let f = 0; f < Math.round(edit.duration * 60); f++) {
    const t = f / 60;
    for (const p of castAt(t)) {
      const bounds = placedBounds(p);
      assert.ok(bounds.left >= 15 && bounds.right <= 1065, p.id);
      assert.ok(bounds.top >= 650 && p.foot <= 1500, p.id);
    }
    for (let i = 0; i < 3; i++) {
      const p = orbitAt(t, i);
      assert.ok(p.x - 185 * p.scale >= 0 && p.x + 185 * p.scale <= 1080);
    }
  }
  assert.equal(castAt(e.loopStart).length, 3);
});

test("every spoken word has a caption and complete speaker handoffs", () => {
  assert.equal(transcript.words.length, 46);
  const cues = progressiveCaptionCues(captions, transcript.words);
  for (const w of transcript.words) {
    const ms =
      (Math.ceil((Math.round(w.start * 1000) / 1000) * 60) / 60) * 1000;
    assert.ok(
      cues.some(
        (c) =>
          ms >= c.startMs &&
          ms < c.endMs &&
          c.text.includes(w.text === "three" ? "3" : w.text),
      ),
      w.text,
    );
  }
  for (let i = 1; i < edit.lines.length; i++)
    assert.ok(edit.lines[i].start - edit.lines[i - 1].end >= 0.099);
  const endingHold = edit.duration - edit.lines.at(-1)!.words.at(-1)!.end;
  assert.ok(endingHold >= 0.25 && endingHold <= 0.4);
});

test("the six accelerating handoffs have synchronized sound and a clean local master", () => {
  assert.equal(e.fastHandoffs.length, 6);
  e.fastHandoffs.forEach((h, i) => {
    assert.equal(sounds.find((s) => s.id === `fast-pass-${i}`)!.start, h.at);
    if (i) assert.ok(h.duration < e.fastHandoffs[i - 1].duration);
  });
  assert.equal(
    sounds.find((s) => s.id === "zero-changes")!.start,
    e.diffReveal,
  );
  assert.ok(master.maximumLinearWaveformError <= master.quantizationTolerance);
  assert.equal(master.constantMusicGain, true);
  assert.ok(existsSync("public/" + edit.audioMaster));
});
