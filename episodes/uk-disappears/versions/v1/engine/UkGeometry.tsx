import { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import {
  Color,
  Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  BufferGeometry,
  Float32BufferAttribute,
} from "three";
import { Block } from "./WorldKit";
import { PixelSprite } from "./Sprite";
import { smooth } from "./timeline";
import { drop } from "./uk-state";
import mapCells from "./uk-map-cells.json";
import worldCells from "./uk-world-cells.json";
import type { InstancedMesh } from "three";
import { useRef } from "react";

export function UkCamera({
  map = false,
  runway = false,
  zoom = 1,
}: {
  map?: boolean;
  runway?: boolean;
  zoom?: number;
}) {
  const { camera, invalidate } = useThree();
  useLayoutEffect(() => {
    camera.position.set(
      ...((map ? [-2.0, 15, 9] : runway ? [0, 3.1, 10] : [0, 3.0, 14]) as [
        number,
        number,
        number,
      ]),
    );
    camera.lookAt(
      ...((map ? [-2.0, 0, 1.5] : runway ? [0, 0.25, -1] : [0, 1.7, 0]) as [
        number,
        number,
        number,
      ]),
    );
    if (camera instanceof OrthographicCamera)
      camera.zoom = (map ? 92 : runway ? 73 : 155) * zoom;
    if (camera instanceof PerspectiveCamera) camera.fov = 42 / zoom;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, map, runway, zoom]);
  return null;
}
export function UkLights({
  cold = false,
  warmth = cold ? 0 : 1,
}: {
  cold?: boolean;
  warmth?: number;
}) {
  const sky = new Color("#9eb8cc").lerp(new Color("#d7d8c9"), warmth);
  const key = new Color("#b4cbd5").lerp(new Color("#f3ca93"), warmth);
  return (
    <>
      <hemisphereLight args={[sky, "#263747", 1.3]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[-3, 5, 6]} color={key} intensity={2.3} />
      <directionalLight position={[3, 3, -2]} color="#83a9bb" intensity={0.8} />
    </>
  );
}
export function Particles({
  time,
  mist = false,
}: {
  time: number;
  mist?: boolean;
}) {
  return (
    <>
      {Array.from({ length: 40 }, (_, i) => (
        <mesh
          key={i}
          position={[
            ((i * 1.71 + time * 0.09) % 7) - 3.5,
            (i * 0.73 + time * 0.08) % 6,
            (i * 0.29) % 3,
          ]}
        >
          <boxGeometry args={[mist ? 0.035 : 0.015, 0.02, 0.012]} />
          <meshBasicMaterial
            color={mist ? "#adc2cc" : "#ddcfb4"}
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}
export function Pilot({
  time,
  alarmed = false,
  standing = false,
}: {
  time: number;
  alarmed?: boolean;
  standing?: boolean;
}) {
  return (
    <group
      position={[-0.75, 0.18, 1.2]}
      rotation={[0, 0, alarmed ? Math.sin(time * 18) * 0.008 : 0]}
    >
      <PixelSprite
        x={0}
        z={0}
        time={time}
        artwork="pilot-four"
        pose={standing ? 2 : alarmed ? 1 : 0}
        height={2.7}
        alignCells
      />
      {!standing && (
        <group position={[0, 0.45, 0.35]}>
          <Block at={[0, 0, 0]} size={[0.7, 0.1, 0.13]} color="#536776" />
          <Block
            at={[-0.36, 0.12, 0]}
            size={[0.1, 0.32, 0.12]}
            color="#536776"
          />
          <Block
            at={[0.36, 0.12, 0]}
            size={[0.1, 0.32, 0.12]}
            color="#536776"
          />
          <Block
            at={[0, -0.25, -0.08]}
            size={[0.11, 0.5, 0.12]}
            color="#34465c"
          />
        </group>
      )}
    </group>
  );
}
const runwayCells = Array.from({ length: 15 * 27 }, (_, i) => ({
  x: ((i % 15) - 7) * 0.29,
  z: (Math.floor(i / 15) - 13) * 0.29,
  land: "uk",
  seed: ((i * 73) % 101) / 101,
}));
type Cell = { x: number; z: number; land: string; seed: number };
function VoxelLand({
  cells,
  progress,
  runway = false,
}: {
  cells: Cell[];
  progress: number;
  runway?: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const obj = useMemo(() => new Object3D(), []);
  useLayoutEffect(() => {
    const m = mesh.current!;
    cells.forEach((c, i) => {
      for (let layer = 0; layer < 2; layer++) {
        const f = c.land === "uk" ? drop(progress, c.seed, layer) : 0;
        obj.position.set(c.x, 0.1 + layer * 0.19 - f * 4, c.z);
        obj.scale.set(
          runway ? 0.28 : 0.043,
          0.185 * (1 - f * 0.85),
          runway ? 0.28 : 0.067,
        );
        obj.updateMatrix();
        m.setMatrixAt(i * 2 + layer, obj.matrix);
        const onRunway = runway && Math.abs(c.x) < 0.65;
        m.setColorAt(
          i * 2 + layer,
          new Color(
            layer === 0
              ? "#59616a"
              : onRunway
                ? "#626e74"
                : c.land === "ireland"
                  ? "#91a272"
                  : c.land === "france"
                    ? "#7d8d77"
                    : c.seed > 0.5
                      ? "#82916d"
                      : "#9a9e83",
          ),
        );
      }
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [cells, progress, runway, obj]);
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, cells.length * 2]}
      frustumCulled={false}
    >
      <boxGeometry />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  );
}
function SeaPlane() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshBasicMaterial color="#12283d" />
    </mesh>
  );
}
function CrumbleDust({ cells, progress }: { cells: Cell[]; progress: number }) {
  return (
    <>
      {cells
        .filter((c, i) => c.land === "uk" && i % 9 === 0)
        .map((c, i) => {
          const f = drop(progress, c.seed);
          if (f <= 0.02 || f >= 0.96) return null;
          return (
            <mesh
              key={`${c.x}-${c.z}`}
              position={[c.x + 0.03 * Math.sin(i), 0.5 + f * 0.8, c.z]}
            >
              <boxGeometry args={[0.028, 0.12 + f * 0.18, 0.028]} />
              <meshBasicMaterial
                color="#b4b6ac"
                transparent
                opacity={(1 - f) * 0.5}
              />
            </mesh>
          );
        })}
    </>
  );
}
export function Runway({ progress, time }: { progress: number; time: number }) {
  return (
    <>
      <SeaPlane />
      <VoxelLand cells={runwayCells} progress={progress} runway />
      <CrumbleDust cells={runwayCells} progress={progress} />
      {[-1.5, 1.5].map((x, i) => {
        const f = drop(progress, 0.45 + i * 0.1);
        return f > 0.95 ? null : (
          <group key={x} position={[x, -f * 4, -1.5 + i * 2]}>
            <Block at={[0, 0.55, 0]} size={[0.7, 0.65, 1.1]} color="#7b8989" />
            <Block at={[0, 0.9, 0]} size={[0.75, 0.12, 1.15]} color="#a1a69b" />
            <Block
              at={[0, 0.57, 0.56]}
              size={[0.52, 0.25, 0.03]}
              color="#314c5b"
            />
          </group>
        );
      })}
      {runwayCells
        .filter(
          (c) => Math.abs(Math.abs(c.x) - 0.87) < 0.03 && Math.abs(c.z) < 3.4,
        )
        .map((c, i) => {
          const f = drop(progress, c.seed);
          if (f > 0.2) return null;
          return (
            <Block
              key={`${c.x}-${c.z}`}
              at={[c.x, 0.36 - f * 3, c.z]}
              size={[0.065, 0.04, 0.065]}
              color={Math.sin(time * 12 + i) > 0.7 ? "#9c9b7c" : "#e3d7a4"}
              glow
              outline={false}
            />
          );
        })}
      {Array.from({ length: 12 }, (_, i) => {
        const z = (i - 6) * 0.58,
          f = drop(progress, ((i * 39) % 101) / 101);
        return f > 0.1 ? null : (
          <Block
            key={i}
            at={[0, 0.39 - f * 4, z]}
            size={[0.09, 0.008, 0.25]}
            color="#c7c9bc"
            outline={false}
          />
        );
      })}
      {Array.from({ length: 20 }, (_, i) => (
        <mesh
          key={i}
          position={[(i % 2 ? 1 : -1) * 2.22, -0.005, (i - 10) * 0.37]}
        >
          <boxGeometry args={[0.1, 0.012, 0.2]} />
          <meshBasicMaterial
            color="#d1d7ce"
            transparent
            opacity={smooth(progress) * 0.65}
          />
        </mesh>
      ))}
    </>
  );
}
export function IrelandMap({
  progress,
  time,
}: {
  progress: number;
  time: number;
}) {
  return (
    <>
      <SeaPlane />
      <VoxelLand
        cells={mapCells.filter(
          (c) => c.region === "ireland" || c.region === "northern-ireland",
        )}
        progress={progress}
      />
      <CrumbleDust
        cells={mapCells.filter(
          (c) => c.region === "ireland" || c.region === "northern-ireland",
        )}
        progress={progress}
      />
      {mapCells
        .filter(
          (c, i) =>
            c.edge &&
            (c.region === "ireland" || c.region === "northern-ireland") &&
            i % 3 === 0,
        )
        .map((c) => (
          <mesh key={`${c.x}-${c.z}`} position={[c.x, 0.0, c.z]}>
            <boxGeometry args={[0.06, 0.012, 0.06]} />
            <meshBasicMaterial
              color="#d2dad8"
              transparent
              opacity={progress * 0.45}
            />
          </mesh>
        ))}
      <group
        position={[-1.7, 0.55, -0.05]}
        rotation={[0, 0, Math.sin(time * 2) * 0.025]}
      >
        <Block at={[0, 0.42, 0]} size={[0.035, 1.2, 0.035]} color="#bdc4bd" />
        {["#579577", "#d9dbcd", "#bf9261"].map((c, i) => (
          <Block
            key={c}
            at={[0.12 + i * 0.15, 0.8, 0]}
            size={[0.15, 0.35, 0.03]}
            color={c}
            outline={false}
          />
        ))}
      </group>
    </>
  );
}
export function Crown({ progress }: { progress: number }) {
  const f = smooth((progress - 0.35) / 0.45);
  return (
    <group position={[0, 1.9, 0]}>
      {Array.from({ length: 36 }, (_, i) => {
        const seed = ((i * 37) % 101) / 101;
        return (
          <mesh
            key={i}
            position={[
              (seed - 0.5) * f * 1.7,
              0.1 + f * (0.8 + seed),
              Math.sin(i) * 0.15,
            ]}
          >
            <boxGeometry args={[0.018, 0.02, 0.018]} />
            <meshBasicMaterial
              color="#bda77b"
              transparent
              opacity={Math.sin(f * Math.PI) * 0.6}
            />
          </mesh>
        );
      })}
    </group>
  );
}
function Arc({ points, dark }: { points: number[][]; dark: boolean }) {
  const geom = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(points.flat(), 3));
    return g;
  }, [points]);
  return (
    <lineLoop geometry={geom}>
      <lineBasicMaterial
        color={dark ? "#304453" : "#91b8a0"}
        transparent
        opacity={dark ? 0.3 : 0.6}
      />
    </lineLoop>
  );
}
export function TradeNetwork({ progress }: { progress: number }) {
  const routes = useMemo(
    () =>
      Array.from({ length: 100 }, (_, i) => {
        const start =
          i < 38
            ? [-0.03, 1.6, 0.4]
            : i % 2
              ? [3.2, 1.1, 0.4]
              : [-2.7, 1.15, 0.4];
        const end = worldCells[(i * 47) % worldCells.length];
        return Array.from({ length: 12 }, (_, j) => {
          const t = j / 11;
          return [
            start[0] + (end[0] - start[0]) * t,
            start[1] + (end[1] - start[1]) * t + Math.sin(t * Math.PI) * 0.5,
            0.4,
          ];
        });
      }),
    [],
  );
  return (
    <group position={[0, 2.2, 0]} scale={[0.29, 0.29, 0.29]}>
      {worldCells.map((p) => (
        <Block
          key={`${p[0]}-${p[1]}`}
          at={[p[0], p[1], 0]}
          size={[0.135, 0.135, 0.08]}
          color="#526e70"
          outline={false}
        />
      ))}
      {routes.map((r, i) => (
        <Arc key={i} points={r} dark={i < 38 && progress > 0.18 + i * 0.006} />
      ))}
    </group>
  );
}
