import * as fs from 'node:fs';
import * as path from 'node:path';
import type { ChangeProposal } from '@sitespec/change-planner';
import type { IProposalStore } from './types.js';

export class FileProposalStore implements IProposalStore {
  private baseDir: string;

  constructor(baseDir: string = '.sitespec/proposals') {
    this.baseDir = baseDir;
  }

  private ensureDir(): void {
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  private getFilePath(id: string): string {
    return path.join(this.baseDir, `${id}.json`);
  }

  async saveProposal(proposal: ChangeProposal): Promise<void> {
    this.ensureDir();
    const filePath = this.getFilePath(proposal.id);
    fs.writeFileSync(filePath, JSON.stringify(proposal, null, 2), 'utf-8');
  }

  async getProposal(id: string): Promise<ChangeProposal | null> {
    this.ensureDir();
    const filePath = this.getFilePath(id);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as ChangeProposal;
  }

  async listProposals(): Promise<ChangeProposal[]> {
    this.ensureDir();
    const files = fs.readdirSync(this.baseDir).filter(f => f.endsWith('.json'));
    const proposals: ChangeProposal[] = [];
    for (const f of files) {
      try {
        const raw = fs.readFileSync(path.join(this.baseDir, f), 'utf-8');
        proposals.push(JSON.parse(raw));
      } catch {
        // ignore unparseable
      }
    }
    return proposals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateProposalStatus(
    id: string,
    status: ChangeProposal['status'],
    feedback?: string,
    reviewer?: string
  ): Promise<ChangeProposal> {
    const proposal = await this.getProposal(id);
    if (!proposal) {
      throw new Error(`Proposal not found: ${id}`);
    }

    proposal.status = status;
    proposal.updatedAt = new Date().toISOString();
    proposal.review = {
      status,
      reviewedBy: reviewer || 'Human Reviewer',
      reviewedAt: proposal.updatedAt,
      feedback
    };

    await this.saveProposal(proposal);
    return proposal;
  }

  async deleteProposal(id: string): Promise<boolean> {
    this.ensureDir();
    const filePath = this.getFilePath(id);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }
}

