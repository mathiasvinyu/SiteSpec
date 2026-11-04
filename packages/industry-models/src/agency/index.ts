import { Accelerator } from '@sitespec/accelerator-framework';

export const MarketingAgencyAccelerator: Accelerator = {
  id: 'core:marketing-agency',
  name: 'Marketing & Creative Agency Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for design studios, growth agencies, and performance marketing firms.',
  industry: ['agency', 'marketing', 'design'],
  scope: 'core',
  discovery: {
    questions: [
      { id: 'q-services', category: 'business', prompt: 'What are your core service offerings (e.g. Branding, SEO, Media Buying, Web Design)?', required: true }
    ],
    targetAudience: ['Marketing Directors', 'Founders & CEOs', 'Brand Managers'],
    primaryGoals: ['Start a Project', 'View Client Case Studies', 'Schedule Discovery Call'],
    kpis: ['Inbound RFP Submissions', 'Case Study Time on Page'],
    suggestedValuePropositions: ['Transforming ambitious brands through breakthrough creative and revenue-driven performance.']
  },
  architecture: {
    pages: [
      {
        id: 'p-home',
        title: 'Home',
        slug: '/',
        type: 'landing',
        sections: [
          { id: 's-hero', name: 'Showreel / Statement Hero', type: 'hero', required: true },
          { id: 's-case-studies', name: 'Selected Client Work', type: 'work-grid', required: true }
        ],
        isEssential: true
      },
      {
        id: 'p-work',
        title: 'Work & Case Studies',
        slug: '/work',
        type: 'listing',
        sections: [{ id: 's-grid', name: 'Client Case Studies Filterable by Discipline', type: 'work-catalog' }],
        isEssential: true
      }
    ],
    navigation: [
      { id: 'nav-header', location: 'header', items: [{ label: 'Work', pageSlug: '/work' }] }
    ],
    routes: [{ path: '/work/[case-study]', entityType: 'case-study' }]
  },
  content: {
    entities: [
      {
        id: 'case-study',
        name: 'Case Study',
        singularName: 'Case Study',
        pluralName: 'Case Studies',
        slug: 'case-studies',
        fields: [
          { name: 'client', label: 'Client Name', type: 'string', required: true },
          { name: 'summary', label: 'Project Scope', type: 'text', required: true },
          { name: 'results', label: 'Growth / Revenue Metric', type: 'string' }
        ]
      }
    ],
    taxonomies: [
      { id: 'discipline', name: 'Discipline', slug: 'disciplines', hierarchical: false, terms: ['Branding', 'Performance', 'Web Development'] }
    ],
    relationships: []
  },
  design: {
    traits: [{ name: 'Aesthetic Boldness', category: 'vibe', value: 'Expressive, High-Impact & Editorial' }],
    palette: { primary: '#D946EF', secondary: '#09090B', neutralLight: '#FAFAFA', neutralDark: '#18181B', background: '#FFFFFF' },
    typography: { headingFamily: 'Syne', bodyFamily: 'Inter', scaleRatio: 1.33 },
    spacing: { baseUnit: 4, scale: { sm: '8px', md: '16px' } }
  },
  metadata: {
    author: 'SiteSpec Core Team',
    tags: ['agency', 'marketing', 'design-studio', 'creative'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

