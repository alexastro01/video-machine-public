import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import {
  bubbleAt,
  edit,
  emailPositionAt,
  finiteFrame,
  motionTiming,
  stageAt,
  tapFeedbackAt,
  visiblePhrase,
} from "../src/ok-motion/motion";
import episode from "../episodes/ok-message-motion/episode.json";
import captions from "../episodes/ok-message-motion/captions.json";
import transcript from "../episodes/ok-message-motion/transcript-source.json";
import edits from "../episodes/ok-message-motion/audio-edits.json";
import teenEdit from "../episodes/ok-message-motion-teen/edit.json";
import teenTranscript from "../episodes/ok-message-motion-teen/transcript-source.json";
import teenSounds from "../episodes/ok-message-motion-teen/audio-events.json";

test("the message travels along its displayed route and arrives outside the reader's face", () => {
  assert.deepEqual(emailPositionAt(0), { x: 390, y: 900 });
  assert.deepEqual(emailPositionAt(1), { x: 650, y: 1020 });
  let lastX = 390;
  for (let frame = 0; frame <= 60; frame++) {
    const p = emailPositionAt(frame / 60);
    assert.ok(p.x >= lastX && p.x <= 650);
    assert.ok(p.y >= 900 && p.y <= 1020);
    lastX = p.x;
  }
});

test("the finger lands before its ripple and the tap sound matches the spoken action", () => {
  const approach = teenEdit.events.finger,
    contact = approach + motionTiming.tapApproachSeconds,
    fingerWord = teenTranscript.words.find((w) => w.text === "finger."),
    tapSound = [...teenSounds].reverse().find((s) => s.id === "tap");
  assert.ok(fingerWord && tapSound);
  assert.ok(Math.abs(contact - fingerWord.start) < 0.001);
  assert.ok(Math.abs(contact - tapSound.start) < 0.001);
  for (let time = approach; time < contact; time += 1 / 60)
    assert.equal(tapFeedbackAt(time, approach).rippleOpacity, 0);
  assert.equal(tapFeedbackAt(contact, approach).travel, 1);
  assert.ok(tapFeedbackAt(contact + 0.01, approach).rippleOpacity > 0);
  assert.equal(tapFeedbackAt(contact + 0.5, approach).rippleOpacity, 0);
});

test("typed replies never split an emoji into an invalid character", () => {
  for (let frame = 0; frame <= 60; frame++) {
    const text = visiblePhrase("On my way 😂", frame / 60, 0, 0.5);
    assert.equal(
      new TextDecoder().decode(new TextEncoder().encode(text)),
      text,
    );
  }
});

test("the complete motion edit preserves every spoken word in caption order", () => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  assert.deepEqual(
    captions.flatMap((c) => c.text.split(/\s+/)).map(norm),
    transcript.words.map((w) => norm(w.text)),
  );
  for (let i = 1; i < edits.length; i++)
    assert.ok(edits[i].outputStart - edits[i - 1].outputEnd >= 0.075);
});

test("narrator cuts fall in measured pauses instead of approximate ASR onsets", () => {
  const alignment = JSON.parse(
    readFileSync(
      "episodes/ok-message-motion/alignment-adjustments.json",
      "utf8",
    ),
  ) as { silences: { start: number; end: number }[] };
  for (const cut of edits.filter((e) => e.line !== "imagined")) {
    for (const edge of [cut.sourceStart, cut.sourceEnd])
      assert.ok(
        alignment.silences.some(
          (s) => edge >= s.start - 0.002 && edge <= s.end + 0.002,
        ),
        `Speech-edge cut outside a recorded pause: ${cut.line}`,
      );
  }
  const source = JSON.parse(
    readFileSync(
      "episodes/ok-message-motion/transcript-corrected-mix.json",
      "utf8",
    ),
  ) as { words: { word: string }[] };
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  assert.deepEqual(
    source.words.map((w) => norm(w.word)),
    transcript.words.map((w) => norm(w.text)),
  );
});

test("motion graphics have a continuous portrait timeline and deterministic in-frame reply", () => {
  const e = episodeSchema.parse(episode);
  assert.equal(e.renderer, "remotion");
  assert.equal(e.aspectRatio, "9:16");
  assert.equal(e.fps, 60);
  assert.equal(e.duration * e.fps, Math.round(e.duration * e.fps));
  for (let i = 0; i < edit.shots.length; i++) {
    const s = edit.shots[i],
      next = edit.shots[i + 1];
    assert.ok(
      Math.abs(s.start + s.duration - (next?.start ?? edit.duration)) < 0.00001,
    );
    assert.equal(stageAt(s.start + 0.001), s.id);
  }
  for (let f = 0; f < e.duration * e.fps; f++) {
    const b = bubbleAt(f / e.fps);
    assert.ok(Object.values(b).every(Number.isFinite));
    assert.ok(
      b.x >= 40 && b.x + b.width <= 1040 && b.y >= 250 && b.y + b.height < 1400,
    );
  }
});

test("pixel actions retain source cadence and unusable generated hands stay excluded", () => {
  for (let f = 0; f < 6; f++) assert.equal(finiteFrame(f / 60, 0), 0);
  assert.equal(finiteFrame(0.1, 0), 1);
  assert.equal(finiteFrame(50, 0), 11);
  const poses = JSON.parse(
    readFileSync("episodes/ok-message-motion/assets/mia.json", "utf8"),
  );
  assert.equal(poses["typing-unused"].approvedForUse, false);
  for (const id of ["smile", "bite", "catch"])
    assert.equal(poses[id].approvedForUse, true);
});
