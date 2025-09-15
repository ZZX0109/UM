// src/sandbox/kernel.ts
import type { Adapter, Manifest, SandboxEvent } from "./types";
import { WorkerAdapter } from "./adapters/adapter.worker";
import { WasmAdapter } from "./adapters/adapter.wasm";
import { PyodideAdapter } from "./adapters/adapter.pyodide";

export class SandboxKernel {
  private adapter!: Adapter;
  private running = false;
  private last = 0;
  private tickRate = 60;
  onEvent?: (evt: SandboxEvent) => void;

  /** 工厂：根据 manifest 创建并初始化内核 */
  static async create(manifest: Manifest) {
    const k = new SandboxKernel();
    await k.setup(manifest);
    return k;
  }

  /** 根据 target 选择对应 Adapter，并完成初始化 */
  private async setup(manifest: Manifest) {
    this.tickRate = manifest.runtime.tickRate ?? 60;
    const { target, entry, pyodide } = manifest.runtime;

    if (target === "worker") {
      this.adapter = new WorkerAdapter(entry);
    } else if (target === "wasm") {
      this.adapter = new WasmAdapter(entry);
    } else {
      this.adapter = new PyodideAdapter(entry, pyodide?.packages);
    }

    this.adapter.onEvent = (e) => this.onEvent?.(e);
    await this.adapter.init({ manifest });
  }

  /** 启动循环 */
  async start(params?: any) {
    await this.adapter.start(params);
    this.running = true;
    this.last = performance.now();
    this.loop();
  }

  /** 固定步长循环：以 tickRate 推进 step(dt) */
  private loop = () => {
    if (!this.running) return;
    const now = performance.now();
    const dt = (now - this.last) / 1000; // 秒
    const fixed = 1 / this.tickRate;

    let acc = dt;
    while (acc >= fixed) {
      this.adapter.step({}, fixed);
      acc -= fixed;
    }
    this.last = now;
    requestAnimationFrame(this.loop);
  };

  /** 停止与清理 */
  async stop(reason?: string) {
    this.running = false;
    if (this.adapter.stop) await this.adapter.stop(reason);
  }
  async teardown() {
    await this.adapter.teardown();
  }
}
