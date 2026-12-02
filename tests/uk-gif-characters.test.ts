import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { episodeSchema } from "../src/engine/schema";
import { makeUkEdit } from "../src/engine/uk-plan";
import { mikoGifSheets, ukGifFrame } from "../src/pixel/uk-miko-gifs";

const episode = episodeSchema.parse(
  JSON.parse(readFileSync("episodes/uk-disappears/versions/v5-before-v6/episode.json", "utf8")),
);
const cues = episode.ukEdit!.mikoGifs!;

test("native GIF cues cover every story shot while keeping map/runway and cockpit separate", () => {
  const storyViews = episode
    .ukEdit!.shots.filter(
      (s) => !["cockpit", "closer", "ireland", "runway"].includes(s.view),
    )
    .map((s) => s.view);
  assert.deepEqual(
    cues.map((cue) => cue.view),
    storyViews,
  );
  assert.equal(new Set(cues.map((cue) => cue.view)).size, cues.length);
  for (const [asset, sheet] of Object.entries(mikoGifSheets)) {
    const original = readFileSync(`output/imagegen/${asset}/${asset}.gif`);
    assert.match(original.subarray(0, 6).toString("ascii"), /^GIF8[79]a$/);
    assert.equal(sheet.metadata.frameCount, 12);
    assert.deepEqual(sheet.metadata.clipping, []);
    assert.ok(existsSync(`public/${sheet.file}`));
    assert.ok(sheet.metadata.minimumTopMargin > 10);
  }
});

test("scene GIFs seek deterministically and complete their action inside each shot", () => {
  for (const cue of cues) {
    const shot = episode.ukEdit!.shots.find((s) => s.view === cue.view)!;
    const atlas = mikoGifSheets[cue.asset].metadata;
    const end = cue.at + ((cue.endFrame + 1) * atlas.frameDurationMs) / 1000;
    assert.ok(end < shot.duration);
    assert.equal(ukGifFrame(cue, 0), 0);
    const middle = ukGifFrame(cue, cue.at + 0.6);
    assert.ok(middle > 0 && middle < atlas.frameCount);
    assert.equal(
      ukGifFrame(cue, shot.duration - 1 / episode.fps),
      cue.holdFrame,
    );
    assert.equal(ukGifFrame(cue, cue.at + 0.6), middle);
  }
  const captions = JSON.parse(
    readFileSync("episodes/uk-disappears/versions/v5-before-v6/captions.json", "utf8"),
  );
  const prepared = makeUkEdit(episode, captions, 0);
  assert.deepEqual(prepared.mikoGifs, cues);
  assert.deepEqual(prepared.pilotAnimation, episode.ukEdit!.pilotAnimation);
  assert.deepEqual(prepared.shots, episode.ukEdit!.shots);
});
