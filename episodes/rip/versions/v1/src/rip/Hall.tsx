import { Img } from "remotion";
import {
  art,
  activeLine,
  Cel,
  celAt,
  ease,
  edit,
  Mark,
  out,
  progress,
  pulse,
  voiceLift,
} from "./rig";

const hall = edit.hall;

function Corridor() {
  return (
    <svg
      className="rip-world-art"
      viewBox="0 0 1080 1920"
      width="1080"
      height="1920"
    >
      <defs>
        <linearGradient id="rip-wall" x1="0" y1="0" x2="1" y2=".8">
          <stop stopColor="#e3dfcf" />
          <stop offset=".64" stopColor="#c0c8b9" />
          <stop offset="1" stopColor="#9daea2" />
        </linearGradient>
        <linearGradient id="rip-floor" x2=".15" y2="1">
          <stop stopColor="#798e83" />
          <stop offset=".5" stopColor="#a6b4a6" />
          <stop offset="1" stopColor="#c2c7b6" />
        </linearGradient>
        <linearGradient id="rip-office" x1="0" x2="1" y2="1">
          <stop stopColor="#f2ce91" />
          <stop offset=".27" stopColor="#e7c49a" />
          <stop offset="1" stopColor="#9b806e" />
        </linearGradient>
        <pattern
          id="rip-hall-etch"
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="4" r=".85" fill="#635b48" />
        </pattern>
      </defs>
      <path d="M0 0H1080V1920H0Z" fill="url(#rip-wall)" />
      <path d="M0 0H1080V343L0 467Z" fill="#8e9e95" />
      <path d="M0 446 1080 323v19L0 470Z" fill="#526a62" />
      <path d="M0 468 1080 344v7L0 479Z" fill="#e8eadb" />
      <path d="M-110 48 630 0h238L-36 133Z" fill="#73877d" />
      <path
        d="m-67 65 756-70h81L-50 101Z"
        fill="#fff9d7"
        stroke="#dbe2c8"
        strokeWidth="8"
      />
      <path d="M0 916 1080 856v24L0 959Z" fill="#d9dbca" />
      <path d="M0 955 1080 876v529L0 1539Z" fill="#82988c" />
      <path d="M0 967 1080 887" stroke="#667d72" strokeWidth="5" />
      <g stroke="#708879" strokeWidth="3" opacity=".8">
        {[38, 199, 356, 507, 663, 813, 968].map((x) => (
          <path key={x} d={`M${x} ${977 - x * 0.077}v541`} />
        ))}
      </g>
      <path d="M0 1500 1080 1410v510H0Z" fill="url(#rip-floor)" />
      <path d="M0 1470 1080 1384v33L0 1516Z" fill="#60776d" />
      <g stroke="#788c7e" fill="none" strokeWidth="3">
        <path d="m-60 1826 651-361m-180 485 262-498m210 493-104-492m364 300-288-329M0 1612l1080-87M0 1786l1080-94" />
      </g>
      <path d="M-30 613 251 545l175 905-401 63z" fill="#f8e7bc" opacity=".22" />
      <path
        d="M23 641 143 613v392L23 1013Z"
        fill="#617a70"
        stroke="#4e675f"
        strokeWidth="6"
      />
      <path d="m35 658 94-23v347l-94 10z" fill="#a9c5b6" />
      <path d="m37 665 89-21v80l-89 72z" fill="#c6dbca" />
      <path d="m35 805 95-22" stroke="#597267" strokeWidth="8" />
      <path
        d="m301 525 135-15v85l-135 15z"
        fill="#acb7a8"
        stroke="#809286"
        strokeWidth="3"
      />
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          d={`m312 ${536 + i * 9} 110-12`}
          stroke="#718577"
          strokeWidth="3"
        />
      ))}
      <path d="M550 480 1027 480v1069l-470 33z" fill="#43554e" opacity=".45" />
      <rect
        x="563"
        y="467"
        width="451"
        height="1065"
        rx="5"
        fill="#53665d"
        stroke="#43564e"
        strokeWidth="6"
      />
      <rect
        x="577"
        y="479"
        width="423"
        height="1038"
        rx="3"
        fill="#879888"
        stroke="#d6d7bf"
        strokeWidth="3"
      />
      <path d="M589 596H988V1513H589Z" fill="url(#rip-office)" />
      <path d="M589 596h399v143l-399-23z" fill="#dbbd94" />
      <path d="M599 650h156v354H599Z" fill="#bba379" />
      <path d="M607 661h140v333H607Z" fill="#dfc99b" />
      <path
        d="M621 812h103m-103 8h85m-85 9h97"
        stroke="#c5ad88"
        strokeWidth="4"
      />
      <path d="M589 1238h399v275H589Z" fill="#937c6b" />
      <path d="M589 1240h399" stroke="#735e53" strokeWidth="8" />
      <path
        d="m680 1512 6-268m115 267-39-267"
        fill="none"
        stroke="#857062"
        strokeWidth="3"
      />
      <path d="M589 1460h399v52H589Z" fill="#b09477" opacity=".6" />
      <path d="M587 1511h409v13H578Z" fill="#d4ccb3" />
      <rect
        width="1080"
        height="1920"
        fill="url(#rip-hall-etch)"
        opacity=".18"
      />
    </svg>
  );
}

