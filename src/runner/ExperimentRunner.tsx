import { useEffect, useRef, useState } from "react";
import { SandboxKernel } from "../sandbox/kernel";
import type { Manifest, SandboxEvent } from "../sandbox/types";

export default function ExperimentRunner({ manifest }: { manifest: Manifest }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [x, setX] = useState(0);

  useEffect(() => {
    let kernel: SandboxKernel | undefined;

    (async () => {
      kernel = await SandboxKernel.create(manifest);
      kernel.onEvent = (e: SandboxEvent) => {
        if (e.type === "render") setX(e.payload?.x ?? 0);
        if (e.type === "log") console.log("[sandbox]", e.message);
        if (e.type === "error") console.error("[sandbox]", e.error);
      };
      await kernel.start();
    })();

    return () => { kernel?.stop(); kernel?.teardown(); };
  }, [manifest]);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.beginPath();
    ctx.arc(20 + x * 50, 40, 8, 0, Math.PI * 2);
    ctx.fillStyle = "blue";
    ctx.fill();
  }, [x]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={120}
      tabIndex={0}
      style={{ border: "1px solid #444", outline: "none", marginTop: 12 }}
    />
  );
}
