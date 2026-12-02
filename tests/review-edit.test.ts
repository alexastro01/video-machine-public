import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { reviewCaptionPages } from "../src/components/ReviewCaptions";
import {
  reviewActor,
  reviewCamera,
  reviewShot,
} from "../src/pixel/review-motion";
const episode = episodeSchema.parse(
  JSON.parse(
    readFileSync("episodes/survive-1500/versions/v2/episode.json", "utf8"),
  ),
);
const edit = episode.reviewEdit!;
test("review edit covers the film with a new shot every 2–4 seconds and a quiet payoff pause", () => {
  let end = 0;
  for (const shot of edit.shots) {
    assert.ok(Math.abs(shot.start - end) < 1e-6);
    assert.ok(shot.duration >= 2 && shot.duration <= 4);
    assert.ok(episode.scenes.some((s) => s.id === shot.sceneId));
    end += shot.duration;
  }
  assert.equal(end, episode.duration);
  assert.ok(episode.duration >= 40 && episode.duration <= 50);
  const quiet = reviewShot(episode, edit.quietStart + 0.1).shot;
  assert.equal(quiet.angle, "quiet");
  assert.equal(
    reviewShot(episode, edit.quietStart + edit.quietDuration + 0.1).shot
      .activity,
    "brace",
  );
});
test("new captions have at most two words and use digits for spoken numbers", () => {
  const captions = JSON.parse(
    readFileSync("episodes/survive-1500/versions/v2/captions.json", "utf8"),
  );
  assert.equal(captions[0].startMs, 0);
  const pages = reviewCaptionPages(captions);
  assert.ok(pages.every((p) => p.words.length <= 2));
  const text = pages.flatMap((p) => p.words.map((w) => w.text)).join(" ");
  assert.match(text, /1500/);
  assert.match(text, /64/);
  assert.match(text, /3 days/);
  assert.doesNotMatch(text, /fifteen|sixty-four|three days/);
  assert.match(text, /Because you wake up in/);
});
test("camera is finite at every frame and last world pose matches frame zero", () => {
  for (let n = 0; n < episode.duration * episode.fps; n++) {
    const c = reviewCamera(episode, n / episode.fps);
    assert.ok([...c.position, ...c.lookAt, c.fov].every(Number.isFinite));
  }
  const first = reviewCamera(episode, 0),
    last = reviewCamera(episode, episode.duration - 1 / episode.fps);
  assert.deepEqual(last.position, first.position);
  assert.deepEqual(last.lookAt, first.lookAt);
  assert.equal(last.fov, first.fov);
  const a = reviewActor(episode, 0),
    b = reviewActor(episode, episode.duration - 1 / episode.fps);
  assert.deepEqual(b, a);
});
