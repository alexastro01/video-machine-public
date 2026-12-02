import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  edit,
  e,
  land,
  nativeFrame,
  phoneReveal,
  shotAt,
} from "../src/swap3/motion";
import transcript from "../episodes/billionaire-body-swap-3/transcript-source.json";
import captions from "../episodes/billionaire-body-swap-3/captions.json";
import dialogue from "../episodes/billionaire-body-swap-3/dialogue-timeline.json";
import animations from "../episodes/billionaire-body-swap-3/assets/animations.json";
import audio from "../episodes/billionaire-body-swap-3/audio-events.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("Part 3 keeps every spoken word, finishes replies and reveals the caller on the punchline", () => {
  assert.equal(transcript.words.length, 60);
  const cues = progressiveCaptionCues(captions, transcript.words);
  for (const word of transcript.words) {
    const t =
      (Math.ceil((Math.round(word.start * 1000) / 1000) * 30) / 30) * 1000;
    const cue = cues.find((c) => t >= c.startMs && t < c.endMs);
    assert.ok(
      cue?.text.includes(word.text === "forty" ? "40" : word.text),
      word.text,
    );
    assert.ok(word.end > word.start);
  }
  for (let i = 0; i < dialogue.lines.length - 1; i++) {
    const a = dialogue.lines[i],
      b = dialogue.lines[i + 1];
    assert.ok(b.words[0].start - a.words.at(-1)!.end > 0.15, a.id);
  }
  assert.equal(phoneReveal(e.reveal - 1 / 30), false);
  assert.equal(phoneReveal(e.reveal), true);
  assert.equal(phoneReveal(e.reaction), false);
  assert.ok(edit.duration - dialogue.lines.at(-1)!.words.at(-1)!.end > 2.5);
});

test("native actions finish before the edit and hold instead of rewinding", () => {
  for (const [start, end] of [
    [e.helpCompany, e.helpExam],
    [e.helpExam, e.answers],
    [e.reveal, e.reaction],
  ]) {
    assert.ok(end - start >= 1.6 - 1e-6);
    assert.equal(nativeFrame(start, start), 0);
    assert.equal(nativeFrame(start + 1.6, start), 15);
    assert.equal(nativeFrame(start + 4, start), 15);
  }
  for (const animation of Object.values(animations)) {
    assert.deepEqual(animation.metadata.clipping, []);
    assert.ok(animation.metadata.minimumTopMargin > 8);
    assert.ok(existsSync("public/" + animation.file));
  }
});

test("the physical story has no missing frame and its contacts have timed sounds", () => {
  for (let f = 0; f < edit.duration * edit.fps; f++) {
    const t = f / edit.fps;
    assert.equal(
      edit.shots.filter(
        (s) => t + 1e-7 >= s.start && t < s.start + s.duration - 1e-7,
      ).length,
      1,
    );
    assert.ok(shotAt(t).duration >= 0.15);
  }
  assert.ok(land(0, e.contractHit) > land(1 / 30, e.contractHit));
  assert.equal(land(e.contractHit, e.contractHit), 0);
  for (const [name, contact] of [
    ["contract-impact", e.contractHit],
    ["exam-lands", e.paperHit],
    ["pencil-offered", e.pencilHit],
    ["phone-reveal", e.reveal],
  ] as const)
    assert.equal(audio.find((a) => a.id === name)!.start, contact);
});
