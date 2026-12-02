import { Pointer } from "./LaptopUI";
import { land, plan, pop, ramp, smooth } from "./buildMotion";

type Stock = (typeof plan.stocks)[number];
const red = "#ff766d";
function Trace({
  f,
  stock,
  index,
}: {
  f: number;
  stock: Stock;
  index: number;
}) {
  const flat = [0, 3, -2, 4, 2, 7, 1, 2, -1, 6, 4, 5, -2, 2, 0, 1, -3, 0];
  const samples = flat.map((_, i) => {
    const y = 37 + flat[(i + index * 3) % flat.length];
    return [6 + i * 28, y];
  });
  const a = samples[samples.length - 1];
  const drop = [
    [a[0], a[1]],
    [517, 42],
    [532, 73],
    [546, 66],
    [557, 109],
    [570, 103],
    [586, 168],
    [603, 162],
    [630, 184],
    [650, 177],
    [679, 184],
  ];
  const progress =
    ramp(f, stock.fall - (index === 0 ? 4 : 0), stock.land - 1) *
    (drop.length - 1);
  const at = Math.floor(progress),
    ratio = progress - at;
  const next = drop[Math.min(at + 1, drop.length - 1)];
  const tip = [
    drop[at][0] + (next[0] - drop[at][0]) * ratio,
    drop[at][1] + (next[1] - drop[at][1]) * ratio,
  ];
  const points = [...drop.slice(0, at + 1), tip]
    .map((p) => p.join(","))
    .join(" ");
  return (
    <svg viewBox="0 0 700 212" preserveAspectRatio="none" className="bf-trace">
      {[42, 102, 162].map((y) => (
        <path
          key={y}
          d={`M0 ${y}H700`}
          stroke="#50514e"
          strokeOpacity=".54"
          strokeWidth="1.5"
          strokeDasharray="5 8"
        />
      ))}
      <polyline
        points={samples.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="#c4cac6"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {progress > 0 && (
        <>
          <polygon
            points={`${points} ${tip[0]},211 ${a[0]},211`}
            fill="#fe6258"
            opacity=".085"
          />
          <polyline
            points={points}
            fill="none"
            stroke={red}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}
      <circle
        cx={tip[0]}
        cy={tip[1]}
        r={progress ? 6 : 4.5}
        fill={progress ? red : "#c4cac6"}
      />
    </svg>
  );
}
function Chart({
  f,
  stock,
  index,
  x,
  w,
}: {
  f: number;
  stock: Stock;
  index: number;
  x: number;
  w: number;
}) {
  return (
    <div
      className="bf-chart"
      style={{ left: x, top: 112, width: w, height: 291 }}
    >
      <header>
        <svg width="38" height="34" viewBox="0 0 38 34">
          <path
            d="M3 25l8-9 7 4 13-14"
            fill="none"
            stroke="#bec4bf"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{stock.name}</span>
      </header>
      <Trace f={f} stock={stock} index={index} />
    </div>
  );
}
function Stone({
  stock,
  f,
  left,
  width,
}: {
  stock: Stock;
  f: number;
  left: number;
  width: number;
}) {
  const t = f - stock.land;
  if (t < -12) return null;
  const double = stock.id === "crowd" || stock.id === "cloud";
  const legal = stock.id === "legal";
  const one = !legal && !double;
  const nameLines = stock.name.split(" ");
  const detailWords = stock.detail.split(" ");
  const detailLines = [
    detailWords.slice(0, 2).join(" "),
    detailWords.slice(2).join(" "),
  ];
  const y = (double ? 317 : 278) + land(f, stock.land, 320);
  const scale = width / 430;
  const figureY = double ? 224 : 202;
  const text = (
    str: string,
    y: number,
    size: number,
    weight: number,
    accent = false,
  ) => (
    <text
      x="211"
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight={weight}
      letterSpacing={size > 45 ? "-2.3" : "-.55"}
      fill={accent ? "#752c2b" : "#282b2d"}
    >
      {str}
    </text>
  );
  const bounce = (center: number, start: number) =>
    `translate(211 ${center}) scale(${pop(f, start)}) translate(-211 ${-center})`;
  return (
    <svg
      className="bf-stone"
      width={width}
      height={426 * scale}
      viewBox="0 0 430 426"
      style={{
        left,
        top: y,
        opacity: smooth(f, stock.land - 12, stock.land - 10),
        transform: `rotate(${Math.sin(t * 0.4) * 3 * (1 - smooth(t, 0, 14)) * (t >= 0 ? 1 : 0)}deg)`,
      }}
    >
      <defs>
        <linearGradient id={`stone-${stock.id}`} x2=".27" y2="1">
          <stop stopColor="#ddd9ce" />
          <stop offset=".58" stopColor="#c7c5bc" />
          <stop offset="1" stopColor="#abaea9" />
        </linearGradient>
      </defs>
      <path
        d="M34 369V131h15V105C49 51 119 16 205 11c84 5 151 39 161 87l8 13v14l17 8v245z"
        fill="#737775"
        stroke="#25282a"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M23 369V126h17V105C44 50 114 14 202 9c87 4 153 40 163 93v24h17v243z"
        fill={`url(#stone-${stock.id})`}
        stroke="#363a3b"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M40 348V141h15v-30C55 66 116 31 202 24c82 6 140 37 147 84v33h15v208"
        fill="none"
        stroke="#f5eee0"
        strokeOpacity=".66"
        strokeWidth="3"
      />
      <path
        d="M59 114l13 12-5 8 13 10m267 158-9 8 3 9-10 11"
        fill="none"
        stroke="#878b86"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M19 363h365l18 17v18H8v-17z"
        fill="#9ba09a"
        stroke="#363a3b"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M20 365h361l10 10H13z" fill="#d7d4c9" />
      <path
        d="M6 392h396l12 13v12H1v-14z"
        fill="#7e8580"
        stroke="#323638"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <g opacity={smooth(t, -1, 3)}>
        {legal ? (
          <>
            {text(nameLines[0], 124, 47, 770)}
            {text(nameLines[1], 173, 47, 770)}
          </>
        ) : (
          text(stock.name, double ? 143 : 125, double ? 48 : 60, 790)
        )}
        {stock.figure && (
          <g transform={bounce(figureY - 21, stock.land + 3)}>
            {text(stock.figure, figureY, double ? 75 : 80, 800, true)}
            <path
              d={`M${one ? 85 : 99} ${figureY + 13}h${one ? 252 : 224}`}
              stroke="#b44a44"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        )}
        {stock.detail && (
          <g transform={bounce(legal ? 240 : 260, stock.land + 6)}>
            {legal ? (
              <>
                {text(detailLines[0], 236, 41, 745)}
                {text(detailLines[1], 277, 40, 730)}
              </>
            ) : (
              <>
                {text(detailLines[0], 252, 36, 750)}
                {text(detailLines[1], 289, 36, 715)}
              </>
            )}
            <path
              d={legal ? "M104 288h216" : "M101 299h220"}
              stroke="#b44a44"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </g>
        )}
        {text(stock.date, double ? 303 : 337, 31, 620)}
      </g>
    </svg>
  );
}
export function StockEvidence({
  f,
  dual,
  legal,
}: {
  f: number;
  dual: boolean;
  legal: boolean;
}) {
  if (!dual) {
    const idx = legal ? 1 : 0,
      data = plan.stocks[idx];
    return (
      <>
        <Chart f={f} stock={data} index={idx} x={68} w={944} />
        <Stone f={f} stock={data} left={126} width={445} />
      </>
    );
  }
  const split = smooth(f, 637, 662);
  return (
    <>
      <Chart
        f={f}
        stock={plan.stocks[2]}
        index={2}
        x={68}
        w={650 - 191 * split}
      />
      {f >= 637 && (
        <Chart
          f={f}
          stock={plan.stocks[3]}
          index={3}
          x={552 + (1 - split) * 520}
          w={460}
        />
      )}
      {f >= 637 && f < 681 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: 1 - smooth(f, 667, 681),
          }}
        >
          <Pointer x={738 + (1 - split) * 520} y={153 + 6 * (1 - split)} />
        </div>
      )}
      <Stone f={f} stock={plan.stocks[2]} left={108} width={376} />
      <Stone f={f} stock={plan.stocks[3]} left={596} width={376} />
    </>
  );
}
