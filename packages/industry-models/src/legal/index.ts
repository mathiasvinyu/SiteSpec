import { Accelerator } from '@sitespec/accelerator-framework';

export const LawFirmAccelerator: Accelerator = {
  id: 'core:law-firm',
  name: 'Law Firm Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for litigation boutiques, commercial practices, and specialized legal counsel.',
  industry: ['legal', 'professional-services'],
  scope: 'core',
  discovery: {
    questions: [
      {
        id: 'q-practice-focus',
        category: 'business',
        prompt: 'What are your core legal practice areas (e.g. Litigation, Corporate, IP, Employment)?',
        required: true
      },
      {
        id: 'q-jurisdictions',
        category: 'business',
        prompt: 'What state, federal, or international jurisdictions do your attorneys cover?',
        required: true
      }
    ],
    targetAudience: ['Corporate In-House Counsel', 'Business Owners', 'Private Clients'],
    primaryGoals: ['Retain Legal Counsel', 'Review Representative Matters', 'Contact Practice Leaders'],
    kpis: ['Inquiry Form Submissions', 'Matter Detail Views', 'Attorney Bio Downloads'],
    suggestedValuePropositions: [
      'Strategic legal representation and relentless advocacy for complex commercial disputes.',
      'Trusted corporate counsel guiding high-stakes transactions and governance.'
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
          { id: 's-hero', name: 'Prestigious Headline with Case Highlights', type: 'hero', required: true },
          { id: 's-practices', name: 'Key Practice Areas', type: 'features', required: true },
          { id: 's-attorneys', name: 'Distinguished Counsel', type: 'team' },
          { id: 's-matters', name: 'Representative Matters & Victories', type: 'case-studies' },
          { id: 's-contact-cta', name: 'Confidential Inquiry Banner', type: 'cta', required: true }
        ],
        isEssential: true
      },
      {
        id: 'p-practices',
        title: 'Practice Areas',
        slug: '/practices',
        type: 'listing',
        sections: [
          { id: 's-practice-list', name: 'Comprehensive Practice Capabilities', type: 'capability-grid' }
        ],
        isEssential: true
      },
      {
        id: 'p-attorneys',
        title: 'Attorneys & Counsel',
        slug: '/attorneys',
        type: 'listing',
        sections: [
          { id: 's-attorney-directory', name: 'Attorney Directory with Filters', type: 'attorney-grid' }
        ],
        isEssential: true
      },
      {
        id: 'p-matters',
        title: 'Representative Matters',
        slug: '/matters',
        type: 'listing',
        sections: [
          { id: 's-matter-highlights', name: 'Notable Case Outcomes & Deals', type: 'matter-list' }
        ]
      },
      {
        id: 'p-contact',
        title: 'Confidential Consultation',
        slug: '/contact',
        type: 'standard',
        sections: [
          { id: 's-confidential-form', name: 'Legal Inquiry with Disclaimer', type: 'legal-contact-form' }
        ],
        isEssential: true
      }
    ],
    navigation: [
      {
        id: 'nav-header',
        location: 'header',
        items: [
          { label: 'Practices', pageSlug: '/practices' },
          { label: 'Attorneys', pageSlug: '/attorneys' },
          { label: 'Matters', pageSlug: '/matters' },
          { label: 'Contact', pageSlug: '/contact' }
        ]
      },
      {
        id: 'nav-footer',
        location: 'footer',
        items: [
          { label: 'Practices', pageSlug: '/practices' },
          { label: 'Attorneys', pageSlug: '/attorneys' },
          { label: 'Legal Disclaimers', pageSlug: '/contact' }
        ]
      }
    ],
    routes: [
      { path: '/practices/[practice]', entityType: 'practice', description: 'Practice area overview and key attorneys' },
      { path: '/attorneys/[attorney]', entityType: 'attorney', description: 'Attorney admissions, education, and victories' }
    ]
  },
  content: {
    entities: [
      {
        id: 'attorney',
        name: 'Attorney',
        singularName: 'Attorney',
        pluralName: 'Attorneys',
        slug: 'attorneys',
        fields: [
          { name: 'name', label: 'Full Legal Name', type: 'string', required: true },
          { name: 'title', label: 'Position (e.g. Partner, Senior Counsel)', type: 'string', required: true },
          { name: 'admissions', label: 'Bar Admissions', type: 'array', required: true },
          { name: 'education', label: 'Law School & Degrees', type: 'array' },
          { name: 'bio', label: 'Professional Biography', type: 'text', required: true }
        ]
      },
      {
        id: 'practice',
        name: 'Practice Area',
        singularName: 'Practice Area',
        pluralName: 'Practice Areas',
        slug: 'practices',
        fields: [
          { name: 'title', label: 'Practice Name', type: 'string', required: true },
          { name: 'description', label: 'Capability Overview', type: 'text', required: true }
        ]
      }
    ],
    taxonomies: [
      {
        id: 'jurisdiction',
        name: 'Jurisdiction',
        slug: 'jurisdictions',
        hierarchical: false,
        terms: ['State Courts', 'Federal District Courts', 'Appellate Courts', 'Supreme Court']
      }
    ],
    relationships: [
      {
        fromEntityId: 'attorney',
        toEntityId: 'practice',
        type: 'many-to-many',
        field: 'practices'
      }
    ]
  },
  design: {
    traits: [
      { name: 'Gravitas', category: 'vibe', value: 'Authoritative, Dignified & Prestigious' },
      { name: 'Typography Elegance', category: 'visual-style', value: 'Editorial serif typography with ample whitespace' }
    ],
    palette: {
      primary: '#0F172A',
      secondary: '#475569',
      accent: '#B45309',
      neutralLight: '#F8FAFC',
      neutralDark: '#020617',
      background: '#FFFFFF'
    },
    typography: {
      headingFamily: 'Cinzel',
      bodyFamily: 'EB Garamond',
      scaleRatio: 1.25
    },
    spacing: {
      baseUnit: 4,
      scale: { sm: '8px', md: '16px', lg: '24px', xl: '32px' }
    }
  },
  metadata: {
    author: 'SiteSpec Core Team',
    tags: ['legal', 'law-firm', 'attorney', 'litigation'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

