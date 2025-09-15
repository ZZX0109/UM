// tools/fix-experiments.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src", "experiments");

const isTsx = (f) => /\.tsx$/i.test(f);
const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, s) => fs.writeFileSync(p, s);

function pickEntry(tsxFiles) {
  // 选一个最像入口的文件名
  const score = (name) => {
    const n = name.toLowerCase();
    return (
      (n.includes("index") ? 100 : 0) +
      (/(task|game)/.test(n) ? 10 : 0) +
      (n.endsWith(".tsx") ? 1 : 0)
    );
  };
  return tsxFiles.sort((a, b) => score(b) - score(a))[0];
}

function ensureDefaultExport(filePath) {
  let src = read(filePath);
  if (/export\s+default\s+/m.test(src)) return false;

  // 提取组件名（function/const 两种常见写法）
  const fnMatch   = src.match(/function\s+([A-Z]\w*)\s*\(/);
  const constMatch= src.match(/const\s+([A-Z]\w*)\s*=\s*\(/);
  const name = (fnMatch?.[1] || constMatch?.[1]);
  if (!name) return false;

  if (!/\n\s*export\s+default\s+([A-Z]\w*)\s*;?\s*$/m.test(src)) {
    src += `\n\nexport default ${name};\n`;
    write(filePath, src);
    return true;
  }
  return false;
}

function ensureIndexTsx(dir) {
  const idx = path.join(dir, "index.tsx");
  if (fs.existsSync(idx)) return false;

  const files = fs.readdirSync(dir).filter(isTsx);
  if (!files.length) return false;

  const entry = pickEntry(files);
  const rel   = `./${entry}`;
  const stub  = `export { default } from "${rel}";\n`;
  write(idx, stub);
  return true;
}

function walkDir(dir) {
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const it of items) {
    const p = path.join(dir, it.name);
    if (it.isDirectory()) {
      // 递归处理子目录
      walkDir(p);
      // 目录作为一个“实验单元”的入口
      ensureIndexTsx(p);
    } else if (it.isFile() && isTsx(it.name)) {
      ensureDefaultExport(p);
    }
  }
}

if (!fs.existsSync(root)) {
  console.error(`Not found: ${root}`);
  process.exit(1);
}

walkDir(root);
console.log("✔ 修复完成：为目录生成 index.tsx（如需）+ 补齐默认导出（如需）。");
