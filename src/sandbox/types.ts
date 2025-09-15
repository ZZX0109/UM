export type RuntimeTarget = "worker" | "wasm" | "pyodide";

export interface Manifest {
  id: string;
  name: string;
  version: string;
  runtime: {
    target: RuntimeTarget;
    entry: string;
    tickRate?: number;
    wasi?: boolean;
    pyodide?: { packages?: string[]; allowlist?: string[] };
  };
  io?: {
    inputSchema?: Array<"keyboard" | "mouse">;
    outputChannels?: Array<"canvas" | "audio" | "dom">;
  };
  permissions?: {
    net?: "none" | "fetch";
    fs?: "memfs";
  };
}

export type SandboxEvent =
  | { type: "render"; payload?: any }
  | { type: "metrics"; payload: Record<string, number> }
  | { type: "log"; level: "info" | "warn" | "error"; message: string }
  | { type: "trial_end" | "session_end"; payload?: any }
  | { type: "error"; error: string };

export interface Adapter {
  init(ctx: Record<string, any>): Promise<void>;
  start(params?: Record<string, any>): Promise<void>;
  step(input: any, dt: number): Promise<void>;
  pause?(): void;
  resume?(): void;
  stop?(reason?: string): Promise<void>;
  teardown(): Promise<void>;
  onEvent?: (evt: SandboxEvent) => void;
}
