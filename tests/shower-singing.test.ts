import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import {
  edit,
  events,
  features,
  plan,
  paths,
  pathPoint,
  reflectionEnergy,
  impactStrength,
  phaseAt,
  layoutAt,
  poseAt,
} from "../src/shower/motion";
import episode from "../episodes/shower-singing/episode.json";
import captions from "../episodes/shower-singing/captions.json";
import transcript from "../episodes/shower-singing/transcript-source.json";
import edits from "../episodes/shower-singing/audio-edits.json";
import alignment from "../episodes/shower-singing/alignment.json";
import demonstration from "../episodes/shower-singing/demonstration.json";
import poses from "../episodes/shower-singing/assets/miko.json";

test("the acoustic comparison uses one local performance and leaves a real audible tail", () => {
  const sha = createHash("sha256")
    .update(readFileSync(demonstration.source))
    .digest("hex");
  assert.equal(sha, demonstration.sourceSha256);
  const sourceLength = demonstration.sourceEnd - demonstration.sourceStart;
  assert.ok(
    Math.abs(sourceLength - (events.dryEnd - events.dryStart)) < 1 / 48000,
  );
  assert.ok(Math.abs(sourceLength - features.vocalDuration) < 1 / 48000);
  const tailStart = Math.ceil(
    (features.vocalDuration / features.plotDuration) * features.dry.length,
  );
  assert.ok(features.dry.slice(tailStart).every((x) => x === 0));
  assert.ok(features.wet.slice(tailStart).some((x) => x > 0.01));
  assert.ok(events.wetEnd < events.dryStart);
  assert.ok(events.dryEnd < events.reaction);
});

test("sound travels to bounded walls before reflecting with the correct direction", () => {
  const bounds = plan.graphics.roomBounds;
  for (const path of paths) {
    assert.deepEqual(path[0].from, plan.graphics.source);
    for (let i = 0; i < path.length; i++) {
      const segment = path[i];
      assert.ok(segment.length > 0);
      assert.ok(Math.abs(Math.hypot(segment.dx, segment.dy) - 1) < 1e-9);
      for (let d = 0; d < segment.length; d += 9) {
        const p = pathPoint(path, segment.start + d);
        assert.ok(p);
        assert.ok(p.x >= bounds.left - 1e-7 && p.x <= bounds.right + 1e-7);
        assert.ok(p.y >= bounds.top - 1e-7 && p.y <= bounds.bottom + 1e-7);
      }
      const next = path[i + 1];
      if (!next) continue;
      assert.deepEqual(next.from, segment.to);
      assert.equal(next.start, segment.start + segment.length);
      const sideHit =
        Math.abs(segment.to.x - bounds.left) < 1e-5 ||
        Math.abs(segment.to.x - bounds.right) < 1e-5;
      const topHit =
        Math.abs(segment.to.y - bounds.top) < 1e-5 ||
        Math.abs(segment.to.y - bounds.bottom) < 1e-5;
      assert.ok(sideHit || topHit);
      assert.equal(next.dx, sideHit ? -segment.dx : segment.dx);
      assert.equal(next.dy, topHit ? -segment.dy : segment.dy);
    }
    assert.equal(pathPoint(path, -1), null);
  }
  assert.equal(impactStrength(events.reflect - 1 / 60, events.reflect), 0);
  assert.ok(impactStrength(events.reflect + 1 / 60, events.reflect) > 0);
  assert.equal(impactStrength(events.reflect + 1, events.reflect), 0);
  for (let bounce = 1; bounce < 4; bounce++) {
    assert.ok(reflectionEnergy(bounce, 1) < reflectionEnergy(bounce, 0));
    assert.ok(reflectionEnergy(bounce + 1, 0) < reflectionEnergy(bounce, 0));
  }
});

test("captions retain every spoken word and speech cuts stay inside recorded pauses", () => {
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  assert.deepEqual(
    captions.flatMap((c) => c.text.split(/\s+/)).map(normalize),
    transcript.words.map((w) => normalize(w.text)),
  );
  assert.equal(transcript.words.length, 67);
  for (let i = 0; i < edits.length; i++) {
    const cut = edits[i];
    const edges = [cut.sourceStart, cut.sourceEnd];
    if (cut.sourceStart === 0) edges.shift();
    if (i === edits.length - 1) edges.pop();
    for (const edge of edges) {
      assert.ok(
        alignment.silences.some(
          (s) => edge >= s.start - 0.002 && edge <= s.end + 0.002,
        ),
        `Cut crosses recorded speech: ${cut.line}, ${edge}`,
      );
    }
    if (i > 0) assert.ok(cut.outputStart - edits[i - 1].outputEnd >= 0.075);
  }
});

test("the portrait edit stays continuous and the registered vocal poses do not jump", () => {
  const e = episodeSchema.parse(episode);
  assert.equal(e.aspectRatio, "9:16");
  assert.equal(e.fps, 60);
  assert.equal(Math.round(e.duration * e.fps), 1778);
  assert.equal(events.wetStart, 0);
  assert.ok(events.dryStart / 1.2 < 2);
  assert.ok(!transcript.words.some((w) => w.text === "Apparently,"));
  assert.ok(layoutAt(0.1).scale - layoutAt(0).scale > 0.008);
  assert.equal(poseAt(0), "sing");
  for (let i = 0; i < edit.shots.length; i++) {
    const shot = edit.shots[i];
    assert.ok(
      Math.abs(
        shot.start +
          shot.duration -
          (edit.shots[i + 1]?.start ?? edit.duration),
      ) < 1e-7,
    );
    assert.equal(phaseAt(shot.start + 0.001), shot.id);
  }
  for (let f = 0; f < e.duration * e.fps; f++) {
    const l = layoutAt(f / e.fps);
    assert.ok([l.x, l.y, l.scale].every(Number.isFinite));
    assert.ok(l.x >= 0 && l.x + 940 * l.scale <= 1080);
    assert.ok(l.y >= 0 && l.y + 1000 * l.scale < 1450);
  }
  assert.ok(Math.abs(poses.sing.width - poses.rest.width) <= 1);
  assert.equal(poses.sing.height, poses.rest.height);
  assert.ok(Math.abs(poses.sing.pivotX - poses.rest.pivotX) < 1);
  assert.equal(poses.sing.footY, poses.rest.footY);
  for (const pose of Object.values(poses)) {
    assert.ok(pose.footY < pose.height);
    assert.ok(pose.pivotX > 0 && pose.pivotX < pose.width);
  }
});
