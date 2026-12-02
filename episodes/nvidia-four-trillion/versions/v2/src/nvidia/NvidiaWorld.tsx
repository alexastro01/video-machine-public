import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import * as THREE from "three";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
import actorData from "../../episodes/nvidia-four-trillion/assets/miko.json";
import jensenData from "../../episodes/nvidia-four-trillion/assets/jensen.json";
import {
  actorAt,
  cameraAt,
  clamp,
  e,
  plan,
  propState,
  shotAt,
  smooth,
  stageAt,
  type Vec3,
} from "./motion";

type PoseMeta = {
  file: string;
  width: number;
  height: number;
  anchorX: number;
  footY: number;
  bounds: number[];
};
type Assets = { gltf: GLTF; textures: Record<string, THREE.Texture> };
const actorDefinitions: Record<string, { poses: Record<string, PoseMeta> }> = {
  miko: actorData,
  jensen: jensenData,
};
const actorEntries = Object.entries(actorDefinitions).flatMap(([actor, data]) =>
  Object.entries(data.poses).map(([pose, meta]) => ({
    key: actor + "/" + pose,
    meta,
  })),
);
const stageNames = {
  diner: "Stage_Diner",
  workshop: "Stage_Workshop",
  compute: "Stage_Compute",
  servers: "Stage_Servers",
};

export function useNvidiaAssets() {
  const [handle] = useState(() =>
    delayRender(
      "Loading local Blender sets and generated Miko and Jensen poses",
    ),
  );
  const [assets, setAssets] = useState<Assets | null>(null);
  useEffect(() => {
    Promise.all([
      new GLTFLoader().loadAsync(staticFile(plan.model)),
      Promise.all(
        actorEntries.map(async ({ key, meta }) => {
          const texture = await new THREE.TextureLoader().loadAsync(
            staticFile(meta.file),
          );
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;
          return [key, texture] as const;
        }),
      ),
      document.fonts.ready,
    ])
      .then(([gltf, entries]) =>
        setAssets({
          gltf,
          textures: Object.fromEntries(entries),
        }),
      )
      .catch(cancelRender);
  }, []);
  useEffect(() => {
    if (assets) continueRender(handle);
  }, [assets, handle]);
  return assets;
}

function Camera({ t }: { t: number }) {
  const { camera } = useThree();
  const c = cameraAt(t);
  useLayoutEffect(() => {
    camera.position.set(...c.position);
    camera.lookAt(...c.target);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = c.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }, [camera, c.position, c.target, c.fov]);
  return null;
}

function paintScreen(context: CanvasRenderingContext2D, t: number) {
  const p = propState(t);
  context.fillStyle = p.failed ? "#18252b" : "#95c3dc";
  context.fillRect(0, 0, 512, 384);
  if (p.failed) {
    context.strokeStyle = "#e88c7e";
    context.lineWidth = 12;
    context.beginPath();
    context.moveTo(221, 125);
    context.lineTo(291, 195);
    context.moveTo(291, 125);
    context.lineTo(221, 195);
    context.stroke();
    context.fillStyle = "#e1b7a4";
    context.font = "bold 28px monospace";
    context.textAlign = "center";
    context.fillText("NO SIGNAL", 256, 256);
  } else {
    context.fillStyle = "#638e61";
    context.beginPath();
    context.moveTo(0, 178);
    context.lineTo(80, 120);
    context.lineTo(170, 178);
    context.lineTo(310, 113);
    context.lineTo(512, 190);
    context.lineTo(512, 384);
    context.lineTo(0, 384);
    context.fill();
    context.fillStyle = "#45535b";
    context.beginPath();
    context.moveTo(216, 170);
    context.lineTo(286, 170);
    context.lineTo(487, 384);
    context.lineTo(24, 384);
    context.closePath();
    context.fill();
    context.strokeStyle = "#f3e5b8";
    context.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.7 + i / 6) % 1,
        y = 171 + u * u * 213;
      context.beginPath();
      context.moveTo(253, y);
      context.lineTo(253, y + 6 + u * 25);
      context.stroke();
    }
    const x = 256 + Math.sin(t * 1.3) * 28;
    context.fillStyle = "#d05849";
    context.fillRect(x - 45, 285, 90, 50);
    context.fillStyle = "#d9e4df";
    context.fillRect(x - 27, 270, 54, 26);
    context.fillStyle = "#24313a";
    context.fillRect(x - 52, 304, 14, 34);
    context.fillRect(x + 38, 304, 14, 34);
    context.fillStyle = "#e4edcf";
    context.font = "bold 21px monospace";
    context.textAlign = "left";
    context.fillText("3D DEMO", 20, 34);
  }
  context.fillStyle = "rgba(0,0,0,.07)";
  for (let y = 0; y < 384; y += 4) context.fillRect(0, y, 512, 1);
}

