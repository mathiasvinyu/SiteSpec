import { ArchetypeDefinition } from './base.js';

export const SaaSProductArchetype: ArchetypeDefinition = {
  id: 'saas-cloudpulse',
  name: 'CloudPulse Observability Engine',
  industry: 'SaaS Product',
  sector: 'digital',
  discoveryIntent: {
    businessName: 'CloudPulse Observability Engine',
    tagline: 'Real-time telemetry, automated root-cause analysis, and distributed tracing for cloud-native stacks',
    coreOfferings: ['Distributed Tracing', 'APM Metrics', 'Incident Management', 'Kubernetes Monitoring'],
    targetAudience: ['DevOps Engineers', 'Site Reliability Engineers', 'VP Engineering'],
    keyDifferentiators: ['Sub-second query response over billions of spans', 'Zero-agent eBPF instrumentation']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['hero-with-code-preview', 'social-proof-logos', 'feature-trio', 'interactive-demo', 'pricing-preview', 'cta'] },
    { path: '/product', title: 'Platform Capabilities', type: 'static', sections: ['architecture-diagram', 'integrations-grid', 'security-soc2'] },
    { path: '/pricing', title: 'Transparent Pricing', type: 'static', sections: ['tier-calculator', 'comparison-table', 'enterprise-contact'] },
    { path: '/docs', title: 'Developer Quickstart', type: 'dynamic', sections: ['getting-started', 'api-reference-link'] },
    { path: '/company', title: 'About CloudPulse', type: 'static', sections: ['mission', 'investors', 'careers-link'] }
  ],
  contentTypes: [
    {
      name: 'Pricing Tier',
      slug: 'pricing-tier',
      fields: [
        { name: 'tierName', type: 'text', required: true },
        { name: 'monthlyBase', type: 'number', required: true },
        { name: 'includedEvents', type: 'text', required: true },
        { name: 'featuresList', type: 'list', required: true }
      ]
    },
    {
      name: 'Integration Tool',
      slug: 'integration-tool',
      fields: [
        { name: 'toolName', type: 'text', required: true },
        { name: 'category', type: 'text', required: true },
        { name: 'logoUrl', type: 'text', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#6366F1',
    secondaryColor: '#10B981',
    fontFamily: 'Plus Jakarta Sans, sans-serif',
    radius: '10px'
  },
  acceleratorKey: 'accelerator-saas-startup',
  suggestedRefinement: 'add-careers'
};

export const MarketingAgencyArchetype: ArchetypeDefinition = {
  id: 'agency-growthcraft',
  name: 'GrowthCraft Performance Agency',
  industry: 'Marketing Agency',
  sector: 'digital',
  discoveryIntent: {
    businessName: 'GrowthCraft Performance Agency',
    tagline: 'Data-driven growth marketing, paid acquisition, and viral creative for DTC and B2B scaleups',
    coreOfferings: ['Paid Social & Search', 'Conversion Rate Optimization', 'Creative Studio', 'Lifecycle Email Marketing'],
    targetAudience: ['CMOs', 'Heads of Growth', 'Founders'],
    keyDifferentiators: ['Over $250M generated in trackable pipeline', 'Guaranteed ROAS performance agreements']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['dynamic-showreel-hero', 'client-ticker', 'growth-case-studies', 'services-cards', 'book-audit-cta'] },
    { path: '/work', title: 'Case Studies', type: 'dynamic', sections: ['portfolio-masonry', 'metrics-callouts'] },
    { path: '/services', title: 'Growth Engines', type: 'static', sections: ['paid-media', 'creative-production', 'data-analytics'] },
    { path: '/about', title: 'The Crew', type: 'static', sections: ['manifesto', 'team-reel', 'culture-values'] },
    { path: '/audit', title: 'Claim Free Growth Audit', type: 'static', sections: ['multi-step-audit-form', 'social-proof-testimonials'] }
  ],
  contentTypes: [
    {
      name: 'Portfolio Showcase',
      slug: 'portfolio-showcase',
      fields: [
        { name: 'brandName', type: 'text', required: true },
        { name: 'growthMetric', type: 'text', required: true },
        { name: 'campaignType', type: 'text', required: true },
        { name: 'testimonialQuote', type: 'text', required: false }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#FF3366',
    secondaryColor: '#00F0FF',
    fontFamily: 'Space Grotesk, sans-serif',
    radius: '0px'
  },
  acceleratorKey: 'accelerator-creative-agency',
  suggestedRefinement: 'improve-lead-gen'
};

export const OnlineCourseArchetype: ArchetypeDefinition = {
  id: 'course-skillforge',
  name: 'SkillForge Academy of Systems Engineering',
  industry: 'Online Course Business',
  sector: 'digital',
  discoveryIntent: {
    businessName: 'SkillForge Academy of Systems Engineering',
    tagline: 'Cohort-based masterclasses and self-paced certification in distributed systems and cloud architecture',
    coreOfferings: ['Distributed Systems Mastery', 'Cloud Cost Optimization Bootcamp', 'Staff Engineer Interview Prep'],
    targetAudience: ['Software Engineers', 'Tech Leads', 'Engineering Managers'],
    keyDifferentiators: ['Taught by Principal Engineers at Big Tech', 'Direct mentor code reviews & capstone projects']
  },
  sitemap: [
    { path: '/', title: 'Home', type: 'landing', sections: ['hero-curriculum-badge', 'instructor-credibility', 'course-catalog', 'alumni-salaries', 'enrollment-cta'] },
    { path: '/courses', title: 'Course Catalog', type: 'dynamic', sections: ['syllabus-preview', 'cohort-calendar', 'pricing-options'] },
    { path: '/instructors', title: 'Faculty', type: 'static', sections: ['instructor-bios', 'published-books'] },
    { path: '/reviews', title: 'Alumni Stories', type: 'dynamic', sections: ['salary-hikes', 'verified-student-reviews'] },
    { path: '/faq', title: 'Tuition & Financing FAQs', type: 'static', sections: ['employer-sponsorship-kit', 'refund-policy'] }
  ],
  contentTypes: [
    {
      name: 'Course Curriculum',
      slug: 'course-curriculum',
      fields: [
        { name: 'courseTitle', type: 'text', required: true },
        { name: 'durationWeeks', type: 'number', required: true },
        { name: 'syllabusModules', type: 'list', required: true },
        { name: 'tuitionFee', type: 'number', required: true }
      ]
    },
    {
      name: 'Alumni Review',
      slug: 'alumni-review',
      fields: [
        { name: 'studentName', type: 'text', required: true },
        { name: 'currentCompany', type: 'text', required: true },
        { name: 'rating', type: 'number', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#7C3AED',
    secondaryColor: '#F59E0B',
    fontFamily: 'Inter, sans-serif',
    radius: '8px'
  },
  acceleratorKey: 'accelerator-education-platform',
  suggestedRefinement: 'add-resource-library'
};
