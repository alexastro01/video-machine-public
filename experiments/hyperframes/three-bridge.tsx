import { Suspense, useContext, useId, useLayoutEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { FrameContext, completeCanvas } from "./bridge";

function FixedSize({ width, height }: { width: number; height: number }) {
  const { set, setSize: resize } = useThree();
  const [setSize] = useState(() => resize);
  useLayoutEffect(() => {
    setSize(width, height);
    set({ setSize: () => undefined });
    return () => set({ setSize });
  }, [height, set, setSize, width]);
  return null;
}

function DrawFrame({ id }: { id: string }) {
  const { frame, revision } = useContext(FrameContext);
  const { advance, gl } = useThree();
  useLayoutEffect(() => {
    // Camera and geometry layout effects commit before this last child.
    advance(frame / 30, false);
    gl.getContext().finish();
    completeCanvas(id, revision);
  }, [advance, frame, gl, id, revision]);
  return null;
}

export function ThreeCanvas({ children, width, height, ...props }: Omit<ComponentProps<typeof Canvas>, "children"> & { children: ReactNode; width: number; height: number }) {
  const clock = useContext(FrameContext);
  const id = useId();
  return <Canvas {...props} resize={{ offsetSize: true }} frameloop="never" style={{ width, height, ...props.style }}>
    <FixedSize width={width} height={height} />
    <FrameContext.Provider value={clock}>
      <Suspense fallback={null}>
        {children}
        <DrawFrame id={id} />
      </Suspense>
    </FrameContext.Provider>
  </Canvas>;
}
