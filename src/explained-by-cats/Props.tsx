import type { CSSProperties } from "react";
import { Img, staticFile } from "remotion";

export const hand = '"Cat Hand", "Comic Sans MS", sans-serif';
const print = '"DM Sans", sans-serif';
const ink = "#242321";
const teal = "#157774";

export const box = (
  left: number,
  top: number,
  width: number,
  height: number,
): CSSProperties => ({ position: "absolute", left, top, width, height });

export function ramp(time: number, start: number, duration: number) {
  return Math.max(0, Math.min(1, (time - start) / duration));
}
export function ease(time: number, start: number, duration: number) {
  const p = ramp(time, start, duration);
  return p * p * (3 - 2 * p);
}
export function hop(time: number, start: number, duration: number) {
  return Math.sin(Math.PI * ramp(time, start, duration));
}

type AssetName =
  | "hero"
  | "tabby"
  | "mittens"
  | "boss"
  | "suitcase"
  | "finale"
  | "tuna"
  | "sunglasses"
  | "desk"
  | "laptop";
export function Cutout({
  id,
  art,
  x,
  feet,
  width,
  height,
  angle = 0,
  style,
}: {
  id: string;
  art: AssetName;
  x: number;
  feet: number;
  width: number;
  height: number;
  angle?: number;
  style?: CSSProperties;
}) {
  return (
    <Img
      src={staticFile(`episodes/${id}/art/${art}.webp`)}
      style={{
        ...box(x - width / 2, feet - height, width, height),
        objectFit: "contain",
        objectPosition: "center bottom",
        transformOrigin: "50% 85%",
        transform: `rotate(${angle}deg)`,
        ...style,
      }}
    />
  );
}

export function Cursor({
  x,
  y,
  opacity = 1,
  scale = 1,
}: {
  x: number;
  y: number;
  opacity?: number;
  scale?: number;
}) {
  return (
    <svg
      viewBox="0 0 50 64"
      aria-hidden
      style={{
        ...box(x, y, 45, 58),
        opacity,
        transformOrigin: "0 0",
        transform: `scale(${scale})`,
        filter: "drop-shadow(1px 2px 1px #0004)",
      }}
    >
      <path
        d="M4 4 L42 31 L27 34 L36 53 L28 58 L18 38 L7 49 Z"
        fill="#272625"
        stroke="white"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const workweeks = [
  [6, 7, 8, 9, 10],
  [13, 14, 15, 16, 17],
];
export function Calendar({
  second,
  first,
  friday,
  sendHover,
}: {
  second: number;
  first: number;
  friday: number;
  sendHover: number;
}) {
  // Monday-first July 2026. The selected cells form two continuous working weeks.
  const dates = Array.from({ length: 35 }, (_, i) => i - 1);
  const weekdays = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div
      style={{
        width: 700,
        height: 622,
        borderRadius: 22,
        overflow: "hidden",
        backgroundColor: "#fffefb",
        boxShadow: "0 6px 0 #c3bfb4, 0 13px 0 #e0ddd7, 5px 17px 21px #2f24151e",
        border: "4px solid #38352e",
        fontFamily: print,
        color: ink,
      }}
    >
      <div
        style={{
          height: 117,
          background: "#cf492e",
          color: "#fffaf2",
          display: "flex",
          alignItems: "center",
          padding: "0 39px",
          font: `bold 76px/1 ${hand}`,
          borderBottom: "4px solid #39352e",
        }}
      >
        July
      </div>
      <div
        style={{
          ...box(25, 142, 650, 47),
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
        }}
      >
        {weekdays.map((day, i) => (
          <div
            key={i}
            style={{
              textAlign: "center",
              fontSize: 29,
              fontWeight: 750,
              color: i > 4 ? "#aa9d93" : "#605b54",
            }}
          >
            {day}
          </div>
        ))}
      </div>
      <div
        style={{
          ...box(25, 195, 650, 304),
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gridTemplateRows: "repeat(5, 1fr)",
        }}
      >
        {dates.map((day, i) => {
          const w1 = workweeks[0].indexOf(day);
          const w2 = workweeks[1].indexOf(day);
          const selected =
            day === 10
              ? Math.max(friday, first)
              : w1 >= 0
                ? first
                : w2 >= 0
                  ? second
                  : 0;
          const valid = day >= 1 && day <= 31;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                textAlign: "center",
                fontSize: 42,
                fontWeight: 620,
              }}
            >
              {selected > 0 && (
                <div
                  style={{
                    ...box(0, 3, 94, 47),
                    opacity: selected,
                    borderRadius:
                      w1 === 0 || w2 === 0
                        ? "22px 0 0 22px"
                        : w1 === 4 || w2 === 4
                          ? "0 22px 22px 0"
                          : 0,
                    ...(day === 10 && first < 0.1 ? { borderRadius: 22 } : {}),
                    background: "#91d3b8",
                    transform: `scaleY(${0.65 + 0.35 * selected})`,
                  }}
                />
              )}
              <span
                style={{
                  position: "relative",
                  color: i % 7 > 4 ? "#b2a99d" : ink,
                }}
              >
                {valid ? day : ""}
              </span>
            </div>
          );
        })}
      </div>
      <div
        style={{ ...box(35, 508, 631, 1), borderTop: "2px solid #ddd8cd" }}
      />
      <div
        style={{
          ...box(521, 531, 137, 59),
          borderRadius: 16,
          background: friday + first + second < 0.1 ? "#d4d6ce" : teal,
          boxShadow: sendHover ? "0 0 0 5px #79bfa770" : undefined,
          color: "white",
          display: "grid",
          placeItems: "center",
          fontFamily: print,
          fontSize: 31,
          fontWeight: 680,
        }}
      >
        Send
      </div>
    </div>
  );
}

export function FridayCard({ half, fold }: { half: boolean; fold: number }) {
  const hinge = half ? fold : 0;
  return (
    <div
      style={{
        position: "relative",
        width: 278,
        height: 338,
        filter: "drop-shadow(3px 10px 7px #28251d25)",
      }}
    >
      <div
        style={{
          ...box(0, 0, 278, 172),
          background: "#fffbee",
          overflow: "hidden",
          borderRadius: "11px 11px 0 0",
          border: "3px solid #302d28",
          borderBottomWidth: 0,
        }}
      >
        <div
          style={{
            background: "#ce4933",
            height: 52,
            borderBottom: "3px solid #302d28",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 66,
            width: "100%",
            textAlign: "center",
            font: `bold 80px ${hand}`,
          }}
        >
          FRI
        </div>
      </div>
      <div
        style={{
          ...box(0, 172, 278, 150),
          transformOrigin: "50% 0",
          transform: `perspective(450px) rotateX(${-177 * hinge}deg)`,
          backfaceVisibility: "hidden",
          border: "3px solid #302d28",
          borderTopWidth: 0,
          borderRadius: "0 0 11px 11px",
          background: "linear-gradient(#fffbee, #f6f0df)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: 174,
            height: 15,
            background: "#92c5b0",
            margin: "26px auto 0",
            borderRadius: 7,
          }}
        />
        <div
          style={{
            width: 126,
            height: 15,
            background: "#92c5b0",
            margin: "14px auto",
            borderRadius: 7,
          }}
        />
      </div>
      {[69, 210].map((x) => (
        <div
          key={x}
          style={{
            ...box(x, -14, 12, 40),
            borderRadius: 8,
            background: "#3c3a35",
          }}
        />
      ))}
    </div>
  );
}
