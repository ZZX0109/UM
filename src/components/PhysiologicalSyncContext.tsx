// src/components/PhysiologicalSyncContext.tsx
import React, { createContext, useContext, useMemo, useRef, useState } from "react";

export type PhysioSample = {
  t: number;         // 时间戳（ms）
  hr?: number;       // 心率 bpm
  gsr?: number;      // 皮电
  resp?: number;     // 呼吸
};

type Ctx = {
  isConnected: boolean;
  samples: PhysioSample[];
  start: () => void;
  stop: () => void;
  clear: () => void;
};

const PhysiologicalSyncContext = createContext<Ctx | null>(null);

export function PhysiologicalSyncProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setConnected] = useState(false);
  const [samples, setSamples] = useState<PhysioSample[]>([]);
  const timerRef = useRef<number | null>(null);

  const start = () => {
    if (timerRef.current) return;
    setConnected(true);
    // ⚠️ 这里是“模拟数据”的占位实现：每 200ms 推一条假数据
    timerRef.current = window.setInterval(() => {
      setSamples((arr) => [
        ...arr,
        {
          t: Date.now(),
          hr: 60 + Math.round(Math.random() * 20),
          gsr: Math.random(),
          resp: 12 + Math.random() * 3,
        },
      ]);
    }, 200) as unknown as number;
  };

  const stop = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setConnected(false);
  };

  const clear = () => setSamples([]);

  const value = useMemo<Ctx>(() => ({ isConnected, samples, start, stop, clear }), [isConnected, samples]);

  return <PhysiologicalSyncContext.Provider value={value}>{children}</PhysiologicalSyncContext.Provider>;
}

export function usePhysiologicalSync() {
  const ctx = useContext(PhysiologicalSyncContext);
  if (!ctx) {
    // 允许未包裹 Provider 时也不崩（返回 no-op）
    return {
      isConnected: false,
      samples: [] as PhysioSample[],
      start: () => {},
      stop: () => {},
      clear: () => {},
    };
  }
  return ctx;
}
