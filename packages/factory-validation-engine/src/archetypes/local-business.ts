import { ArchetypeDefinition } from './base.js';

export const VeterinaryPracticeArchetype: ArchetypeDefinition = {
  id: 'vet-paws-care',
  name: 'Compassionate Paws Veterinary Hospital',
  industry: 'Veterinary Practice',
  sector: 'local-business',
  discoveryIntent: {
    businessName: 'Compassionate Paws Veterinary Hospital',
    tagline: 'Comprehensive wellness, dental, and emergency care for pets of all sizes',
    coreOfferings: ['Pet Wellness Exams', 'Vaccinations', 'Dental Care', 'Urgent/Emergency Care', 'Surgery'],
    targetAudience: ['Pet Owners', 'Canine & Feline Caregivers'],
    keyDifferentiators: ['Fear Free certified clinic', '24/7 on-call triage hotline']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['emergency-banner', 'hero', 'pet-care-services', 'reviews', 'appointment-cta'] },
    { path: '/services', title: 'Pet Services', type: 'static', sections: ['wellness-plans', 'surgical-suite-tour'] },
    { path: '/team', title: 'Our Vets & Staff', type: 'static', sections: ['vet-bios', 'clinic-pets'] },
    { path: '/patient-portal', title: 'New Pet Registration', type: 'static', sections: ['intake-form', 'vaccine-upload'] },
    { path: '/contact', title: 'Hours & Location', type: 'static', sections: ['interactive-map', 'parking-info', 'hours-table'] }
  ],
  contentTypes: [
    {
      name: 'Care Plan',
      slug: 'care-plan',
      fields: [
        { name: 'petType', type: 'enum', required: true },
        { name: 'monthlyCost', type: 'number', required: true },
        { name: 'includedTreatments', type: 'list', required: true }
      ]
    },
    {
      name: 'Veterinarian',
      slug: 'veterinarian',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'degrees', type: 'text', required: true },
        { name: 'specialties', type: 'list', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#2B6CB0',
    secondaryColor: '#38A169',
    fontFamily: 'Nunito, sans-serif',
    radius: '12px'
  },
  acceleratorKey: 'accelerator-local-healthcare',
  suggestedRefinement: 'add-location'
};

export const ConstructionCompanyArchetype: ArchetypeDefinition = {
  id: 'build-apex-contractors',
  name: 'Ironclad Builders & Commercial Contractors',
  industry: 'Construction Company',
  sector: 'local-business',
  discoveryIntent: {
    businessName: 'Ironclad Builders & Commercial Contractors',
    tagline: 'Heavy civil and commercial construction built on safety, precision, and trust',
    coreOfferings: ['Commercial Framing', 'Tenant Improvements', 'Industrial Warehouses', 'Design-Build'],
    targetAudience: ['Property Developers', 'Facility Managers', 'Architects'],
    keyDifferentiators: ['Over 30 years accident-free safety record', 'Bonded up to $50M']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['hero', 'featured-projects', 'safety-stats', 'capabilities', 'bid-request-cta'] },
    { path: '/projects', title: 'Project Portfolio', type: 'dynamic', sections: ['portfolio-filters', 'project-gallery'] },
    { path: '/capabilities', title: 'Equipment & Safety', type: 'static', sections: ['equipment-fleet', 'osha-certifications'] },
    { path: '/about', title: 'Leadership', type: 'static', sections: ['history', 'executive-team', 'subcontractor-portal-link'] },
    { path: '/request-bid', title: 'Request a Bid / RFP', type: 'static', sections: ['bid-intake-form', 'spec-sheet-uploader'] }
  ],
  contentTypes: [
    {
      name: 'Project Gallery Item',
      slug: 'project-gallery-item',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'sectorType', type: 'text', required: true },
        { name: 'squareFootage', type: 'number', required: false },
        { name: 'completionYear', type: 'number', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#D69E2E',
    secondaryColor: '#2D3748',
    fontFamily: 'Barlow, sans-serif',
    radius: '2px'
  },
  acceleratorKey: 'accelerator-general-contractor',
  suggestedRefinement: 'improve-lead-gen'
};

export const MedicalPracticeArchetype: ArchetypeDefinition = {
  id: 'med-harbor-health',
  name: 'Harborview Family Medicine & Wellness',
  industry: 'Medical Practice',
  sector: 'local-business',
  discoveryIntent: {
    businessName: 'Harborview Family Medicine & Wellness',
    tagline: 'Patient-centered primary care, preventive medicine, and chronic condition management',
    coreOfferings: ['Family Medicine', 'Pediatrics', 'Chronic Disease Management', 'Telehealth Consults'],
    targetAudience: ['Local Families', 'Seniors', 'Adults seeking primary care physician'],
    keyDifferentiators: ['Same-day sick appointments', 'Integrated electronic health records portal']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['hero', 'quick-links-patient-portal', 'services-cards', 'physicians-preview', 'cta'] },
    { path: '/providers', title: 'Physicians & PAs', type: 'dynamic', sections: ['provider-profiles', 'accepting-new-patients-badge'] },
    { path: '/services', title: 'Services & Treatments', type: 'static', sections: ['medical-services', 'telehealth-info'] },
    { path: '/patient-info', title: 'Patient Information', type: 'static', sections: ['accepted-insurance-list', 'forms-download', 'faqs'] },
    { path: '/contact', title: 'Appointments & Locations', type: 'static', sections: ['clinic-locations', 'portal-login-cta'] }
  ],
  contentTypes: [
    {
      name: 'Physician',
      slug: 'physician',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'specialty', type: 'text', required: true },
        { name: 'boardCertifications', type: 'list', required: true },
        { name: 'acceptingPatients', type: 'boolean', required: true }
      ]
    },
    {
      name: 'Insurance Carrier',
      slug: 'insurance-carrier',
      fields: [
        { name: 'carrierName', type: 'text', required: true },
        { name: 'plansAccepted', type: 'list', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#007791',
    secondaryColor: '#4A5568',
    fontFamily: 'Open Sans, sans-serif',
    radius: '6px'
  },
  acceleratorKey: 'accelerator-medical-clinic',
  suggestedRefinement: 'add-location'
};
