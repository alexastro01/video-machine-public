import test from "node:test";
import assert from "node:assert/strict";
import terrain from "../src/pixel/uk-ireland-terrain.json";
import {
  fragmentPose,
  inRepublic,
  runwayFailureAt,
} from "../src/pixel/uk-scenery-model";

function ringArea(ring: number[][]) {
  return Math.abs(
    ring
      .slice(1)
      .reduce((sum, p, i) => sum + ring[i][0] * p[1] - p[0] * ring[i][1], 0) /
      2,
  );
}
function area(polygon: number[][][]) {
  return (
    ringArea(polygon[0]) -
    polygon.slice(1).reduce((sum, ring) => sum + ringArea(ring), 0)
  );
}
test("Northern Ireland fracture pieces cover its source footprint without changing the Republic", () => {
  const source = area(terrain.north);
  const fractured = terrain.chunks.reduce(
    (sum, chunk) =>
      sum +
      chunk.polygons.reduce((subtotal, polygon) => subtotal + area(polygon), 0),
    0,
  );
  assert.ok(
    Math.abs(fractured - source) < 0.00001,
    `Area mismatch: ${fractured} / ${source}`,
  );
  const project = (lon: number, lat: number): [number, number] => [
    (lon + 8.05) * 1.25,
    (53.45 - lat) * 2.1,
  ];
  assert.ok(inRepublic(...project(-8.12, 54.65)), "Donegal must remain");
  assert.ok(inRepublic(...project(-6.26, 53.35)), "Dublin must remain");
  assert.equal(
    inRepublic(...project(-5.93, 54.6)),
    false,
    "Belfast is outside the surviving mesh",
  );
  assert.ok(terrain.coast.filter((edge) => edge.fresh).length > 10);
});
test("runway collapse travels along the landing surface and supports exact replay", () => {
  const far = runwayFailureAt(0, -10),
    near = runwayFailureAt(0, 3.5);
  assert.ok(near - far > 0.6);
  assert.equal(fragmentPose(0.3, near, 29).drop, 0);
  assert.ok(fragmentPose(0.3, far, 29).drop > 0);
  const moments = [0.2, 0.3, 0.4, 0.5].map(
    (p) => fragmentPose(p, far, 29).drop,
  );
  assert.ok(moments.every((v, i) => i === 0 || v >= moments[i - 1]));
  const pose = fragmentPose(0.4, far, 29);
  fragmentPose(0.8, near, 29);
  assert.deepEqual(
    fragmentPose(0.4, far, 29),
    pose,
    "Seeking out of order must not accumulate state",
  );
  assert.ok(
    fragmentPose(0.4, far, 29, 0).drop >= pose.drop,
    "The foundation falls before its upper surface",
  );
});
