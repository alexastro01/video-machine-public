import { Easing, interpolate } from "remotion";
import type { ApprovalCard, TerminalEnding } from "./schema";
import { TerminalPrompt, TerminalReply } from "./TerminalPrompt";
import "./permission-stack.css";

const easeOut = Easing.out(Easing.cubic);
const settle = (age: number, frames: number) =>
  interpolate(age, [0, frames], [0, 1], {
    easing: easeOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export function PermissionStack({ cards, frame, terminal }: {
  cards: ApprovalCard[];
  frame: number;
  terminal?: TerminalEnding;
}) {
  const visible = cards.filter((card) => card.start <= frame).slice(-4);
  const front = visible.at(-1);
  if (!front) return null;

  if (terminal && frame >= terminal.reply.start) {
    const followUp = terminal.followUp;
    const showFollowUp = followUp && frame >= followUp.start;
    return <TerminalReply
      reply={terminal.reply}
      progress={settle(frame - terminal.reply.start, 13)}
      followUp={showFollowUp ? {
        text: followUp.text,
        progress: settle(frame - followUp.start, 10),
      } : undefined}
    />;
  }

  const arrival = front.start === 0 || front.danger ? 1 : settle(frame - front.start, 12);
  const nextClick = front.clicks.find((click) => click > frame) ?? Infinity;
  const lastClick = front.clicks.filter((click) => click <= frame).at(-1) ?? -Infinity;
  const press = Math.max(1 - settle(frame - lastClick, 8), 0.72 * settle(frame - nextClick + 3, 3));
  const ring = settle(frame - lastClick, 18);

  const tally = terminal?.tally;
  return <div className={`ap-permission-stack${terminal ? " ap-terminal-stack" : ""}`}>
    {visible.map((card, index) => {
      const active = card === front;
      const approved = frame >= card.clicks[card.clicks.length - 1] + 12;
      const depth = visible.length - 1 - index - (active ? 0 : 1 - arrival);
      const offset = active ? (1 - arrival) * 30 : -depth * 8;
      const rise = active ? (1 - arrival) * 50 : -depth * 37;
      const cardClass = terminal ? "ap-card ap-permission ap-terminal-card" : "ap-card ap-permission";
      return <div key={card.start} className={cardClass} style={{
        opacity: 1 - depth * 0.09,
        transform: `translate(${offset}px, ${rise}px) scale(${1 - depth * 0.019})`,
      }}>
        {terminal ? <TerminalPrompt card={card} approved={approved} press={active ? press : 0} /> : <>
          <div className="ap-permission-header">
          <span className="ap-terminal-mark" aria-hidden="true">›_</span>
          <span>Claude Code</span>
        </div>
        <div className="ap-permission-title">{card.title}</div>
        <div className={`ap-approve${approved ? " ap-approved" : ""}`} style={{
          transform: active ? `translateY(${press * 4}px) scale(${1 - press * 0.04})` : undefined,
          filter: active ? `brightness(${1 - press * 0.16})` : undefined,
        }}>
          {approved ? "Approved ✓" : "Approve"}
        </div>
        </>}
      </div>;
    })}
    {!terminal && <div className="ap-approval-pointer" style={{
      transform: `translate(${(1 - arrival) * 30 - 4 * press}px, ${(1 - arrival) * 50 - 4 * press}px) scale(${1 - press * 0.11})`,
    }}>
      {ring < 1 && <div className="ap-approval-ring" style={{
        opacity: (1 - ring) * 0.78,
        transform: `translate(-50%, -50%) scale(${0.37 + ring * 1.82})`,
      }} />}
      <svg width="54" height="65" viewBox="0 0 54 65" aria-hidden="true">
        <path d="M5 4 48 39l-17 3 8 15-9 5-9-16L8 57Z" />
      </svg>
    </div>}
    {tally && frame >= tally.start && <div className="ap-terminal-tally" style={{
      transform: `translateY(${-18 * (1 - settle(frame - tally.start, 12))}px)`,
    }}>{tally.text}</div>}
  </div>;
}
