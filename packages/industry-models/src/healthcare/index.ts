import { Accelerator } from '@sitespec/accelerator-framework';

export const HealthcarePracticeAccelerator: Accelerator = {
  id: 'core:healthcare-practice',
  name: 'Healthcare Practice Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for medical practices, outpatient clinics, and specialist physicians.',
  industry: ['healthcare', 'medical'],
  scope: 'core',
  discovery: {
    questions: [
      { id: 'q-specialties', category: 'business', prompt: 'What medical specialties or clinical departments are offered?', required: true }
    ],
    targetAudience: ['Patients', 'Referring Physicians', 'Caregivers'],
    primaryGoals: ['Book Consultation', 'Find a Doctor', 'Access Patient Portal'],
    kpis: ['Appointment Requests', 'Provider Profile Views'],
    suggestedValuePropositions: ['Compassionate, patient-centered medical care powered by clinical excellence.']
  },
  architecture: {
    pages: [
      {
        id: 'p-home',
        title: 'Home',
        slug: '/',
        type: 'standard',
        sections: [
          { id: 's-hero', name: 'Patient Centered Hero', type: 'hero', required: true },
          { id: 's-specialties', name: 'Clinical Specialties', type: 'features' }
        ],
        isEssential: true
      },
      {
        id: 'p-doctors',
        title: 'Our Physicians',
        slug: '/doctors',
        type: 'listing',
        sections: [{ id: 's-doc-grid', name: 'Physician Directory', type: 'doctor-grid' }],
        isEssential: true
      }
    ],
    navigation: [
      { id: 'nav-header', location: 'header', items: [{ label: 'Physicians', pageSlug: '/doctors' }] }
    ],
    routes: [{ path: '/doctors/[doctor]', entityType: 'doctor' }]
  },
  content: {
    entities: [
      {
        id: 'doctor',
        name: 'Physician',
        singularName: 'Physician',
        pluralName: 'Physicians',
        slug: 'physicians',
        fields: [
          { name: 'name', label: 'Doctor Name', type: 'string', required: true },
          { name: 'boardCertification', label: 'Board Certification', type: 'string', required: true }
        ]
      }
    ],
    taxonomies: [
      { id: 'department', name: 'Department', slug: 'departments', hierarchical: false, terms: ['Cardiology', 'Neurology', 'Pediatrics'] }
    ],
    relationships: []
  },
  design: {
    traits: [{ name: 'Clinical Warmth', category: 'vibe', value: 'Reassuring & Clean' }],
    palette: { primary: '#0284C7', secondary: '#0F172A', neutralLight: '#F0F9FF', neutralDark: '#0C4A6E', background: '#FFFFFF' },
    typography: { headingFamily: 'Plus Jakarta Sans', bodyFamily: 'Inter', scaleRatio: 1.25 },
    spacing: { baseUnit: 4, scale: { sm: '8px', md: '16px' } }
  },
  metadata: {
    author: 'SiteSpec Core Team',
    tags: ['healthcare', 'clinic', 'doctor', 'hospital'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

