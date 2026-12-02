import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  castAt,
  codeAt,
  codeOpacity,
  comparisonStart,
  cursorAt,
  diffOpacity,
  e,
  edit,
  filePoseAt,
  placedBounds,
  roles,
  speakerFocusAt,
  type Speaker,
  ui,
  wideAt,
} from "../src/review-loop/motion";
import captions from "../episodes/ai-review-loop/captions.json";
import transcript from "../episodes/ai-review-loop/transcript-source.json";
import sounds from "../episodes/ai-review-loop/audio-events.json";
import master from "../episodes/ai-review-loop/audio-master.json";
import v3 from "../episodes/ai-review-loop/versions/v3/episodes/ai-review-loop/dialogue.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("the same working price survives both reviews and the question precedes the verdict", () => {
  assert.equal(ui.output, "£" + Number(ui.input).toFixed(2));
  assert.equal(codeAt(0).current.state, "original");
  assert.equal(codeAt(e.opusEdit + 0.3).current.state, "simplified");
  assert.equal(codeAt(e.geminiEdit + 0.3).current.state, "architecture");
  assert.equal(codeAt(e.astraEdit + 0.3).current.state, "original");
  assert.equal(codeAt(e.compare).current.state, "original");
  assert.equal(ui.zero, "0");
  assert.equal(
    edit.lines[0].text,
    "Opus, can you help me review Astra's code?",
  );
  const restored = (line: { id: string }) =>
    !["hook", "compare"].includes(line.id);
  assert.deepEqual(
    edit.lines.filter(restored).map(({ speaker, text }) => [speaker, text]),
    v3.lines.filter(restored).map(({ speaker, text }) => [speaker, text]),
  );
  const gemini = edit.lines.find((l) => l.id === "gemini_first")!;
  assert.equal(e.glance, gemini.words[1].start);
  assert.ok(e.gemini_request < gemini.start);
  const question = edit.lines.find((l) => l.id === "compare")!;
  assert.equal(question.text, "Any change?");
  assert.equal(edit.lines.at(-1)!.text, "Much cleaner.");
  assert.ok(
    e.diffReveal > question.words.at(-1)!.end && e.diffReveal < e.hours,
  );
  assert.ok(edit.duration >= 21 && edit.duration <= 23);
});

test("the visible speaker holds the light through every word and hands it over between lines", () => {
  for (const line of edit.lines) {
    const speaker = line.speaker as Speaker;
    for (const word of line.words) {
      for (const t of [
        word.start,
        (word.start + word.end) / 2,
        word.end - 0.002,
      ]) {
        const levels = speakerFocusAt(t);
        assert.ok(
          castAt(t).some((p) => p.speaker === speaker),
          line.id,
        );
        assert.ok(levels[speaker] > 0.94, line.id);
        assert.ok(
          Object.entries(levels).every(
            ([id, level]) => id === speaker || level < 0.12,
          ),
          line.id,
        );
      }
    }
  }
  for (const t of [e.diffReveal, e.diffReveal + 0.2]) {
    assert.ok(Object.values(speakerFocusAt(t)).every((v) => v === 0));
  }
  assert.equal(speakerFocusAt(edit.duration - 1 / 60).opus, 1);
});

test("Astra's file opens continuously into the comparison with exclusive text layers", () => {
  const last = e.fastHandoffs.at(-1)!;
  assert.deepEqual(filePoseAt(comparisonStart), filePoseAt(last.contact + 0.1));
  for (let f = 0; f < edit.duration * 60; f++) {
    const t = f / 60;
    assert.ok(
      codeOpacity(t) === 0 || diffOpacity(t) === 0,
      "overlapping layouts at " + t,
    );
    if (t >= e.compare + 0.22) {
      assert.equal(codeOpacity(t), 0);
      assert.equal(diffOpacity(t), 1);
    }
  }
  assert.deepEqual(filePoseAt(e.compare + 0.23), {
    x: 540,
    top: 118,
    w: 946,
    h: 594,
    angle: 0,
    compact: 0,
  });
});

