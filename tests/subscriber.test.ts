import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  edit,
  e,
  ui,
  roles,
  quotaAt,
  assistantLayoutAt,
  interactions,
  pointerAt,
  nodFrameAt,
  cvTitleAt,
  appBodyOpacityAt,
} from "../src/subscriber/motion";
import captions from "../episodes/full-stack-subscriber/captions.json";
import transcript from "../episodes/full-stack-subscriber/transcript-source.json";
import spec from "../episodes/full-stack-subscriber/dialogue.json";
import sounds from "../episodes/full-stack-subscriber/audio-events.json";
import master from "../episodes/full-stack-subscriber/audio-master.json";
import voices from "../episodes/full-stack-subscriber/voice-provenance.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";

test("three failed assistants lead into a new attempt before seven seconds", () => {
  assert.ok(e.limit_opus < e.ask_astra && e.limit_astra < e.ask_gemini);
  assert.ok(e.limit_gemini < 6 && e.clock < 7);
  assert.ok(edit.duration >= 35 && edit.duration <= 40);
  assert.equal(ui.appError, "Login is broken");
  assert.equal(appBodyOpacityAt(e.paid + 0.35), 0);
  assert.equal(appBodyOpacityAt(e.dashboardCount + 0.5), 0);
  assert.equal(appBodyOpacityAt(e.broken + 0.3), 1);
  for (const role of roles) {
    assert.equal(quotaAt(role, e.clock), 0);
    assert.ok(quotaAt(role, e.paid + 0.35) > 0.98);
    assert.equal(quotaAt(role, e.limit_again + 0.2), 0);
  }
});

test("every assistant keeps complete hair and horizontal bounds through the close-up", () => {
  for (let frame = 0; frame < Math.round(edit.duration * 60); frame++) {
    const t = frame / 60,
      layout = assistantLayoutAt(t),
      actor = edit.actors[layout.id];
    assert.ok(
      layout.top + actor.bounds[1] * layout.scale >= 16,
      `hair at ${frame}`,
    );
    assert.ok(
      layout.left + actor.bounds[0] * layout.scale >= 16,
      `left at ${frame}`,
    );
    assert.ok(
      layout.left + actor.bounds[2] * layout.scale <= layout.width - 16,
      `right at ${frame}`,
    );
    for (const role of roles)
      assert.ok(quotaAt(role, t) >= 0 && quotaAt(role, t) <= 1);
  }
});

test("all 76 spoken words have timed captions and complete speaker handoffs", () => {
  assert.equal(transcript.words.length, 76);
  const cues = progressiveCaptionCues(captions, transcript.words);
  for (const w of transcript.words) {
    const at =
      (Math.ceil((Math.round(w.start * 1000) / 1000) * 60) / 60) * 1000;
    const cue = cues.find((c) => at >= c.startMs && at < c.endMs);
    const text =
      spec.captionReplacements[
        w.text as keyof typeof spec.captionReplacements
      ] ?? w.text;
    assert.ok(cue?.text.includes(text), w.text);
  }
  for (let i = 0; i < edit.lines.length - 1; i++) {
    assert.ok(edit.lines[i + 1].start > edit.lines[i].end);
    assert.ok(
      edit.lines[i + 1].words[0].start - edit.lines[i].words.at(-1)!.end >=
        0.0999,
    );
  }
});

test("the subscriber title waits for the spoken developer title, then one nod finishes", () => {
  assert.equal(ui.cvBefore, "DEVELOPER");
  assert.equal(ui.cvAfter, "SUBSCRIBER");
  assert.ok(e.morph > edit.lines.at(-1)!.words.at(-1)!.end);
  assert.equal(cvTitleAt(e.cvDeveloper).after, 0);
  assert.equal(cvTitleAt(e.morph + 0.65).after, 1);
  assert.ok(edit.duration - e.nodEnd > 0.8);
  assert.equal(nodFrameAt(e.nodStart), "alex-cv-neutral");
  assert.equal(nodFrameAt(e.nodDown + 0.02), "alex-cv-nod");
  assert.equal(nodFrameAt(e.nodEnd), "alex-cv-neutral");
});

test("pointer contacts, sound cues, local assets and clean headroom agree", () => {
  for (const contact of interactions) {
    const p = pointerAt(contact.at);
    assert.ok(Math.hypot(p.x - contact.x, p.y - contact.y) < 0.001, contact.id);
  }
  for (const [id, at] of [
    ["clock-toggle", e.clockMove],
    ["trial-submit", e.trialSubmit],
    ["title-morph", e.morph],
  ] as const)
    assert.equal(sounds.find((s) => s.id === id)!.start, at);
  assert.ok(master.maximumLinearWaveformError <= master.quantizationTolerance);
  assert.ok(master.constantMusicGain);
  assert.ok(existsSync("public/" + edit.audioMaster));
  for (const a of Object.values(edit.actors))
    assert.ok(existsSync("public/" + a.url));
  assert.equal(voices.voices.opus.voiceId, "b8JMPeNuVrqqWExQc8e9");
  assert.equal(voices.voices.astra.approvedFutureDefault, false);
  assert.equal(voices.voices.gemini.approvedFutureDefault, false);
});