function Door({ f }: { f: number }) {
  const opened = ease(f, hall.doorOpens, hall.doorOpen);
  const knocks = hall.knocks.reduce((v, k) => v + pulse(f, k, 8), 0);
  const leafW = 399;
  return (
    <>
      <div className="rip-door-aperture">
        <div
          className="rip-door"
          style={{
            transform: `perspective(1230px) rotateY(${-opened * 81 + knocks * 0.65}deg)`,
            width: leafW,
          }}
        >
          <div className="rip-door-upper" />
          <div className="rip-door-lower" />
          <div className="rip-lock">
            <i />
          </div>
          <div className="rip-door-kick" />
          {opened > 0.12 && opened < 0.996 && (
            <svg
              viewBox="0 0 42 64"
              width="42"
              height="64"
              style={{
                position: "absolute",
                left: -20,
                top: 421,
                transform: `rotateY(${opened * 72}deg)`,
                opacity: 1 - ease(f, hall.doorOpen - 6, hall.doorOpen),
              }}
            >
              <path
                d="M1 45q4-9 9-12l9-23q3-8 9-5 4 2 1 11l-5 12 8-10q4-4 7 0 3 4-2 11L25 51l-12 7z"
                fill="#d1a27d"
                stroke="#554439"
                strokeWidth="2.6"
              />
              <path
                d="m23 30-6 13m12-10-6 12"
                fill="none"
                stroke="#8a654c"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="m0 43 14 8-5 12H0z"
                fill="#343647"
                stroke="#272637"
                strokeWidth="2"
              />
            </svg>
          )}
        </div>
      </div>
      <div className="rip-transom">
        <b />
        {hall.label}
        <b />
      </div>
    </>
  );
}

