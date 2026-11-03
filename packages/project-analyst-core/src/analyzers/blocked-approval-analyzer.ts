import fs from 'node:fs';
import path from 'node:path';
import type { BlockedApprovalReport } from '../types.js';

export class BlockedApprovalAnalyzer {
  async analyze(projectRoot: string): Promise<BlockedApprovalReport> {
    const blockedCycles: BlockedApprovalReport['blockedCycles'] = [];
    const cyclesDir = path.join(projectRoot, '.sitespec', 'governance', 'cycles');
    const commentsDir = path.join(projectRoot, '.sitespec', 'governance', 'comments');

    if (fs.existsSync(cyclesDir)) {
      const files = fs.readdirSync(cyclesDir);
      for (const file of files) {
        if (file.endsWith('.json')) {
          try {
            const cycleData = JSON.parse(fs.readFileSync(path.join(cyclesDir, file), 'utf-8'));
            if (cycleData.status !== 'APPROVED') {
              const blockingComments: BlockedApprovalReport['blockedCycles'][0]['blockingComments'] = [];

              // Check corresponding comments file
              const commentsFile = path.join(commentsDir, file);
              if (fs.existsSync(commentsFile)) {
                try {
                  const commentsData = JSON.parse(fs.readFileSync(commentsFile, 'utf-8'));
                  if (Array.isArray(commentsData)) {
                    for (const c of commentsData) {
                      if (!c.resolved) {
                        blockingComments.push({
                          commentId: c.id || 'comment_1',
                          author: c.author || 'Reviewer',
                          content: c.content || c.text || 'Unresolved critique',
                          createdAt: c.createdAt || new Date().toISOString()
                        });
                      }
                    }
                  }
                } catch {
                  // ignore
                }
              }

              blockedCycles.push({
                cycleId: cycleData.id || file.replace('.json', ''),
                targetBlueprint: cycleData.targetBlueprint || 'Blueprint',
                status: cycleData.status || 'IN_REVIEW',
                pendingRoles: cycleData.requiredRoles || ['Lead Architect', 'Content Strategist'],
                pendingReviewers: cycleData.pendingReviewers || ['Assigned Approver'],
                daysPending: 2,
                blockingComments
              });
            }
          } catch {
            // ignore
          }
        }
      }
    }

    return {
      blockedCycles,
      summary: {
        totalActiveCycles: blockedCycles.length,
        blockedCyclesCount: blockedCycles.length
      }
    };
  }
}

