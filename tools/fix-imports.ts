// tools/fix-imports.mjs
// @ts-nocheck
import fs from "fs";
import path from "path";

const ROOT = path.resolve(process.cwd(), "src", "experiments");

const exts = new Set([".ts", ".tsx", ".js", ".jsx"]);
const targetStarts = ["../components/", "../../components/", "../../../components/"];
const targetCtx = ["../components/PhysiologicalSyncContext", "../../components/PhysiologicalSyncContext", "../../../components/PhysiologicalSyncContext"];

let changed = 0;
let scanned = 0;

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) {
      walk(p);
    } else if (exts.has(path.extname(p))) {
      fixFile(p);
    }
  }
}

function fixFile(file) {
  scanned++;
  let src = fs.readFileSync(file, "utf8");
  let out = src;

  // 1) 统一 components 别名
  for (const prefix of targetStarts) {
    out = out.replace(
      new RegExp(`from\\s+["']${prefix}([^"']+)["']`, "g"),
      (_m, p1) => `from "@/components/${p1.replace(/^\\.\\//, "")}"`
    );
  }

  // 2) 单独兼容 Context 的常见相对路径
  for (const prefix of targetCtx) {
    out = out.replace(
      new RegExp(`from\\s+["']${prefix}["']`, "g"),
      `from "@/components/PhysiologicalSyncContext"`
    );
  }

  if (out !== src) {
    fs.writeFileSync(file, out, "utf8");
    changed++;
    console.log("✔ fixed:", path.relative(process.cwd(), file));
  }
}

if (!fs.existsSync(ROOT)) {
  console.error("experiments 目录未找到：", ROOT);
  process.exit(1);
}

walk(ROOT);
console.log(`\nDone. scanned=${scanned}, changed=${changed}`);
