import test from "node:test";
import assert from "node:assert/strict";
import {
  actorFrameAt,
  ballAt,
  chatAt,
  projectedBallAt,
  TIMING,
} from "../src/ok/state";

test("flat punctuation and sphere share their screen position at the handoff", () => {
  const dot = chatAt(TIMING.depth).dot;
  const sphere = projectedBallAt(TIMING.depth);
  assert.ok(Math.hypot(dot.x - sphere.x, dot.y - sphere.y) < 0.1);
});

test("sphere lands above the desk and never penetrates it on replay or seeking", () => {
  const forward = Array.from({ length: 540 }, (_, i) => ballAt(i / 60));
  for (let i = 539; i >= 0; i--) {
    assert.deepEqual(ballAt(i / 60), forward[i]);
    if (i / 60 >= TIMING.impact)
      assert.ok(forward[i].y - forward[i].radius >= 1 - 1e-8);
  }
  assert.equal(ballAt(8).y - ballAt(8).radius, 1);
});

test("Miko reacts once to the impact, then finishes the reaction after the imagined voice", () => {
  assert.equal(actorFrameAt(3.7), 0);
  assert.equal(actorFrameAt(5.8), 5);
  assert.equal(actorFrameAt(7.1), 11);
  assert.equal(actorFrameAt(8.9), 11);
});