function useScreen(t: number) {
  const screen = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 384;
    const context = canvas.getContext("2d")!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { canvas, context, texture };
  }, []);
  useLayoutEffect(() => {
    paintScreen(screen.context, t);
    screen.texture.needsUpdate = true;
  }, [screen, t]);
  return screen.texture;
}

function useModel(asset: GLTF, t: number) {
  const model = useMemo(() => {
    const root = asset.scene.clone(true);
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const list = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        for (const mat of list)
          if (mat instanceof THREE.MeshStandardMaterial)
            mat.envMapIntensity = 0.35;
      }
    });
    const glass = root.getObjectByName("CRT_glass");
    if (glass) glass.visible = false;
    return root;
  }, [asset]);
  const objects = useMemo(() => {
    const names = [
      ...Object.values(stageNames),
      "Prop_EarlyChip",
      "Prop_RivaChip",
      "Prop_Drawer",
      "Prop_Contract",
      "Prop_Shipping",
      "Prop_MarketValue",
      "Prop_ComputeChip",
      "Prop_PhoneReceiver",
      "Prop_RivaCore",
      ...Array.from({ length: 6 }, (_, i) => `Prop_RivaMemory_${i}`),
      ...Array.from({ length: 6 }, (_, i) => `Prop_Shipping_${i}`),
    ];
    return Object.fromEntries(
      names.map((name) => {
        const obj = model.getObjectByName(name);
        if (!obj) throw new Error(`Missing Blender node: ${name}`);
        return [name, obj];
      }),
    );
  }, [model]);
  const bases = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(objects).map(([name, obj]) => [
          name,
          obj.position.clone(),
        ]),
      ),
    [objects],
  );
  useLayoutEffect(() => {
    const stage = stageAt(t),
      p = propState(t);
    for (const [id, name] of Object.entries(stageNames))
      objects[name].visible = id === stage;
    objects.Prop_EarlyChip.visible = p.oldVisible;
    objects.Prop_EarlyChip.position.copy(bases.Prop_EarlyChip);
    objects.Prop_EarlyChip.position.z += p.oldSlide * 0.65;
    objects.Prop_EarlyChip.position.y -= p.oldSlide * 0.28;
    objects.Prop_EarlyChip.rotation.z =
      t < e.stakes ? Math.sin(clamp((t - e.impact) / 0.6) * Math.PI) * 0.08 : 0;
    objects.Prop_RivaChip.visible = p.newVisible;
    objects.Prop_RivaChip.position.copy(bases.Prop_RivaChip);
    objects.Prop_RivaChip.position.y += p.newDrop * 0.16;
    objects.Prop_Drawer.position.z = -0.3 + p.drawer;
    objects.Prop_Contract.position.x = p.contract;
    objects.Prop_Shipping.visible = t >= e.shipping;
    objects.Prop_Shipping.position.y = -(1 - p.shipping) * 0.25;
    objects.Prop_MarketValue.visible = p.value > 0.02;
    objects.Prop_MarketValue.position.y = -(1 - p.value) * 0.08;
    objects.Prop_ComputeChip.rotation.y =
      Math.sin(clamp((t - e.cuda) / 2.5) * Math.PI) * 0.035;
    objects.Prop_PhoneReceiver.position.copy(bases.Prop_PhoneReceiver);
    objects.Prop_PhoneReceiver.position.y += p.phoneLift * 0.68;
    objects.Prop_PhoneReceiver.position.x += p.phoneLift * 0.23;
    objects.Prop_PhoneReceiver.rotation.z = p.phoneLift * 1.05;
    objects.Prop_PhoneReceiver.visible = !p.phoneInHand;
    objects.Prop_RivaCore.position.y =
      (1 - smooth((t - e.redesign - 0.58) / 0.55)) * 0.2;
    for (let i = 0; i < 6; i++) {
      objects[`Prop_RivaMemory_${i}`].position.y =
        (1 - smooth((t - e.redesign - 0.35 - i * 0.075) / 0.42)) * 0.18;
      const age = t - e.shipping - i * 0.09;
      const carton = objects[`Prop_Shipping_${i}`];
      carton.visible = age >= 0;
      carton.position.x = (1 - smooth(age / 0.4)) * 0.7;
    }
  }, [objects, bases, t]);
  return model;
}

