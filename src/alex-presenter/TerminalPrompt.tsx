import type { ApprovalCard, TerminalEnding } from "./schema";
import "./terminal-prompt.css";

function TerminalHeader() {
  return <div className="ap-terminal-header">
    <span className="ap-terminal-sigil" aria-hidden="true">✳</span>
    <span>Claude Code</span>
  </div>;
}

export function TerminalPrompt({ card, approved, press }: {
  card: ApprovalCard;
  approved: boolean;
  press: number;
}) {
  return <>
    <TerminalHeader />
    <div className={`ap-terminal-body${card.danger ? " ap-terminal-danger" : ""}`}>
      <div className="ap-terminal-tool">{card.tool}</div>
      <div className="ap-terminal-question">{card.title}</div>
      <div className="ap-terminal-rule" />
      <div className="ap-terminal-selection" style={{
        backgroundColor: `rgba(168, 149, 240, ${0.23 + press * 0.37})`,
        transform: `translateY(${press * 4}px)`,
      }}>
        <span className="ap-terminal-chevron">❯</span>
        <span><span className="ap-terminal-digit">1.</span> Yes</span>
        <span className="ap-terminal-enter" aria-hidden="true">↵</span>
      </div>
      <div className="ap-terminal-no"><span className="ap-terminal-digit">2.</span> No</div>
      <div className={`ap-terminal-status${approved ? " ap-terminal-approved" : ""}`}>
        {approved ? "✓ Approved" : "Esc to cancel"}
      </div>
    </div>
  </>;
}

export function TerminalReply({ reply, progress, followUp }: {
  reply: TerminalEnding["reply"];
  progress: number;
  followUp?: { text: string; progress: number };
}) {
  return <div className="ap-permission-stack ap-terminal-stack">
    <div className="ap-card ap-permission ap-terminal-card ap-terminal-reply" style={{
      transform: `translateY(${28 * (1 - progress)}px) scale(${0.98 + 0.02 * progress})`,
    }}>
      <TerminalHeader />
      <div className={`ap-terminal-reply-body${followUp ? " ap-terminal-reply-thread" : ""}`}>
        <div className="ap-terminal-tool">{reply.speaker}</div>
        {followUp && <div className="ap-terminal-reply-history">{reply.text}</div>}
        <div className="ap-terminal-bubble" style={followUp ? {
          transform: `translateY(${14 * (1 - followUp.progress)}px)`,
        } : undefined}>
          {followUp?.text ?? reply.text}
        </div>
      </div>
    </div>
  </div>;
}
