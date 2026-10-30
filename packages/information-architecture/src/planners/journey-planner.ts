import type { PageDefinition, UserJourney, JourneyStep } from '@sitespec/architecture-blueprint';
import type { BusinessProfile } from '@sitespec/business-discovery';

export class UserJourneyPlanner {
  public planJourneys(pages: PageDefinition[], profile: BusinessProfile): UserJourney[] {
    const journeys: UserJourney[] = [];
    const homePage = pages.find(p => p.archetype === 'home') || pages[0];
    const contactPage = pages.find(p => p.archetype === 'contact') || pages[pages.length - 1];
    const servicesHub = pages.find(p => p.archetype === 'services_hub' || p.archetype === 'products_hub');
    const proofPage = pages.find(p => p.archetype === 'case_studies_hub' || p.archetype === 'testimonials');

    const primaryPersona = profile.audience.primaryPersona;
    const primaryCta = profile.offerings?.primaryCallToAction || {
      label: 'Get Started',
      actionType: 'contact_form'
    };

    // Journey 1: Primary Persona Discovery to Consultation
    const primarySteps: JourneyStep[] = [
      {
        stepNumber: 1,
        pageId: homePage.id,
        visitorObjective: `Discover core value proposition and relevance for ${primaryPersona.name}`,
        keyInformationNeeded: ['Clear tagline and overview', 'List of primary capabilities']
      }
    ];

    if (servicesHub) {
      primarySteps.push({
        stepNumber: primarySteps.length + 1,
        pageId: servicesHub.id,
        visitorObjective: 'Evaluate specific service scope and methodology',
        keyInformationNeeded: ['Service breakdown', 'Target deliverables']
      });
    }

    if (proofPage) {
      primarySteps.push({
        stepNumber: primarySteps.length + 1,
        pageId: proofPage.id,
        visitorObjective: 'Validate track record, credibility, and outcomes',
        keyInformationNeeded: ['Client testimonials', 'Quantifiable outcomes']
      });
    }

    primarySteps.push({
      stepNumber: primarySteps.length + 1,
      pageId: contactPage.id,
      visitorObjective: `Execute ${primaryCta.label}`,
      keyInformationNeeded: ['Intake form', 'Direct contact details', 'Response time expectation']
    });

    journeys.push({
      id: 'journey_primary',
      title: `${primaryPersona.name} Evaluation & Conversion Path`,
      targetPersonaId: primaryPersona.name,
      entryPageId: homePage.id,
      steps: primarySteps,
      validationMilestones: [
        'Confirmed relevance to persona pain points',
        'Verified credibility and past success',
        'Reachable inquiry endpoint'
      ],
      terminalConversionAction: {
        label: primaryCta.label,
        actionType: primaryCta.actionType,
        targetPageId: contactPage.id
      }
    });

    // Secondary Personas (if any)
    profile.audience.secondaryPersonas.forEach((secPersona, idx) => {
      const secSteps: JourneyStep[] = [
        {
          stepNumber: 1,
          pageId: homePage.id,
          visitorObjective: `Assess suitability for ${secPersona.name}`,
          keyInformationNeeded: ['High-level capabilities overview']
        },
        {
          stepNumber: 2,
          pageId: contactPage.id,
          visitorObjective: 'Inquire directly with questions',
          keyInformationNeeded: ['Contact information']
        }
      ];

      journeys.push({
        id: `journey_sec_${idx + 1}`,
        title: `${secPersona.name} Inquiry Path`,
        targetPersonaId: secPersona.name,
        entryPageId: homePage.id,
        steps: secSteps,
        validationMilestones: ['Relevance verified'],
        terminalConversionAction: {
          label: primaryCta.label,
          actionType: primaryCta.actionType,
          targetPageId: contactPage.id
        }
      });
    });

    return journeys;
  }
}
