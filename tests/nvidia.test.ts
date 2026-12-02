import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Box3, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from "three";
import captions from "../episodes/nvidia-four-trillion/captions.json";
import transcript from "../episodes/nvidia-four-trillion/transcript-source.json";
import { progressiveCaptionCues } from "../src/engine/progressive-captions";
import {
  actorAt,
  cameraAt,
  edit,
  e,
  plan,
  propState,
  transitionAt,
} from "../src/nvidia/motion";

test("Nvidia captions retain every selected-take word and reveal on measured onsets", () => {
  assert.equal(
    captions.reduce((sum, c) => sum + c.text.split(/\s+/).length, 0),
    transcript.words.length,
  );
  const cues = progressiveCaptionCues(captions, transcript.words);
  const onsets = new Set(
    transcript.words.map((w) => Math.round(w.start * 1000)),
  );
  assert.ok(cues.every((c) => onsets.has(c.startMs)));
  assert.equal(cues[0].startMs, 0);
  assert.ok(cues[cues.length - 1].text.includes("value"));
  assert.ok(cues[cues.length - 1].endMs < edit.duration * 1000);
});

test("Nvidia camera moves keep faces in the portrait and preserve the repaired chip", () => {
  for (const shot of edit.shots) {
    for (const age of [0.02, 0.5, 0.98]) {
      const t = shot.start + shot.duration * age,
        c = cameraAt(t),
        a = actorAt(t);
      const camera = new PerspectiveCamera(c.fov, 9 / 16, 0.08, 45);
      camera.position.set(...c.position);
      camera.lookAt(...c.target);
      camera.updateMatrixWorld();
      const head = (
        shot.id === "cash"
          ? new Vector3(
              ...(plan.insertFocus.cash.position as [number, number, number]),
            )
          : new Vector3(a.position[0], a.position[1] + 2.2, a.position[2])
      ).project(camera);
      assert.ok(Number.isFinite(head.x) && Number.isFinite(head.y), shot.id);
      assert.ok(
        head.x > -0.9 && head.x < 0.9 && head.y > -0.9 && head.y < 0.9,
        `${shot.id}: ${head.toArray()}`,
      );
    }
  }
  assert.equal(propState(e.riva + 0.5).oldVisible, false);
  assert.equal(propState(e.riva + 0.5).newVisible, true);
  assert.ok(propState(e.boardLock).newDrop < 0.01);
  assert.equal(propState(e.valueStart - 0.1).value, 0);
  assert.equal(propState(edit.duration - 0.01).value, 1);
});

test("Nvidia Blender export retains the required editable sets and moving prop roots", () => {
  const bytes = readFileSync("public/" + plan.model);
  assert.equal(bytes.toString("utf8", 0, 4), "glTF");
  const length = bytes.readUInt32LE(12);
  const document = JSON.parse(bytes.toString("utf8", 20, 20 + length)) as {
    nodes: { name?: string }[];
  };
  const nodes = new Set(document.nodes.map((n) => n.name));
  for (const name of [
    "Stage_Diner",
    "Stage_Workshop",
    "Stage_Compute",
    "Stage_Servers",
    "Prop_EarlyChip",
    "Prop_RivaChip",
    "Prop_Drawer",
    "Prop_Contract",
    "Prop_MarketValue",
    "Prop_PhoneReceiver",
    "Support_DrawerCabinet",
    "Support_JensenStool",
    "Prop_DinerCup",
    "Prop_MarketLegend",
    "Prop_RivaCore",
    "Prop_RivaMemory_5",
    "Prop_Shipping_5",
    "Prop_CartWheel_0",
    "Prop_CartWheel_3",
  ])
    assert.ok(nodes.has(name), name);
});

test("Nvidia actions reveal consequences in order and computing cameras do not restart", () => {
  assert.equal(propState(0).failed, false);
  assert.equal(propState(e.impact + 0.01).failed, true);
  assert.equal(propState(e.fail - 0.01).failed, false);
  assert.equal(propState(e.fail + 0.01).failed, true);
  assert.equal(actorAt(e.confirm - 0.01).pose, "phone-concerned");
  assert.equal(actorAt(e.confirm + 0.01).pose, "phone-relief");
  assert.ok(propState(e.sega + 0.5).phoneInHand);
  assert.ok(!propState(e.redesign + 0.01).phoneInHand);
  for (const at of [e.parallel, e.learning]) {
    const before = cameraAt(at - 0.0001),
      after = cameraAt(at + 0.0001);
    assert.ok(
      new Vector3(...before.position).distanceTo(
        new Vector3(...after.position),
      ) < 0.001,
    );
  }
  assert.equal(transitionAt(e.fail), null);
  assert.equal(transitionAt(e.diner + 0.4), null);
  assert.ok(transitionAt(e.diner + 0.1));
});

test("Nvidia drawer stays inside its cabinet at 00:19 with its floor and both runners engaged", () => {
  const bytes = readFileSync("public/" + plan.model);
  type Node = {
    name: string;
    mesh?: number;
    translation?: number[];
    rotation?: number[];
    scale?: number[];
    matrix?: number[];
  };
  const gltf = JSON.parse(
    bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)),
  ) as {
    nodes: Node[];
    meshes: { primitives: { attributes: { POSITION: number } }[] }[];
    accessors: { min: number[]; max: number[] }[];
  };
  function bounds(name: string) {
    const node = gltf.nodes.find((n) => n.name === name);
    assert.ok(node && node.mesh !== undefined, name);
    const m = new Matrix4();
    if (node.matrix) m.fromArray(node.matrix);
    else
      m.compose(
        new Vector3().fromArray(node.translation ?? [0, 0, 0]),
        new Quaternion().fromArray(node.rotation ?? [0, 0, 0, 1]),
        new Vector3().fromArray(node.scale ?? [1, 1, 1]),
      );
    const box = new Box3();
    for (const primitive of gltf.meshes[node.mesh].primitives) {
      const a = gltf.accessors[primitive.attributes.POSITION];
      box.union(
        new Box3(
          new Vector3().fromArray(a.min),
          new Vector3().fromArray(a.max),
        ).applyMatrix4(m),
      );
    }
    return box;
  }
  assert.equal(propState(e.drawer).drawer, 0);
  const travel = propState(19).drawer;
  assert.ok(travel > 0.44 && travel < 0.49);
  assert.equal(propState(e.sega + 0.1).drawer, travel);
  assert.equal(propState(e.redesign).drawer, 0);
  const tray = bounds("Cash_drawer_bottom").translate(
    new Vector3(0, 0, travel),
  );
  const support = bounds("Cabinet_drawer_floor"),
    foot = bounds("Cabinet_toe_kick");
  const runners = [
    bounds("Fixed_steel_runner"),
    bounds("Fixed_steel_runner.001"),
  ].sort((a, b) => a.min.x - b.min.x);
  assert.ok(foot.min.y <= 0.01);
  assert.ok(tray.min.x >= support.min.x && tray.max.x <= support.max.x);
  assert.ok(tray.min.y >= support.max.y && tray.min.y - support.max.y < 0.04);
  assert.ok(runners[0].max.x < tray.min.x && runners[1].min.x > tray.max.x);
  for (const rail of runners)
    assert.ok(
      Math.min(tray.max.z, rail.max.z) - Math.max(tray.min.z, rail.min.z) >
        0.55,
    );
  assert.ok(tray.max.z - support.max.z > 0.38);
});
