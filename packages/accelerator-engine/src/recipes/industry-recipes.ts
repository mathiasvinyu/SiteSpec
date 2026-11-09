export interface SectionRecipe {
  id: string;
  componentType:
    | 'hero-banner'
    | 'feature-grid'
    | 'split-content'
    | 'stats-band'
    | 'process-steps'
    | 'testimonial-showcase'
    | 'faq-accordion'
    | 'cta-banner'
    | 'form-section'
    | 'rich-text-block'
    | 'pricing-table'
    | 'comparison-matrix'
    | 'media-gallery'
    | 'logo-cloud';
  variant: string;
  intent:
    | 'brandIntroduction'
    | 'valueProposition'
    | 'trustBuilding'
    | 'socialProof'
    | 'leadCapture'
    | 'navigationDiscovery'
    | 'educationalContent'
    | 'conversionAction';
  region: 'header' | 'hero' | 'main' | 'sidebar' | 'beforeFooter' | 'footer';
  emptyState: 'hideSection' | 'showFallbackMessage' | 'renderStaticPropsOnly';
  props: Record<string, any>;
  dataBindings?: Record<string, any>;
}

export interface IndustryLayoutRecipe {
  industry: string;
  archetype: string;
  homeSections: SectionRecipe[];
  aboutSections: SectionRecipe[];
  serviceSections: SectionRecipe[];
  contactSections: SectionRecipe[];
  designPersonality: {
    fontPairing: { heading: string; body: string };
    scaleRatio: number;
    elevation: 'sharp' | 'soft-modern' | 'glass';
  };
}

