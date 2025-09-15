import type { Adapter, SandboxEvent } from "../types";

/**
 * BaseAdapter
 * 所有 Adapter 的抽象基类，提供事件分发能力
 */
export abstract class BaseAdapter implements Adapter {
  onEvent?: (evt: SandboxEvent) => void;

  protected emit(evt: SandboxEvent) {
    this.onEvent?.(evt);
  }

  abstract init(ctx: any): Promise<void>;
  abstract start(params?: any): Promise<void>;
  abstract step(input: any, dt: number): Promise<void>;

  async stop(_r?: string) {
    // 子类可选择实现
  }

  abstract teardown(): Promise<void>;
}
