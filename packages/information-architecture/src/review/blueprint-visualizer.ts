import type { ArchitectureBlueprint } from '@sitespec/architecture-blueprint';

export class BlueprintVisualizer {
  public formatSitemap(blueprint: ArchitectureBlueprint): string {
    const lines: string[] = [
      `================================================================`,
      ` INFORMATION ARCHITECTURE BLUEPRINT: ${blueprint.siteName.toUpperCase()}`,
      ` Status: ${blueprint.metadata.status.toUpperCase()} | Industry: ${blueprint.industry} | Pages: ${blueprint.pages.length}`,
      `================================================================`,
      ``,
      `[SITE MAP & PAGE HIERARCHY]`,
    ];

    const rootPages = blueprint.pages.filter(p => !p.parentPageId);
    const pageMap = new Map(blueprint.pages.map(p => [p.id, p]));

    function printNode(pageId: string, indent: string) {
      const page = pageMap.get(pageId);
      if (!page) return;
      lines.push(`${indent}├── [${page.archetype.padEnd(16)}] ${page.path} ("${page.title}")`);
      lines.push(`${indent}│   Sections: ${page.sectionPlans.map(s => s.archetype).join(' -> ')}`);
      const children = blueprint.pages.filter(p => p.parentPageId === pageId);
      children.forEach(child => printNode(child.id, `${indent}│   `));
    }

    rootPages.forEach(rp => printNode(rp.id, '  '));

    lines.push(``);
    lines.push(`[PRIMARY NAVIGATION]`);
    blueprint.navigation.primary.items.forEach(item => {
      lines.push(`  • ${item.label.padEnd(20)} [${item.style}] -> Target: ${item.targetPageId || item.externalUrl}`);
      item.children?.forEach(c => {
        lines.push(`      ↳ ${c.label.padEnd(18)} -> Target: ${c.targetPageId}`);
      });
    });

    lines.push(``);
    lines.push(`[USER JOURNEYS & CONVERSION PATHS]`);
    blueprint.userJourneys.forEach(j => {
      lines.push(`  • ${j.title} (Persona: ${j.targetPersonaId})`);
      lines.push(`    Path: ${j.steps.map(s => s.pageId).join(' ➔ ')} ➔ [${j.terminalConversionAction.label}]`);
    });

    lines.push(`================================================================`);
    return lines.join('\n');
  }
}

