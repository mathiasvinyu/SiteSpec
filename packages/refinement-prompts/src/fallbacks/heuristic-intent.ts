export interface HeuristicIntentResult {
  primaryCategory:
    | 'BUSINESS_CHANGE'
    | 'ARCHITECTURE_CHANGE'
    | 'CONTENT_CHANGE'
    | 'DESIGN_CHANGE'
    | 'MULTI_BLUEPRINT_CHANGE'
    | 'AMBIGUOUS'
    | 'OUT_OF_SCOPE';
  secondaryCategories: (
    | 'BUSINESS_CHANGE'
    | 'ARCHITECTURE_CHANGE'
    | 'CONTENT_CHANGE'
    | 'DESIGN_CHANGE'
  )[];
  targetDomains: (
    | 'PAGES'
    | 'NAVIGATION'
    | 'CONTENT_ENTITIES'
    | 'TAXONOMIES'
    | 'DESIGN_TOKENS'
    | 'BUSINESS_GOALS'
  )[];
  confidence: number;
  summary: string;
  detectedKeywords: string[];
  ambiguities?: string[];
  suggestedClarifications?: string[];
}

export function classifyIntentHeuristically(prompt: string): HeuristicIntentResult {
  const lower = prompt.toLowerCase().trim();

  // Out of scope detection (e.g. server deploy, direct production edit)
  if (
    lower.includes('deploy to aws') ||
    lower.includes('deploy directly') ||
    lower.includes('ssh into') ||
    lower.includes('production database') ||
    lower.includes('write react code directly')
  ) {
    return {
      primaryCategory: 'OUT_OF_SCOPE',
      secondaryCategories: [],
      targetDomains: [],
      confidence: 0.95,
      summary: 'Request involves direct server deployment or live system mutation which is out of scope for specification refinement.',
      detectedKeywords: ['deploy', 'production'],
      ambiguities: ['Direct live server mutation is not permitted by SiteSpec.'],
      suggestedClarifications: ['Would you like to refine the specification or generate code adapters instead?']
    };
  }

  // Ambiguous detection
  if (
    lower === 'make it better' ||
    lower === 'improve things' ||
    lower === 'fix it' ||
    lower === 'make it look good' ||
    lower.length < 8
  ) {
    return {
      primaryCategory: 'AMBIGUOUS',
      secondaryCategories: [],
      targetDomains: [],
      confidence: 0.35,
      summary: 'Prompt is too vague to determine concrete blueprint or specification changes.',
      detectedKeywords: lower.split(' '),
      ambiguities: ['No specific pages, content entities, or design tokens were identified.'],
      suggestedClarifications: [
        'Would you like to add or reorganize pages in your navigation?',
        'Do you want to introduce new content models (e.g., Careers, FAQ, Case Studies)?',
        'Would you like to refresh your design tokens (e.g., colors, typography)?'
      ]
    };
  }

  // Careers / Job Listings
  if (lower.includes('career') || lower.includes('job') || lower.includes('hiring')) {
    return {
      primaryCategory: 'MULTI_BLUEPRINT_CHANGE',
      secondaryCategories: ['ARCHITECTURE_CHANGE', 'CONTENT_CHANGE'],
      targetDomains: ['PAGES', 'NAVIGATION', 'CONTENT_ENTITIES', 'TAXONOMIES'],
      confidence: 0.95,
      summary: 'Introduce Careers page, header navigation link, JobListing entity, and JobDepartment taxonomy.',
      detectedKeywords: ['career', 'job', 'listing'].filter(k => lower.includes(k))
    };
  }

  // Locations / Offices
  if (lower.includes('location') || lower.includes('office') || lower.includes('branch')) {
    return {
      primaryCategory: 'MULTI_BLUEPRINT_CHANGE',
      secondaryCategories: ['CONTENT_CHANGE', 'ARCHITECTURE_CHANGE'],
      targetDomains: ['CONTENT_ENTITIES', 'PAGES'],
      confidence: 0.92,
      summary: 'Introduce Office/Location entities and location listing page or section.',
      detectedKeywords: ['location', 'office'].filter(k => lower.includes(k))
    };
  }

  // FAQ / Frequently Asked Questions
  if (lower.includes('faq') || lower.includes('frequently asked')) {
    return {
      primaryCategory: 'CONTENT_CHANGE',
      secondaryCategories: ['ARCHITECTURE_CHANGE'],
      targetDomains: ['CONTENT_ENTITIES', 'PAGES'],
      confidence: 0.9,
      summary: 'Introduce FAQ entity and accordion/listing section on target pages.',
      detectedKeywords: ['faq'].filter(k => lower.includes(k))
    };
  }

  // Remove Blog
  if ((lower.includes('remove') || lower.includes('delete')) && (lower.includes('blog') || lower.includes('post') || lower.includes('article'))) {
    return {
      primaryCategory: 'MULTI_BLUEPRINT_CHANGE',
      secondaryCategories: ['ARCHITECTURE_CHANGE', 'CONTENT_CHANGE'],
      targetDomains: ['PAGES', 'NAVIGATION', 'CONTENT_ENTITIES'],
      confidence: 0.95,
      summary: 'Remove Blog page, navigation links, and Article/Post content entities.',
      detectedKeywords: ['remove', 'blog']
    };
  }

  // Design changes: premium, dark, modern, colors, font
  if (
    lower.includes('premium') ||
    lower.includes('darker') ||
    lower.includes('color') ||
    lower.includes('font') ||
    lower.includes('typography') ||
    lower.includes('palette')
  ) {
    return {
      primaryCategory: 'DESIGN_CHANGE',
      secondaryCategories: [],
      targetDomains: ['DESIGN_TOKENS'],
      confidence: 0.88,
      summary: 'Update design system tokens (colors, typography scales, contrast).',
      detectedKeywords: ['design', 'colors', 'typography', 'premium'].filter(k => lower.includes(k))
    };
  }

  // Navigation changes
  if (lower.includes('navigation') || lower.includes('menu') || lower.includes('header')) {
    return {
      primaryCategory: 'ARCHITECTURE_CHANGE',
      secondaryCategories: [],
      targetDomains: ['NAVIGATION', 'PAGES'],
      confidence: 0.85,
      summary: 'Refactor navigation hierarchy and page routing structures.',
      detectedKeywords: ['navigation', 'menu'].filter(k => lower.includes(k))
    };
  }

  // Business profile changes
  if (lower.includes('target enterprise') || lower.includes('value prop') || lower.includes('mission')) {
    return {
      primaryCategory: 'BUSINESS_CHANGE',
      secondaryCategories: ['CONTENT_CHANGE'],
      targetDomains: ['BUSINESS_GOALS', 'PAGES'],
      confidence: 0.85,
      summary: 'Update business positioning and target market alignment.',
      detectedKeywords: ['enterprise', 'business'].filter(k => lower.includes(k))
    };
  }

  // Generic fallback
  return {
    primaryCategory: 'ARCHITECTURE_CHANGE',
    secondaryCategories: ['CONTENT_CHANGE'],
    targetDomains: ['PAGES'],
    confidence: 0.7,
    summary: `Refinement request: "${prompt}"`,
    detectedKeywords: lower.split(' ').slice(0, 3)
  };
}

