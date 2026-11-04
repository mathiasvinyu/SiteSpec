import { Accelerator } from '@sitespec/accelerator-framework';

export const B2BSaaSAccelerator: Accelerator = {
  id: 'core:b2b-saas',
  name: 'B2B SaaS Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for subscription software products, enterprise tools, and developer platforms.',
  industry: ['saas', 'software', 'technology'],
  scope: 'core',
  discovery: {
    questions: [
      {
        id: 'q-pricing-model',
        category: 'business',
        prompt: 'What is your pricing model (e.g. self-serve tiered, usage-based, custom enterprise quote)?',
        required: true
      },
      {
        id: 'q-primary-buyer',
        category: 'audience',
        prompt: 'Who is your economic buyer vs your day-to-day end user?',
        required: true
      }
    ],
    targetAudience: ['Engineering Leaders', 'Operations Managers', 'Procurement Teams', 'Product Teams'],
    primaryGoals: ['Start Free Trial', 'Book Enterprise Demo', 'Read Product Documentation'],
    kpis: ['Trial Signup Conversion Rate', 'Demo Request Rate', 'Feature Tour Engagement'],
    suggestedValuePropositions: [
      'Accelerate team productivity with modern automated workflows and enterprise-grade reliability.',
      'The complete cloud platform engineered for seamless scalability and security.'
    ]
  },
  architecture: {
    pages: [
      {
        id: 'p-home',
        title: 'Home',
        slug: '/',
        type: 'landing',
        sections: [
          { id: 's-hero', name: 'Product Value Prop Hero with Interactive Demo', type: 'hero', required: true },
          { id: 's-logos', name: 'Enterprise Social Proof Logos', type: 'social-proof', required: true },
          { id: 's-features', name: 'Feature Deep Dives', type: 'feature-grid', required: true },
          { id: 's-metrics', name: 'ROI and Speed Metrics', type: 'stats' },
          { id: 's-cta', name: 'Start Free Trial Banner', type: 'cta', required: true }
        ],
        isEssential: true
      },
      {
        id: 'p-features',
        title: 'Features & Platform',
        slug: '/features',
        type: 'listing',
        sections: [
          { id: 's-feature-pillars', name: 'Core Architecture Pillars', type: 'pillar-overview' }
        ],
        isEssential: true
      },
      {
        id: 'p-pricing',
        title: 'Transparent Pricing',
        slug: '/pricing',
        type: 'standard',
        sections: [
          { id: 's-tier-cards', name: 'Monthly / Annual Tier Comparison', type: 'pricing-table', required: true },
          { id: 's-faq', name: 'Billing and Security FAQ', type: 'faq' }
        ],
        isEssential: true
      },
      {
        id: 'p-customers',
        title: 'Customer Stories',
        slug: '/customers',
        type: 'listing',
        sections: [
          { id: 's-case-studies', name: 'Case Studies by Industry & Scale', type: 'case-study-grid' }
        ]
      },
      {
        id: 'p-contact',
        title: 'Talk to Sales',
        slug: '/contact',
        type: 'standard',
        sections: [
          { id: 's-sales-calendar', name: 'Demo Request & Qualification Form', type: 'demo-form' }
        ],
        isEssential: true
      }
    ],
    navigation: [
      {
        id: 'nav-header',
        location: 'header',
        items: [
          { label: 'Platform', pageSlug: '/features' },
          { label: 'Customers', pageSlug: '/customers' },
          { label: 'Pricing', pageSlug: '/pricing' },
          { label: 'Talk to Sales', pageSlug: '/contact' }
        ]
      },
      {
        id: 'nav-footer',
        location: 'footer',
        items: [
          { label: 'Product', pageSlug: '/features' },
          { label: 'Pricing', pageSlug: '/pricing' },
          { label: 'Security & Compliance', pageSlug: '/contact' }
        ]
      }
    ],
    routes: [
      { path: '/features/[feature]', entityType: 'feature', description: 'Feature module deep dive' },
      { path: '/customers/[case-study]', entityType: 'case-study', description: 'Enterprise customer testimonial' }
    ]
  },
  content: {
    entities: [
      {
        id: 'feature',
        name: 'Feature',
        singularName: 'Feature',
        pluralName: 'Features',
        slug: 'features',
        fields: [
          { name: 'title', label: 'Feature Name', type: 'string', required: true },
          { name: 'tagline', label: 'Benefit Tagline', type: 'string', required: true },
          { name: 'description', label: 'Technical Description', type: 'text', required: true },
          { name: 'badge', label: 'New / Beta Badge', type: 'string' }
        ]
      },
      {
        id: 'case-study',
        name: 'Case Study',
        singularName: 'Case Study',
        pluralName: 'Case Studies',
        slug: 'case-studies',
        fields: [
          { name: 'company', label: 'Company Name', type: 'string', required: true },
          { name: 'metric', label: 'Key Quantifiable Metric (e.g. 40% faster)', type: 'string', required: true },
          { name: 'quote', label: 'Executive Quote', type: 'text', required: true },
          { name: 'author', label: 'Quote Author & Title', type: 'string', required: true }
        ]
      }
    ],
    taxonomies: [
      {
        id: 'persona',
        name: 'Target Role',
        slug: 'roles',
        hierarchical: false,
        terms: ['Developers', 'DevOps', 'Security', 'Executives']
      }
    ],
    relationships: [
      {
        fromEntityId: 'case-study',
        toEntityId: 'feature',
        type: 'many-to-many',
        field: 'utilizedFeatures'
      }
    ]
  },
  design: {
    traits: [
      { name: 'Modernity', category: 'vibe', value: 'High Tech, Sleek & Developer-Centric' },
      { name: 'Dynamic Density', category: 'density', value: 'Crisp component cards and interactive tooltips' }
    ],
    palette: {
      primary: '#6366F1',
      secondary: '#0F172A',
      accent: '#10B981',
      neutralLight: '#F8FAFC',
      neutralDark: '#0B0F19',
      background: '#FFFFFF'
    },
    typography: {
      headingFamily: 'Geist',
      bodyFamily: 'Inter',
      scaleRatio: 1.25
    },
    spacing: {
      baseUnit: 4,
      scale: { sm: '8px', md: '16px', lg: '24px', xl: '32px' }
    }
  },
  metadata: {
    author: 'SiteSpec Core Team',
    tags: ['saas', 'b2b', 'software', 'cloud', 'developer-tools'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

