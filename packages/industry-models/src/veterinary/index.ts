import { Accelerator } from '@sitespec/accelerator-framework';

export const VeterinaryClinicAccelerator: Accelerator = {
  id: 'core:veterinary-clinic',
  name: 'Veterinary Clinic Accelerator',
  version: '1.0.0',
  description: 'Turnkey planning intelligence for companion animal and emergency veterinary hospitals.',
  industry: ['veterinary', 'healthcare', 'pet-care'],
  scope: 'core',
  discovery: {
    questions: [
      {
        id: 'q-emergencies',
        category: 'business',
        prompt: 'Do you offer 24/7 or after-hours emergency veterinary care?',
        required: true
      },
      {
        id: 'q-species',
        category: 'audience',
        prompt: 'What animal species do you treat (e.g. dogs/cats only, exotic pets, equine)?',
        required: true
      },
      {
        id: 'q-booking',
        category: 'technical',
        prompt: 'What online scheduling or patient portal system do you use?',
        required: false
      }
    ],
    targetAudience: ['Pet Owners', 'Emergency Cases', 'New Puppy/Kitten Adopters', 'Senior Pet Caretakers'],
    primaryGoals: ['Online Appointment Booking', 'Emergency Hotline Calls', 'Wellness Plan Subscriptions'],
    kpis: ['Appointment Conversion Rate', 'Emergency Call Click-Throughs', 'Pet Portal Registrations'],
    suggestedValuePropositions: [
      'Compassionate, state-of-the-art veterinary medicine for your family pets.',
      'Fear-free certified examinations and 24/7 urgent care.'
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
          { id: 's-hero', name: 'Hero with Emergency Banner', type: 'hero', required: true },
          { id: 's-services', name: 'Core Services Grid', type: 'features', required: true },
          { id: 's-vets', name: 'Meet Our Veterinarians', type: 'team' },
          { id: 's-reviews', name: 'Pet Parent Testimonials', type: 'testimonials' },
          { id: 's-booking', name: 'Book Appointment Callout', type: 'cta', required: true }
        ],
        isEssential: true
      },
      {
        id: 'p-services',
        title: 'Veterinary Services',
        slug: '/services',
        type: 'listing',
        sections: [
          { id: 's-service-list', name: 'Comprehensive Care Categories', type: 'service-catalog' }
        ],
        isEssential: true
      },
      {
        id: 'p-emergency',
        title: 'Emergency & Urgent Care',
        slug: '/emergency',
        type: 'standard',
        sections: [
          { id: 's-emergency-hero', name: 'Urgent Care Triage Protocol', type: 'alert-hero' },
          { id: 's-triage-guide', name: 'When to Seek Immediate Care', type: 'accordion' }
        ],
        isEssential: true
      },
      {
        id: 'p-team',
        title: 'Our Veterinarians & Care Team',
        slug: '/team',
        type: 'listing',
        sections: [
          { id: 's-team-grid', name: 'Veterinarian Profiles', type: 'team-grid' }
        ]
      },
      {
        id: 'p-contact',
        title: 'Location & Hours',
        slug: '/contact',
        type: 'utility',
        sections: [
          { id: 's-map-hours', name: 'Interactive Map & Emergency Hours', type: 'location-info' }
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
          { label: 'Emergency Care', pageSlug: '/emergency' },
          { label: 'Our Team', pageSlug: '/team' },
          { label: 'Location & Hours', pageSlug: '/contact' }
        ]
      },
      {
        id: 'nav-footer',
        location: 'footer',
        items: [
          { label: 'Emergency Care', pageSlug: '/emergency' },
          { label: 'Services', pageSlug: '/services' },
          { label: 'Contact', pageSlug: '/contact' }
        ]
      }
    ],
    routes: [
      { path: '/services/[service]', entityType: 'service', description: 'Individual clinical service detail' },
      { path: '/team/[veterinarian]', entityType: 'veterinarian', description: 'Veterinarian profile and credentials' }
    ]
  },
  content: {
    entities: [
      {
        id: 'veterinarian',
        name: 'Veterinarian',
        singularName: 'Veterinarian',
        pluralName: 'Veterinarians',
        slug: 'veterinarians',
        fields: [
          { name: 'name', label: 'Doctor Name', type: 'string', required: true },
          { name: 'degrees', label: 'Degrees (e.g. DVM, DACVS)', type: 'string', required: true },
          { name: 'bio', label: 'Biography', type: 'text', required: true },
          { name: 'specialties', label: 'Clinical Specialties', type: 'array' },
          { name: 'photo', label: 'Headshot Image', type: 'image' }
        ]
      },
      {
        id: 'service',
        name: 'Service',
        singularName: 'Service',
        pluralName: 'Services',
        slug: 'services',
        fields: [
          { name: 'title', label: 'Service Title', type: 'string', required: true },
          { name: 'description', label: 'Detailed Description', type: 'text', required: true },
          { name: 'urgencyLevel', label: 'Urgency Level', type: 'select', options: ['Routine', 'Urgent', 'Emergency'] },
          { name: 'isEmergency', label: 'Emergency Service Flag', type: 'boolean' }
        ]
      }
    ],
    taxonomies: [
      {
        id: 'animal-type',
        name: 'Animal Type',
        slug: 'animal-types',
        hierarchical: false,
        terms: ['Canine', 'Feline', 'Avian', 'Exotics', 'Pocket Pets']
      }
    ],
    relationships: [
      {
        fromEntityId: 'veterinarian',
        toEntityId: 'service',
        type: 'many-to-many',
        field: 'specializedServices'
      }
    ]
  },
  design: {
    traits: [
      { name: 'Empathy', category: 'vibe', value: 'Warm, Compassionate & Calming' },
      { name: 'Clarity', category: 'visual-style', value: 'High contrast emergency contact elements' }
    ],
    palette: {
      primary: '#0D9488',
      secondary: '#0F172A',
      accent: '#E11D48',
      neutralLight: '#F0FDFA',
      neutralDark: '#134E4A',
      background: '#FFFFFF'
    },
    typography: {
      headingFamily: 'Plus Jakarta Sans',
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
    tags: ['veterinary', 'clinic', 'hospital', 'animal-health'],
    license: 'MIT',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-04T00:00:00Z'
  }
};

