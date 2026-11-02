import type { ChangeProposal } from '@sitespec/change-planner';

export interface IProposalStore {
  saveProposal(proposal: ChangeProposal): Promise<void>;
  getProposal(id: string): Promise<ChangeProposal | null>;
  listProposals(): Promise<ChangeProposal[]>;
  updateProposalStatus(id: string, status: ChangeProposal['status'], feedback?: string, reviewer?: string): Promise<ChangeProposal>;
  deleteProposal(id: string): Promise<boolean>;
}

