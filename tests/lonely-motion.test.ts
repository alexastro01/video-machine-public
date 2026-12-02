import test from "node:test";
import assert from "node:assert/strict";
import { episodeSchema } from "../src/engine/schema";
import {
  e,
  edit,
  bubbleAt,
  gapAmount,
  pointerAt,
  tapAt,
  honestTextAt,
  replyTextAt,
  hookAt,
} from "../src/lonely/motion";
import episode from "../episodes/lonely-around-people/episode.json";
import plan from "../episodes/lonely-around-people/plan.json";
import captions from "../episodes/lonely-around-people/captions.json";
import transcript from "../episodes/lonely-around-people/transcript-source.json";
import cuts from "../episodes/lonely-around-people/audio-edits.json";
import alignment from "../episodes/lonely-around-people/alignment.json";
import sounds from "../episodes/lonely-around-people/audio-events.json";
import movements from "../episodes/lonely-around-people/motion-audio-cues.json";
import musicReview from "../episodes/lonely-around-people/music-review.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("caption prefixes wait for the next word, including the pause after Honestly", () => {
  const states = progressiveCaptionCues(captions, transcript.words);
  const honest = edit.lines.honest.words;
  const during = states.find(
    (c) =>
      honest[0].start * 1000 + 100 >= c.startMs &&
      honest[0].start * 1000 + 100 < c.endMs,
  );
  assert.equal(during?.text, "Honestly?");
  for (const word of transcript.words) {
    const frame = Math.ceil(word.start * 60);
    const text = states.find(
      (c) => (frame / 60) * 1000 >= c.startMs && (frame / 60) * 1000 < c.endMs,
    )?.text;
    assert.ok(
      text?.includes(word.text),
      `Word lost to frame sampling: ${word.text}`,
    );
  }
});

test("the same message has a continuous bounded path through the explanation and send", () => {
  let previous = bubbleAt(0);
  for (let frame = 0; frame < Math.round(edit.duration * 60); frame++) {
    const b = bubbleAt(frame / 60);
    assert.ok(Object.values(b).every(Number.isFinite));
    assert.ok(
      b.x >= 60 && b.x + b.w <= 1020 && b.y >= 200 && b.y + b.h + b.tail < 1400,
    );
    assert.ok(b.w > 0 && b.h > 0 && b.r >= 0 && b.r <= b.h / 2 + 0.001);
    for (const key of ["x", "y", "w", "h"] as const)
      assert.ok(Math.abs(b[key] - previous[key]) < 65);
    previous = b;
  }
  assert.equal(gapAmount(e.gapWord - 0.01), 0);
  assert.ok(gapAmount(e.gapWord + 0.4) > 0.99);
  assert.equal(gapAmount(e.honest), 0);
});
test("the pointer reaches send before feedback and the friend replies after message arrival", () => {
  assert.deepEqual(
    { x: pointerAt(e.send).x, y: pointerAt(e.send).y },
    { x: 940, y: 900 },
  );
  assert.equal(tapAt(e.send - 0.001).opacity, 0);
  assert.ok(tapAt(e.send + 0.02).opacity > 0);
  const click = sounds.find((s) => s.id === "tap");
  assert.ok(click);
  assert.equal(click.start, e.send);
  assert.ok(e.sent <= edit.lines.snacks.words[0].start);
  assert.equal(honestTextAt(e.honest - 0.1), "");
  assert.equal(replyTextAt(e.snacks - 0.1), "");
});
test("all intended words appear in captions, with complete recorded word edges and speaker handoffs", () => {
  const n = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const expected = plan.lines.flatMap((l) => l.text.split(/\s+/)).map(n);
  assert.equal(expected.length, 75);
  assert.deepEqual(
    transcript.words.map((w) => n(w.text)),
    expected,
  );
  assert.deepEqual(
    captions.flatMap((c) => c.text.split(/\s+/)).map(n),
    expected,
  );
  assert.ok(transcript.words.every((w) => w.end > w.start));
  for (let i = 0; i < cuts.length; i++) {
    const c = cuts[i];
    if (i) assert.ok(c.outputStart - cuts[i - 1].outputEnd >= 0.075);
    if (c.line === "snacks" || c.line === "hook") continue;
    const edges = [c.sourceStart, c.sourceEnd];
    if (c.sourceStart === 0) edges.shift();
    if (c.line === "payoff") edges.pop();
    for (const edge of edges)
      assert.ok(
        alignment.silences.some(
          (s) => edge >= s.start - 0.002 && edge <= s.end + 0.002,
        ),
        `Cut outside recorded pause: ${c.line}`,
      );
  }
});
test("the hook replaces one word at a time and reserves its shake for ALONE", () => {
  assert.deepEqual(
    edit.lines.hook.words.map((w) => hookAt(w.start + 0.001).word),
    ["WHY", "DO", "YOU", "FEEL", "ALONE"],
  );
  assert.equal(hookAt(0).word, "WHY");
  assert.equal(hookAt(e.alone - 0.001).dark, 0);
  assert.equal(hookAt(e.alone + 0.001).dark, 1);
  assert.equal(hookAt(e.alone - 0.001).shakeX, 0);
  assert.ok(Math.abs(hookAt(e.alone + 0.04).shakeX) > 1);
  assert.equal(hookAt(e.alone + 0.4).shakeX, 0);
  assert.equal(hookAt(e.included + 0.5).opacity, 0);
  assert.equal(hookAt(e.included + 0.5).dark, 0);
});
test("every authored moving action has its timed sound and the music bed never drops out", () => {
  for (const cue of movements) {
    const sound = sounds.find((s) => s.movement === cue.id);
    assert.ok(sound, `Silent movement: ${cue.id}`);
    assert.ok(Math.abs(sound.start - cue.start) < 1 / 60);
    assert.ok(sound.duration > 0);
  }
  assert.equal(musicReview.continuous, true);
  assert.equal(musicReview.gainAutomation, "none");
  assert.equal(musicReview.duration, edit.duration);
  assert.ok(musicReview.minimumHalfSecondRms > 0.002);
});
test("the portrait master has no uncovered scene interval", () => {
  const x = episodeSchema.parse(episode);
  assert.equal(x.fps, 60);
  assert.equal(x.aspectRatio, "9:16");
  assert.equal(edit.shots[0].start, 0);
  for (let i = 0; i < edit.shots.length; i++)
    assert.ok(
      Math.abs(
        edit.shots[i].start +
          edit.shots[i].duration -
          (edit.shots[i + 1]?.start ?? edit.duration),
      ) < 1e-7,
    );
});
