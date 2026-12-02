import { AbsoluteFill, Img, staticFile } from "remotion";
import "../../src/components/Typography";
import oldSheet from "../../public/pixel/miko-tudor-actions.json";
import newSheet from "../../public/pixel/miko-actions-four-v1.json";

type Sheet = {
  width: number;
  height: number;
  crop: { x: number; y: number; width: number; height: number };
  cells: {
    originX: number;
    originY: number;
    left: number;
    top: number;
    right: number;
    bottom: number;
  }[];
};
function Crop({
  sheet,
  file,
  index,
  face = false,
}: {
  sheet: Sheet;
  file: string;
  index: number;
  face?: boolean;
}) {
  const c = sheet.cells[index],
    crop = {
      x: c.left - 2,
      y: c.top - 2,
      width: c.right - c.left + 5,
      height: c.bottom - c.top + 5,
    };
  const region = face
    ? {
        x: crop.x + crop.width * 0.06,
        y: crop.y,
        width: crop.width * 0.88,
        height: crop.height * 0.72,
      }
    : crop;
  const scale = Math.min(380 / region.width, 330 / region.height);
  return (
    <div
      style={{
        width: 380,
        height: 330,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          width: region.width * scale,
          height: region.height * scale,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(file)}
          style={{
            position: "absolute",
            width: sheet.width * scale,
            height: sheet.height * scale,
            left: -(c.originX + region.x) * scale,
            top: -(c.originY + region.y) * scale,
            imageRendering: "pixelated",
            maxWidth: "none",
          }}
        />
      </div>
    </div>
  );
}
export function Comparison() {
  const poses = [
    { name: "Shivering", old: 1, new: 0 },
    { name: "Flint and steel", old: 2, new: 1 },
    { name: "Eating", old: 4, new: 2 },
    { name: "Bracing", old: 7, new: 3 },
  ];
  return (
    <AbsoluteFill
      style={{
        background: "#eee7dc",
        fontFamily: "DM Sans",
        color: "#202b38",
        padding: "48px 56px",
      }}
    >
      <div style={{ fontSize: 46, fontWeight: 800 }}>Four poses vs eight</div>
      <div style={{ fontSize: 24, marginTop: 10 }}>
        Matching actions shown at the same display height. Nearest sampling; no
        lighting, grading or blur.
      </div>
      <div style={{ fontSize: 22, marginTop: 8 }}>
        Old sheet: {oldSheet.width}×{oldSheet.height} · New sheet:{" "}
        {newSheet.width}×{newSheet.height}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "180px repeat(4,380px)",
          gap: 16,
          marginTop: 36,
          alignItems: "center",
        }}
      >
        <div />
        {[
          "8 POSES · BODY",
          "4 POSES · BODY",
          "8 POSES · FACE",
          "4 POSES · FACE",
        ].map((t) => (
          <div
            key={t}
            style={{ fontSize: 21, fontWeight: 800, textAlign: "center" }}
          >
            {t}
          </div>
        ))}
        {poses.map((p) => (
          <Row key={p.name} name={p.name} old={p.old} next={p.new} />
        ))}
      </div>
    </AbsoluteFill>
  );
}
function Row({ name, old, next }: { name: string; old: number; next: number }) {
  return (
    <>
      <div style={{ fontSize: 26, fontWeight: 700 }}>{name}</div>
      <Crop sheet={oldSheet} file="pixel/miko-tudor-actions.png" index={old} />
      <Crop
        sheet={newSheet}
        file="pixel/miko-actions-four-v1.png"
        index={next}
      />
      <Crop
        sheet={oldSheet}
        file="pixel/miko-tudor-actions.png"
        index={old}
        face
      />
      <Crop
        sheet={newSheet}
        file="pixel/miko-actions-four-v1.png"
        index={next}
        face
      />
    </>
  );
}
