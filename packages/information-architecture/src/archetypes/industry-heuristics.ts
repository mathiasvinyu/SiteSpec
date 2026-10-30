import type { PageArchetype } from '@sitespec/architecture-blueprint';

export interface IndustryHeuristic {
  industryKey: string;
  recommendedArchetypes: PageArchetype[];
  hubTitle: string;
  hasCaseStudies: boolean;
  hasLocationPages: boolean;
  trustSignalFocus: string;
  defaultPrimaryCtaType: string;
}

export const INDUSTRY_HEURISTICS: Record<string, IndustryHeuristic> = {
  professional_services: {
    industryKey: 'professional_services',
    recommendedArchetypes: ['home', 'about', 'services_hub', 'service_detail', 'case_studies_hub', 'testimonials', 'contact', 'legal'],
    hubTitle: 'Services',
    hasCaseStudies: true,
    hasLocationPages: false,
    trustSignalFocus: 'partner_credentials_case_results',
    defaultPrimaryCtaType: 'consultation_booking'
  },
  medical_clinic: {
    industryKey: 'medical_clinic',
    recommendedArchetypes: ['home', 'about', 'services_hub', 'service_detail', 'locations_hub', 'testimonials', 'faq', 'contact', 'legal'],
    hubTitle: 'Treatments & Care',
    hasCaseStudies: false,
    hasLocationPages: true,
    trustSignalFocus: 'practitioner_licenses_accreditations',
    defaultPrimaryCtaType: 'consultation_booking'
  },
  legal_practice: {
    industryKey: 'legal_practice',
    recommendedArchetypes: ['home', 'about', 'services_hub', 'service_detail', 'case_studies_hub', 'faq', 'contact', 'legal'],
    hubTitle: 'Practice Areas',
    hasCaseStudies: true,
    hasLocationPages: false,
    trustSignalFocus: 'attorney_bar_admissions_settlements',
    defaultPrimaryCtaType: 'consultation_booking'
  },
  b2b_saas: {
    industryKey: 'b2b_saas',
    recommendedArchetypes: ['home', 'about', 'products_hub', 'product_detail', 'case_studies_hub', 'blog_hub', 'contact', 'legal'],
    hubTitle: 'Platform & Solutions',
    hasCaseStudies: true,
    hasLocationPages: false,
    trustSignalFocus: 'security_soc2_enterprise_logos',
    defaultPrimaryCtaType: 'demo'
  },
  construction: {
    industryKey: 'construction',
    recommendedArchetypes: ['home', 'about', 'services_hub', 'service_detail', 'case_studies_hub', 'locations_hub', 'testimonials', 'contact', 'legal'],
    hubTitle: 'Services & Trades',
    hasCaseStudies: true,
    hasLocationPages: true,
    trustSignalFocus: 'licensed_bonded_insured_gallery',
    defaultPrimaryCtaType: 'quote_request'
  },
  education: {
    industryKey: 'education',
    recommendedArchetypes: ['home', 'about', 'services_hub', 'service_detail', 'testimonials', 'faq', 'contact', 'legal'],
    hubTitle: 'Programs & Courses',
    hasCaseStudies: false,
    hasLocationPages: false,
    trustSignalFocus: 'accreditation_alumni_outcomes',
    defaultPrimaryCtaType: 'contact_form'
  },
  ecommerce: {
    industryKey: 'ecommerce',
    recommendedArchetypes: ['home', 'about', 'products_hub', 'product_detail', 'testimonials', 'faq', 'contact', 'legal'],
    hubTitle: 'Catalog',
    hasCaseStudies: false,
    hasLocationPages: false,
    trustSignalFocus: 'money_back_guarantee_reviews',
    defaultPrimaryCtaType: 'purchase'
  }
};

export function resolveIndustryHeuristic(industry: string, businessModel?: string): IndustryHeuristic {
  const norm = (industry + ' ' + (businessModel || '')).toLowerCase();

  if (norm.includes('law') || norm.includes('legal') || norm.includes('attorney')) {
    return INDUSTRY_HEURISTICS.legal_practice;
  }
  if (norm.includes('clinic') || norm.includes('dental') || norm.includes('medical') || norm.includes('health') || norm.includes('doctor')) {
    return INDUSTRY_HEURISTICS.medical_clinic;
  }
  if (norm.includes('saas') || norm.includes('software') || norm.includes('tech') || norm.includes('platform')) {
    return INDUSTRY_HEURISTICS.b2b_saas;
  }
  if (norm.includes('construct') || norm.includes('builder') || norm.includes('contractor') || norm.includes('hvac') || norm.includes('roof')) {
    return INDUSTRY_HEURISTICS.construction;
  }
  if (norm.includes('school') || norm.includes('edu') || norm.includes('course') || norm.includes('academy') || norm.includes('train')) {
    return INDUSTRY_HEURISTICS.education;
  }
  if (norm.includes('shop') || norm.includes('ecom') || norm.includes('retail') || norm.includes('store') || norm.includes('product')) {
    return INDUSTRY_HEURISTICS.ecommerce;
  }

  return INDUSTRY_HEURISTICS.professional_services;
}

