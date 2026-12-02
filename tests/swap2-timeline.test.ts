import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Plan } from "../src/paid/types";
import { landing } from "../src/swap2/world";

const base = "episodes/billionaire-body-swap-2";
const read = <T>(file: string): T =>
  JSON.parse(readFileSync(`${base}/${file}`, "utf8")) as T;
const plan = read<Plan>("timeline.json");

test("sequel speech and captions retain every word with room for each reply", () => {
  const phrases = read<{ text: string; start: number; end: number }[]>(
    "caption-phrases.json",
  );
  assert.equal(plan.lines.flatMap((l) => l.words).length, 71);
  assert.ok(plan.duration >= 30 && plan.duration <= 45);
  for (const [i, line] of plan.lines.entries()) {
    assert.equal(line.words.map((w) => w.text).join(" "), line.text);
    assert.ok(line.start <= line.words[0].start + 1e-6);
    assert.ok(line.end - line.words.at(-1)!.end >= 0.04);
    if (i) {
      assert.ok(line.start - plan.lines[i - 1].end >= 0.1);
      assert.ok(
        line.words[0].start - plan.lines[i - 1].words.at(-1)!.end >= 0.18,
      );
    }
    for (const word of line.words) {
      assert.ok(word.end > word.start);
      const frame = Math.ceil(word.start * plan.fps - 1e-5);
      const caption = phrases.find(
        (p) => frame / plan.fps >= p.start && frame / plan.fps < p.end,
      );
      assert.ok(caption, `${word.text} is missing at its first sampled frame`);
      const display =
        ({ five: "5", four: "4", thousand: "5000" } as Record<string, string>)[
          word.text.toLowerCase()
        ] ?? word.text;
      assert.ok(caption.text.endsWith(display), word.text);
      assert.ok(Math.abs(caption.start - word.start) <= 1 / plan.fps);
    }
  }
  const lastSpokenEnd = plan.lines.at(-1)!.words.at(-1)!.end;
  assert.ok(plan.duration - lastSpokenEnd >= 1);
  for (const p of phrases) {
    assert.ok(p.text.split(/\s+/).length <= 2);
    assert.ok(
      Math.ceil(p.end * plan.fps - 1e-5) > Math.ceil(p.start * plan.fps - 1e-5),
    );
  }
});

test("the sequel keeps both body voices from the first film", () => {
  const sequel = read<{ voices: Record<string, { voiceId: string }> }>(
    "plan.json",
  );
  for (const role of ["rich", "miko"]) {
    const original = JSON.parse(
      readFileSync(
        `episodes/billionaire-body-swap/voices/${role}-provenance.json`,
        "utf8",
      ),
    ) as { voiceId: string };
    assert.equal(sequel.voices[role].voiceId, original.voiceId);
  }
});

test("sequel shots cover every frame and each prop arrives with its impact sound", () => {
  const sounds = read<{ id: string; start: number }[]>("audio-events.json");
  for (let frame = 0; frame < plan.duration * plan.fps; frame++) {
    const t = frame / plan.fps;
    assert.equal(
      plan.shots.filter(
        (s) => t >= s.start - 1e-5 && t < s.start + s.duration - 1e-5,
      ).length,
      1,
      `uncovered or doubled frame ${frame}`,
    );
  }
  for (const [cue, effect] of [
    ["homeworkHit", "book-impact"],
    ["dishesHit", "plates-impact"],
    ["binsHit", "bin-impact"],
  ]) {
    assert.equal(sounds.find((s) => s.id === effect)!.start, plan.events[cue]);
    if (cue !== "binsHit") {
      assert.equal(landing(plan.events[cue], plan.events[cue]), 0);
      assert.equal(landing(plan.events[cue] + 0.3, plan.events[cue]), 0);
      assert.ok(landing(plan.events[cue] - 0.12, plan.events[cue]) > 0.1);
    }
  }
  for (let i = 0; i < 4; i++) {
    const at = plan.events.pocketHit + i * 0.07;
    assert.equal(
      sounds.find((s) => s.id === `pound-${i + 1}-impact`)!.start,
      at,
    );
    assert.equal(landing(at + 0.3, at), 0);
  }
  assert.ok(plan.events.house < plan.events.staff);
  assert.ok(plan.events.staff < plan.events.pocket);
  assert.ok(plan.events.pocket < plan.events.trade);
});
