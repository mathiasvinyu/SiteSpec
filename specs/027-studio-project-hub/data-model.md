# Phase 1 Data Model: 027 Studio Project Hub & AI Workspace Orchestrator

## 1. Process Orchestrator Entities

### `OrchestratedProcess`
Represents an active or stopped child development process managed by Studio.

```typescript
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
```

---

## 2. Studio Project Hub State

### `ProjectWorkspaceMeta`
Represents metadata discovered about an opened workspace directory.

```typescript
export interface ProjectWorkspaceMeta {
  path: string;
  name: string;
  hasSpec: boolean;
  hasWeb: boolean;
  hasCms: boolean;
  hasAgentDocs: boolean;
  specArchetype?: string;
  routesCount: number;
  contentTypesCount: number;
}
```

---

## 3. In-Studio AI Refine Contract

### `RefinementRequest` & `RefinementResponse`

```typescript
export interface RefinementRequest {
  workspaceDir: string;
  prompt: string;
  author?: string;
}

export interface RefinementProposalDto {
  proposalId: string;
  title: string;
  summary: string;
  rationale: string;
  impactedRoutes: string[];
  impactedBlocks: string[];
  yamlDiff?: string;
  rawProposedSpec: Record<string, unknown>;
}

export interface RefinementApplyRequest {
  workspaceDir: string;
  proposalId: string;
  proposedSpec: Record<string, unknown>;
}
```
