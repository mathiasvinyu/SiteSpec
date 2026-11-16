export type ProcessTarget = 'web' | 'cms';
export type ProcessState = 'stopped' | 'starting' | 'running' | 'stopping' | 'error';

export interface ProcessStatus {
  target: ProcessTarget;
  state: ProcessState;
  pid?: number;
  port: number;
  url: string;
  uptimeSeconds?: number;
  startedAt?: string;
  error?: string;
  recentLogs: string[];
}

export interface OrchestratorStatusResponse {
  workspaceDir: string;
  projectName: string;
  web: ProcessStatus;
  cms: ProcessStatus;
}

export interface OrchestratorStartOptions {
  workspaceDir: string;
  target?: 'all' | 'web' | 'cms';
}

export interface OrchestratorStopOptions {
  workspaceDir: string;
  target?: 'all' | 'web' | 'cms';
}
