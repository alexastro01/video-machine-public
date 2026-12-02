import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  edit,
  e,
  ui,
  countAt,
  buttonAt,
  phaseAt,
  actorPoseAt,
  opusLayoutAt,
} from "../src/ai-typo/motion";
import captions from "../episodes/ai-typo/captions.json";
import transcript from "../episodes/ai-typo/transcript-source.json";
import audio from "../episodes/ai-typo/audio-events.json";
import spec from "../episodes/ai-typo/dialogue.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("the tiny request escalates visibly before the first seven seconds", () => {
  assert.equal(ui.modelName, "Opus 5.5");
  assert.ok(e.opusArrival < 2);
  assert.ok(e.counter12 < 5 && e.componentMove < 9);
  assert.equal(countAt(e.counter12 + 0.6), 12);
  assert.equal(countAt(e.counter34 + 0.6), 34);
  assert.equal(countAt(e.counter87 + 0.6), 87);
  let last = 0;
  for (let f = 0; f < edit.duration * 60; f++) {
    const n = countAt(f / 60);
    assert.ok(n >= last && n <= 87);
    last = n;
  }
});
test("the final typo is retained and its reveal has time to settle", () => {
  assert.equal(ui.typo, "Sing in");
  assert.equal(ui.correct, "Sign in");
  assert.equal(buttonAt(0).text, buttonAt(edit.duration).text);
  assert.equal(buttonAt(e.preview + 0.3).opacity, 0);
  assert.ok(e.typoReveal > e.payoff);
  assert.ok(edit.duration - (e.typoReveal + 0.46) > 1.5);
  assert.equal(actorPoseAt(edit.duration).alex, "alex-frustrated");
  for (let f = 0; f < edit.duration * 60; f++) {
    const b = buttonAt(f / 60);
    assert.ok(
      b.x >= 0 && b.y >= 0 && b.x + b.width <= 920 && b.y + b.height <= 550,
    );
  }
});
test("every spoken word has a caption at its quantized onset and speakers finish", () => {
  assert.equal(transcript.words.length, 82);
  const cues = progressiveCaptionCues(captions, transcript.words);
  for (const w of transcript.words) {
    const at =
      (Math.ceil((Math.round(w.start * 1000) / 1000) * 60) / 60) * 1000;
    const c = cues.find((c) => at >= c.startMs && at < c.endMs);
    const replacement =
      spec.captionReplacements[
        w.text as keyof typeof spec.captionReplacements
      ] ?? w.text;
    assert.ok(c?.text.includes(replacement), w.text);
  }
  for (let i = 0; i < edit.lines.length - 1; i++)
    assert.ok(
      edit.lines[i + 1].words[0].start - edit.lines[i].words.at(-1)!.end >= 0.2,
      edit.lines[i].id,
    );
  assert.equal(edit.lines.at(-1)!.text, "It still says sing in.");
});
test("frames and physical sound contacts cover the complete edit", () => {
  for (const a of Object.values(edit.actors)) {
    assert.ok(existsSync("public/" + a.url));
    assert.ok(
      a.bounds[0] > 10 &&
        a.bounds[1] > 10 &&
        a.bounds[2] < a.width - 10 &&
        a.bounds[3] < a.height - 10,
    );
  }
  for (let f = 0; f < Math.round(edit.duration * 60); f++)
    assert.ok(phaseAt(f / 60));
  for (const [id, at] of [
    ["request-send", e.send],
    ["letter-transpose", e.letterMove + 0.5],
    ["unchanged-typo-reveal", e.typoReveal],
  ] as const)
    assert.equal(audio.find((a) => a.id === id)!.start, at);
});

test("Opus keeps her complete head inside the assistant panel throughout both zooms", () => {
  for (let frame = 0; frame < Math.round(edit.duration * 60); frame++) {
    const layout = opusLayoutAt(frame / 60);
    const actor = edit.actors[layout.id];
    const top = layout.top + actor.bounds[1] * layout.scale;
    const left = layout.left + actor.bounds[0] * layout.scale;
    const right = layout.left + actor.bounds[2] * layout.scale;
    assert.ok(top >= 24, `hair clipped at frame ${frame}: ${top}`);
    assert.ok(left >= 16, `left edge clipped at frame ${frame}: ${left}`);
    assert.ok(
      right <= layout.width - 16,
      `right edge clipped at frame ${frame}: ${right}`,
    );
  }
});
