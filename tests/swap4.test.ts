import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  edit,
  e,
  shotAt,
  nativeFrame,
  drop,
  cameraForShot,
} from "../src/swap4/motion";
import captions from "../episodes/billionaire-body-swap-4/captions.json";
import transcript from "../episodes/billionaire-body-swap-4/transcript-source.json";
import dialogue from "../episodes/billionaire-body-swap-4/dialogue-timeline.json";
import animations from "../episodes/billionaire-body-swap-4/assets/animations.json";
import audio from "../episodes/billionaire-body-swap-4/audio-events.json";
import plan from "../episodes/billionaire-body-swap-4/plan.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("Part 4 retains the full longer dialogue and gives replies room to finish", () => {
  assert.ok(edit.duration >= 42 && edit.duration <= 46);
  assert.equal(transcript.words.length, 106);
  const cues = progressiveCaptionCues(captions, transcript.words);
  for (const word of transcript.words) {
    const frameMs =
      (Math.ceil((Math.round(word.start * 1000) / 1000) * edit.fps) /
        edit.fps) *
      1000;
    const c = cues.find((x) => frameMs >= x.startMs && frameMs < x.endMs);
    assert.ok(c?.text.includes(word.text), word.text);
  }
  for (let i = 0; i < dialogue.lines.length - 1; i++) {
    const a = dialogue.lines[i],
      b = dialogue.lines[i + 1];
    assert.ok(b.words[0].start - a.words.at(-1)!.end >= 0.2, a.id);
  }
  assert.ok(e.lawyer < 4.5 && e.stay < 6 && e.internship < 8);
  const payoff = dialogue.lines.find((l) => l.id === "worked")!;
  assert.equal(payoff.text, "Did it work?");
  assert.ok(e.cta - payoff.words.at(-1)!.end > 2);
  assert.ok(plan.continuity.mumDoesNotKnowSwap);
  assert.ok(plan.continuity.noSwapBackInThisPart);
});

test("Part 4 actions finish without looping and all frames belong to one shot", () => {
  for (const [start, end] of [
    [e.talent, e.partner],
    [e.worked, e.reaction],
  ]) {
    assert.ok(end - start >= 1.6);
    assert.equal(nativeFrame(start, start), 0);
    assert.equal(nativeFrame(start + 1.6, start), 15);
    assert.equal(nativeFrame(start + 5, start), 15);
  }
  for (const a of Object.values(animations)) {
    assert.deepEqual(a.metadata.clipping, []);
    assert.ok(existsSync("public/" + a.file));
  }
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

test("the opening has visible motion and physical contacts share sound timing", () => {
  assert.equal(shotAt(0).id, "billionaire-hook");
  assert.equal(shotAt(0).set, "swap-classroom");
  assert.ok(!edit.shots.some((s) => s.set === "swap-office"));
  assert.equal(dialogue.lines[0].text, "You swapped bodies with a billionaire. He's at your parents' evening.");
  assert.ok(drop(0, e.reportHit) > drop(1 / edit.fps, e.reportHit));
  assert.equal(drop(e.reportHit, e.reportHit), 0);
  for (const [name, t] of [
    ["report-impact", e.reportHit],
    ["report-open", e.reportOpen],
    ["expense-receipt-turn", e.expense],
  ] as const)
    assert.equal(audio.find((a) => a.id === name)!.start, t);
  assert.equal(plan.music.constant, true);
  assert.equal(plan.music.gainDb, -11.85);
});

test("the selected viewer question follows the completed joke and matches its timed graphic", () => {
  const question = dialogue.lines.at(-1)!;
  assert.equal(question.id, "cta");
  assert.equal(question.text, "What part of your life would break this billionaire?");
  assert.ok(e.cta - e.reaction >= 1);
  assert.ok(edit.duration - question.words.at(-1)!.end >= 1.1);
  assert.equal(plan.ui.viewerQuestionRows.join(" ").toLowerCase(), question.text.toLowerCase());
  for (const [i, word] of question.words.entries()) {
    assert.equal(audio.find((a) => a.id === "viewer-question-word-" + i)!.start, word.start);
  }
});
