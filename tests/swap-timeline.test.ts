import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Plan } from "../src/paid/types";
import { nativeFrame } from "../src/swap/state";

const plan = JSON.parse(
  readFileSync("episodes/billionaire-body-swap/timeline.json", "utf8"),
) as Plan;

test("the swap delivers its three rewards within seven seconds, with no timeline holes", () => {
  for (const id of ["cars", "jet", "money", "yours"]) {
    const line = plan.lines.find((l) => l.id === id)!;
    assert.ok(line.end <= 7, `${id} must finish in the fast opening`);
  }
  for (let i = 1; i < plan.shots.length; i++) {
    const previous = plan.shots[i - 1];
    assert.ok(
      Math.abs(previous.start + previous.duration - plan.shots[i].start) < 1e-6,
    );
  }
  const final = plan.shots.at(-1)!;
  assert.ok(Math.abs(final.start + final.duration - plan.duration) < 1e-6);
  const phrases = JSON.parse(
    readFileSync("episodes/billionaire-body-swap/caption-phrases.json", "utf8"),
  ) as { text: string; start: number; end: number }[];
  for (const text of ["His cars.", "His jet.", "His money.", "All yours."]) {
    const phrase = phrases.find((p) => p.text === text)!;
    assert.ok(
      phrase.end - phrase.start >= 0.5,
      text + " needs a readable hold",
    );
  }
});

test("dialogue edits preserve measured word tails and room for each reply", () => {
  for (const line of plan.lines) {
    assert.ok(line.words[0].start >= line.start - 1e-5);
    assert.ok(
      line.words.at(-1)!.end < line.end,
      line.id + " needs a quiet tail",
    );
  }
  const dialogue = plan.lines.filter((l) => l.start >= 7);
  for (let i = 1; i < dialogue.length; i++) {
    assert.ok(dialogue[i].start - dialogue[i - 1].end >= 0.19);
  }
  assert.equal(plan.lines.find((l) => l.id === "hand")!.speaker, "rich");
  assert.equal(plan.lines.find((l) => l.id === "pancakes")!.speaker, "miko");
});

test("native character actions settle on their final frame without cycling or seek state", () => {
  assert.equal(nativeFrame(-1, 1.6, 16), 0);
  assert.equal(nativeFrame(0.8, 1.6, 16), 8);
  assert.equal(nativeFrame(1.6, 1.6, 16), 15);
  assert.equal(nativeFrame(30, 1.6, 16), 15);
  const times = [0, 0.2, 0.8, 1.5, 2.5];
  const forward = times.map((t) => nativeFrame(t, 1.6, 16));
  times
    .slice()
    .reverse()
    .forEach((t) => nativeFrame(t, 1.6, 16));
  assert.deepEqual(
    times.map((t) => nativeFrame(t, 1.6, 16)),
    forward,
  );
});
