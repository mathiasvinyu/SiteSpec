# Data Model: AI Specification Co-Pilot within Studio (Feature 036)

## Entities & Type Definitions

### 1. Copilot Message & Conversation Session

```typescript
export interface CopilotMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  proposal?: CopilotChangeProposal;
  quickActions?: string[];
}

export interface CopilotSession {
  sessionId: string;
  workspaceDir: string;
  messages: CopilotMessage[];
  lastActive: number;
}
```

### 2. Copilot Change Proposal

```typescript
export type ProposalOperation = 'add_section' | 'update_section' | 'remove_section' | 'modify_tokens' | 'add_page';

export interface CopilotChangeProposal {
  proposalId: string;
  title: string;
  explanation: string;
  operation: ProposalOperation;
  targetPath: Array<string | number>;
  patchValue: any;
  beforeYaml: string;
  afterYaml: string;
  diffLines: Array<{
    type: 'add' | 'remove' | 'normal';
    content: string;
  }>;
}
```

### 3. Copilot HTTP Requests & Responses

```typescript
export interface CopilotChatRequest {
  workspaceDir?: string;
  message: string;
  pageSlug?: string;
  selectedNodeId?: string;
  history?: Array<{ sender: 'user' | 'assistant'; text: string }>;
}

export interface CopilotChatResponse {
  success: boolean;
  message: CopilotMessage;
  error?: string;
}

export interface CopilotApplyRequest {
  workspaceDir?: string;
  proposalId: string;
  proposal: CopilotChangeProposal;
}

export interface CopilotApplyResponse {
  success: boolean;
  appliedPath: string;
  contentHash: string;
  error?: string;
}
```
