import { BaseAdapter } from "./adapter.base";

declare global {
  interface Window {
    loadPyodide?: any;
  }
}

/** 适配 Pyodide，入口是一个 Python 源码文件（.py） */
export class PyodideAdapter extends BaseAdapter {
  private pyodide: any;

  constructor(private pyEntry: string, private pkgs: string[] = []) {
    super();
  }

  async init(_ctx: any) {
    // 动态加载 Pyodide 脚本
    if (!window.loadPyodide) {
      await new Promise<void>((resolve) => {
        const s = document.createElement("script");
        s.src =
          "https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js";
        s.onload = () => resolve();
        document.head.appendChild(s);
      });
    }

    // 初始化 pyodide
    this.pyodide = await window.loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.1/full/",
    });

    // 安装额外包
    if (this.pkgs?.length) {
      await this.pyodide.loadPackage(this.pkgs);
    }

    // 加载 Python 入口脚本
    const src = await (await fetch(this.pyEntry)).text();
    await this.pyodide.runPythonAsync(src + "\ninit()");

    this.emit({ type: "log", level: "info", message: "pyodide ready" });
  }

  async start() {
    await this.pyodide.runPythonAsync("start()");
  }

  async step(_input: any, dt: number) {
    const x = await this.pyodide.runPythonAsync(`step(${dt})`);
    this.emit({ type: "render", payload: { x } });
    this.emit({ type: "metrics", payload: { x } });
  }

  async teardown() {
    // Pyodide 无特殊清理
  }
}
