import type { PresenterDashboardEdit } from "./schema";
import "./dashboard-track.css";

const progress = (frame: number, start: number, duration: number) =>
  Math.max(0, Math.min(1, (frame - start) / duration));

const easeOut = (value: number) => 1 - (1 - value) ** 3;
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Cursor({ frame, cues }: { frame: number; cues: PresenterDashboardEdit["cues"] }) {
  const contacts = [
    { at: cues.open, x: 909, y: 503 },
    { at: cues.build, x: 506, y: 573 },
    { at: cues.preview, x: 768, y: 282 },
    { at: cues.feedback, x: 641, y: 601 },
    { at: cues.revise, x: 198, y: 376 },
    { at: cues.copy, x: 890, y: 282 },
    { at: cues.refresh, x: 768, y: 282 },
  ];
  const next = contacts.findIndex(({ at }) => at > frame);
  const current = contacts[next === -1 ? contacts.length - 1 : Math.max(0, next - 1)];
  const target = contacts[next] ?? current;
  const moving = easeOut(progress(frame, target.at - 19, 19));
  const tap = frame - current.at;
  const x = current.x + (target.x - current.x) * moving;
  const y = current.y + (target.y - current.y) * moving;
  return <div className="ad-cursor" style={{
    left: x, top: y,
    opacity: 1 - progress(frame, cues.refresh + 16, 12),
  }}>
    {tap >= 0 && tap < 12 && <span className="ad-click-ring" style={{
      transform: `translate(-50%, -50%) scale(${0.5 + tap / 7})`,
      opacity: 0.9 * (1 - tap / 12),
    }} />}
    <span className="ad-pointer" style={{ scale: tap >= 0 && tap <= 3 ? 0.84 : 1 }} />
  </div>;
}

function Dashboard({ edit, frame }: { edit: PresenterDashboardEdit; frame: number }) {
  const { cues } = edit;
  const revised = easeOut(progress(frame, cues.revise, 17));
  const isPreview = frame >= cues.preview;
  const reloading = frame >= cues.refresh && frame < cues.refresh + 13;
  const copyToast = frame >= cues.copy && frame < cues.copy + 55;
  const approval = frame >= cues.approve;
  const feedback = frame >= cues.feedback && frame < cues.revise + 8;
  const builds = frame >= cues.build;
  return <div className="ad-panel ad-board" style={{
    transform: `translateY(${12 * (1 - easeOut(progress(frame, cues.open, 15)))}px)`,
  }}>
    <header className="ad-header ad-toolbar">
      <span className="ad-title">{edit.title}</span>
      <div className="ad-tools">
        <span className={isPreview ? "ad-control ad-preview-active" : "ad-control"}>
          {reloading && <span className="ad-reloading" style={{
            transform: `rotate(${(frame - cues.refresh) * 32}deg)`,
          }} />}
          Preview
        </span>
        <span className={copyToast ? "ad-control ad-copied" : "ad-control"}>
          {copyToast ? "Copied" : "Copy link"}
        </span>
      </div>
    </header>
    <div className="ad-filter-shelf">
      <div className="ad-filters" style={{
        opacity: builds ? 1 - revised : 0,
        transform: `translateY(${-19 * revised}px) scale(${1 - revised * 0.06})`,
      }}>
        {edit.filters.map((label) => <span className="ad-filter" key={label}>{label} <span>⌄</span></span>)}
      </div>
      <span className="ad-filter ad-compact-filter" style={{ opacity: revised }}>
        Filters <span>⌄</span>
      </span>
    </div>
    <div className="ad-chart" style={{
      top: 194 - revised * 16,
      opacity: reloading ? 0.65 : 1,
    }}>
      <div className="ad-series">{edit.series}</div>
      <div className="ad-plot" style={{ height: 210 + 16 * revised }}>
        {edit.bars.map((height, index) => {
          const grow = easeOut(progress(frame, cues.build + 2 * index, 26));
          const spotlight = index === 4 && feedback;
          return <div className="ad-column" key={days[index]}>
            <div className="ad-bar" style={{
              height: `${height * grow * 100}%`,
              opacity: builds ? 1 : 0,
              backgroundColor: spotlight ? "#dbb9ff" : undefined,
            }} />
            <div className="ad-day">{days[index]}</div>
          </div>;
        })}
      </div>
    </div>
    {feedback && <div className="ad-message" style={{
      transform: `translateY(${10 * (1 - easeOut(progress(frame, cues.feedback, 12)))}px)`,
      opacity: 1 - progress(frame, cues.revise, 8),
    }}>
      <span className="ad-message-label">Product</span>{edit.critique}
    </div>}
    {approval && <div className="ad-message ad-approval" style={{
      scale: 0.94 + 0.06 * easeOut(progress(frame, cues.approve, 10)),
    }}>
      <span className="ad-check">✓</span>{edit.approval}
    </div>}
  </div>;
}

export function DashboardTrack({ edit, frame }: { edit: PresenterDashboardEdit; frame: number }) {
  const { cues, request, assistant } = edit;
  if (frame >= cues.terminal) {
    const typed = Math.ceil(request.length * progress(frame, cues.type, cues.submit - cues.type - 2));
    return <div className="ad-panel ad-prompt">
      <header className="ad-header"><span className="ad-assistant-mark">✦</span>{assistant}</header>
      <div className={frame >= cues.submit ? "ad-command ad-command-sent" : "ad-command"}>
        <span className="ad-chevron">›</span>
        <span>{request.slice(0, typed)}</span>
        {frame < cues.submit && <span className="ad-caret" />}
      </div>
    </div>;
  }
  if (frame >= cues.closeUp) return null;
  return <>
    {frame < cues.open
      ? <div className="ad-panel ad-prompt" style={{
          transform: `translateY(${-22 * (1 - easeOut(progress(frame, 0, 13)))}px)`,
        }}>
          <header className="ad-header"><span className="ad-ticket-mark">▤</span>Product <span className="ad-separator">/</span> Ticket</header>
          <div className="ad-ticket">{request}<span className="ad-open">↗</span></div>
        </div>
      : <Dashboard edit={edit} frame={frame} />}
    <Cursor frame={frame} cues={cues} />
  </>;
}