function Reaper({ f }: { f: number }) {
  const walkEnd = hall.knocks[0] - 16;
  const walk = f < walkEnd;
  const exhale = f >= hall.exhale - 15;
  const travel = ease(f, hall.start - 9, walkEnd);
  const x = 143 + travel * 259;
  const baseline = 1540;
  const length = ease(f, hall.start, hall.start + 79);
  const knockLean = hall.knocks.reduce(
    (v, frame) => v + pulse(f, frame - 5, 11),
    0,
  );
  const speaking = voiceLift(f);
  const walkCel = celAt("walk", ((f - hall.start) * 1000) / 60, true);
  // Let the walk cels carry the footfalls. The growing train is attached behind the hip.
  const liftActive = f >= hall.raise && f < hall.lowerEnd + 6;
  const upper = Math.round(9 * ease(f, hall.raise, hall.raise + 53));
  const lower = Math.round(9 * (1 - ease(f, hall.holdEnd, hall.lowerEnd)));
  const line = activeLine(f);
  const openness = line?.mouth[f - line.frame] ?? 0;
  const lowered = f >= hall.lowerEnd;
  const poseW = lowered ? 233 : 246;
  const poseH = lowered ? 487 : 483;
  const height = walk ? 793 : liftActive ? 879 : 813;
  const actionY = baseline - height - speaking;
  const transform = `translateX(-50%) rotate(${knockLean * 1.7}deg)`;
  const anchor = {
    left: x + knockLean * 13,
    top: actionY,
    transform,
    transformOrigin: "54% 97%",
  };
  const tint = `brightness(${0.98 - length * 0.075 - (exhale ? 0.05 : 0)})`;
  return (
    <>
      <div
        className="rip-actor-shadow"
        style={{ left: x - 152, top: baseline - 9, width: 278, opacity: 0.3 }}
      />
      {!liftActive && (
        <svg
          width="385"
          height="530"
          style={{
            position: "absolute",
            left: x - 277,
            top: baseline - 514,
            opacity: length * 0.99,
            transform: `scaleX(${0.73 + 0.27 * length}) scaleY(${0.7 + 0.3 * length})`,
            transformOrigin: "73% 8%",
          }}
          viewBox="0 0 385 530"
        >
          <path
            d="M219 6q37-19 61 24l44 259-34 190q-52 7-86 24-53 22-93 10-43 0-87-14 62-23 81-91l49-247z"
            fill="#332a33"
          />
          <path
            d="M204 81q6 122-48 278-12 65-53 114 62-29 85-84l40-203z"
            fill="#4a3945"
          />
          <path
            d="M241 122q-5 140-42 222-31 90-63 127 56-24 84-100z"
            fill="#261f29"
          />
        </svg>
      )}
      {walk ? (
        <div>
          <Cel
            name="walk"
            index={walkCel}
            height={height}
            style={{ ...anchor, filter: tint }}
          />
          <Cel
            name="walk"
            index={walkCel}
            height={height}
            style={{
              ...anchor,
              filter: "brightness(.65)",
              opacity: length * 0.79,
              maskImage: "linear-gradient(black 4%,transparent 25%)",
            }}
          />
        </div>
      ) : liftActive ? (
        <Cel
          name="lift"
          index={f < hall.holdEnd ? upper : lower}
          height={height}
          style={{ ...anchor, filter: tint }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            ...anchor,
            height,
            width: (height * poseW) / poseH,
            filter: tint,
          }}
        >
          <Img
            src={art(lowered ? "lower.webp" : "knock.webp")}
            style={{ width: "100%", height: "100%" }}
          />
          {openness > 0.18 && (
            <svg
              viewBox={`0 0 ${poseW} ${poseH}`}
              width="100%"
              height="100%"
              style={{ position: "absolute", inset: 0 }}
            >
              {lowered ? (
                <path
                  d={`M160.5 94q3.2-1.7 6.6-1.7-1.2 ${1.5 + openness * 2.7} -4.3 ${1.7 + openness * 2.3}z`}
                  fill="#8b5949"
                />
              ) : (
                <path
                  d={`M151 89.4q5.2 1.6 10.1-.8-1.2 ${5 + openness * 4.2} -5.9 ${6.5 + openness * 2.7} -3.1 0 -4.2-6.4z`}
                  fill="#a96655"
                />
              )}
            </svg>
          )}
        </div>
      )}
    </>
  );
}

