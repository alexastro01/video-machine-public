import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  actorAt,
  cupAt,
  documentAt,
  e,
  edit,
  graphicsMix,
  sentence,
} from "../src/start-task/v3-motion";
import episode from "../episodes/start-the-task/episode.json";
import captions from "../episodes/start-the-task/captions.json";
import transcript from "../episodes/start-the-task/transcript-source.json";
import actions from "../episodes/start-the-task/motion-audio-cues.json";
import layout from "../episodes/start-the-task/assets/miko-v3-layout.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("V3 demonstrates the advice before the research and preserves every completed word through the payoff", () => {
  assert.equal(edit.revision, 3);
  assert.ok(e.contact < 8);
  assert.ok(e.contact < e.type && e.sentenceDone < e.research);
  let previous = "";
  for (let f = 0; f < Math.round(edit.duration * edit.fps); f++) {
    const doc = documentAt(f / edit.fps);
    assert.ok(doc.first.startsWith(previous), `Work was erased on frame ${f}`);
    previous = doc.first;
    if (f / edit.fps > e.sentenceDone) assert.equal(doc.first, sentence);
  }
  const last = documentAt(edit.duration - 1 / edit.fps);
  assert.equal(last.words, 12);
  assert.ok(last.next.length > 0);
});

test("the one seated actor follows a continuous path and the three cups exist before the callback", () => {
  let previous = actorAt(0);
  for (let f = 1; f < Math.round(edit.duration * edit.fps); f++) {
    const t = f / edit.fps,
      actor = actorAt(t);
    assert.equal(actor.pose, "seated");
    assert.ok(Math.abs(actor.x - previous.x) < 40);
    assert.ok(Math.abs(actor.foot - previous.foot) < 40);
    assert.ok(Math.abs(actor.height - previous.height) < 40);
    assert.ok(actor.foot - actor.height > 0 && actor.foot < 1830);
    const scale = actor.height / layout.commonCrop.height;
    const left =
      actor.x - (layout.horizontalPivot - layout.commonCrop.x) * scale;
    assert.ok(left > 16, `The seated actor leaves the safe frame at ${t}s`);
    assert.ok(left + layout.commonCrop.width * scale < 1055);
    assert.ok(graphicsMix(t) >= 0 && graphicsMix(t) <= 1);
    previous = actor;
  }
  assert.ok(cupAt(0, 2).y > cupAt(1 / 60, 2).y);
  for (let i = 0; i < 3; i++) {
    assert.equal(cupAt(1, i).x, cupAt(edit.duration - 0.1, i).x);
    assert.equal(cupAt(1, i).y, cupAt(edit.duration - 0.1, i).y);
  }
  for (const a of [layout.reaction, layout.typing]) {
    assert.deepEqual(a.metadata.clipping, []);
    for (const c of a.metadata.cells) {
      assert.ok(c.top >= layout.commonCrop.y);
      assert.ok(c.bottom < layout.commonCrop.y + layout.commonCrop.height);
    }
  }
});

test("V3 captions follow all 43 selected-take words, leave the final syllable intact, and keep the chosen song", () => {
  assert.equal(transcript.sourceTake, 2);
  assert.equal(transcript.words.length, 43);
  const states = progressiveCaptionCues(captions, transcript.words);
  for (const w of transcript.words) {
    const t = (Math.ceil((Math.round(w.start * 1000) / 1000) * 60) / 60) * 1000;
    const caption = states.find((c) => t >= c.startMs && t < c.endMs);
    assert.ok(caption?.text.includes(w.text), `Missing ${w.text} at ${t}ms`);
    assert.ok(w.end > w.start);
  }
  assert.ok(episode.duration - transcript.words.at(-1)!.end > 0.75);
  for (const [id, time] of [
    ["third-cup-contact", e.cupImpact],
    ["pointer-contacts", e.contact],
    ["folder-opens-at-contact", e.contact + 0.04],
    ["actual-first-work", e.sentenceDone],
  ] as const)
    assert.equal(actions.find((a) => a.id === id)!.start, time);
  const music = JSON.parse(
    readFileSync("episodes/start-the-task/music-review.json", "utf8"),
  );
  assert.equal(music.sameSongAndFixedLevelAsV2, true);
  assert.ok(music.source.endsWith("music-v2-takes/take-1.mp3"));
});
