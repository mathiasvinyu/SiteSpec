import type { SourceCitation } from '../types.js';

export class CitationBuilder {
  private citations: SourceCitation[] = [];

  addSpecificationCitation(reference: string, summary: string): this {
    this.citations.push({
      id: `cite_spec_${this.citations.length + 1}`,
      type: 'SPECIFICATION',
      reference,
      summary
    });
    return this;
  }

  addDiffCitation(reference: string, summary: string): this {
    this.citations.push({
      id: `cite_diff_${this.citations.length + 1}`,
      type: 'DIFF',
      reference,
      summary
    });
    return this;
  }

  addApprovalCitation(reference: string, summary: string): this {
    this.citations.push({
      id: `cite_appr_${this.citations.length + 1}`,
      type: 'APPROVAL',
      reference,
      summary
    });
    return this;
  }

  addCommentCitation(reference: string, summary: string): this {
    this.citations.push({
      id: `cite_comm_${this.citations.length + 1}`,
      type: 'COMMENT',
      reference,
      summary
    });
    return this;
  }

  addTimelineCitation(reference: string, summary: string): this {
    this.citations.push({
      id: `cite_time_${this.citations.length + 1}`,
      type: 'TIMELINE',
      reference,
      summary
    });
    return this;
  }

  addAuditCitation(reference: string, summary: string): this {
    this.citations.push({
      id: `cite_audit_${this.citations.length + 1}`,
      type: 'AUDIT',
      reference,
      summary
    });
    return this;
  }

  build(): SourceCitation[] {
    return [...this.citations];
  }

  clear(): void {
    this.citations = [];
  }
}

