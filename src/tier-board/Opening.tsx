import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { wordBounce } from "../developer/word-bounce";
import type { Episode } from "../engine/schema";
import {
  Feet,
  Shadow,
  mix,
  out,
  pos,
  pulse,
  smooth,
} from "../instagram-rpg/art";
import { Sprite } from "../job-market/Paint";
import dialogue from "../../episodes/alex-astro-ai-models-tier-list-2026/transcript-source.json";
import { TierBoard } from "./Board";

const alexWords = dialogue.words.filter((word) => word.speaker === "alex");
const opusWords = dialogue.words.filter((word) => word.speaker === "opus");
const board = { x: 31, y: 104 };

function FieldCaption({
  page,
  time,
  x,
  bottom,
}: {
  page: (typeof dialogue.pages)[number];
  time: number;
  x: number;
  bottom: number;
}) {
  const safeAnchor = Math.round(x);
  const y = Math.round(bottom) - 5;
  return (
    <div data-field-caption={page.speaker}>
      <div
        style={{
          ...pos(0, y),
          translate: `clamp(9px, calc(${safeAnchor}px - 50%), calc(261px - 100%)) -100%`,
          boxSizing: "border-box",
          width: "max-content",
          padding: "3px 7px 4px",
          whiteSpace: "nowrap",
          background: "#15212d",
          color: "#fff8e8",
          border: "1px solid #617678",
          boxShadow: "0 2px #0b1722",
          font: '850 15px/16px "DM Sans", sans-serif',
          letterSpacing: "-.3px",
        }}
      >
        {page.words.map((word, index) => (
          <span
            key={word.start}
            style={{
              visibility: time >= word.start ? "visible" : "hidden",
              color: word.gold ? "#ffd57b" : undefined,
            }}
          >
            {index > 0 ? " " : ""}
            {word.text}
          </span>
        ))}
      </div>
      <div
        style={{
          ...pos(safeAnchor - 3, y - 1, 7, 5),
          background: "#15212d",
          clipPath: "polygon(0 0,100% 0,50% 100%)",
        }}
      />
    </div>
  );
}

function ErasingArm({
  x,
  feet,
  wristX,
  wristY,
  contact,
}: {
  x: number;
  feet: number;
  wristX: number;
  wristY: number;
  contact: number;
}) {
  const shoulderY = feet - 56;
  const elbowY = Math.round(mix(wristY + 6, shoulderY, 0.55));
  const sleeve = `M${x + 11} ${shoulderY}L${wristX + 5} ${elbowY}L${wristX + 2} ${wristY + 8}`;
  return (
    <svg
      width={270}
      height={480}
      viewBox="0 0 270 480"
      style={pos(0, 0)}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path
        d={sleeve}
        fill="none"
        stroke="#182334"
        strokeWidth={9}
        strokeLinejoin="bevel"
      />
      <path
        d={sleeve}
        fill="none"
        stroke="#3b5275"
        strokeWidth={5}
        strokeLinejoin="bevel"
      />
      <rect x={wristX - 3} y={wristY + 3} width={7} height={6} fill="#d49460" />
      <rect
        x={wristX - 8}
        y={wristY - 5}
        width={17}
        height={10}
        fill="#48343a"
      />
      <path
        d={`M${wristX - 7} ${wristY - 6}h14v2h3v6h-16v-2h-2z`}
        fill="#f1d3a0"
      />
      <rect
        x={wristX - 5}
        y={wristY - 5}
        width={10}
        height={2}
        fill="#fff0c9"
      />
      {contact > 0 &&
        contact < 1 &&
        [0, 1, 2, 3].map((index) => (
          <rect
            key={index}
            x={wristX - 9 + ((index * 7) % 17)}
            y={wristY - 6 - (index % 3) - Math.round(5 * contact)}
            width={(index % 2) + 1}
            height={1}
            fill={index % 2 ? "#b3664f" : "#fff2ce"}
            opacity={Math.sin(Math.PI * contact)}
          />
        ))}
    </svg>
  );
}

