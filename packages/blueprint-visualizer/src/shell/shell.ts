import { VisualizationContext, ViewMode, escapeHtml } from "@sitespec/visualization-core";
import { globalRegistry } from "../registry.js";

export function renderShellHtml(context: VisualizationContext, initialHtmlContent?: string): string {
  const currentView = context.activeView;
  const title = context.id || "Blueprint Visualizer v1";

  const navItems: Array<{ id: ViewMode; label: string; icon: string }> = [
    { id: "sitemap", label: "Sitemap Tree", icon: "🗺️" },
    { id: "navigation", label: "Navigation Menus", icon: "🧭" },
    { id: "user-journeys", label: "User Journeys", icon: "🚀" },
    { id: "content-model", label: "Content Entities", icon: "📦" },
    { id: "design-tokens", label: "Design Tokens", icon: "🎨" },
    { id: "sitespec", label: "SiteSpec Explorer", icon: "📑" },
    { id: "traceability", label: "Lineage Traceability", icon: "🔗" },
    { id: "governance", label: "Governance & Review", icon: "🛡️" }
  ];

  const renderer = globalRegistry.get(currentView);
  const contentBody = initialHtmlContent ?? (renderer ? renderer(context) : `<div class="empty-state">No view registered for ${currentView}</div>`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} — SiteSpec Visualizer</title>
  <style>
    :root {
      --bg-primary: #F8FAFC;
      --bg-secondary: #EEF3F6;
      --surface-card: #FFFFFF;
      --border-subtle: #E2E8F0;
      --border-strong: #CBD5E1;
      --text-primary: #0F172A;
      --text-secondary: #475569;
      --text-muted: #64748B;
      --action-primary: #2563EB;
      --action-hover: #1D4ED8;
      --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: var(--font-family); background: var(--bg-primary); color: var(--text-primary); display: flex; height: 100vh; overflow: hidden; }
    
    /* Sidebar */
    .sidebar { width: 260px; background: var(--surface-card); border-right: 1px solid var(--border-subtle); display: flex; flex-direction: column; flex-shrink: 0; }
    .sidebar-header { padding: 20px 16px; border-bottom: 1px solid var(--border-subtle); }
    .logo-badge { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--action-primary); background: #DBEAFE; padding: 3px 8px; border-radius: 4px; display: inline-block; margin-bottom: 6px; }
    .project-title { font-size: 16px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sidebar-nav { padding: 12px 8px; flex: 1; overflow-y: auto; }
    .nav-btn { display: flex; align-items: center; width: 100%; padding: 10px 12px; margin-bottom: 4px; border: none; background: transparent; border-radius: 6px; font-size: 14px; font-weight: 500; color: var(--text-secondary); cursor: pointer; text-align: left; transition: all 0.15s ease; text-decoration: none; }
    .nav-btn:hover { background: var(--bg-secondary); color: var(--text-primary); }
    .nav-btn.active { background: #EFF6FF; color: var(--action-primary); font-weight: 600; }
    .nav-icon { margin-right: 10px; font-size: 16px; }
    
    /* Topbar */
    .main-area { flex: 1; display: flex; flex-direction: column; min-width: 0; overflow: hidden; }
    .topbar { height: 60px; background: var(--surface-card); border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; padding: 0 24px; flex-shrink: 0; }
    .breadcrumbs { display: flex; align-items: center; font-size: 14px; color: var(--text-muted); }
    .breadcrumbs span { margin: 0 8px; }
    .breadcrumbs strong { color: var(--text-primary); }
    .topbar-actions { display: flex; align-items: center; gap: 12px; }
    .status-pill { font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 12px; background: #DCFCE7; color: #15803D; }
    
    /* Content viewport */
    .viewport { flex: 1; overflow: auto; padding: 24px; position: relative; }
    .empty-state { text-align: center; padding: 60px 20px; color: var(--text-muted); font-size: 16px; }
    .card { background: var(--surface-card); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
    .card-title { font-size: 16px; font-weight: 700; margin-bottom: 12px; color: var(--text-primary); }
  </style>
</head>
<body>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="logo-badge">SiteSpec Visualizer</div>
      <div class="project-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
    </div>
    <nav class="sidebar-nav">
      ${navItems
        .map(
          (item) => `
        <a href="?view=${item.id}" class="nav-btn ${item.id === currentView ? "active" : ""}">
          <span class="nav-icon">${item.icon}</span>
          <span>${escapeHtml(item.label)}</span>
        </a>`
        )
        .join("")}
    </nav>
  </aside>
  <main class="main-area">
    <header class="topbar">
      <div class="breadcrumbs">
        <div>SiteSpec</div>
        <span>/</span>
        <div>${escapeHtml(title)}</div>
        <span>/</span>
        <strong>${escapeHtml(navItems.find((n) => n.id === currentView)?.label ?? currentView)}</strong>
      </div>
      <div class="topbar-actions">
        <span class="status-pill">${escapeHtml(context.validationReport.blueprintStatus.toUpperCase())}</span>
      </div>
    </header>
    <div class="viewport" id="viewport">
      ${contentBody}
    </div>
  </main>
</body>
</html>`;
}

