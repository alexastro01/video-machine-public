import test from "node:test";
import assert from "node:assert/strict";
import {
  e,
  edit,
  panelAt,
  contactAt,
  planeAt,
  endingAt,
} from "../src/profile-checks/motion";
import episode from "../episodes/profile-checks/episode.json";
import captions from "../episodes/profile-checks/captions.json";
import transcript from "../episodes/profile-checks/transcript-source.json";
import cuts from "../episodes/profile-checks/audio-edits.json";
import alignment from "../episodes/profile-checks/alignment.json";
import sounds from "../episodes/profile-checks/audio-events.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("profile story discloses the consequence before 6.5 seconds and gives the reciprocal count reading time", () => {
  assert.equal(episode.aspectRatio, "9:16");
  assert.equal(episode.fps, 60);
  assert.ok(e.notice < 6.5);
  assert.ok(e.disclose < 2);
  assert.ok(e.mutual - e.number > 1.5);
  assert.ok(e.loop - edit.lines.payoff.words.at(-1)!.end > 0.18);
  assert.equal(edit.lines.count.words.at(-1)!.text, "88.");
  assert.equal(edit.lines.reveal.words.at(-2)!.text, "93");
});
test("the ending completes its pose and card return before a settled final hold", () => {
  const lastTime = edit.duration - 1 / edit.fps;
  const last = panelAt(lastTime);
  let previous = endingAt(e.loop);
  for (
    let frame = Math.ceil(e.loop * edit.fps);
    frame <= lastTime * edit.fps;
    frame++
  ) {
    const t = frame / edit.fps;
    const state = endingAt(t);
    for (const key of [
      "return",
      "outgoing",
      "incoming",
      "character",
    ] as const) {
      assert.ok(state[key] >= previous[key]);
      assert.ok(state[key] - previous[key] < 0.09);
    }
    if (t >= edit.duration - 0.25) {
      assert.deepEqual(state, {
        return: 1,
        outgoing: 1,
        incoming: 1,
        character: 1,
      });
      const panel = panelAt(t);
      for (const key of ["x", "y", "w", "h", "r"] as const)
        assert.ok(Math.abs(panel[key] - last[key]) < 0.001);
    }
    previous = state;
  }
});
test("the shared card remains within the phone composition and returns to its opening bounds", () => {
  let previous = panelAt(0);
  for (let frame = 0; frame < Math.round(edit.duration * 60); frame++) {
    const p = panelAt(frame / 60);
    assert.ok(p.x >= 60 && p.x + p.w <= 1020 && p.y >= 250 && p.y + p.h < 1100);
    assert.ok(p.w > 0 && p.h > 0 && p.r <= Math.min(p.w, p.h) / 2);
    for (const key of ["x", "y", "w", "h"] as const)
      assert.ok(Math.abs(p[key] - previous[key]) < 65);
    previous = p;
  }
  const last = panelAt(edit.duration - 1 / 60),
    first = panelAt(0);
  for (const key of ["x", "y", "w", "h", "r"] as const)
    assert.ok(Math.abs(last[key] - first[key]) < 0.001);
  for (const t of [e.plane, e.plane + 0.58]) {
    const p = planeAt(t);
    assert.ok(p.x >= 100 && p.x <= 800 && p.y >= 100 && p.y <= 350);
  }
});
test("click feedback starts at contact and the closing sound uses the same contact time", () => {
  const before = contactAt(e.closePress - 0.001, e.closePress, 900, 424);
  const at = contactAt(e.closePress, e.closePress, 900, 424);
  assert.equal(before.rippleOpacity, 0);
  assert.equal(at.x, 900);
  assert.equal(at.y, 424);
  assert.equal(at.rippleOpacity, 1);
  const click = sounds.find((s) => s.movement === "close-contact");
  assert.ok(click);
  assert.equal(click.start, e.closePress);
});
test("every word survives frame-sampled captions and all speech edits stay in recorded quiet gaps", () => {
  assert.equal(transcript.words.length, 49);
  const states = progressiveCaptionCues(captions, transcript.words);
  for (const word of transcript.words) {
    const ms =
      (Math.ceil((Math.round(word.start * 1000) / 1000) * 60) / 60) * 1000;
    const state = states.find((c) => ms >= c.startMs && ms < c.endMs);
    assert.ok(
      state?.text.includes(word.text),
      `Missing or early word: ${word.text}`,
    );
  }
  for (const cut of cuts) {
    for (const edge of [cut.sourceStart, cut.sourceEnd]) {
      assert.ok(
        alignment.silences.some(
          (s) => edge >= s.start - 0.002 && edge <= s.end + 0.002,
        ),
        `Cut through active sound: ${cut.line}`,
      );
    }
  }
});
