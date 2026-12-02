import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  edit,
  e,
  nativeFrame,
  phoneShot,
  shotAt,
  cameraForShot,
} from "../src/swap5/motion";
import captions from "../episodes/billionaire-body-swap-5/captions.json";
import transcript from "../episodes/billionaire-body-swap-5/transcript-source.json";
import dialogue from "../episodes/billionaire-body-swap-5/dialogue-timeline.json";
import animations from "../episodes/billionaire-body-swap-5/assets/animations.json";
import sounds from "../episodes/billionaire-body-swap-5/audio-events.json";
import plan from "../episodes/billionaire-body-swap-5/plan.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("Part 5 keeps every word, full replies and the requested series timing", () => {
  assert.ok(edit.duration >= 35 && edit.duration <= 39);
  assert.equal(transcript.words.length, 85);
  const cues = progressiveCaptionCues(captions, transcript.words);
  for (const word of transcript.words) {
    const ms =
      (Math.ceil((Math.round(word.start * 1000) / 1000) * edit.fps) /
        edit.fps) *
      1000;
    const display =
      word.text === "Eight" ? "8" : word.text === "Mister" ? "Mr" : word.text;
    assert.ok(
      cues.find((c) => ms >= c.startMs && ms < c.endMs)?.text.includes(display),
      word.text,
    );
  }
  for (let i = 0; i < dialogue.lines.length - 1; i++)
    assert.ok(
      dialogue.lines[i + 1].words[0].start -
        dialogue.lines[i].words.at(-1)!.end >
        0.2,
      dialogue.lines[i].id,
    );
  assert.ok(edit.duration - dialogue.lines.at(-1)!.words.at(-1)!.end > 1.6);
  assert.ok(
    plan.continuity.noSwapBackInThisPart && plan.continuity.mumDoesNotKnowSwap,
  );
  assert.equal(plan.music.gainDb, -11.85);
  assert.equal(plan.music.constant, true);
});

test("the revised opening reaches the character and password without a long phone hold", () => {
  const openingInserts = edit.shots.filter(
    (s) => s.start < e.assistant && phoneShot(s.id),
  );
  assert.equal(openingInserts.length, 2);
  assert.ok(openingInserts.reduce((sum, s) => sum + s.duration, 0) <= 1.8);
  assert.ok(e.callerReveal <= 1.15);
  assert.ok(e.question < 2.5 && e.assistant < 4.5);
  assert.equal(shotAt(e.callerReveal + 0.05).id, "hook-caller");
  assert.equal(
    edit.shots.some((s) => s.id === "balance-hook"),
    false,
  );
});

test("phone access, wrong answers and the successful pet name remain ordered", () => {
  assert.ok(
    e.faceUnlock < e.balancePreview &&
      e.balancePreview < e.bankQuestion &&
      e.bankQuestion < 7,
  );
  assert.ok(
    e.firstType < e.reject1 &&
      e.reject1 < e.secondType &&
      e.secondType < e.reject2 &&
      e.reject2 < e.name &&
      e.name < e.success &&
      e.success < e.vaultOpen,
  );
  assert.equal(phoneShot(shotAt(e.nibbles + 0.01).id), true);
  assert.equal(shotAt(e.worked + 0.2).id, "nibbles");
  assert.ok(e.vaultOpen + 0.7 < e.guard);
  for (const [id, t] of [
    ["face-unlocks", e.faceUnlock],
    ["first-wrong", e.reject1],
    ["second-wrong", e.reject2],
    ["vault-handle", e.vaultOpen],
  ] as const)
    assert.equal(sounds.find((s) => s.id === id)!.start, t);
});

test("native gestures recover and the wheel holds a settled hamster pose", () => {
  for (const [start, end, count] of [
    [e.assistant, e.six, 16],
    [e.six, e.titan, 16],
    [e.firstType, e.wrong, 16],
    [e.wheel, e.hostage, 15],
    [e.guard, edit.duration, 16],
  ]) {
    assert.ok(end - start >= count / 10);
    assert.equal(nativeFrame(start, start, count), 0);
    assert.equal(nativeFrame(end, start, count), count - 1);
  }
  assert.equal(animations["hamster-run"].metadata.frameCount, 15);
  for (const a of Object.values(animations)) {
    assert.deepEqual(a.metadata.clipping, []);
    assert.ok(existsSync("public/" + a.file));
  }
});

test("every delivery frame has exactly one shot and a finite camera", () => {
  for (let f = 0; f < Math.round(edit.duration * edit.fps); f++) {
    const t = f / edit.fps;
    assert.equal(
      edit.shots.filter(
        (s) => t + 1e-7 >= s.start && t < s.start + s.duration - 1e-7,
      ).length,
      1,
    );
    const s = shotAt(t),
      c = cameraForShot(s.id, t, s.start);
    assert.ok(
      c.position.every(Number.isFinite) && c.target.every(Number.isFinite),
    );
  }
});

test("sentence boundaries keep the final name readable as one caption", () => {
  for (const c of captions) {
    assert.ok(c.text.split(/\s+/).length <= 2);
    assert.equal(/[.!?]\s+\S/.test(c.text), false, c.text);
  }
  assert.ok(captions.some((c) => c.text === "Mr Nibbles."));
  const cues = progressiveCaptionCues(captions, transcript.words);
  const last = transcript.words.filter((w) => w.line === "payoff");
  const name = last.find((w) => w.text === "Mister")!;
  const mr = cues.find((c) => c.startMs === Math.round(name.start * 1000))!;
  assert.equal(mr.text, "Mr");
  assert.ok(mr.endMs - mr.startMs >= 300);
});
