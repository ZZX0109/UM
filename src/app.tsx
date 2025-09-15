import { useMemo, useState } from "react";

// 1) 扫描 experiments 下所有 TS/TSX
const files = import.meta.glob("/src/experiments/**/*.{tsx,ts}", { eager: true }) as Record<
  string,
  any
>;

// 2) 过滤掉任何包含 /components/ 的文件（只保留真正的实验）
const items = Object.entries(files)
  .filter(([p]) => !p.includes("/components/"))
  .map(([p, mod]) => {
    const Comp = mod.default as React.FC | undefined;
    if (!Comp) return null;

    // 友好名称：优先用每个文件里导出的 meta.title；没有就用文件名
    const name =
      (mod.meta && mod.meta.title) ||
      p
        .split("/")
        .pop()!
        .replace(/\.(tsx|ts)$/, "");

    return { path: p, name, Comp };
  })
  .filter(Boolean) as { path: string; name: string; Comp: React.FC }[];

export default function App() {
  const [idx, setIdx] = useState(0);
  const current = items[idx];

  return (
    <div style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ marginBottom: 8 }}>实验切换器</h1>
      <div style={{ marginBottom: 12 }}>
        <span style={{ marginRight: 8, color: "#666" }}>扫描到实验：</span>
        <b>{items.length}</b>
      </div>

      <select
        value={idx}
        onChange={(e) => setIdx(Number(e.target.value))}
        style={{ width: 520, height: 32 }}
      >
        {items.map((it, i) => (
          <option key={it.path} value={i}>
            {it.name} · <small style={{ color: "#888" }}>{it.path.replace("/src/", "")}</small>
          </option>
        ))}
      </select>

      <div style={{ marginTop: 20, padding: 16, border: "1px solid #eee", borderRadius: 8 }}>
        {current ? <current.Comp /> : <em>未选择实验</em>}
      </div>
    </div>
  );
}
