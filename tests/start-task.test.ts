import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  e,
  edit,
  graphicsOpacity,
  pointerAt,
  sentenceAt,
  typedSentence,
  typingFrame,
  worldCamera,
} from "../src/start-task/motion";
import { episodeSchema } from "../src/engine/schema";
import episode from "../episodes/start-the-task/revisions/v2-before-editorial/episode.json";
import captions from "../episodes/start-the-task/revisions/v2-before-editorial/captions.json";
import transcript from "../episodes/start-the-task/revisions/v2-before-editorial/transcript-source.json";
import actions from "../episodes/start-the-task/revisions/v2-before-editorial/motion-audio-cues.json";
import animations from "../episodes/start-the-task/assets/miko-actions.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("the research explainer covers every portrait frame and changes the problem in the observed 4–8 second drop window", () => {
  const saved = episodeSchema.parse(episode);
  assert.equal(saved.fiction, false);
  assert.equal(saved.aspectRatio, "9:16");
  assert.equal(saved.fps, 60);
  assert.ok(e.starter >= 4 && e.starter < 8);
  assert.ok(e.starter < e.research);
  for (let f = 0; f < Math.round(saved.duration * saved.fps); f++) {
    const t: number = f / saved.fps;
    assert.equal(
      saved.scenes.filter(
        (s) => t + 1e-7 >= s.start && t < s.start + s.duration - 1e-7,
      ).length,
      1,
    );
    assert.ok(graphicsOpacity(t) >= 0 && graphicsOpacity(t) <= 1);
    assert.ok(worldCamera(t).position.every(Number.isFinite));
  }
});

test("all 71 recorded words remain in frame-sampled captions and the final word has a complete tail", () => {
  assert.equal(transcript.words.length, 71);
  const states = progressiveCaptionCues(captions, transcript.words);
  for (const w of transcript.words) {
    assert.ok(w.end > w.start);
    const at =
      (Math.ceil((Math.round(w.start * 1000) / 1000) * 60) / 60) * 1000;
    const state = states.find((c) => at >= c.startMs && at < c.endMs);
    assert.ok(
      state?.text.includes(w.text),
      `Missing caption for ${w.text} at ${at}`,
    );
  }
  assert.ok(transcript.words[0].text.includes("You've"));
  assert.ok(episode.duration - transcript.words.at(-1)!.end >= 0.85);
});

test("pointer feedback waits for folder contact and the animation finishes instead of cycling", () => {
  const before = pointerAt(e.open - 0.1),
    contact = pointerAt(e.open);
  assert.ok(before.y > contact.y);
  assert.equal(contact.x, 610);
  assert.equal(contact.y, 855);
  assert.equal(
    actions.find((a) => a.id === "pointer-contacts-folder")!.start,
    e.open,
  );
  assert.ok(e.file > e.open);
  assert.equal(typingFrame(e.typing), 0);
  assert.equal(typingFrame(e.typing + 1.2), 11);
  assert.equal(typingFrame(e.end), 11);
  assert.equal(sentenceAt(e.sentence + 1), typedSentence);
});

test("local native character frames retain headroom and all major story motions have saved sound cues", () => {
  for (const animation of Object.values(animations)) {
    assert.equal(animation.metadata.frameCount, 12);
    assert.deepEqual(animation.metadata.clipping, []);
    assert.ok(animation.metadata.minimumTopMargin > 10);
    assert.ok(existsSync("public/" + animation.file));
  }
  for (const name of [
    "cloth-across-desk",
    "coffee-landing",
    "starting-point-appears",
    "world-becomes-canvas",
    "task-focus-contracts",
    "folder-opens",
    "document-unfolds",
    "return-to-desk",
    "miko-types-one-sentence",
    "coffee-callback-2",
  ]) {
    assert.ok(
      actions.find((a) => a.id === name),
      name,
    );
  }
  assert.ok(e.returnDesk > edit.lines.next.end);
});