export const INDUSTRY_RECIPES: Record<string, IndustryLayoutRecipe> = {
  // 1. Digital & SaaS Platform: Split Hero + Logo Ticker + Bento Grid + Comparison + Pricing
  'saas': {
    industry: 'Digital & SaaS Platform',
    archetype: 'saas',
    homeSections: [
      {
        id: 'sec-hero',
        componentType: 'hero-banner',
        variant: 'split-visual',
        intent: 'brandIntroduction',
        region: 'hero',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Unified Cloud Intelligence',
          headline: 'Real-Time Telemetry and Automated Root-Cause Tracing',
          subheadline: 'Sub-second queries across billions of spans with zero-overhead eBPF agents.',
          primaryCta: {
            label: 'Start Free Trial',
            targetPageId: 'page-contact'
          },
          secondaryCta: {
            label: 'View Live Demo',
            targetPageId: 'page-product'
          },
          badgeItems: ['99.99% Uptime SLA', '<12ms Latency', '180+ Global PoPs']
        }
      },
      {
        id: 'sec-trusted-by',
        componentType: 'logo-cloud',
        variant: 'default',
        intent: 'socialProof',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Social Proof',
          headline: 'Trusted by Mission-Critical Engineering Teams'
        }
      },
      {
        id: 'sec-capabilities',
        componentType: 'feature-grid',
        variant: 'bento-box',
        intent: 'valueProposition',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Platform Capabilities',
          headline: 'Engineered for Uncompromising Scale',
          subheadline: 'Eliminate blindspots with unified metrics, traces, and profiling in one surface.',
          columns: 3,
          items: [
            { title: 'Zero-Overhead eBPF', description: 'Kernel-level instrumentation without modifying a single line of application code.' },
            { title: 'Real-Time Topology', description: 'Live service maps generated dynamically as microservice traffic shifts.' },
            { title: 'Predictive Anomaly Detection', description: 'ML-assisted outlier detection that flags degradations before customer SLAs breach.' }
          ]
        }
      },
      {
        id: 'sec-pricing',
        componentType: 'pricing-table',
        variant: 'default',
        intent: 'conversionAction',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Simple & Transparent',
          headline: 'Predictable Pricing That Scales With Ingestion',
          subheadline: 'Never face unexpected ingestion overages or surprise query surcharges.',
          tiers: [
            {
              name: 'Starter',
              price: '$99',
              period: '/ month',
              description: 'For growing microservice stacks up to 50 nodes.',
              features: ['Up to 50 eBPF nodes', '7-day telemetry retention', 'Standard SLA alerts'],
              cta: { label: 'Start Starter Plan', targetPageId: 'page-contact' }
            },
            {
              name: 'Enterprise Scale',
              price: '$499',
              period: '/ month',
              description: 'Dedicated telemetry pipelines for large clusters.',
              features: ['Unlimited host nodes', '90-day retention', 'Custom alerting integrations', '24/7 dedicated engineering support'],
              highlighted: true,
              cta: { label: 'Contact Sales', targetPageId: 'page-contact' }
            }
          ]
        }
      },
      {
        id: 'sec-faq',
        componentType: 'faq-accordion',
        variant: 'default',
        intent: 'educationalContent',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Clear Answers',
          headline: 'Frequently Asked Questions',
          subheadline: 'Everything you need to know about telemetry overhead and security.',
          items: [
            { question: 'What is the CPU overhead of the eBPF agent?', answer: 'Our eBPF probes operate strictly in kernel space with less than 0.8% total CPU footprint under maximum transaction throughput.' },
            { question: 'Is my proprietary data encrypted at rest?', answer: 'Yes. All telemetry data is encrypted with AES-256 both in transit and at rest with customer-managed KMS keys.' }
          ]
        }
      },
      {
        id: 'sec-cta',
        componentType: 'cta-banner',
        variant: 'default',
        intent: 'conversionAction',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Ready to modernize?',
          headline: 'Eliminate Microservice Outages Today',
          subheadline: 'Deploy in under 15 minutes with our single-line helm chart.',
          primaryCta: {
            label: 'Deploy Now',
            targetPageId: 'page-contact'
          }
        }
      }
    ],
    aboutSections: [
      { id: 'sec-about-hero', componentType: 'hero-banner', variant: 'centered-authority', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'About CloudPulse Observability' } }
    ],
    serviceSections: [
      { id: 'sec-service-hero', componentType: 'hero-banner', variant: 'centered-authority', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'Platform Services' } }
    ],
    contactSections: [
      { id: 'sec-contact', componentType: 'form-section', variant: 'default', intent: 'leadCapture', region: 'main', emptyState: 'renderStaticPropsOnly', props: { headline: 'Contact Us', showContactChannels: true }, dataBindings: { form: { source: 'form', formId: 'form-general-inquiry' } } }
    ],
    designPersonality: {
      fontPairing: { heading: 'Inter, sans-serif', body: 'Inter, sans-serif' },
      scaleRatio: 1.25, // Major Third
      elevation: 'soft-modern'
    }
  },

  // 2. High-End Corporate & Advisory: Editorial Hero + Split Narratives + Numbered Process + Case Studies
  'professional-services': {
    industry: 'Professional Services & Consulting',
    archetype: 'professional-services',
    homeSections: [
      {
        id: 'sec-hero',
        componentType: 'hero-banner',
        variant: 'editorial-asymmetric',
        intent: 'brandIntroduction',
        region: 'hero',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Strategic Advisory & Capital Architecture',
          headline: 'Engineering Profitable Decarbonization and Energy Resilience',
          subheadline: 'We guide industrial leaders through complex sustainability mandates and capital infrastructure modernization.',
          primaryCta: {
            label: 'Schedule a Strategic Consultation',
            targetPageId: 'page-contact'
          }
        }
      },
      {
        id: 'sec-stats',
        componentType: 'stats-band',
        variant: 'default',
        intent: 'trustBuilding',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Track Record',
          headline: 'Measurable Enterprise Impact',
          items: [
            { value: '1.4M+', label: 'Tonnes CO2e Abated', context: 'Across 85 manufacturing facilities' },
            { value: '£420M', label: 'Capital Deployed', context: 'In high-ROI energy recovery projects' },
            { value: '3.4 yrs', label: 'Average Payback', context: 'On turnkey industrial microgrid assets' }
          ]
        }
      },
      {
        id: 'sec-offerings',
        componentType: 'feature-grid',
        variant: 'numbered-process',
        intent: 'valueProposition',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Core Disciplines',
          headline: 'Specialized Advisory Practices',
          subheadline: 'Comprehensive technical and financial consulting from diagnostic audit to execution.',
          columns: 3,
          items: [
            { title: 'Thermal Energy Optimization', description: 'Auditing high-temperature exhaust streams and deploying organic rankine cycle recovery.' },
            { title: 'Behind-the-Meter Microgrids', description: 'Co-locating utility-scale battery storage and solar to mitigate peak demand grid tariffs.' },
            { title: 'Regulatory Compliance & ESG', description: 'Assurance and compliance reporting under UK ETS and EU Corporate Sustainability Due Diligence.' }
          ]
        }
      },
      {
        id: 'sec-case-studies',
        componentType: 'media-gallery',
        variant: 'default',
        intent: 'socialProof',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Proven Engagements',
          headline: 'Featured Industrial Transformations',
          columns: 2
        }
      },
      {
        id: 'sec-cta',
        componentType: 'cta-banner',
        variant: 'default',
        intent: 'conversionAction',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Confidential Strategic Discussion',
          headline: 'Explore What Decarbonization Can Deliver for Your Bottom Line',
          subheadline: 'Our senior partners provide executive-level briefings on capital incentives and technical feasibility.',
          primaryCta: {
            label: 'Book Discovery Session',
            targetPageId: 'page-contact'
          }
        }
      }
    ],
    aboutSections: [
      { id: 'sec-about-hero', componentType: 'hero-banner', variant: 'editorial-asymmetric', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'About Veridian Peak' } }
    ],
    serviceSections: [
      { id: 'sec-service-hero', componentType: 'hero-banner', variant: 'editorial-asymmetric', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'Our Advisory Services' } }
    ],
    contactSections: [
      { id: 'sec-contact', componentType: 'form-section', variant: 'default', intent: 'leadCapture', region: 'main', emptyState: 'renderStaticPropsOnly', props: { headline: 'Initiate Strategic Dialogue', showContactChannels: true }, dataBindings: { form: { source: 'form', formId: 'form-general-inquiry' } } }
    ],
    designPersonality: {
      fontPairing: { heading: 'Georgia, serif', body: 'Plus Jakarta Sans, sans-serif' },
      scaleRatio: 1.2, // Minor Third
      elevation: 'sharp'
    }
  },

  // 3. Healthcare & Local Clinic: Direct Action Intake + Trust Badges + Team Credentials + FAQ
  'local-business': {
    industry: 'Healthcare, Clinic & Local Business',
    archetype: 'local-business',
    homeSections: [
      {
        id: 'sec-hero',
        componentType: 'hero-banner',
        variant: 'action-intake',
        intent: 'brandIntroduction',
        region: 'hero',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Compassionate Community Medicine',
          headline: 'World-Class Clinical Care for Your Family',
          subheadline: 'Walk-ins welcome, same-day diagnostics, and comprehensive preventive health services.',
          primaryCta: {
            label: 'Book an Appointment',
            targetPageId: 'page-contact'
          },
          badgeItems: ['Same-Day Results', 'Board-Certified Specialists', 'Accepting Most Insurances']
        }
      },
      {
        id: 'sec-services',
        componentType: 'feature-grid',
        variant: 'grid-standard',
        intent: 'valueProposition',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Clinical Disciplines',
          headline: 'Comprehensive Primary & Specialized Care',
          subheadline: 'From routine health screenings to advanced pediatric and geriatric care.',
          columns: 3,
          items: [
            { title: 'Family Practice', description: 'Preventive wellness examinations, vaccinations, and chronic disease management.' },
            { title: 'Diagnostic Imaging', description: 'On-site digital X-ray, ultrasound, and state-of-the-art laboratory testing.' },
            { title: 'Urgent Care Services', description: 'Rapid treatment for non-life-threatening illnesses, sprains, and minor injuries.' }
          ]
        }
      },
      {
        id: 'sec-process',
        componentType: 'process-steps',
        variant: 'default',
        intent: 'valueProposition',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'What to Expect',
          headline: 'Your Visit: Simple 3-Step Experience',
          steps: [
            { stepNumber: 1, title: 'Check In Online', description: 'Complete intake forms securely on your mobile device before arriving.' },
            { stepNumber: 2, title: 'Consult With Specialists', description: 'Thorough, unhurried diagnosis with dedicated attending physicians.' },
            { stepNumber: 3, title: 'Personalized Care Plan', description: 'Clear treatment steps, digital prescription routing, and direct follow-ups.' }
          ]
        }
      },
      {
        id: 'sec-faq',
        componentType: 'faq-accordion',
        variant: 'default',
        intent: 'educationalContent',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Patient Questions',
          headline: 'Insurance & Visit Information',
          items: [
            { question: 'Do you accept major health insurance plans?', answer: 'Yes, we accept Medicare, BlueCross, Aetna, UnitedHealthcare, and most regional networks.' },
            { question: 'How quickly can I see a doctor?', answer: 'We maintain same-day priority reserve slots for urgent care and acute symptoms.' }
          ]
        }
      },
      {
        id: 'sec-cta',
        componentType: 'cta-banner',
        variant: 'default',
        intent: 'conversionAction',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Take Charge of Your Health',
          headline: 'Schedule Your Next Visit in Under 2 Minutes',
          subheadline: 'Select your preferred time slot and provider online.',
          primaryCta: {
            label: 'Schedule Now',
            targetPageId: 'page-contact'
          }
        }
      }
    ],
    aboutSections: [
      { id: 'sec-about-hero', componentType: 'hero-banner', variant: 'centered-authority', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'About Our Clinic' } }
    ],
    serviceSections: [
      { id: 'sec-service-hero', componentType: 'hero-banner', variant: 'centered-authority', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'Clinical Specialties' } }
    ],
    contactSections: [
      { id: 'sec-contact', componentType: 'form-section', variant: 'default', intent: 'leadCapture', region: 'main', emptyState: 'renderStaticPropsOnly', props: { headline: 'Patient Intake & Appointments', showContactChannels: true }, dataBindings: { form: { source: 'form', formId: 'form-general-inquiry' } } }
    ],
    designPersonality: {
      fontPairing: { heading: 'Plus Jakarta Sans, sans-serif', body: 'Plus Jakarta Sans, sans-serif' },
      scaleRatio: 1.25,
      elevation: 'soft-modern'
    }
  },

  // 4. Contractor & Field Construction: Action Hero + Interactive Cost Estimator + Project Gallery
  'contractor': {
    industry: 'Contractor & Construction Services',
    archetype: 'contractor',
    homeSections: [
      {
        id: 'sec-hero',
        componentType: 'hero-banner',
        variant: 'action-intake',
        intent: 'brandIntroduction',
        region: 'hero',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Precision Commercial & Residential Builders',
          headline: 'Master Craftsmanship Delivered On Schedule and On Budget',
          subheadline: 'Specializing in structural renovations, industrial fit-outs, and architect-led construction.',
          primaryCta: {
            label: 'Request Free Estimate',
            targetPageId: 'page-contact'
          },
          badgeItems: ['Licensed & Bonded', 'OSHA-30 Certified Crews', '25-Year Structural Guarantee']
        }
      },
      {
        id: 'sec-capabilities',
        componentType: 'feature-grid',
        variant: 'numbered-process',
        intent: 'valueProposition',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Core Disciplines',
          headline: 'End-to-End Build Execution',
          subheadline: 'From ground-up framing to architectural millwork and mechanical systems.',
          columns: 3,
          items: [
            { title: 'Commercial Fit-Outs', description: 'Turnkey interior framing, MEP integration, and code compliance for commercial venues.' },
            { title: 'Architectural Additions', description: 'Custom structural expansions, seismic retrofits, and high-load foundation work.' },
            { title: 'Project Management', description: 'Dedicated superintendent on site daily with transparent digital milestone tracking.' }
          ]
        }
      },
      {
        id: 'sec-portfolio',
        componentType: 'media-gallery',
        variant: 'default',
        intent: 'socialProof',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Completed Work',
          headline: 'Featured Projects Across the Region',
          columns: 3
        }
      },
      {
        id: 'sec-stats',
        componentType: 'stats-band',
        variant: 'default',
        intent: 'trustBuilding',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Reliability by Numbers',
          headline: 'Proven Build Performance',
          items: [
            { value: '250+', label: 'Projects Completed', context: 'Delivered across the tri-state area' },
            { value: '98.4%', label: 'On-Time Milestones', context: 'Rigorous schedule management' },
            { value: '0', label: 'Lost Time Incidents', context: 'Unmatched job site safety record' }
          ]
        }
      },
      {
        id: 'sec-cta',
        componentType: 'cta-banner',
        variant: 'default',
        intent: 'conversionAction',
        region: 'main',
        emptyState: 'renderStaticPropsOnly',
        props: {
          overline: 'Ready to Build?',
          headline: 'Get an Accurate Scope & Guaranteed Cost Estimate',
          subheadline: 'Our estimators provide detailed line-item bids with no hidden escalation clauses.',
          primaryCta: {
            label: 'Get Your Estimate',
            targetPageId: 'page-contact'
          }
        }
      }
    ],
    aboutSections: [
      { id: 'sec-about-hero', componentType: 'hero-banner', variant: 'centered-authority', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'About Our Build Firm' } }
    ],
    serviceSections: [
      { id: 'sec-service-hero', componentType: 'hero-banner', variant: 'centered-authority', intent: 'brandIntroduction', region: 'hero', emptyState: 'renderStaticPropsOnly', props: { headline: 'Construction Services' } }
    ],
    contactSections: [
      { id: 'sec-contact', componentType: 'form-section', variant: 'default', intent: 'leadCapture', region: 'main', emptyState: 'renderStaticPropsOnly', props: { headline: 'Request a Bid or Estimate', showContactChannels: true }, dataBindings: { form: { source: 'form', formId: 'form-general-inquiry' } } }
    ],
    designPersonality: {
      fontPairing: { heading: 'Inter, sans-serif', body: 'Inter, sans-serif' },
      scaleRatio: 1.25,
      elevation: 'sharp'
    }
  }
};
