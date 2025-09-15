import { BaseAdapter } from "./adapter.base";

/** 适配 wasm-pack 生成的 JS glue 文件，例如 /src/pkg/wasm_demo.js */
export class WasmAdapter extends BaseAdapter {
  private mod: any;

  constructor(private glueJsPath: string) {
    super();
  }

  async init(_ctx: any) {
    // 让 Vite 正常处理
    this.mod = await import(this.glueJsPath);

    if (this.mod.default) {
      await this.mod.default();
    }
    if (this.mod.init) {
      this.mod.init();
    }

    this.emit({ type: "log", level: "info", message: "wasm ready" });
  }

  async start() {
    if (this.mod.start) this.mod.start();
  }

  async step(_input: any, dt: number) {
    if (this.mod.step) {
      const x = this.mod.step(dt);
      this.emit({ type: "render", payload: { x } });
      this.emit({ type: "metrics", payload: { x } });
    }
  }

  async teardown() {
    // wasm 一般无需额外清理
  }
}
