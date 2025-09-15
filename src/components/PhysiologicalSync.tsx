// src/components/PhysiologicalSync.tsx
import React from "react";
import Button from "./Button";
import { usePhysiologicalSync } from "./PhysiologicalSyncContext";

export default function PhysiologicalSync() {
  const { isConnected, start, stop, samples, clear } = usePhysiologicalSync();

  return (
    <div style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8, display: "inline-block" }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Physiological Sync</div>
      <div style={{ fontSize: 12, marginBottom: 8 }}>
        状态：{isConnected ? "已连接（模拟）" : "未连接"}，样本：{samples.length}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {!isConnected ? (
          <Button size="sm" onClick={start}>连接</Button>
        ) : (
          <Button size="sm" variant="secondary" onClick={stop}>断开</Button>
        )}
        <Button size="sm" variant="ghost" onClick={clear}>清空数据</Button>
      </div>
    </div>
  );
}
