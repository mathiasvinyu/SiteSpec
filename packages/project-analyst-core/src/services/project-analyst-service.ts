import type {
  AnalystQuery,
  AnalystResponse,
  AnalystQueryIntent
} from '../types.js';
import { DeterministicAnalyzer } from './deterministic-analyzer.js';
import { ArchitectureAnalyzer } from '../analyzers/architecture-analyzer.js';

export class ProjectAnalystService {
  private architectureAnalyzer = new ArchitectureAnalyzer();

  constructor(private deterministicAnalyzer?: DeterministicAnalyzer) {}

  detectIntent(question: string): AnalystQueryIntent {
    const q = question.toLowerCase();
    if (q.includes('structured') || q.includes('why is this') || q.includes('architecture') || q.includes('rationale')) {
      return 'ARCHITECTURE_RATIONALE';
    }
    if (q.includes('change') || q.includes('recently') || q.includes('recent') || q.includes('diff')) {
      return 'RECENT_CHANGES';
    }
    if (q.includes('objective') || q.includes('unsupported') || q.includes('goal')) {
      return 'OBJECTIVE_COVERAGE';
    }
    if (q.includes('block') || q.includes('approval') || q.includes('pending') || q.includes('review')) {
      return 'BLOCKED_APPROVALS';
    }
    if (q.includes('unused') || q.includes('orphan') || q.includes('dead model')) {
      return 'UNUSED_ENTITIES';
    }
    if (q.includes('risk') || q.includes('hotspot') || q.includes('complex')) {
      return 'RISK_ASSESSMENT';
    }
    return 'CUSTOM_INQUIRY';
  }

