import { WorkspaceManager, ResolvedArtifactPaths } from "../workspace/workspace-manager.js";

export type StageStatus = "pending" | "running" | "completed" | "failed" | "skipped";

export interface DiagnosticItem {
  level: "info" | "warn" | "error";
  code?: string;
  message: string;
  path?: string;
}

export interface StageExecutionRecord {
  stageName: string;
  status: StageStatus;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  outputArtefacts: string[];
  diagnostics: DiagnosticItem[];
}

export interface ExecutionOptions {
  cwd?: string;
  configPath?: string;
  verbose?: boolean;
  quiet?: boolean;
  json?: boolean;
  nonInteractive?: boolean;
  review?: boolean;
  approve?: string;
  target?: "astro" | "wordpress";
  from?: string;
  clean?: boolean;
}

export class ExecutionContext {
  readonly workspace: WorkspaceManager;
  readonly options: ExecutionOptions;
  readonly stageRecords: Map<string, StageExecutionRecord> = new Map();

  constructor(options: ExecutionOptions = {}) {
    this.options = options;
    this.workspace = new WorkspaceManager(options.cwd || process.cwd(), options.configPath);
  }

  getArtifactPaths(): ResolvedArtifactPaths {
    return this.workspace.getArtifactPaths();
  }

  recordStageStart(stageName: string): StageExecutionRecord {
    const record: StageExecutionRecord = {
      stageName,
      status: "running",
      startedAt: new Date().toISOString(),
      outputArtefacts: [],
      diagnostics: []
    };
    this.stageRecords.set(stageName, record);
    return record;
  }

  recordStageComplete(stageName: string, outputArtefacts: string[], diagnostics: DiagnosticItem[] = []): void {
    const record = this.stageRecords.get(stageName) || this.recordStageStart(stageName);
    record.status = "completed";
    record.completedAt = new Date().toISOString();
    if (record.startedAt) {
      record.durationMs = new Date(record.completedAt).getTime() - new Date(record.startedAt).getTime();
    }
    record.outputArtefacts = outputArtefacts;
    record.diagnostics = diagnostics;
  }

  recordStageFailed(stageName: string, error: unknown, diagnostics: DiagnosticItem[] = []): void {
    const record = this.stageRecords.get(stageName) || this.recordStageStart(stageName);
    record.status = "failed";
    record.completedAt = new Date().toISOString();
    if (record.startedAt) {
      record.durationMs = new Date(record.completedAt).getTime() - new Date(record.startedAt).getTime();
    }
    const message = error instanceof Error ? error.message : String(error);
    record.diagnostics.push({ level: "error", message }, ...diagnostics);
  }
}

