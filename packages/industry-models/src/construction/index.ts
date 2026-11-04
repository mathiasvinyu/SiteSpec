import { Accelerator } from '@sitespec/accelerator-framework';

export const ConstructionBuilderAccelerator: Accelerator = {
  id: 'core:construction-builder',
  name: 'Construction & Builder Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for general contractors, commercial builders, and architectural construction firms.',
  industry: ['construction', 'trades', 'real-estate'],
  scope: 'core',
  discovery: {
    questions: [
      { id: 'q-sectors', category: 'business', prompt: 'Do you build residential, commercial, industrial, or infrastructure?', required: true }
    ],
    targetAudience: ['Property Developers', 'Homeowners', 'Commercial Tenants'],
    primaryGoals: ['Request Bid / Estimate', 'View Completed Projects', 'Safety Certifications'],
    kpis: ['Estimate Submissions', 'Project Portfolio Views'],
    suggestedValuePropositions: ['Precision craft, on-time delivery, and uncompromising job site safety.']
  },
  architecture: {
    pages: [
      {
        id: 'p-home',
        title: 'Home',
        slug: '/',
        type: 'standard',
        sections: [
          { id: 's-hero', name: 'Heavy Craft Hero Banner', type: 'hero', required: true },
          { id: 's-featured-builds', name: 'Featured Projects Showcase', type: 'project-grid' }
        ],
        isEssential: true
      },
      {
        id: 'p-projects',
        title: 'Project Portfolio',
        slug: '/projects',
        type: 'listing',
        sections: [{ id: 's-all-projects', name: 'Completed & Active Builds', type: 'portfolio-grid' }],
        isEssential: true
      }
    ],
    navigation: [
      { id: 'nav-header', location: 'header', items: [{ label: 'Portfolio', pageSlug: '/projects' }] }
    ],
    routes: [{ path: '/projects/[project]', entityType: 'project' }]
  },
  content: {
    entities: [
      {
        id: 'project',
        name: 'Project',
        singularName: 'Project',
        pluralName: 'Projects',
        slug: 'projects',
        fields: [
          { name: 'name', label: 'Project Name', type: 'string', required: true },
          { name: 'sqft', label: 'Square Footage', type: 'number' },
          { name: 'location', label: 'City, State', type: 'string', required: true }
        ]
      }
    ],
    taxonomies: [
      { id: 'sector', name: 'Sector', slug: 'sectors', hierarchical: false, terms: ['Commercial', 'Residential', 'Civil'] }
    ],
    relationships: []
  },
  design: {
    traits: [{ name: 'Durability', category: 'vibe', value: 'Bold, Sturdy & Dependable' }],
    palette: { primary: '#EA580C', secondary: '#18181B', neutralLight: '#FAFAFA', neutralDark: '#27272A', background: '#FFFFFF' },
    typography: { headingFamily: 'Oswald', bodyFamily: 'Inter', scaleRatio: 1.25 },
    spacing: { baseUnit: 4, scale: { sm: '8px', md: '16px' } }
  },
  metadata: {
    author: 'SiteSpec Core Team',
    tags: ['construction', 'contractor', 'builder', 'architecture'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

