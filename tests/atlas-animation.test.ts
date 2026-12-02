import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { makeUkEdit } from "../src/engine/uk-plan";
import { atlasFrameAt } from "../src/pixel/atlas-animation";
import { ukState } from "../src/pixel/uk-state";
import atlas from "../public/pixel/animations/miko-pilot-reaction-v2-atlas.json";

const episode = episodeSchema.parse(
  JSON.parse(readFileSync("episodes/uk-disappears/versions/v5-before-v6/episode.json", "utf8")),
);
const captions = JSON.parse(
  readFileSync("episodes/uk-disappears/versions/v5-before-v6/captions.json", "utf8"),
);

test("a native 10fps atlas holds each source frame for three 30fps delivery frames", () => {
  const action = { start: 0.7, frameDurationMs: 100, endFrame: 8 };
  assert.equal(atlasFrameAt(0, action), 0);
  for (let sourceFrame = 0; sourceFrame <= 8; sourceFrame++) {
    for (let subframe = 0; subframe < 3; subframe++) {
      assert.equal(
        atlasFrameAt((21 + sourceFrame * 3 + subframe) / 30, action),
        sourceFrame,
      );
    }
  }
  assert.equal(
    atlasFrameAt(30, action),
    8,
    "Hold the reaction, never cycle it",
  );
  assert.equal(atlasFrameAt(1.3, action), 6, "Out-of-order seeking is exact");
});

test("cockpit animation settles before the replay blend without rewinding the face", () => {
  assert.equal(ukState(episode, 0).pilotAnimation?.frame, 0);
  assert.equal(ukState(episode, 2.5).pilotAnimation?.frame, 8);
  const closer = episode.ukEdit!.commentStart;
  assert.equal(ukState(episode, closer + 1.3).pilotAnimation?.frame, 7);
  for (const time of [closer + 2, 40.3, 40.6, 1229 / 30]) {
    assert.equal(ukState(episode, time).pilotAnimation?.frame, 0);
  }
  const original = structuredClone(episode);
  delete original.ukEdit!.pilotAnimation;
  assert.equal(ukState(original, 1).pilotAnimation, undefined);
  for (const time of [0, 3, 6, 8, 34, 40.8]) {
    const current = { ...ukState(episode, time), pilotAnimation: undefined };
    const before = { ...ukState(original, time), pilotAnimation: undefined };
    assert.deepEqual(
      current,
      before,
      "Scenery, shot timing and replay stay unchanged",
    );
  }
  const prepared = makeUkEdit(episode, captions, 0);
  assert.deepEqual(prepared.pilotAnimation, episode.ukEdit!.pilotAnimation);
  assert.deepEqual(prepared.shots, episode.ukEdit!.shots);
});

test("every animation cell has headroom and fits within the shared crop", () => {
  assert.equal(atlas.frameCount, atlas.cells.length);
  for (const cell of atlas.cells) {
    assert.ok(cell.left >= atlas.crop.x);
    assert.ok(cell.right < atlas.crop.x + atlas.crop.width);
    assert.ok(cell.top >= atlas.crop.y);
    assert.ok(cell.bottom < atlas.crop.y + atlas.crop.height);
    assert.ok(cell.originX + atlas.cellWidth <= atlas.width);
    assert.ok(cell.originY + atlas.cellHeight <= atlas.height);
  }
  assert.equal(
    atlasFrameAt(2, {
      start: 0.6,
      frameDurationMs: atlas.frameDurationMs,
      endFrame: atlas.frameCount - 1,
      holdFrame: 0,
    }),
    0,
  );
});