export function TierBoardOpening({
  episode,
  showCaptions,
  audioEnabled,
}: {
  episode: Episode;
  showCaptions: boolean;
  audioEnabled: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const time = frame / fps;
  const edit = episode.tierBoardOpening;
  const reveal = episode.scenes.find(
    (scene) => scene.action === "reveal-tier-board",
  );
  const erase = episode.scenes.find(
    (scene) => scene.action === "erase-tier-board",
  );
  if (!edit || !reveal || !erase)
    throw new Error("The tier-list opening is missing its action timings");

  const revealFrame = Math.round(reveal.start * fps);
  const eraseFrame = Math.round(erase.start * fps);
  const blankSide = frame < revealFrame;
  const wiping = frame >= eraseFrame;
  const camera = wiping
    ? { zoom: 1.34, x: -39, y: -4 }
    : blankSide
      ? { zoom: 1, x: 0, y: 0 }
      : { zoom: 1.14, x: -18, y: -24 };
  const scale = Math.min(width / 270, height / 480);
  const rolling = frame < edit.rollEndFrame;
  const travel = out(frame, 0, edit.rollEndFrame);
  const boardX = Math.round(mix(-58, board.x, travel));
  const boardJostle = rolling
    ? Math.round(Math.sin(frame * 0.48) * (1 - travel) * 2)
    : 0;
  const faceWidth = blankSide
    ? 1 - 0.41 * smooth(frame, edit.turnFrame + 5, revealFrame - 1)
    : 1;

  const [outbound, inbound] = edit.wipePasses;
  const firstPass = smooth(frame, ...outbound);
  const secondPass = smooth(frame, ...inbound);
  const eraserX = Math.round(105 + 83 * (firstPass - secondPass));
  const eraserY = Math.round(123 + 11 * smooth(frame, outbound[1], inbound[0]));
  const recoil = blankSide || wiping ? 0 : pulse(frame, revealFrame, 20);

  const alex = wiping
    ? {
        x: eraserX - 18,
        feet: 223,
        height: 83,
        lift: 0,
        cel: "alex-back" as const,
      }
    : {
        x: boardX + 103 - Math.round(4 * recoil),
        feet: Math.round(
          mix(326, 364, smooth(frame, 18, edit.rollEndFrame + 12)) + 6 * recoil,
        ),
        height: 83,
        lift:
          blankSide && frame < edit.turnFrame
            ? Math.round(wordBounce(frame, fps, alexWords, 6))
            : 0,
        cel:
          frame >= edit.turnFrame + 7
            ? ("alex-back" as const)
            : frame >= edit.turnFrame
              ? ("alex-quest-rear-left" as const)
              : frame < 24
                ? ("alex-side" as const)
                : ("alex-front" as const),
      };
  const opus = {
    x: 198,
    feet: 357,
    height: 78,
    lift: Math.round(wordBounce(frame, fps, opusWords, 6)),
  };
  const page = showCaptions
    ? dialogue.pages.find((item) => item.start <= time && time < item.end)
    : undefined;
  const speaking = page?.speaker === "opus" ? opus : alex;

  return (
    <AbsoluteFill style={{ background: "#101925", overflow: "hidden" }}>
      <div
        style={{
          ...pos(
            (width - scale * 270) / 2,
            (height - scale * 480) / 2,
            270,
            480,
          ),
          overflow: "hidden",
          scale: `${scale}`,
          transformOrigin: "0 0",
        }}
      >
        <div
          style={{
            ...pos(camera.x, camera.y, 270, 480),
            scale: `${camera.zoom}`,
            transformOrigin: "0 0",
          }}
        >
          <Img
            src={staticFile(`episodes/${episode.id}/room.png`)}
            style={{ ...pos(0, 0, 270, 480), imageRendering: "pixelated" }}
          />
          <TierBoard
            x={boardX}
            y={board.y + boardJostle}
            wheelFrame={Math.floor((boardX + 58) / 6)}
            faceWidth={faceWidth}
            marked={!blankSide}
            firstPass={firstPass}
            secondPass={secondPass}
          />
          <Shadow x={alex.x} y={alex.feet} w={35} h={7} alpha={0.58} />
          <Feet
            name={alex.cel}
            x={alex.x}
            y={alex.feet - alex.lift}
            h={alex.height}
          />
          {!blankSide && !wiping && (
            <>
              <Shadow x={opus.x} y={opus.feet} w={31} h={6} alpha={0.55} />
              <Sprite
                name="opus-shrug"
                subject="opus"
                x={opus.x}
                y={opus.feet - opus.height - opus.lift}
                h={opus.height}
              />
              <div
                style={{
                  ...pos(opus.x - 26, opus.feet - 48 - opus.lift, 11, 3),
                  background: "#bd6245",
                  borderLeft: "3px solid #f2c296",
                  rotate: "-58deg",
                  boxShadow: "0 1px #432c38",
                }}
              />
            </>
          )}
          {wiping && frame < inbound[1] + 10 && (
            <ErasingArm
              x={alex.x}
              feet={alex.feet}
              wristX={eraserX}
              wristY={
                eraserY +
                Math.round(
                  12 * (1 - out(frame, eraseFrame, outbound[0])) +
                    20 * smooth(frame, inbound[1], inbound[1] + 10),
                )
              }
              contact={frame < inbound[0] ? firstPass : secondPass}
            />
          )}
        </div>
        {page && (
          <FieldCaption
            page={page}
            time={time}
            x={camera.x + speaking.x * camera.zoom}
            bottom={
              camera.y +
              (speaking.feet - speaking.height - speaking.lift) * camera.zoom
            }
          />
        )}
      </div>
      {audioEnabled && (
        <>
          <Audio src={staticFile(episode.audio.narration)} />
          <Audio src={staticFile(episode.audio.effects)} />
        </>
      )}
    </AbsoluteFill>
  );
}
