import { Accelerator } from '@sitespec/accelerator-framework';

export const EducationAcademyAccelerator: Accelerator = {
  id: 'core:education-academy',
  name: 'Education Academy Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for private schools, training academies, and online course institutions.',
  industry: ['education', 'e-learning', 'academic'],
  scope: 'core',
  discovery: {
    questions: [
      { id: 'q-format', category: 'business', prompt: 'Is learning in-person, fully online, or hybrid?', required: true }
    ],
    targetAudience: ['Students', 'Parents', 'Corporate Learners'],
    primaryGoals: ['Enroll in Program', 'Request Prospectus', 'Attend Open House'],
    kpis: ['Application Submissions', 'Curriculum Downloads'],
    suggestedValuePropositions: ['Empowering lifelong mastery through world-class curriculum and mentorship.']
  },
  architecture: {
    pages: [
      {
        id: 'p-home',
        title: 'Home',
        slug: '/',
        type: 'standard',
        sections: [
          { id: 's-hero', name: 'Inspiring Education Hero', type: 'hero', required: true },
          { id: 's-programs', name: 'Course Programs Grid', type: 'program-grid' }
        ],
        isEssential: true
      },
      {
        id: 'p-courses',
        title: 'Programs & Courses',
        slug: '/programs',
        type: 'listing',
        sections: [{ id: 's-program-list', name: 'All Academic Courses', type: 'catalog' }],
        isEssential: true
      }
    ],
    navigation: [
      { id: 'nav-header', location: 'header', items: [{ label: 'Programs', pageSlug: '/programs' }] }
    ],
    routes: [{ path: '/programs/[program]', entityType: 'course' }]
  },
  content: {
    entities: [
      {
        id: 'course',
        name: 'Course',
        singularName: 'Course',
        pluralName: 'Courses',
        slug: 'courses',
        fields: [
          { name: 'title', label: 'Program Name', type: 'string', required: true },
          { name: 'durationWeeks', label: 'Duration (Weeks)', type: 'number', required: true },
          { name: 'tuition', label: 'Tuition Fee', type: 'string' }
        ]
      }
    ],
    taxonomies: [
      { id: 'level', name: 'Academic Level', slug: 'levels', hierarchical: false, terms: ['Beginner', 'Intermediate', 'Advanced'] }
    ],
    relationships: []
  },
  design: {
    traits: [{ name: 'Scholarly Integrity', category: 'vibe', value: 'Engaging, Credible & Inspiring' }],
    palette: { primary: '#2563EB', secondary: '#1E293B', neutralLight: '#EFF6FF', neutralDark: '#1E3A8A', background: '#FFFFFF' },
    typography: { headingFamily: 'Outfit', bodyFamily: 'Inter', scaleRatio: 1.25 },
    spacing: { baseUnit: 4, scale: { sm: '8px', md: '16px' } }
  },
  metadata: {
    author: 'SiteSpec Core Team',
    tags: ['education', 'courses', 'academy', 'school', 'university'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

