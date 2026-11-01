import type { SemanticChange, ChangeSet } from '@sitespec/change-analysis';
import type { ImpactItem, ImpactRule } from '../types.js';

export const architecturePageImpactRule: ImpactRule = {
  id: 'rule_architecture_page',
  name: 'Architecture Page Downstream Impact',
  appliesTo: (change: SemanticChange) => change.category === 'ARCHITECTURE_PAGE',
  evaluate: (change: SemanticChange, _context: ChangeSet): ImpactItem[] => {
    const impacts: ImpactItem[] = [];
    const pageSlug = change.identifier;

    if (change.type === 'ADDED') {
      impacts.push({
        id: `impact_astro_page_add_${pageSlug}`,
        sourceChangeId: change.id,
        target: 'ASTRO_PAGE_TEMPLATE',
        severity: 'MAJOR',
        title: `Generate Astro Page Route: /${pageSlug}`,
        description: `New page requires routing and layout generation in Astro frontend.`,
        recommendedAction: `Create 'src/pages/${pageSlug}.astro' or use dynamic routing.`,
        breaking: false
      });
      impacts.push({
        id: `impact_sitemap_add_${pageSlug}`,
        sourceChangeId: change.id,
        target: 'SITEMAP_ROUTING',
        severity: 'INFO',
        title: `Update XML Sitemap & Search Index`,
        description: `Page URL '/${pageSlug}' added to sitemap.xml.`,
        recommendedAction: `Ensure canonical tags and SEO description are populated.`,
        breaking: false
      });
    } else if (change.type === 'REMOVED') {
      impacts.push({
        id: `impact_astro_page_rem_${pageSlug}`,
        sourceChangeId: change.id,
        target: 'ASTRO_PAGE_TEMPLATE',
        severity: 'CRITICAL',
        title: `Page Route Deleted: /${pageSlug}`,
        description: `Existing external backlinks or bookmarks to '/${pageSlug}' will encounter 404 HTTP errors.`,
        recommendedAction: `Add 301 permanent redirect rule to Cloudflare adapter.`,
        breaking: true
      });
    } else if (change.type === 'MOVED') {
      impacts.push({
        id: `impact_page_moved_${pageSlug}`,
        sourceChangeId: change.id,
        target: 'SITEMAP_ROUTING',
        severity: 'MAJOR',
        title: `URL Hierarchy Shift: /${pageSlug}`,
        description: `Page moved under parent '${change.newValue}'. URL path may change, affecting SEO rank.`,
        recommendedAction: `Configure redirect from '${change.oldValue}/${pageSlug}' to '${change.newValue}/${pageSlug}'.`,
        breaking: true
      });
    } else if (change.type === 'RENAMED') {
      impacts.push({
        id: `impact_page_renamed_${pageSlug}`,
        sourceChangeId: change.id,
        target: 'NAVIGATION_MENU',
        severity: 'MAJOR',
        title: `Page Renamed: ${change.oldValue} → ${change.newValue}`,
        description: `Menu link labels and URLs must be synchronized across site navigation.`,
        recommendedAction: `Verify menu anchors and internal references.`,
        breaking: true
      });
    }

    return impacts;
  }
};

export const architectureNavigationImpactRule: ImpactRule = {
  id: 'rule_architecture_nav',
  name: 'Navigation Downstream Impact',
  appliesTo: (change: SemanticChange) => change.category === 'ARCHITECTURE_NAVIGATION',
  evaluate: (change: SemanticChange, _context: ChangeSet): ImpactItem[] => {
    return [{
      id: `impact_nav_mod_${change.id}`,
      sourceChangeId: change.id,
      target: 'NAVIGATION_MENU',
      severity: 'MAJOR',
      title: 'Update Primary Site Navigation',
      description: 'Header/Footer navigation menus have changed hierarchy or links.',
      recommendedAction: 'Rebuild navigation header and footer component manifests.',
      breaking: false
    }];
  }
};

