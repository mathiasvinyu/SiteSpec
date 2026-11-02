import type { ImpactItem } from '../types.js';

export interface RawOperation {
  id: string;
  target: string;
  action: string;
  payload: any;
}

export function evaluateOperationImpacts(operations: RawOperation[]): ImpactItem[] {
  const impacts: ImpactItem[] = [];

  for (const op of operations) {
    const target = op.target.toLowerCase();
    const action = op.action.toLowerCase();
    const payload = op.payload || {};

    // Entity addition/modification impacts ACF, WPGraphQL, Astro
    if (target.includes('contentmodel.entities')) {
      if (action === 'add') {
        impacts.push({
          id: `imp_acf_${op.id}`,
          sourceChangeId: op.id,
          target: 'ACF_FIELD_GROUP',
          severity: 'MAJOR',
          title: `ACF Field Group Required: ${payload.name || payload.id}`,
          description: `Adding entity "${payload.name || payload.id}" requires creating corresponding ACF Field Group in WordPress.`,
          recommendedAction: 'Register ACF Field Group in schema export or WordPress adapter.',
          breaking: false
        });

        impacts.push({
          id: `imp_gql_${op.id}`,
          sourceChangeId: op.id,
          target: 'WPGRAPHQL_SCHEMA',
          severity: 'MAJOR',
          title: `WPGraphQL Types Added: ${payload.name || payload.id}`,
          description: `Schema queries must be extended to include fields for entity ${payload.id}.`,
          recommendedAction: 'Verify WPGraphQL query schema generation.',
          breaking: false
        });

        impacts.push({
          id: `imp_astro_${op.id}`,
          sourceChangeId: op.id,
          target: 'ASTRO_COMPONENT',
          severity: 'MINOR',
          title: `Astro Card/Component Required: ${payload.name || payload.id}`,
          description: `Rendering entity "${payload.name || payload.id}" requires an Astro UI component.`,
          recommendedAction: 'Generate Astro component template.',
          breaking: false
        });
      } else if (action === 'remove') {
        impacts.push({
          id: `imp_acf_rem_${op.id}`,
          sourceChangeId: op.id,
          target: 'ACF_FIELD_GROUP',
          severity: 'CRITICAL',
          title: `ACF Field Group Deprecated: ${payload.id}`,
          description: `Removing entity "${payload.id}" will orphan existing CMS field groups.`,
          recommendedAction: 'Safely migrate or archive CMS content before deactivating.',
          breaking: true
        });
      }
    }

    // Page addition/removal impacts Astro templates and navigation
    if (target.includes('architecture.pages')) {
      if (action === 'add') {
        impacts.push({
          id: `imp_route_${op.id}`,
          sourceChangeId: op.id,
          target: 'ASTRO_PAGE_TEMPLATE',
          severity: 'MAJOR',
          title: `Astro Route Template Required: ${payload.route || payload.slug || payload.id}`,
          description: `Adding page "${payload.title || payload.id}" requires route template under src/pages${payload.slug || payload.route}.astro.`,
          recommendedAction: 'Ensure template generator builds Astro route file.',
          breaking: false
        });
        impacts.push({
          id: `imp_sitemap_${op.id}`,
          sourceChangeId: op.id,
          target: 'SITEMAP_ROUTING',
          severity: 'INFO',
          title: `Sitemap Expanded: ${payload.route || payload.slug || payload.id}`,
          description: `New route will be automatically included in XML sitemap.`,
          recommendedAction: 'No action required; auto-generated.',
          breaking: false
        });
      } else if (action === 'remove') {
        impacts.push({
          id: `imp_route_rem_${op.id}`,
          sourceChangeId: op.id,
          target: 'SITEMAP_ROUTING',
          severity: 'MAJOR',
          title: `Route Removed: ${payload.slug || payload.id}`,
          description: `Removing page creates 404 risks for inbound links.`,
          recommendedAction: 'Configure 301 permanent redirect in Astro or Cloudflare adapter.',
          breaking: true
        });
      }
    }

    // Navigation changes
    if (target.includes('navigation')) {
      impacts.push({
        id: `imp_nav_${op.id}`,
        sourceChangeId: op.id,
        target: 'NAVIGATION_MENU',
        severity: 'MINOR',
        title: `Navigation Menu Updated: ${payload.label || payload.id}`,
        description: `Header/footer navigation hierarchy updated with new link item.`,
        recommendedAction: 'Verify mobile responsive hamburger menu and desktop header rendering.',
        breaking: false
      });
    }

    // Design system changes
    if (target.includes('designsystem')) {
      impacts.push({
        id: `imp_css_${op.id}`,
        sourceChangeId: op.id,
        target: 'GLOBAL_STYLES_CSS',
        severity: 'MINOR',
        title: `Design Tokens Regenerated: ${op.target}`,
        description: `Design token values modified. Rebuilding CSS variables will affect site-wide aesthetic.`,
        recommendedAction: 'Review visual regression in browser preview.',
        breaking: false
      });
    }
  }

  return impacts;
}

