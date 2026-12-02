import { Img, staticFile } from "remotion";
import type { PresenterAdviceTrack } from "./schema";
import "./advice-track.css";

const easeOut = (value: number) => 1 - (1 - Math.max(0, Math.min(1, value))) ** 3;

export function AdviceTrack({ track, frame }: {
  track: PresenterAdviceTrack;
  frame: number;
}) {
  const { cards } = track;
  const next = cards.findIndex(({ start }) => start > frame);
  const index = next < 0 ? cards.length - 1 : Math.max(0, next - 1);
  const active = cards[index];
  const age = frame - active.start;
  const settle = active.resetStack ? 0 : 1 - easeOut(age / 12);
  const nudge = Math.sin(age * 0.65) * settle;
  const olderCards = active.resetStack ? [] : cards.slice(Math.max(0, index - 2), index);
  return <div className="ap-advice-stack">
    {olderCards.map((card, offset) => {
      const depth = olderCards.length - offset;
      return <div className="ap-advice-card ap-advice-previous" key={card.start} style={{
        transform: `translate(${depth * -13}px, ${depth * -20}px) rotate(${depth * -0.7}deg)`,
      }} />;
    })}
    <div className="ap-advice-card" style={{
      transform: `translate(${(index % 2 ? -1 : 1) * 37 * settle}px, ${19 * settle}px) rotate(${nudge * 2.1}deg)`,
      borderColor: active.resetStack ? active.accent : undefined,
    }}>
      <div className="ap-advice-rule" style={{ background: active.accent }} />
      <div className="ap-advice-label">
        {active.graphics
          ? <div className="ap-advice-icons">
            {active.graphics.map(({ file, size }) => <span className="ap-advice-mark" key={file}>
              <Img src={staticFile(file)} alt="" style={{ width: size, height: size }} />
            </span>)}
          </div>
          : <span className="ap-advice-mark" style={{ color: active.accent }}>{active.mark}</span>}
        <span>{active.label}</span>
      </div>
    </div>
  </div>;
}
