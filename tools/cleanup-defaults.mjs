import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src", "experiments");
if (!fs.existsSync(root)) {
  console.error("Not found:", root);
  process.exit(1);
}

const files = [];
function collect(dir) {
  for (const it of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, it.name);
    if (it.isDirectory()) collect(p);
    else if (it.isFile() && /index\.tsx$/i.test(it.name)) files.push(p);
  }
}
collect(root);

let changed = 0;
for (const f of files) {
  let src = fs.readFileSync(f, "utf8");

  // 先移除所有 "export default EnhancedBanditTask;"
  const before = src;
  src = src.replace(/^\s*export\s+default\s+EnhancedBanditTask;\s*$/gm, "");

  // 只保留第一个 default 导出，后面的都删掉（防御性处理）
  const lines = src.split(/\r?\n/);
  let seen = false;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*export\s+default\s+/);
    if (m) {
      if (!seen) seen = true;       // 保留第一个
      else lines[i] = "";           // 删掉后续的
    }
  }
  const out = lines.join("\n");

  if (out !== before) {
    fs.writeFileSync(f, out);
    changed++;
    console.log("fixed:", f);
  }
}
console.log(`✔ 清理完成，修改 ${changed} 个文件`);
