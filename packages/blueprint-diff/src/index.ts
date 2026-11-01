import { DiffEngine } from '@sitespec/diff-engine';
import { SummaryGenerator } from '@sitespec/change-analysis';
import { ImpactAnalyzer } from '@sitespec/impact-analysis';
import { ValidationDeltaTracker, VersionTimelineService } from '@sitespec/version-history';
import type { BlueprintDiffReport, DiffOptions } from './types.js';
import { HtmlReportGenerator } from './html-report-generator.js';
import { formatTerminalDiff } from './terminal-formatter.js';

export class BlueprintDiffService {
  private diffEngine: DiffEngine;
  private summaryGenerator: SummaryGenerator;
  private impactAnalyzer: ImpactAnalyzer;
  private validationTracker: ValidationDeltaTracker;
  private timelineService: VersionTimelineService;
  private htmlGenerator: HtmlReportGenerator;

  constructor() {
    this.diffEngine = new DiffEngine();
    this.summaryGenerator = new SummaryGenerator();
    this.impactAnalyzer = new ImpactAnalyzer();
    this.validationTracker = new ValidationDeltaTracker();
    this.timelineService = new VersionTimelineService();
    this.htmlGenerator = new HtmlReportGenerator();
  }

  compare(sourceSpec: unknown, targetSpec: unknown, options: DiffOptions = {}): BlueprintDiffReport {
    const changeSet = this.diffEngine.compare(sourceSpec, targetSpec, {
      sourceVersionName: options.sourceVersionName || 'Source Revision',
      targetVersionName: options.targetVersionName || 'Target Revision',
      contextType: options.contextType || 'AUTO'
    });

    const impactReport = this.impactAnalyzer.analyze(changeSet);
    const summary = this.summaryGenerator.generateSummary(changeSet, impactReport);
    
    // In v1, if validation issues aren't passed, compute empty delta
    const validationDelta = this.validationTracker.computeDelta([], []);

    return {
      sourceVersion: changeSet.sourceVersion,
      targetVersion: changeSet.targetVersion,
      generatedAt: new Date().toISOString(),
      changeSet,
      impactReport,
      validationDelta,
      summary
    };
  }

  renderHtml(report: BlueprintDiffReport): string {
    return this.htmlGenerator.generate(report);
  }

  renderTerminal(report: BlueprintDiffReport): string {
    return formatTerminalDiff(report);
  }

  getTimelineService(): VersionTimelineService {
    return this.timelineService;
  }
}

export * from './types.js';
export * from './html-report-generator.js';
export * from './terminal-formatter.js';
export * from './viewers/architecture-diff-viewer.js';
export * from './viewers/content-diff-viewer.js';
export * from './viewers/design-diff-viewer.js';
export * from './viewers/sitespec-diff-viewer.js';

