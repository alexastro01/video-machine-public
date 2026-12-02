import test from "node:test";
import assert from "node:assert/strict";
import {
  clockSeconds,
  newNoteVisible,
  originalNoteVisible,
} from "../src/paid/state";

const events = {
  cash1: 2,
  cash2: 4,
  cash3: 6,
  buy: 14,
  run: 18,
  arrival: 22,
  tenSeconds: 24,
  deadline: 34,
  transfer: 26,
  empty: 27.47,
  lastCash: 33.22,
};
test("the opening earns one persistent pile, which survives the failed purchase", () => {
  const count = (t: number) =>
    Array.from({ length: 15 }, (_, i) =>
      originalNoteVisible(i, t, events),
    ).filter(Boolean).length;
  assert.equal(count(7), 15);
  assert.equal(count(20), 15);
  assert.equal(count(28), 0);
});
test("new cash cannot restart the shared five-minute window", () => {
  assert.equal(clockSeconds(24, events), 10);
  assert.ok(Math.abs(clockSeconds(events.lastCash, events) - 0.78) < 1e-8);
  assert.equal(clockSeconds(34, events), 0);
  assert.equal(clockSeconds(37, events), 0);
  assert.equal(newNoteVisible(34, events), true);
});
test("seeking the ending first cannot spend or reveal money in earlier shots", () => {
  const first = [7, 20, 28, 34].map((t) => [
    clockSeconds(t, events),
    newNoteVisible(t, events),
  ]);
  for (const t of [34, 7, 28, 20]) clockSeconds(t, events);
  assert.deepEqual(
    [7, 20, 28, 34].map((t) => [
      clockSeconds(t, events),
      newNoteVisible(t, events),
    ]),
    first,
  );
});