test("the file and actors stay inside the portrait at every frame", () => {
  for (let f = 0; f < Math.round(edit.duration * 60); f++) {
    const t = f / 60,
      paper = filePoseAt(t),
      angle = (paper.angle * Math.PI) / 180;
    const halfWidth =
      (Math.abs(Math.cos(angle)) * paper.w +
        Math.abs(Math.sin(angle)) * paper.h) /
      2;
    assert.ok(
      paper.x - halfWidth >= 10 && paper.x + halfWidth <= 1070,
      "file at " + t,
    );
    for (const p of castAt(t)) {
      const b = placedBounds(p);
      assert.ok(b.left >= 15 && b.right <= 1065, p.id);
      assert.ok(b.top >= 650 && p.foot <= 1500, p.id);
      if (t < e.loopStart - 0.12 || t >= e.compare + 0.22)
        assert.ok(
          paper.top + paper.h + 16 < b.top,
          "card covers " + p.id + " at " + t,
        );
    }
  }
  assert.ok(castAt(e.again + 0.3).some((p) => p.id.startsWith("alex-")));
  assert.ok(wideAt(e.loopStart));
  assert.equal(castAt(e.loopStart).length, 3);
  const before = castAt(e.glance).find((p) => p.id === "alex-coffee")!;
  const after = castAt(e.glance + 0.35).find((p) => p.id === "alex-coffee")!;
  assert.ok(after.gaze - before.gaze > 0.9);
  const hover = cursorAt(e.hoverOver + 0.25),
    away = cursorAt(e.hoverLeave + 0.45);
  assert.ok(
    hover.hover > 0.99 && hover.x > 728 && hover.y >= 111 && hover.y <= 175,
  );
  assert.ok(away.x < 680 && away.hover < 0.01);
});

test("captions cover the selected performances and the ending keeps its short hold", () => {
  assert.deepEqual(
    transcript.words.map((w) => w.text),
    edit.lines.flatMap((l) => l.text.split(" ")),
  );
  const cues = progressiveCaptionCues(captions, transcript.words);
  for (const w of transcript.words) {
    const ms =
      (Math.ceil((Math.round(w.start * 1000) * 60) / 1000) / 60) * 1000;
    assert.ok(
      cues.some(
        (c) =>
          ms >= c.startMs &&
          ms < c.endMs &&
          c.text.includes(w.text === "three" ? "3" : w.text),
      ),
      w.text,
    );
  }
  for (let i = 1; i < edit.lines.length; i++)
    assert.ok(edit.lines[i].start - edit.lines[i - 1].end >= 0.099);
  const hold = edit.duration - edit.lines.at(-1)!.words.at(-1)!.end;
  assert.ok(hold >= 0.25 && hold <= 0.4);
});

test("the three accelerating passes begin on the spoken verbs and sound at contact", () => {
  assert.equal(e.fastHandoffs.length, 3);
  e.fastHandoffs.forEach((h, i) => {
    const line = edit.lines.find(
      (l) => l.id === ["simplify", "rebuild", "restart"][i],
    )!;
    assert.equal(h.role, roles[i]);
    assert.equal(h.at, line.words[0].start);
    assert.equal(sounds.find((s) => s.id === "fast-pass-" + i)!.start, h.at);
    assert.equal(
      sounds.find((s) => s.id === "fast-contact-" + i)!.start,
      h.contact,
    );
    assert.ok(h.contact < line.end);
    if (i) assert.ok(h.duration < e.fastHandoffs[i - 1].duration);
  });
  assert.equal(
    sounds.find((s) => s.id === "zero-changes")!.start,
    e.diffReveal,
  );
  assert.ok(master.maximumLinearWaveformError <= master.quantizationTolerance);
  assert.equal(master.constantMusicGain, true);
  assert.ok(existsSync("public/" + edit.audioMaster));
});