function ActorCard({
  assets,
  t,
  actor,
  pose,
  position,
  scale = 1,
  rotation = 0,
}: {
  assets: Assets;
  t: number;
  actor: string;
  pose: string;
  position: Vec3;
  scale?: number;
  rotation?: number;
}) {
  const c = cameraAt(t);
  const geometry = useMemo(
    () =>
      Object.fromEntries(
        actorEntries.map(({ key, meta }) => {
          const s = 1 / plan.actorPixelsPerUnit;
          const left = -meta.anchorX * s,
            right = (meta.width - meta.anchorX) * s;
          const bottom = (meta.footY - meta.height) * s,
            top = meta.footY * s;
          const geo = new THREE.BufferGeometry();
          geo.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(
              [left, bottom, 0, right, bottom, 0, right, top, 0, left, top, 0],
              3,
            ),
          );
          geo.setAttribute(
            "uv",
            new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2),
          );
          geo.setIndex([0, 1, 2, 0, 2, 3]);
          geo.computeVertexNormals();
          return [key, geo];
        }),
      ) as Record<string, THREE.BufferGeometry>,
    [],
  );
  const yaw = Math.atan2(
    c.position[0] - position[0],
    c.position[2] - position[2],
  );
  return (
    <group position={position} rotation={[0, yaw, rotation]} scale={scale}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        scale={[0.52, 0.22, 1]}
      >
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial
          color="#0e1c27"
          transparent
          opacity={stageAt(t) === "compute" ? 0.14 : 0.25}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={geometry[actor + "/" + pose]} renderOrder={4}>
        <meshBasicMaterial
          map={assets.textures[actor + "/" + pose]}
          transparent
          alphaTest={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function Actor({ assets, t }: { assets: Assets; t: number }) {
  const a = actorAt(t),
    stage = stageAt(t);
  const founder = t < e.cuda;
  const modern = stage === "servers";
  const actor = founder || modern ? "jensen" : "miko";
  const pose = modern
    ? t < e.platform || t >= e.valueStart + 0.12
      ? "modern-receive"
      : "modern-neutral"
    : a.pose;
  return (
    <>
      <ActorCard
        assets={assets}
        t={t}
        actor={actor}
        pose={pose}
        position={a.position}
        rotation={a.rotation}
      />
      {modern && t >= e.milestone ? (
        <ActorCard
          assets={assets}
          t={t}
          actor="miko"
          pose={t >= e.valueStart + 0.2 ? "relieved" : "neutral"}
          position={[0.88, 0, 1.05]}
          scale={0.74}
        />
      ) : null}
    </>
  );
}

const networkNodes: Vec3[] = [];
for (let column = 0; column < 3; column++)
  for (let row = 0; row < 4; row++)
    networkNodes.push([0.12 + column * 0.78, 1.95 + row * 0.37, -1.595]);

function Calculations({ t }: { t: number }) {
  const routes = useMemo(
    () =>
      Array.from(
        { length: 8 },
        (_, i) =>
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.6, 1.46, -0.82 + i * 0.19),
            new THREE.Vector3(0.75, 1.46, -0.82 + i * 0.19),
            new THREE.Vector3(1.8, 1.6, -0.78 + i * 0.15),
            new THREE.Vector3(...networkNodes[i % 4]),
          ]),
      ),
    [],
  );
  const connections = useMemo(() => {
    const entries: {
      id: string;
      layer: number;
      from: THREE.Vector3;
      to: THREE.Vector3;
      position: Vec3;
      quaternion: THREE.Quaternion;
      length: number;
    }[] = [];
    for (let layer = 0; layer < 2; layer++)
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 4; b++) {
          const from = new THREE.Vector3(...networkNodes[layer * 4 + a]),
            to = new THREE.Vector3(...networkNodes[(layer + 1) * 4 + b]);
          const direction = to.clone().sub(from);
          entries.push({
            id: `${layer}-${a}-${b}`,
            layer,
            from,
            to,
            position: from
              .clone()
              .add(to)
              .multiplyScalar(0.5)
              .toArray() as Vec3,
            quaternion: new THREE.Quaternion().setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              direction.clone().normalize(),
            ),
            length: direction.length(),
          });
        }
    return entries;
  }, []);
  const visible = t >= e.parallel;
  return (
    <group visible={stageAt(t) === "compute"}>
      {routes.map((route, i) => {
        const progress = clamp((t - e.parallel - i * 0.065) / 0.6),
          phase = (t - e.parallel) * 0.42 + i * 0.13,
          point = route.getPoint(((phase % 1) + 1) % 1);
        return (
          <group key={i} visible={visible}>
            <mesh>
              <tubeGeometry args={[route, 36, 0.01, 5, false]} />
              <meshBasicMaterial
                color="#81a770"
                transparent
                opacity={0.65 * progress}
              />
            </mesh>
            <mesh position={point} scale={progress}>
              <sphereGeometry args={[0.04, 10, 7]} />
              <meshStandardMaterial
                color="#a5ef79"
                emissive="#72c458"
                emissiveIntensity={1.5}
              />
            </mesh>
          </group>
        );
      })}
      {connections.map((line, i) => {
        const progress = smooth(
          (t - e.networkStart - line.layer * 0.28 - (i % 4) * 0.025) / 0.4,
        );
        const midpoint = line.from.clone().lerp(line.to, progress * 0.5);
        const phase = Math.max(0, t - e.networkStart - line.layer * 0.28) * 1.1;
        const point = line.from.clone().lerp(line.to, phase % 1);
        return (
          <group key={line.id} visible={progress > 0}>
            <mesh
              position={midpoint}
              quaternion={line.quaternion}
              scale={[1, progress, 1]}
            >
              <cylinderGeometry args={[0.006, 0.006, line.length, 5]} />
              <meshBasicMaterial color="#6a8c7d" />
            </mesh>
            {i % 3 === 0 && progress === 1 ? (
              <mesh position={point}>
                <sphereGeometry args={[0.024, 8, 6]} />
                <meshBasicMaterial color="#e3ffb5" />
              </mesh>
            ) : null}
          </group>
        );
      })}
      {networkNodes.map((node, i) => {
        const age = t - e.networkStart - Math.floor(i / 4) * 0.18;
        return (
          <mesh
            key={node.join(",")}
            visible={t >= e.learning}
            position={node}
            scale={
              age >= 0 ? 1 + 0.12 * Math.sin(Math.min(age, 1) * Math.PI) : 1
            }
          >
            <sphereGeometry args={[0.064, 12, 8]} />
            <meshStandardMaterial
              color={age >= 0 ? "#b4e891" : "#526a72"}
              emissive={age >= 0 ? "#8ad460" : "#233440"}
              emissiveIntensity={age >= 0 ? 0.7 : 0.1}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function ServerActivity({ t }: { t: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const positions = useMemo(() => {
    const entries: { position: Vec3; delay: number }[] = [];
    for (const side of [-1, 1])
      for (let row = 0; row < 5; row++)
        for (let level = 0; level < 9; level++)
          for (const dz of [0.29, 0.38])
            entries.push({
              position: [
                side * (2.3 - 0.64),
                0.26 + level * 0.31,
                1 - row * 1.15 + dz,
              ],
              delay: row * 0.16 + level * 0.018,
            });
    return entries;
  }, []);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new THREE.Matrix4();
    const dark = new THREE.Color("#173d31"),
      green = new THREE.Color("#b2ef7a");
    for (const [i, entry] of positions.entries()) {
      matrix.makeTranslation(...entry.position);
      mesh.current.setMatrixAt(i, matrix);
      const power = smooth((t - e.ai - entry.delay) / 0.24);
      const color = dark
        .clone()
        .lerp(green, power)
        .multiplyScalar(0.86 + 0.14 * Math.sin(t * 8 + i * 1.7));
      mesh.current.setColorAt(i, color);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor)
      mesh.current.instanceColor.needsUpdate = true;
  }, [positions, t]);
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, positions.length]}
      visible={stageAt(t) === "servers"}
      frustumCulled={false}
    >
      <boxGeometry args={[0.018, 0.045, 0.035]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

function EventEffects({ t }: { t: number }) {
  const base = t < e.diner ? e.impact : e.fail,
    age = t - base;
  return (
    <group visible={stageAt(t) === "workshop" && age >= 0 && age < 0.65}>
      {Array.from({ length: 14 }, (_, i) => {
        const phase = i * 2.399,
          velocity = 0.3 + (i % 4) * 0.15;
        return (
          <mesh
            key={i}
            position={[
              Math.cos(phase) * age * velocity,
              1.3 + age * 1.35 - age * age * 1.5,
              0.25 + Math.sin(phase) * age * velocity,
            ]}
            scale={Math.max(0, 1 - age / 0.65)}
          >
            <sphereGeometry args={[0.024, 6, 4]} />
            <meshBasicMaterial color={i % 2 ? "#ffe4a1" : "#f6a15d"} />
          </mesh>
        );
      })}
    </group>
  );
}

function Room({ assets, t }: { assets: Assets; t: number }) {
  const stage = stageAt(t),
    settings = plan.stages[stage];
  const screen = useScreen(t),
    model = useModel(assets.gltf, t);
  const pointer = shotAt(t).id;
  return (
    <>
      <Camera t={t} />
      <color attach="background" args={[settings.background]} />
      <ambientLight intensity={stage === "servers" ? 0.7 : 0.5} />
      <hemisphereLight
        args={[
          "#d4e7f0",
          stage === "diner" ? "#9f7757" : "#637c83",
          stage === "compute" ? 1.25 : stage === "servers" ? 1.05 : 0.85,
        ]}
      />
      <directionalLight
        position={[-3.5, 5.0, 4.2]}
        color={stage === "servers" ? "#cbe1e6" : "#ffe0b1"}
        intensity={settings.warmKey}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={6}
        shadow-camera-bottom={-3}
        shadow-normalBias={0.025}
        shadow-bias={-0.0001}
      />
      <directionalLight
        position={[3.5, 4, -2.5]}
        color="#a2c8f4"
        intensity={settings.coolRim}
      />
      {stage === "diner" ? (
        <>
          <pointLight
            position={[-1.9, 3.2, -0.35]}
            color="#ffcc83"
            intensity={5}
            distance={6}
          />
          <pointLight
            position={[1.9, 3.2, -0.35]}
            color="#ffcc83"
            intensity={5}
            distance={6}
          />
        </>
      ) : null}
      {stage === "workshop" ? (
        <pointLight
          position={[0.7, 1.8, 0.3]}
          color={propState(t).failed ? "#f99a82" : "#93e8c3"}
          intensity={1.6}
          distance={3}
        />
      ) : null}
      {stage === "servers" ? (
        <pointLight
          position={[0, 2.6, -1]}
          color="#a5df80"
          intensity={5.5}
          distance={7}
        />
      ) : null}
      <primitive object={model} />
      <mesh visible={stage === "workshop"} position={[0.88, 1.83, -0.025]}>
        <planeGeometry args={[0.91, 0.67]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <Actor assets={assets} t={t} />
      <Calculations t={t} />
      <ServerActivity t={t} />
      <EventEffects t={t} />
      <group
        visible={
          stage === "workshop" &&
          (pointer === "agreement" || pointer === "redesign")
        }
        position={[-1.1, 1.4, 0.56]}
      >
        <mesh>
          <sphereGeometry args={[0.035, 10, 7]} />
          <meshBasicMaterial color="#aff290" />
        </mesh>
      </group>
    </>
  );
}

export const NvidiaWorld = ({ assets, t }: { assets: Assets; t: number }) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ position: [1.7, 2.65, 5.2], fov: 40, near: 0.08, far: 45 }}
    gl={{
      antialias: true,
      alpha: false,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.02,
      preserveDrawingBuffer: true,
    }}
    shadows
    style={{ position: "absolute", inset: 0 }}
  >
    <Room assets={assets} t={t} />
  </ThreeCanvas>
);
