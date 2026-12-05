import fs from 'node:fs/promises';
import path from 'node:path';

export interface AcceleratorAuditEntry {
  timestamp: string;
  action: 'accelerator:applied' | 'accelerator:overridden' | 'accelerator:approved' | 'accelerator:rejected';
  acceleratorId: string;
  projectId: string;
  details: Record<string, any>;
  actor: string;
}

export class AcceleratorAuditLogger {
  constructor(private logFilePath: string = '.sitespec/accelerator-audit.jsonl') {}

  public async log(entry: Omit<AcceleratorAuditEntry, 'timestamp'>): Promise<void> {
    const fullEntry: AcceleratorAuditEntry = {
      ...entry,
      timestamp: new Date().toISOString()
    };

    await fs.mkdir(path.dirname(this.logFilePath), { recursive: true });
    await fs.appendFile(this.logFilePath, JSON.stringify(fullEntry) + '\n', 'utf-8');
  }

  public async getHistory(projectId?: string): Promise<AcceleratorAuditEntry[]> {
    try {
      const content = await fs.readFile(this.logFilePath, 'utf-8');
      const lines = content.trim().split('\n').filter(Boolean);
      const entries = lines.map(line => JSON.parse(line) as AcceleratorAuditEntry);
      if (projectId) {
        return entries.filter(e => e.projectId === projectId);
      }
      return entries;
    } catch {
      return [];
    }
  }
}

