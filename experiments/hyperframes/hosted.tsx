import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { FrameContext, beginFrame } from "./bridge";
import { UkWorld } from "../../src/pixel/UkWorld";
import { ReviewCaptions } from "../../src/components/ReviewCaptions";
import { ukState } from "../../src/pixel/uk-state";
import type { Episode } from "../../src/engine/schema";
import episodeData from "../../episodes/uk-disappears/episode.json";
import captions from "../../episodes/uk-disappears/captions.json";

const episode = episodeData as unknown as Episode;
const root = createRoot(document.getElementById("uk-picture")!);
let revision = 0;
const hf = window as typeof window & {
  __hf: { buildReady: Record<string, Promise<unknown>> };
  __hyperframes?: { getVariables?: () => { showCaptions?: boolean } };
};

async function renderAt(time: number) {
  const frame = Math.max(0, Math.min(299, Math.round(time * 30)));
  const state = ukState(episode, frame / 30);
  const done = beginFrame(++revision, state.view === "cockpit" ? 2 : 1);
  const showCaptions = hf.__hyperframes?.getVariables?.().showCaptions !== false;
  flushSync(() => root.render(
    <FrameContext.Provider value={{ frame, revision }}>
      <UkWorld episode={episode} portrait />
      {showCaptions && <ReviewCaptions episode={episode} captions={captions} portrait />}
    </FrameContext.Provider>,
  ));
  await done;
}

const ready = Promise.all([
  document.fonts.ready,
  ...["pixel/miko-pilot-four-v1.png", "pixel/uk-scenes/cockpit-frame-v1.png", "pixel/uk-scenes/calais-v1.png"].map((file) => {
    const image = new Image();
    image.src = `assets/${file}`;
    return image.decode();
  }),
]).then(() => renderAt(0));
hf.__hf ??= { buildReady: {} };
hf.__hf.buildReady ??= {};
hf.__hf.buildReady.uk = ready;
window.addEventListener("hf-seek", ((event: CustomEvent<{ time: number; waitUntil: (promise: Promise<unknown>) => void }>) => {
  event.detail.waitUntil(ready.then(() => renderAt(event.detail.time)));
}) as EventListener);
