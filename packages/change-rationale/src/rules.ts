export interface RationaleRuleContext {
  target: string;
  action: string;
  payload: any;
  prompt?: string;
}

export function evaluateRationaleRule(context: RationaleRuleContext): {
  title: string;
  reason: string;
  businessDriver?: string;
  architecturalPattern?: string;
} {
  const target = context.target.toLowerCase();
  const action = context.action.toLowerCase();
  const payloadId = (context.payload?.id || '').toLowerCase();
  const payloadName = (context.payload?.name || '').toLowerCase();

  if (target.includes('pages') && action === 'add') {
    if (payloadId.includes('careers')) {
      return {
        title: 'Add Dedicated Careers Page',
        reason: 'Recruitment and talent acquisition workflows require dedicated search-discoverable landing pages.',
        businessDriver: 'Attract high-caliber talent and scale organizational hiring.',
        architecturalPattern: 'Landing Page with Listing Subcomponents'
      };
    }
    if (payloadId.includes('location')) {
      return {
        title: 'Add Locations Overview Page',
        reason: 'Multi-office businesses require regional discovery and local presence signals for clients.',
        businessDriver: 'Facilitate client contact and regional presence credibility.',
        architecturalPattern: 'Directory Index Routing'
      };
    }
    return {
      title: `Add ${context.payload?.title || 'New'} Page`,
      reason: 'Structured page addition satisfies user discovery requirements.',
      businessDriver: 'Audience engagement and content hierarchy expansion.',
      architecturalPattern: 'Static Route'
    };
  }

  if (target.includes('navigation') && action === 'add') {
    return {
      title: `Add "${context.payload?.label || 'Link'}" to Navigation`,
      reason: 'Top-level navigation exposes newly introduced sections to first-time visitors.',
      businessDriver: 'Information architecture visibility and reduced click-depth.',
      architecturalPattern: 'Header Navigation Node'
    };
  }

  if (target.includes('entities') && action === 'add') {
    if (payloadId.includes('joblisting')) {
      return {
        title: 'Model Job Listing Content Entity',
        reason: 'Structured job postings ensure automated schema validation, filtering by department, and clean CMS editing.',
        businessDriver: 'Streamlined HR management and third-party job board syndication.',
        architecturalPattern: 'Structured Custom Post Type'
      };
    }
    if (payloadId.includes('faq')) {
      return {
        title: 'Model FAQ Content Entity',
        reason: 'Question and answer entities reduce customer support friction and enhance Google FAQ rich snippets.',
        businessDriver: 'Self-service client education and SEO richness.',
        architecturalPattern: 'Structured FAQ Accordion Entity'
      };
    }
    return {
      title: `Model ${context.payload?.name || 'Content'} Entity`,
      reason: 'Normalized schema guarantees typed headless CMS and API schema consistency.',
      businessDriver: 'Content scalability and decoupled rendering.',
      architecturalPattern: 'Normalized Entity Model'
    };
  }

  if (target.includes('taxonomies') && action === 'add') {
    return {
      title: `Add ${context.payload?.name || 'Taxonomy'} Classification`,
      reason: 'Taxonomies enable dynamic filtering, faceted search, and category archives.',
      businessDriver: 'Improved content discoverability and user browsing efficiency.',
      architecturalPattern: 'Faceted Classification Taxonomy'
    };
  }

  if (target.includes('design') || target.includes('tokens')) {
    return {
      title: 'Refine Design System Tokens',
      reason: 'Elevates visual sophistication, brand perception, and typography hierarchy without breaking layout structure.',
      businessDriver: 'Brand modernization and premium market positioning.',
      architecturalPattern: 'Design Token Palette Override'
    };
  }

  if (action === 'remove') {
    return {
      title: `Remove ${context.payload?.id || 'Item'}`,
      reason: 'Eliminates obsolete sections to streamline visitor journey and reduce maintenance overhead.',
      businessDriver: 'Focus user attention on core conversion funnels.',
      architecturalPattern: 'Clean Deprecation'
    };
  }

  return {
    title: `Apply ${action.toUpperCase()} on ${context.target}`,
    reason: 'Operational change executed in response to user refinement prompt.',
    businessDriver: 'Specification evolution aligned with stakeholder request.',
    architecturalPattern: 'Atomic Operation'
  };
}
