import type { ArchitectureBlueprint } from '@sitespec/architecture-blueprint/schemas';
import type { ProvenanceTracker } from '../provenance/provenance-tracker.js';

export function mapArchitectureBlueprint(blueprint: any, tracker?: ProvenanceTracker) {
  const blueprintId = blueprint.metadata?.id || 'architecture-blueprint';
  if (tracker) {
    tracker.record('pages', 'architecture', blueprintId);
    tracker.record('navigation', 'architecture', blueprintId);
    tracker.record('pageTemplates', 'architecture', blueprintId);
  }

  const pageTemplates = [
    {
      id: 'tpl-standard-marketing',
      name: 'Standard Marketing Page',
      regions: [
        { id: 'header' as const, disposition: 'fullBleed' as const },
        { id: 'hero' as const, disposition: 'fullBleed' as const },
        { id: 'main' as const, disposition: 'contained' as const },
        { id: 'beforeFooter' as const, disposition: 'fullBleed' as const },
        { id: 'footer' as const, disposition: 'fullBleed' as const },
      ],
      chrome: {
        showPrimaryHeader: true,
        showUtilityHeader: false,
        showBreadcrumbs: false,
        showFooter: true,
      },
    },
  ];

  const pages = (blueprint.pages || []).map((p: any) => {
    if (tracker) {
      tracker.record(`pages.${p.id}`, 'architecture', p.id);
    }

    const sections = (p.sectionPlans || []).map((sec: any, idx: number) => {
      let componentType: any = 'rich-text-block';
      let intent: any = 'educationalContent';
      const archetype = sec.archetype?.toLowerCase();

      if (archetype === 'hero') {
        componentType = 'hero-banner';
        intent = 'valueProposition';
      } else if (archetype === 'contact' || archetype === 'contact_intake' || archetype === 'form') {
        componentType = 'form-section';
        intent = 'leadCapture';
      } else if (archetype === 'services' || archetype === 'offerings_grid' || archetype === 'features') {
        componentType = 'feature-grid';
        intent = 'valueProposition';
      } else if (archetype === 'cta' || archetype === 'conversion_banner') {
        componentType = 'cta-banner';
        intent = 'conversionAction';
      } else if (archetype === 'faq' || archetype === 'faq_accordion') {
        componentType = 'faq-accordion';
        intent = 'trustBuilding';
      }

      let props: Record<string, unknown> = {};

      if (componentType === 'hero-banner') {
        props = {
          headline: sec.titleIntent || 'Engineering Net-Zero Industrial Resilience',
          subheadline: sec.functionalPurpose || 'Specialist advisory and engineering consultancy.',
          primaryCta: {
            label: sec.ctaBinding?.label || 'Schedule Discovery Assessment',
            targetPageId: sec.ctaBinding?.targetPageId || 'page-contact',
          },
        };
      } else if (componentType === 'form-section') {
        props = {
          headline: sec.titleIntent || 'Contact Inquiry',
          formId: 'form-discovery-request',
          introductoryText: sec.functionalPurpose || 'Contact our advisory team.',
        };
      } else if (componentType === 'feature-grid') {
        props = {
          headline: sec.titleIntent || 'Core Capabilities',
          items: [
            { title: 'Turnkey Engineering', description: 'From audit to commissioning.' },
          ],
        };
      } else {
        props = {
          headline: sec.titleIntent || 'Information',
          content: `## ${sec.titleIntent || 'Information'}\n\n${sec.functionalPurpose || 'Details and advisory information.'}`,
        };
      }

      return {
        id: sec.id || `sec-${idx + 1}`,
        componentType,
        intent,
        variant: 'default',
        region: 'main' as const,
        emptyState: 'renderStaticPropsOnly' as const,
        props,
      };
    });

    if (sections.length === 0) {
      sections.push({
        id: `sec-${p.id}-default`,
        componentType: 'rich-text-block' as const,
        intent: 'educationalContent' as const,
        variant: 'default',
        region: 'main' as const,
        emptyState: 'renderStaticPropsOnly' as const,
        props: {
          headline: p.title,
          content: `## ${p.title}\n\n${p.descriptionIntent || p.title}`,
        },
      });
    }

    const isHome = p.path === '/' || p.slug === '';

    return {
      id: p.id,
      kind: 'static' as const,
      title: p.title,
      slug: p.slug,
      path: p.path || (p.slug ? `/${p.slug}` : '/'),
      isHome,
      templateId: 'tpl-standard-marketing',
      seo: {
        title: p.title,
        description: p.descriptionIntent || p.title,
        canonicalStrategy: 'self' as const,
        robots: {
          index: true,
          follow: true,
        },
        structuredDataTypes: ['WebPage'],
      },
      sections,
    };
  });

  const navigation: any[] = [];
  if (blueprint.navigation?.primary) {
    navigation.push({
      id: 'nav-primary-header',
      name: blueprint.navigation.primary.name || 'Primary Header Navigation',
      placement: 'primaryHeader' as const,
      items: (blueprint.navigation.primary.items || []).map((item: any, idx: number) => ({
        id: item.id || `nav-item-${idx + 1}`,
        label: item.label,
        targetType: 'page' as const,
        pageId: item.targetPageId || item.targetId || (pages[idx]?.id || pages[0]?.id),
      })),
    });
  }

  const journeys = (blueprint.journeys || []).map((j: any) => ({
    id: j.id,
    name: j.name,
    personaId: j.personaId,
    goalIntent: j.goalIntent,
    steps: (j.steps || []).map((s: any) => ({
      pageId: s.pageId,
      actionDescription: s.actionDescription,
    })),
  }));

  const goals = (blueprint.conversionGoals || []).map((g: any) => ({
    id: g.id,
    name: g.name,
    priority: (g.priority === 'primary' ? 'primary' : 'secondary') as any,
    targetPageId: g.pageId,
  }));

  return {
    pageTemplates,
    pages,
    navigation,
    journeys,
    goals,
  };
}
