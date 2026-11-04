import { Accelerator } from '@sitespec/accelerator-framework';

export const AccountingFirmAccelerator: Accelerator = {
  id: 'core:accounting-firm',
  name: 'Accounting Firm Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for CPA practices, tax advisory, and outsourced bookkeeping firms.',
  industry: ['accounting', 'finance', 'professional-services'],
  scope: 'core',
  discovery: {
    questions: [
      {
        id: 'q-client-type',
        category: 'business',
        prompt: 'Do you primarily serve individuals, high-net-worth families, or businesses/corporations?',
        required: true
      },
      {
        id: 'q-advisory',
        category: 'business',
        prompt: 'Do you offer fractional CFO and strategic financial advisory alongside compliance?',
        required: false
      }
    ],
    targetAudience: ['Small Business Owners', 'Corporate Executives', 'High-Net-Worth Individuals', 'Startups'],
    primaryGoals: ['Schedule Consultation', 'Download Tax Checklist', 'Client Portal Login'],
    kpis: ['Consultation Requests', 'Lead Capture Form Submissions', 'Client Portal Usage'],
    suggestedValuePropositions: [
      'Proactive tax strategy and audit-ready accounting for growing enterprises.',
      'Trusted financial advisors delivering clarity and wealth preservation.'
    ]
  },
  architecture: {
    pages: [
      {
        id: 'p-home',
        title: 'Home',
        slug: '/',
        type: 'standard',
        sections: [
          { id: 's-hero', name: 'Authority Hero with Consultation CTA', type: 'hero', required: true },
          { id: 's-services', name: 'Practice Areas Grid', type: 'features', required: true },
          { id: 's-partners', name: 'Partners & CPAs', type: 'team' },
          { id: 's-case-studies', name: 'Client Outcomes & Tax Savings', type: 'testimonials' },
          { id: 's-cta', name: 'Book Advisory Session', type: 'cta', required: true }
        ],
        isEssential: true
      },
      {
        id: 'p-services',
        title: 'Services & Advisory',
        slug: '/services',
        type: 'listing',
        sections: [
          { id: 's-services-overview', name: 'Tax, Audit & Fractional CFO Solutions', type: 'service-matrix' }
        ],
        isEssential: true
      },
      {
        id: 'p-team',
        title: 'Leadership & CPAs',
        slug: '/team',
        type: 'listing',
        sections: [
          { id: 's-partners-grid', name: 'Managing Partners and Senior CPAs', type: 'team-grid' }
        ]
      },
      {
        id: 'p-insights',
        title: 'Tax & Regulatory Insights',
        slug: '/insights',
        type: 'listing',
        sections: [
          { id: 's-articles', name: 'Quarterly Tax Bulletins and Whitepapers', type: 'blog-feed' }
        ]
      },
      {
        id: 'p-contact',
        title: 'Schedule a Consultation',
        slug: '/contact',
        type: 'standard',
        sections: [
          { id: 's-consult-form', name: 'Discovery Form and Secure File Drop Info', type: 'contact-form' }
        ],
        isEssential: true
      }
    ],
    navigation: [
      {
        id: 'nav-header',
        location: 'header',
        items: [
          { label: 'Services', pageSlug: '/services' },
          { label: 'Leadership', pageSlug: '/team' },
          { label: 'Insights', pageSlug: '/insights' },
          { label: 'Contact', pageSlug: '/contact' }
        ]
      },
      {
        id: 'nav-footer',
        location: 'footer',
        items: [
          { label: 'Services', pageSlug: '/services' },
          { label: 'Insights', pageSlug: '/insights' },
          { label: 'Privacy & Compliance', pageSlug: '/contact' }
        ]
      }
    ],
    routes: [
      { path: '/services/[service]', entityType: 'service', description: 'Practice area overview' },
      { path: '/team/[partner]', entityType: 'cpa', description: 'Partner biography and credentials' }
    ]
  },
  content: {
    entities: [
      {
        id: 'cpa',
        name: 'CPA / Advisor',
        singularName: 'Advisor',
        pluralName: 'Advisors',
        slug: 'advisors',
        fields: [
          { name: 'name', label: 'Full Name', type: 'string', required: true },
          { name: 'title', label: 'Title / Designation (e.g. CPA, PFS)', type: 'string', required: true },
          { name: 'bio', label: 'Professional Biography', type: 'text', required: true },
          { name: 'email', label: 'Direct Email', type: 'string' }
        ]
      },
      {
        id: 'service',
        name: 'Practice Area',
        singularName: 'Practice Area',
        pluralName: 'Practice Areas',
        slug: 'practice-areas',
        fields: [
          { name: 'title', label: 'Service Name', type: 'string', required: true },
          { name: 'overview', label: 'Summary', type: 'text', required: true },
          { name: 'deliverables', label: 'Key Deliverables', type: 'array' }
        ]
      }
    ],
    taxonomies: [
      {
        id: 'client-segment',
        name: 'Client Segment',
        slug: 'client-segments',
        hierarchical: false,
        terms: ['Corporate', 'High-Net-Worth', 'Startups', 'Real Estate', 'Non-Profit']
      }
    ],
    relationships: [
      {
        fromEntityId: 'cpa',
        toEntityId: 'service',
        type: 'many-to-many',
        field: 'leadPracticeAreas'
      }
    ]
  },
  design: {
    traits: [
      { name: 'Trustworthiness', category: 'vibe', value: 'Authoritative, Refined & Conservative' },
      { name: 'Precision', category: 'visual-style', value: 'Clean grid alignment with subtle borders' }
    ],
    palette: {
      primary: '#1E3A8A',
      secondary: '#0F172A',
      accent: '#D97706',
      neutralLight: '#F8FAFC',
      neutralDark: '#1E293B',
      background: '#FFFFFF'
    },
    typography: {
      headingFamily: 'Merriweather',
      bodyFamily: 'Inter',
      scaleRatio: 1.2
    },
    spacing: {
      baseUnit: 4,
      scale: { sm: '8px', md: '16px', lg: '24px', xl: '32px' }
    }
  },
  metadata: {
    author: 'SiteSpec Core Team',
    tags: ['accounting', 'cpa', 'finance', 'tax', 'bookkeeping'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

