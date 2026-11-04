import { ArchetypeDefinition } from './base.js';

export const AccountingFirmArchetype: ArchetypeDefinition = {
  id: 'acc-firm-ledger',
  name: 'Apex Accounting & Tax Advisory',
  industry: 'Accounting Firm',
  sector: 'professional-services',
  discoveryIntent: {
    businessName: 'Apex Accounting & Tax Advisory',
    tagline: 'Precision financial strategy for high-growth enterprises and individuals',
    coreOfferings: ['Corporate Tax', 'Audit & Assurance', 'Payroll & Bookkeeping', 'M&A Advisory'],
    targetAudience: ['SMB Owners', 'Corporations', 'High Net Worth Individuals'],
    keyDifferentiators: ['Certified CPAs with 20+ years experience', 'Full audit defense guarantee']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['hero', 'services-overview', 'trust-badges', 'testimonials', 'contact-cta'] },
    { path: '/services', title: 'Services', type: 'static', sections: ['services-grid', 'pricing-estimator', 'cta'] },
    { path: '/services/tax', title: 'Tax Advisory', type: 'detail', sections: ['service-detail', 'faq', 'booking-form'] },
    { path: '/about', title: 'About Us', type: 'static', sections: ['firm-history', 'team-grid', 'values'] },
    { path: '/insights', title: 'Tax Insights', type: 'dynamic', sections: ['article-feed', 'newsletter-signup'] },
    { path: '/contact', title: 'Contact', type: 'static', sections: ['contact-form', 'office-map', 'consultation-scheduler'] }
  ],
  contentTypes: [
    {
      name: 'Team Member',
      slug: 'team-member',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text', required: true },
        { name: 'credentials', type: 'text', required: true },
        { name: 'bio', type: 'rich-text', required: false }
      ]
    },
    {
      name: 'Service Offering',
      slug: 'service-offering',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'summary', type: 'text', required: true },
        { name: 'deliverables', type: 'list', required: true },
        { name: 'startingPrice', type: 'number', required: false }
      ]
    },
    {
      name: 'Case Study',
      slug: 'case-study',
      fields: [
        { name: 'clientIndustry', type: 'text', required: true },
        { name: 'taxSavedAmount', type: 'text', required: true },
        { name: 'outcomeSummary', type: 'rich-text', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#0F294A',
    secondaryColor: '#D4AF37',
    fontFamily: 'Merriweather, serif',
    radius: '4px'
  },
  acceleratorKey: 'accelerator-professional-services',
  suggestedRefinement: 'add-careers'
};

export const LawFirmArchetype: ArchetypeDefinition = {
  id: 'law-firm-justice',
  name: 'Vanguard Legal Partners',
  industry: 'Law Firm',
  sector: 'professional-services',
  discoveryIntent: {
    businessName: 'Vanguard Legal Partners',
    tagline: 'Aggressive representation and strategic counsel when results matter most',
    coreOfferings: ['Corporate Litigation', 'Intellectual Property', 'Employment Law', 'Contract Negotiation'],
    targetAudience: ['Enterprise Leaders', 'Startups', 'Executives'],
    keyDifferentiators: ['Over $500M recovered for clients', 'Chambers USA Ranked Partners']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['hero', 'practice-areas', 'attorney-spotlight', 'results', 'contact-cta'] },
    { path: '/practice-areas', title: 'Practice Areas', type: 'static', sections: ['practice-grid', 'consultation-banner'] },
    { path: '/attorneys', title: 'Attorneys', type: 'dynamic', sections: ['attorney-directory', 'search-filter'] },
    { path: '/case-results', title: 'Case Results', type: 'dynamic', sections: ['settlement-list', 'disclaimer'] },
    { path: '/contact', title: 'Confidential Consultation', type: 'static', sections: ['secure-intake-form', 'location-details'] }
  ],
  contentTypes: [
    {
      name: 'Attorney',
      slug: 'attorney',
      fields: [
        { name: 'fullName', type: 'text', required: true },
        { name: 'barAdmissions', type: 'list', required: true },
        { name: 'education', type: 'list', required: true },
        { name: 'practiceAreas', type: 'relation', required: true }
      ]
    },
    {
      name: 'Practice Area',
      slug: 'practice-area',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'rich-text', required: true },
        { name: 'keyCases', type: 'list', required: false }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#1A202C',
    secondaryColor: '#9B2C2C',
    fontFamily: 'Cinzel, serif',
    radius: '2px'
  },
  acceleratorKey: 'accelerator-legal-services',
  suggestedRefinement: 'improve-lead-gen'
};

export const ConsultingFirmArchetype: ArchetypeDefinition = {
  id: 'consulting-apex',
  name: 'Strata Advisory Group',
  industry: 'Consulting Firm',
  sector: 'professional-services',
  discoveryIntent: {
    businessName: 'Strata Advisory Group',
    tagline: 'Operational excellence and digital transformation for global enterprises',
    coreOfferings: ['Digital Transformation', 'Supply Chain Optimization', 'Change Management'],
    targetAudience: ['Fortune 1000 Executives', 'Private Equity Portfolio Companies'],
    keyDifferentiators: ['Proprietary ROI benchmarking index', 'Former Tier-1 Consulting leadership']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['hero', 'capabilities', 'client-logos', 'framework-intro', 'cta'] },
    { path: '/capabilities', title: 'Capabilities', type: 'static', sections: ['capability-overview', 'methodology-diagram'] },
    { path: '/case-studies', title: 'Client Impact', type: 'dynamic', sections: ['case-study-cards', 'metrics-highlight'] },
    { path: '/insights', title: 'Whitepapers', type: 'dynamic', sections: ['research-reports', 'newsletter-cta'] },
    { path: '/contact', title: 'Connect With Partners', type: 'static', sections: ['rfp-submission-form', 'global-offices'] }
  ],
  contentTypes: [
    {
      name: 'Whitepaper',
      slug: 'whitepaper',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'executiveSummary', type: 'rich-text', required: true },
        { name: 'downloadFileUrl', type: 'text', required: true }
      ]
    },
    {
      name: 'Impact Story',
      slug: 'impact-story',
      fields: [
        { name: 'clientName', type: 'text', required: true },
        { name: 'roiPercentage', type: 'number', required: true },
        { name: 'transformationScope', type: 'text', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#0A2540',
    secondaryColor: '#00D4B2',
    fontFamily: 'Inter, sans-serif',
    radius: '8px'
  },
  acceleratorKey: 'accelerator-management-consulting',
  suggestedRefinement: 'add-resource-library'
};