  async ask(query: AnalystQuery, projectRoot: string): Promise<AnalystResponse> {
    const intent = query.intent || this.detectIntent(query.question);

    if (intent === 'ARCHITECTURE_RATIONALE') {
      const arch = await this.architectureAnalyzer.analyze(projectRoot);
      const detailedAnswer = [
        arch.structureOverview,
        '',
        'Key Architectural Rationales:',
        ...arch.rationalePoints.map((pt, idx) => `${idx + 1}. ${pt}`)
      ].join('\n');

      return {
        queryId: query.id,
        intent: 'ARCHITECTURE_RATIONALE',
        summary: 'Architectural rationale and structure overview synthesized from canonical specifications and constitution.',
        detailedAnswer,
        citations: arch.citations,
        suggestedFollowUps: [
          'What changed recently?',
          'Which business objectives remain unsupported?',
          'What areas are high risk?'
        ],
        generatedAt: new Date().toISOString()
      };
    }

    if (intent === 'UNUSED_ENTITIES' && this.deterministicAnalyzer) {
      const unused = await this.deterministicAnalyzer.findUnusedEntities(projectRoot);
      return {
        queryId: query.id,
        intent: 'UNUSED_ENTITIES',
        summary: `Unused entity analysis: ${unused.summary.unusedCount} item(s) found.`,
        detailedAnswer: unused.summary.cleanStatus
          ? 'All content types, fields, and components are actively referenced across page blueprints.'
          : `Detected ${unused.summary.unusedCount} unreferenced entity items: ${unused.unusedContentTypes.map(c => c.name).join(', ') || 'None'}.`,
        structuredData: unused as unknown as Record<string, unknown>,
        citations: [{
          id: 'cite_unused_1',
          type: 'SPECIFICATION',
          reference: 'packages/content-model',
          summary: 'Scanned content models and blueprint page bindings'
        }],
        suggestedFollowUps: ['What areas are high risk?', 'Which business objectives remain unsupported?'],
        generatedAt: new Date().toISOString()
      };
    }

    if (intent === 'BLOCKED_APPROVALS' && this.deterministicAnalyzer) {
      const blocked = await this.deterministicAnalyzer.findBlockedApprovals(projectRoot);
      return {
        queryId: query.id,
        intent: 'BLOCKED_APPROVALS',
        summary: `Governance review: ${blocked.summary.blockedCyclesCount} cycle(s) pending or blocked.`,
        detailedAnswer: blocked.summary.blockedCyclesCount === 0
          ? 'No blocked approvals detected. All review cycles have met requirements.'
          : `There are ${blocked.summary.blockedCyclesCount} review cycle(s) awaiting approval or feedback resolution.`,
        structuredData: blocked as unknown as Record<string, unknown>,
        citations: [{
          id: 'cite_blocked_1',
          type: 'APPROVAL',
          reference: '.sitespec/governance/cycles/',
          summary: 'Active and blocked review cycle manifests'
        }],
        suggestedFollowUps: ['Who is currently blocking approval?', 'What changed recently?'],
        generatedAt: new Date().toISOString()
      };
    }

    if (intent === 'OBJECTIVE_COVERAGE' && this.deterministicAnalyzer) {
      const obj = await this.deterministicAnalyzer.auditObjectiveCoverage(projectRoot);
      return {
        queryId: query.id,
        intent: 'OBJECTIVE_COVERAGE',
        summary: `Objective coverage is at ${obj.summary.coveragePercentage}%.`,
        detailedAnswer: `Out of ${obj.summary.totalObjectives} tracked business objectives, ${obj.summary.supportedCount} are supported and ${obj.summary.unsupportedCount} remain unsupported in the current blueprint specifications.`,
        structuredData: obj as unknown as Record<string, unknown>,
        citations: [{
          id: 'cite_obj_1',
          type: 'SPECIFICATION',
          reference: 'business-discovery/objectives',
          summary: 'Business objectives mapped against page components'
        }],
        suggestedFollowUps: ['What changed recently?', 'What areas are high risk?'],
        generatedAt: new Date().toISOString()
      };
    }

    if (intent === 'RISK_ASSESSMENT' && this.deterministicAnalyzer) {
      const risks = await this.deterministicAnalyzer.assessRisks(projectRoot);
      return {
        queryId: query.id,
        intent: 'RISK_ASSESSMENT',
        summary: `Risk assessment level is ${risks.overallRiskLevel}.`,
        detailedAnswer: `Identified ${risks.summary.highRiskCount} high-risk, ${risks.summary.mediumRiskCount} medium-risk, and ${risks.summary.lowRiskCount} low-risk indicators across the specification.`,
        structuredData: risks as unknown as Record<string, unknown>,
        citations: [{
          id: 'cite_risk_1',
          type: 'TIMELINE',
          reference: '.sitespec/versions/ & .sitespec/timeline/',
          summary: 'Multi-factor churn and discussion indicators'
        }],
        suggestedFollowUps: ['Which approvals are blocked?', 'What entities are unused?'],
        generatedAt: new Date().toISOString()
      };
    }

    if (intent === 'RECENT_CHANGES' && this.deterministicAnalyzer) {
      const changes = await this.deterministicAnalyzer.getRecentChanges(projectRoot);
      return {
        queryId: query.id,
        intent: 'RECENT_CHANGES',
        summary: `Analyzed ${changes.milestoneCount} milestones between ${changes.timeframe.since} and ${changes.timeframe.until}.`,
        detailedAnswer: `Modified blueprints: ${changes.changedBlueprints.join(', ') || 'None'}. Elements added: ${changes.addedElements.length}, modified: ${changes.modifiedElements.length}, removed: ${changes.removedElements.length}.`,
        structuredData: changes as unknown as Record<string, unknown>,
        citations: [{
          id: 'cite_changes_1',
          type: 'DIFF',
          reference: '.sitespec/versions/ & .sitespec/timeline/',
          summary: 'Recent diffs and milestone events'
        }],
        suggestedFollowUps: ['Why is this project structured this way?', 'Which approvals are blocked?'],
        generatedAt: new Date().toISOString()
      };
    }

    // Default fallback
    return {
      queryId: query.id,
      intent: 'CUSTOM_INQUIRY',
      summary: 'General project analysis',
      detailedAnswer: `Analyzed inquiry regarding: "${query.question}". Project adheres to SiteSpec specification-first principles. You can inspect architecture rationale, recent changes, blocked approvals, unused entities, or risk hotspots directly.`,
      citations: [{
        id: 'cite_custom_1',
        type: 'SPECIFICATION',
        reference: 'SiteSpec Core',
        summary: 'SiteSpec canonical project context'
      }],
      suggestedFollowUps: [
        'Why is this project structured this way?',
        'What changed recently?',
        'Which business objectives remain unsupported?'
      ],
      generatedAt: new Date().toISOString()
    };
  }
}

