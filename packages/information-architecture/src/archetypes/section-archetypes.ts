import type { SectionPlan, PageArchetype } from '@sitespec/architecture-blueprint';

export function getSectionArchetypesForPage(archetype: PageArchetype, title: string, ctaLabel?: string, ctaTargetId?: string): SectionPlan[] {
  const ctaBinding = ctaLabel ? { label: ctaLabel, actionType: 'consultation_booking', targetPageId: ctaTargetId } : undefined;

  switch (archetype) {
    case 'home':
      return [
        {
          id: 'sec-home-hero',
          archetype: 'hero',
          titleIntent: 'Direct value proposition and positioning',
          functionalPurpose: 'Hook the visitor and introduce core offerings',
          contentRequirements: [
            { name: 'headline', intentDescription: 'Primary business promise', isRequired: true },
            { name: 'subheadline', intentDescription: 'Who we serve and key differentiator', isRequired: true }
          ],
          ctaBinding
        },
        {
          id: 'sec-home-value-prop',
          archetype: 'value_proposition',
          titleIntent: 'Key benefits and client advantages',
          functionalPurpose: 'Explain why clients choose this firm over alternatives',
          contentRequirements: [
            { name: 'benefits_list', intentDescription: '3-4 distinct business advantages', isRequired: true }
          ]
        },
        {
          id: 'sec-home-services',
          archetype: 'offerings_grid',
          titleIntent: 'Overview of core practices and services',
          functionalPurpose: 'Provide direct entry pathways into specific offerings',
          contentRequirements: [
            { name: 'service_cards', intentDescription: 'Summary cards linking to detail pages', isRequired: true }
          ]
        },
        {
          id: 'sec-home-proof',
          archetype: 'social_proof',
          titleIntent: 'Testimonials and accreditations',
          functionalPurpose: 'Establish credibility and trust',
          contentRequirements: [
            { name: 'client_quotes', intentDescription: 'High-impact customer reviews', isRequired: true }
          ]
        },
        {
          id: 'sec-home-cta',
          archetype: 'conversion_banner',
          titleIntent: 'Final conversion callout',
          functionalPurpose: 'Prompt visitor to book consultation before exit',
          contentRequirements: [
            { name: 'cta_heading', intentDescription: 'Urgent, action-oriented prompt', isRequired: true }
          ],
          ctaBinding
        }
      ];

    case 'service_detail':
      return [
        {
          id: 'sec-svc-hero',
          archetype: 'hero',
          titleIntent: `${title} Service Overview`,
          functionalPurpose: 'State clearly what this service delivers',
          contentRequirements: [
            { name: 'service_overview', intentDescription: 'Scope and audience', isRequired: true }
          ],
          ctaBinding
        },
        {
          id: 'sec-svc-process',
          archetype: 'process_steps',
          titleIntent: 'Our Delivery Methodology',
          functionalPurpose: 'Demystify engagement stages and timeline',
          contentRequirements: [
            { name: 'steps_breakdown', intentDescription: 'Step-by-step process explanation', isRequired: true }
          ]
        },
        {
          id: 'sec-svc-faq',
          archetype: 'faq_accordion',
          titleIntent: 'Common Questions',
          functionalPurpose: 'Overcome common objections and pricing queries',
          contentRequirements: [
            { name: 'qa_pairs', intentDescription: 'Answers to key prospect questions', isRequired: true }
          ]
        },
        {
          id: 'sec-svc-cta',
          archetype: 'conversion_banner',
          titleIntent: `Get Started with ${title}`,
          functionalPurpose: 'Direct lead generation conversion',
          contentRequirements: [
            { name: 'cta_prompt', intentDescription: 'Direct booking prompt', isRequired: true }
          ],
          ctaBinding
        }
      ];

    case 'contact':
      return [
        {
          id: 'sec-contact-hero',
          archetype: 'hero',
          titleIntent: 'Let Us Help You',
          functionalPurpose: 'Orient the prospect and outline expected response time',
          contentRequirements: [
            { name: 'intro_note', intentDescription: 'Reassurance on confidentiality and turnaround', isRequired: true }
          ]
        },
        {
          id: 'sec-contact-intake',
          archetype: 'contact_intake',
          titleIntent: 'Inquiry & Consultation Form',
          functionalPurpose: 'Capture essential prospect details and qualify lead',
          contentRequirements: [
            { name: 'intake_fields', intentDescription: 'Name, email, phone, nature of inquiry', isRequired: true }
          ]
        }
      ];

    default:
      return [
        {
          id: `sec-${archetype}-hero`,
          archetype: 'hero',
          titleIntent: title,
          functionalPurpose: `Introduce ${title} content`,
          contentRequirements: [
            { name: 'page_intro', intentDescription: `Introduction to ${title}`, isRequired: true }
          ]
        },
        {
          id: `sec-${archetype}-content`,
          archetype: 'rich_content',
          titleIntent: `${title} Details`,
          functionalPurpose: 'Deliver in-depth information',
          contentRequirements: [
            { name: 'body_intent', intentDescription: `Structured information for ${title}`, isRequired: true }
          ],
          ctaBinding
        }
      ];
  }
}

