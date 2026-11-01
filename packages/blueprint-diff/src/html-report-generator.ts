import type { BlueprintDiffReport } from './types.js';
import { renderSiteSpecDiffViewer } from './viewers/sitespec-diff-viewer.js';

export class HtmlReportGenerator {
  generate(report: BlueprintDiffReport): string {
    const bodyContent = renderSiteSpecDiffViewer(report);

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SiteSpec Blueprint Diff: ${report.sourceVersion} ➔ ${report.targetVersion}</title>
  <style>
    :root {
      --bg: #090d16;
      --card-bg: #111726;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #3b82f6;
      --added: #10b981;
      --removed: #ef4444;
      --modified: #f59e0b;
      --moved: #8b5cf6;
      --renamed: #06b6d4;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.5;
      padding: 2rem;
    }
    .diff-viewer-container {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .diff-header {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1.5rem;
    }
    .diff-versions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
    }
    .v-pill {
      background: #1e293b;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-weight: 600;
      font-size: 0.875rem;
    }
    .stats-bar {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
      flex-wrap: wrap;
    }
    .stat {
      font-size: 0.875rem;
      font-weight: 600;
      padding: 0.2rem 0.6rem;
      border-radius: 4px;
    }
    .stat.added { background: rgba(16, 185, 129, 0.15); color: var(--added); }
    .stat.removed { background: rgba(239, 68, 68, 0.15); color: var(--removed); }
    .stat.modified { background: rgba(245, 158, 11, 0.15); color: var(--modified); }
    .stat.moved { background: rgba(139, 92, 246, 0.15); color: var(--moved); }
    .stat.renamed { background: rgba(6, 182, 212, 0.15); color: var(--renamed); }

    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1.5rem;
    }
    .card h3 { margin-bottom: 1rem; font-size: 1.25rem; }
    .card ul { padding-left: 1.25rem; color: var(--text-muted); }
    .card li { margin-bottom: 0.35rem; }

    .badge {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .badge.added { background: var(--added); color: #fff; }
    .badge.removed { background: var(--removed); color: #fff; }
    .badge.modified { background: var(--modified); color: #000; }
    .badge.moved { background: var(--moved); color: #fff; }
    .badge.renamed { background: var(--renamed); color: #000; }
    .badge.critical { background: var(--removed); color: #fff; }
    .badge.major { background: var(--modified); color: #000; }
    .badge.minor { background: var(--primary); color: #fff; }
    .badge.info { background: #64748b; color: #fff; }

    .target-badge {
      background: #1e293b;
      padding: 0.15rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-family: monospace;
      color: #94a3b8;
    }

    .impact-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1rem;
    }
    .impact-item {
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 1rem;
    }
    .impact-item.is-breaking {
      border-left: 4px solid var(--removed);
    }
    .impact-meta {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }
    .impact-item h4 { font-size: 0.95rem; margin-bottom: 0.5rem; }
    .impact-item p { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem; }
    .action-box {
      font-size: 0.8rem;
      background: rgba(59, 130, 246, 0.1);
      padding: 0.4rem;
      border-radius: 4px;
      color: #93c5fd;
    }

    .val-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .val-box {
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 1rem;
    }
    .val-box.resolved h4 { color: var(--added); }
    .val-box.introduced h4 { color: var(--modified); }
    .empty-text { font-size: 0.875rem; color: var(--text-muted); font-style: italic; }

    .diff-list { list-style: none !important; padding-left: 0 !important; }
    .diff-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
      border-bottom: 1px solid #1e293b;
      font-size: 0.9rem;
    }
    .diff-detail { color: var(--text-muted); font-size: 0.85rem; }
    .color-chip {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 3px;
      border: 1px solid #475569;
      vertical-align: middle;
    }
    .swatch-compare { display: inline-flex; align-items: center; gap: 0.4rem; margin-left: 1rem; }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;
  }
}

