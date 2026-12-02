import { createContext, useContext, type CSSProperties, type ImgHTMLAttributes, type ReactNode } from "react";

// Adapt only the render-independent APIs used by the UK picture.
export type FrameState = { frame: number; revision: number };
export const FrameContext = createContext<FrameState>({ frame: 0, revision: 0 });
export const useCurrentFrame = () => useContext(FrameContext).frame;
export const useVideoConfig = () => ({ width: 1080, height: 1920, fps: 30, durationInFrames: 1230 });
export const staticFile = (path: string) => `assets/${path}`;
export function AbsoluteFill({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", ...style }}>{children}</div>;
}
export const Img = (props: ImgHTMLAttributes<HTMLImageElement>) => <img {...props} />;

type Pending = { revision: number; expected: number; rendered: Set<string>; resolve: () => void };
let pending: Pending | undefined;
export function beginFrame(revision: number, expected: number) {
  return new Promise<void>((resolve) => { pending = { revision, expected, rendered: new Set(), resolve }; });
}
export function completeCanvas(id: string, revision: number) {
  if (!pending || pending.revision !== revision) return;
  pending.rendered.add(id);
  if (pending.rendered.size === pending.expected) {
    pending.resolve();
    pending = undefined;
  }
}
