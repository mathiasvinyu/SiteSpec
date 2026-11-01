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
      let dataBindings: Record<string, any> | undefined = undefined;

      if (componentType === 'hero-banner') {
        props = {
          headline: sec.titleIntent || 'Engineering Net-Zero Industrial Resilience',
          subheadline: sec.functionalPurpose || 'Specialist advisory and engineering consultancy.',
          primaryCta: {
            label: sec.ctaBinding?.label || 'Schedule Discovery Assessment',
            targetPageId: (sec.ctaBinding?.targetPageId || 'page-contact').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          },
        };
      } else if (componentType === 'cta-banner') {
        props = {
          headline: sec.titleIntent || 'Schedule a Consultation',
          subheadline: sec.functionalPurpose || 'Speak directly with our senior advisory team.',
          primaryCta: {
            label: sec.ctaBinding?.label || 'Contact Us Today',
            targetPageId: (sec.ctaBinding?.targetPageId || 'page-contact').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          },
        };
      } else if (componentType === 'form-section') {
        props = {
          headline: sec.titleIntent || 'Contact Inquiry',
          supportingCopy: sec.functionalPurpose || 'Contact our advisory team.',
          showContactChannels: true,
        };
        dataBindings = {
          form: {
            source: 'form', formId: 'form-discovery-request',
          },
        };
      } else if (componentType === 'faq-accordion') {
        props = {
          headline: sec.titleIntent || 'Frequently Asked Questions',
          subheadline: sec.functionalPurpose || 'Common questions regarding our services.',
          items: [
            {
              question: 'How do you coordinate with our existing advisory team?',
              answer: 'We coordinate closely with your legal, tax, and operating teams.'
            }
          ]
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

      const rawId = sec.id || `sec-${idx + 1}`;
      const cleanId = rawId.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^_+|_+$/g, '').replace(/^-+|-+$/g, '');

      return {
        id: cleanId.match(/^[a-z][a-z0-9-]{1,62}[a-z0-9]$/) ? cleanId : `sec-page-${idx + 1}`,
        componentType,
        intent,
        variant: 'default',
        region: 'main' as const,
        emptyState: 'renderStaticPropsOnly' as const,
        props,
        ...(dataBindings ? { dataBindings } : {}),
      };
    });

    if (sections.length === 0) {
      const cleanPid = p.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
      sections.push({
        id: `sec-${cleanPid}-default`,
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
    const cleanPageId = p.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-');

    return {
      id: cleanPageId,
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
        id: (item.id || `nav-item-${idx + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        label: item.label,
        targetType: 'page' as const,
        pageId: (item.targetPageId || item.targetId || (pages[idx]?.id || pages[0]?.id)).toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      })),
    });
  }

  const journeys = (blueprint.journeys || []).map((j: any) => ({
    id: (j.id || 'journey-default').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    name: j.name,
    personaId: (j.personaId || 'persona-default').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    goalIntent: j.goalIntent,
    steps: (j.steps || []).map((s: any) => ({
      pageId: (s.pageId || 'page-home').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      actionDescription: s.actionDescription,
    })),
  }));

  const goals = (blueprint.conversionGoals || []).map((g: any, gIdx: number) => ({
    id: (g.id || `goal-${gIdx + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    name: g.name,
    priority: (g.priority === 'primary' ? 'primary' : 'secondary') as any,
    targetPageId: (g.pageId || 'page-contact').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
  }));

  return {
    pageTemplates,
    pages,
    navigation,
    journeys,
    goals,
  };
}
