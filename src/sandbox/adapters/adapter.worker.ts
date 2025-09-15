import { BaseAdapter } from "./adapter.base";

/**
 * WorkerAdapter
 * 用于加载 Web Worker 运行实验逻辑
 */
export class WorkerAdapter extends BaseAdapter {
  private worker?: Worker;

  constructor(private entryAbsPath: string) {
    super();
  }

  async init(_ctx: any) {
    // 用 URL 生成 worker（Vite 支持 import.meta.url）
    const url = new URL(this.entryAbsPath, import.meta.url);
    this.worker = new Worker(url, { type: "module" });

    this.worker.onmessage = (e) => this.emit(e.data);
    this.worker.postMessage({ cmd: "init" });
  }

  async start(_params?: any) {
    this.worker?.postMessage({ cmd: "start" });
  }

  async step(_input: any, dt: number) {
    this.worker?.postMessage({ cmd: "step", dt });
  }

  async teardown() {
    this.worker?.terminate();
  }
}
