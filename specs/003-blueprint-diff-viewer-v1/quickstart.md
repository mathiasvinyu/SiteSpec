# Quickstart: Blueprint Diff Viewer v1

## 1. Comparing Two Blueprint Files via CLI

```bash
# Compare two Architecture Blueprints
sitespec diff examples/architecture-v1.yaml examples/architecture-v2.yaml

# Generate an HTML interactive visual diff report
sitespec diff examples/sitespec-v1.yaml examples/sitespec-v2.yaml --html --output diff-report.html
```

## 2. Using Programmatic Packages

```typescript
import { DiffEngine } from '@sitespec/diff-engine';
import { ChangeClassifier, SummaryGenerator } from '@sitespec/change-analysis';
import { ImpactAnalyzer } from '@sitespec/impact-analysis';
import { BlueprintDiffViewer } from '@sitespec/blueprint-diff';

const diffEngine = new DiffEngine();
const changeSet = diffEngine.compare(specV1, specV2);

const impactAnalyzer = new ImpactAnalyzer();
const impactReport = impactAnalyzer.analyze(changeSet);

const summaryGenerator = new SummaryGenerator();
const summary = summaryGenerator.generateSummary(changeSet, impactReport);

const viewer = new BlueprintDiffViewer();
const html = viewer.renderHtml({
  sourceVersion: 'v1.0.0',
  targetVersion: 'v1.1.0',
  generatedAt: new Date().toISOString(),
  changeSet,
  impactReport,
  validationDelta: {
    sourceIssues: [],
    targetIssues: [],
    resolvedIssues: [],
    introducedIssues: [],
    persistentIssues: [],
    netHealthScore: 0
  },
  summary
});
```

## 3. Running Unit and Regression Tests

```bash
npm run test
# or specifically for diff packages:
npx vitest run packages/diff-engine packages/change-analysis packages/impact-analysis packages/version-history packages/blueprint-diff
```

