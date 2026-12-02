import { pos as place } from "../instagram-rpg/art";

const rankTiles = [
  {
    rank: "S",
    tile: "#f7ca71",
    slot: "#ffe6ac",
    edge: "#fff2ce",
    glyph: "01111/11000/11000/01110/00011/00011/11110",
  },
  {
    rank: "A",
    tile: "#f5a090",
    slot: "#4d333e",
    edge: "#674351",
    glyph: "01110/11011/11011/11111/11011/11011/11011",
  },
  {
    rank: "B",
    tile: "#aab5f3",
    slot: "#343d59",
    edge: "#465373",
    glyph: "11110/11011/11011/11110/11011/11011/11110",
  },
  {
    rank: "C",
    tile: "#91d9be",
    slot: "#2b4950",
    edge: "#3a5d61",
    glyph: "01111/11000/11000/11000/11000/11000/01111",
  },
  {
    rank: "D",
    tile: "#9aaaba",
    slot: "#354651",
    edge: "#475d66",
    glyph: "11110/11011/11011/11011/11011/11011/11110",
  },
];

function RankGlyph({ glyph }: { glyph: string }) {
  return (
    <svg
      viewBox="0 0 5 7"
      width={13}
      height={17}
      shapeRendering="crispEdges"
      style={place(8, 5)}
      aria-hidden
    >
      {glyph
        .split("/")
        .flatMap((row, y) =>
          [...row].map((pixel, x) =>
            pixel === "1" ? (
              <rect
                key={`${x},${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill="#222736"
              />
            ) : null,
          ),
        )}
    </svg>
  );
}

function Signature({
  firstPass,
  secondPass,
}: {
  firstPass: number;
  secondPass: number;
}) {
  const stroke = (
    <svg
      viewBox="0 0 78 24"
      width={78}
      height={24}
      shapeRendering="crispEdges"
      aria-label="OPUS handwritten in S tier"
    >
      <g fill="#903b35">
        <path d="M3 5h4V2h9v2h3v4h2v8h-3v4h-4v2H6v-2H2v-4H0V9h3Zm4 3H5v8h3v2h6v-4h2V7h-3V6H8Z" />
        <path d="M26 3h4V1h10v2h4v4h-1v5h-4v2H29v8h-5V8h2Zm4 3v4h8V6h-8Z" />
        <path d="M47 4h5v12h2v2h5v-3h2V2h5v15h-3v4h-5v2h-7v-2h-3v-4h-2V8h1Z" />
        <path
          d="M74 2h7v4h-9v3h5v2h4v8h-3v3h-9v-4h7v-4h-5v-2h-4V5h3v-2h4Z"
          transform="translate(-3 1)"
        />
        <path d="M4 23h22v-1h20v-1h16v1h12v1H33v1H4Z" fill="#bd6245" />
      </g>
    </svg>
  );
  return (
    <div style={place(72, 14, 78, 24)}>
      <div
        style={{
          ...place(0, 0, 78, 24),
          clipPath: `inset(0 0 50% ${firstPass * 100}%)`,
        }}
      >
        {stroke}
      </div>
      <div
        style={{
          ...place(0, 0, 78, 24),
          clipPath: `inset(50% ${secondPass * 100}% 0 0)`,
        }}
      >
        {stroke}
      </div>
    </div>
  );
}

function Wheel({ left, rotation }: { left: number; rotation: number }) {
  return (
    <svg
      viewBox="0 0 20 21"
      width={20}
      height={21}
      style={place(left, 170)}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path
        d="M4 0h13v5H4zM0 8h2V5h4V3h9v2h3v3h2v8h-2v3h-4v2H6v-2H2v-3H0z"
        fill="#141c29"
      />
      <path d="M4 8h2V6h8v2h2v8h-2v2H6v-2H4z" fill="#51616a" />
      <path d="M6 9h8v6H6z" fill="#283844" />
      <path
        d={
          rotation % 2
            ? "M6 9h2v2H6zm6 4h2v2h-2zM6 13h2v2H6zm6-4h2v2h-2z"
            : "M9 7h2v10H9zM5 11h10v2H5z"
        }
        fill="#91a4a2"
      />
      <path d="M9 11h2v2H9z" fill="#eee3bf" />
    </svg>
  );
}

export function TierBoard({
  x,
  y,
  wheelFrame,
  faceWidth,
  marked,
  firstPass,
  secondPass,
}: {
  x: number;
  y: number;
  wheelFrame: number;
  faceWidth: number;
  marked: boolean;
  firstPass: number;
  secondPass: number;
}) {
  return (
    <div style={place(x, y, 208, 192)}>
      <div
        style={{
          ...place(0, 165, 213, 25),
          background: "#102530",
          opacity: 0.61,
          clipPath:
            "polygon(5% 0,96% 0,96% 20%,100% 20%,100% 74%,95% 74%,95% 100%,5% 100%,5% 77%,0 77%,0 20%,5% 20%)",
        }}
      />
      <div
        style={{
          ...place(17, 149, 9, 29),
          background: "#6b7d7f",
          borderLeft: "3px solid #a1aaa0",
          borderRight: "2px solid #344650",
        }}
      />
      <div
        style={{
          ...place(182, 149, 9, 29),
          background: "#6b7d7f",
          borderLeft: "3px solid #a1aaa0",
          borderRight: "2px solid #344650",
        }}
      />
      <div
        style={{
          ...place(22, 167, 164, 6),
          background: "#2b3b4b",
          borderTop: "2px solid #718283",
        }}
      />
      <div
        style={{
          ...place(116, 167, 12, 14),
          border: "3px solid #263948",
          borderTop: "2px solid #82928c",
          boxShadow: "1px 1px #131c29",
          boxSizing: "border-box",
        }}
      />
      <Wheel left={12} rotation={wheelFrame} />
      <Wheel left={176} rotation={wheelFrame} />
      <div
        style={{
          ...place(0, 0, 208, 163),
          scale: `${faceWidth} 1`,
          transformOrigin: "50% 50%",
          background: "#131c29",
          clipPath:
            "polygon(2% 0,98% 0,98% 2%,100% 2%,100% 98%,98% 98%,98% 100%,2% 100%,2% 98%,0 98%,0 2%,2% 2%)",
        }}
      >
        <div style={{ ...place(3, 3, 202, 155), background: "#a66c4f" }} />
        <div style={{ ...place(3, 3, 202, 3), background: "#f6d69c" }} />
        <div style={{ ...place(4, 6, 3, 148), background: "#cea17b" }} />
        <div style={{ ...place(7, 6, 194, 148), background: "#1c2837" }} />
        {rankTiles.map(({ rank, tile, slot, edge, glyph }, index) => (
          <div key={rank} style={place(10, 11 + index * 28, 188, 26)}>
            <div
              style={{
                ...place(0, 0, 30, 26),
                background: tile,
                borderTop: "1px solid #fbecce",
                borderBottom: "2px solid #0003",
              }}
            >
              <RankGlyph glyph={glyph} />
            </div>
            <div
              style={{
                ...place(32, 0, 156, 26),
                background: slot,
                borderTop: `1px solid ${edge}`,
                borderBottom: "2px solid #0002",
              }}
            />
          </div>
        ))}
        {marked && <Signature firstPass={firstPass} secondPass={secondPass} />}
        <div
          style={{
            ...place(8, 154, 192, 4),
            background: "#c98a60",
            borderTop: "1px solid #f7cf95",
          }}
        />
        <div
          style={{
            ...place(156, 151, 14, 3),
            background: "#e9ddbb",
            borderBottom: "1px solid #62516a",
          }}
        />
        <div
          style={{
            ...place(174, 150, 15, 4),
            background: "#647982",
            borderBottom: "1px solid #354352",
          }}
        />
      </div>
    </div>
  );
}
