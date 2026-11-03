import type {
  UnusedEntityReport,
  BlockedApprovalReport,
  ObjectiveCoverageReport,
  RiskAssessmentReport,
  RecentChangeSummary,
  AnalystResponse
} from '@sitespec/project-analyst-core';

export class TerminalFormatter {
  static formatUnusedEntities(report: UnusedEntityReport): string {
    const lines: string[] = [];
    lines.push('=== Unused Entity Audit ===');
    if (report.summary.cleanStatus) {
      lines.push('Status: CLEAN (All content models, components, and fields are actively referenced).');
    } else {
      lines.push(`Status: ${report.summary.unusedCount} unused entity items detected.`);
      if (report.unusedContentTypes.length > 0) {
        lines.push('\nUnused Content Types:');
        for (const item of report.unusedContentTypes) {
          lines.push(`  - ${item.name} (${item.definedIn})`);
        }
      }
      if (report.unusedComponents.length > 0) {
        lines.push('\nUnused Components:');
        for (const item of report.unusedComponents) {
          lines.push(`  - ${item.name} in [${item.blueprint}] (${item.definedIn})`);
        }
      }
      if (report.unusedFields.length > 0) {
        lines.push('\nUnused Fields:');
        for (const item of report.unusedFields) {
          lines.push(`  - Field '${item.fieldName}' in Content Model '${item.contentType}'`);
        }
      }
    }
    return lines.join('\n');
  }

  static formatBlockedApprovals(report: BlockedApprovalReport): string {
    const lines: string[] = [];
    lines.push('=== Blocked Approvals Audit ===');
    if (report.summary.blockedCyclesCount === 0) {
      lines.push('Status: No blocked approvals. All active cycles are progressing or complete.');
    } else {
      lines.push(`Status: ${report.summary.blockedCyclesCount} cycle(s) blocked or pending sign-off.\n`);
      for (const cycle of report.blockedCycles) {
        lines.push(`Cycle: ${cycle.cycleId}`);
        lines.push(`Target: ${cycle.targetBlueprint} | Status: ${cycle.status} | Pending: ${cycle.daysPending} day(s)`);
        lines.push(`Pending Roles: [${cycle.pendingRoles.join(', ')}]`);
        if (cycle.blockingComments.length > 0) {
          lines.push('Blocking Feedback:');
          for (const comment of cycle.blockingComments) {
            lines.push(`  - [${comment.author}]: "${comment.content}"`);
          }
        }
        lines.push('----------------------------------------');
      }
    }
    return lines.join('\n');
  }

  static formatObjectiveCoverage(report: ObjectiveCoverageReport): string {
    const lines: string[] = [];
    lines.push('=== Objective Coverage Audit ===');
    lines.push(`Coverage: ${report.summary.coveragePercentage}% (${report.summary.supportedCount}/${report.summary.totalObjectives} Objectives Supported)\n`);
    if (report.coveredObjectives.length > 0) {
      lines.push('Supported Objectives:');
      for (const obj of report.coveredObjectives) {
        lines.push(`  - [${obj.objectiveId}] ${obj.title}: ${obj.status}`);
        if (obj.mappedPages.length > 0) {
          lines.push(`    Pages: ${obj.mappedPages.join(', ')}`);
        }
      }
    }
    if (report.unsupportedObjectives.length > 0) {
      lines.push('\nUnsupported / Gapped Objectives:');
      for (const obj of report.unsupportedObjectives) {
        lines.push(`  - [${obj.objectiveId}] ${obj.title}: ${obj.reason}`);
        if (obj.suggestedMitigation) {
          lines.push(`    Suggested Action: ${obj.suggestedMitigation}`);
        }
      }
    }
    return lines.join('\n');
  }

  static formatRiskAssessment(report: RiskAssessmentReport): string {
    const lines: string[] = [];
    lines.push('=== Risk Hotspot Assessment ===');
    lines.push(`Overall Risk Level: ${report.overallRiskLevel}\n`);
    if (report.indicators.length === 0) {
      lines.push('No elevated risk indicators detected.');
    } else {
      for (const ind of report.indicators) {
        lines.push(`[${ind.severity}] [${ind.category}] ${ind.title}`);
        lines.push(`  Affected: ${ind.affectedPath}`);
        lines.push(`  Detail: ${ind.description}`);
        lines.push(`  Suggested Action: ${ind.suggestedAction}\n`);
      }
    }
    return lines.join('\n');
  }

  static formatRecentChanges(summary: RecentChangeSummary): string {
    const lines: string[] = [];
    lines.push('=== Recent Activity & Change Intelligence ===');
    lines.push(`Window: ${summary.timeframe.since} to ${summary.timeframe.until}`);
    lines.push(`Milestones Analyzed: ${summary.milestoneCount}`);
    lines.push(`Modified Blueprints: ${summary.changedBlueprints.join(', ') || 'None'}`);
    if (summary.addedElements.length > 0) {
      lines.push(`\nAdded Elements: ${summary.addedElements.join(', ')}`);
    }
    if (summary.modifiedElements.length > 0) {
      lines.push(`\nModified Elements: ${summary.modifiedElements.join(', ')}`);
    }
    if (summary.removedElements.length > 0) {
      lines.push(`\nRemoved Elements: ${summary.removedElements.join(', ')}`);
    }
    if (summary.recentApprovals.length > 0) {
      lines.push('\nRecent Approvals:');
      for (const app of summary.recentApprovals) {
        lines.push(`  - ${app.blueprint} (Cycle: ${app.cycleId}) by [${app.approvers.join(', ')}]`);
      }
    }
    return lines.join('\n');
  }

  static formatAnalystResponse(response: AnalystResponse): string {
    const lines: string[] = [];
    lines.push('=== AI Project Analyst Response ===\n');
    lines.push(response.detailedAnswer);
    if (response.citations && response.citations.length > 0) {
      lines.push('\n--- Source Citations ---');
      for (const cite of response.citations) {
        lines.push(`- [${cite.type}] ${cite.summary} (${cite.reference})`);
      }
    }
    if (response.suggestedFollowUps && response.suggestedFollowUps.length > 0) {
      lines.push('\nSuggested Follow-Up Inquiries:');
      for (const q of response.suggestedFollowUps) {
        lines.push(`  * "${q}"`);
      }
    }
    return lines.join('\n');
  }
}

