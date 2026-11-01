# Phase 1 Contracts: Blueprint Diff Viewer v1

## 1. Engine & Service Interfaces

```typescript
// packages/diff-engine/src/types.ts
export interface IDiffEngine {
  compare<T = unknown>(source: T, target: T, options?: DiffOptions): ChangeSet;
}

export interface DiffOptions {
  sourceVersionName?: string;
  targetVersionName?: string;
  contextType?: 'BUSINESS' | 'ARCHITECTURE' | 'CONTENT' | 'DESIGN' | 'SITESPEC' | 'AUTO';
}
```

```typescript
// packages/change-analysis/src/types.ts
export interface IChangeClassifier {
  classify(rawChanges: RawDiffItem[], contextType: string): SemanticChange[];
}

export interface ISummaryGenerator {
  generateSummary(changeSet: ChangeSet, impactReport?: ImpactReport): DiffSummary;
}
```

```typescript
// packages/impact-analysis/src/types.ts
export interface IImpactAnalyzer {
  analyze(changeSet: ChangeSet): ImpactReport;
  registerRule(rule: ImpactRule): void;
}

export interface ImpactRule {
  id: string;
  name: string;
  appliesTo: (change: SemanticChange) => boolean;
  evaluate: (change: SemanticChange, context: ChangeSet) => ImpactItem[];
}
```

```typescript
// packages/version-history/src/types.ts
export interface IVersionHistoryService {
  loadTimeline(basePath: string): Promise<VersionTimeline>;
  getSnapshot(versionId: string): Promise<VersionSnapshot>;
  computeValidationDelta(sourceSpec: unknown, targetSpec: unknown): ValidationDelta;
}
```

```typescript
// packages/blueprint-diff/src/types.ts
export interface IBlueprintDiffViewer {
  generateReport(source: unknown, target: unknown, options?: DiffOptions): BlueprintDiffReport;
  renderTerminal(report: BlueprintDiffReport): string;
  renderHtml(report: BlueprintDiffReport): string;
}
```

## 2. CLI Command Contracts

```bash
# Compare two specification/blueprint files
sitespec diff <file-v1.yaml> <file-v2.yaml>

# Compare against git revision or branch
sitespec diff --git HEAD~1 HEAD
sitespec diff --branch main

# Output options
sitespec diff <file-v1> <file-v2> --summary
sitespec diff <file-v1> <file-v2> --impact
sitespec diff <file-v1> <file-v2> --json
sitespec diff <file-v1> <file-v2> --html --output diff-report.html
sitespec diff <file-v1> <file-v2> --ui # Launches local diff previewer server
```

