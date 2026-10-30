import type { PageDefinition, SectionPlan } from '@sitespec/architecture-blueprint';
import type { BusinessProfile } from '@sitespec/business-discovery';
import { getSectionArchetypesForPage } from '../archetypes/section-archetypes.js';

export class SectionPlanner {
  public planSectionsForPages(pages: PageDefinition[], profile: BusinessProfile): PageDefinition[] {
    const contactPage = pages.find(p => p.archetype === 'contact') || pages[0];
    const primaryCta = profile.offerings?.primaryCallToAction?.label || 'Contact Us';

    return pages.map(page => {
      const plans = getSectionArchetypesForPage(
        page.archetype,
        page.title,
        page.archetype !== 'contact' ? primaryCta : undefined,
        contactPage.id
      );

      return {
        ...page,
        sectionPlans: plans
      };
    });
  }
}