function LaptopInsert({ f }: { f: number }) {
  // All transforms reach their final value on the impact frame. The following 60 frames hold it.
  const at = Math.min(f, hall.slam);
  const into = out(at, hall.insert, hall.insert + 24);
  const slam = progress(at, hall.slam - 11, hall.slam);
  const travel = 1 - slam * slam;
  return (
    <div className="rip-insert">
      <div className="rip-insert-light" />
      <div
        className="rip-computer"
        style={{
          transform: `translate(-50%,-50%) rotate(${-3 + into * 1.3}deg) scale(${0.92 + into * 0.08})`,
        }}
      >
        <div className="rip-display">
          <i className="rip-camera-eye" />
          <div className="rip-glass">
            <div className="rip-glass-ambient" />
            <div className="rip-screen-mark">
              <Mark size={96} color="#bc7960" />
            </div>
            <div className="rip-empty-composer">
              <i />
            </div>
            {f >= hall.slam - 11 && (
              <div
                className="rip-ban"
                style={{ transform: `translateY(${-480 * travel}px)` }}
              >
                <svg
                  viewBox="0 0 64 64"
                  width="64"
                  height="64"
                  aria-hidden="true"
                >
                  <path
                    d="M20 4h24l16 16v24L44 60H20L4 44V20z"
                    fill="#9d4838"
                  />
                  <path
                    d="M19 32h26"
                    stroke="#fff4db"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
                <div>
                  <strong>{hall.banner[0]}</strong>
                  <span>{hall.banner[1]}</span>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="rip-hinge" />
        <svg
          className="rip-keyboard"
          viewBox="0 0 990 270"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="rip-metal" x2=".1" y2="1">
              <stop stopColor="#888287" />
              <stop offset=".75" stopColor="#68636b" />
              <stop offset="1" stopColor="#58555b" />
            </linearGradient>
          </defs>
          <path
            d="M40 1H950L988 245Q988 258 951 266H42Q4 262 2 245Z"
            fill="url(#rip-metal)"
            stroke="#46454b"
            strokeWidth="5"
          />
          <path
            d="m86 15 817 0 15 139H72z"
            fill="#4e4c54"
            stroke="#a7a1a2"
            strokeWidth="3"
          />
          {[0, 1, 2, 3].map((row) => (
            <g key={row}>
              {Array.from({ length: 13 }, (_, i) => {
                const left = 94 + i * 62 - row * 1.7;
                const y = 23 + row * 31;
                if (row === 3 && i > 3 && i < 9) return null;
                const width = row === 3 && i === 3 ? 365 : 52;
                return (
                  <g key={i}>
                    <rect
                      x={left}
                      y={y + 3}
                      width={width}
                      height="22"
                      rx="4"
                      fill="#262830"
                    />
                    <rect
                      x={left}
                      y={y}
                      width={width}
                      height="20"
                      rx="4"
                      fill="#393c43"
                      stroke="#929296"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </g>
          ))}
          <path
            d="m382 171 229 0 5 66H377z"
            fill="#77747a"
            stroke="#4e4d54"
            strokeWidth="3"
          />
          <path d="M24 249h941" fill="none" stroke="#9a9093" strokeWidth="3" />
        </svg>
      </div>
    </div>
  );
}

export function Hall({ f }: { f: number }) {
  if (f >= hall.insert && f < hall.holdEnd) return <LaptopInsert f={f} />;
  const close = f >= hall.exhale - 10;
  const open = ease(f, hall.doorOpens, hall.doorOpen);
  const alexCel =
    f < hall.eyesClose
      ? 0
      : f < hall.exhale
        ? Math.min(6, 1 + Math.floor((f - hall.eyesClose) / 3))
        : Math.min(11, 6 + Math.floor((f - hall.exhale) / 6));
  const tilt = pulse(f, hall.exhale, 53);
  const pan = ease(f, hall.start, hall.knocks[0] - 15);
  const cam = close
    ? "translate(-179px,70px) scale(1.89)"
    : `translate(${23 - 23 * pan}px,0) scale(${1.032 - 0.032 * pan})`;
  return (
    <div
      className="rip-hall-camera"
      style={{
        transform: cam,
        transformOrigin: close ? "770px 844px" : "74% 64%",
      }}
    >
      <Corridor />
      <div
        className="rip-actor-shadow"
        style={{ left: 672, top: 1498, width: 257, opacity: open * 0.27 }}
      />
      <div
        style={{
          position: "absolute",
          left: 589,
          top: 586,
          width: 398,
          height: 930,
          overflow: "hidden",
        }}
      >
        <Cel
          name="alex"
          index={alexCel}
          height={841}
          style={{
            left: `calc(50% - ${23 * (1 - open)}px)`,
            bottom: 1,
            transform: `translateX(-50%) rotate(${tilt * 0.8}deg) scaleY(${1 - tilt * 0.007})`,
            transformOrigin: "50% 100%",
          }}
        />
      </div>
      <Door f={f} />
      <Reaper f={f} />
    </div>
  );
}
