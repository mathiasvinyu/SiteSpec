import type {
  PageDefinition,
  NavigationArchitecture,
  NavigationItem,
  NavigationMenu
} from '@sitespec/architecture-blueprint';
import type { BusinessProfile } from '@sitespec/business-discovery';
import { clusterFooterLinks } from './navigation-clustering.js';

export class NavigationPlanner {
  public planNavigation(pages: PageDefinition[], profile: BusinessProfile): NavigationArchitecture {
    const primaryItems: NavigationItem[] = [];
    let primaryOrder = 1;

    // 1. Home Link
    const homePage = pages.find(p => p.archetype === 'home');
    if (homePage) {
      primaryItems.push({
        id: 'nav_home',
        label: 'Home',
        targetPageId: homePage.id,
        style: 'standard',
        order: primaryOrder++
      });
    }

    // 2. Offerings Hub with Child Detail Dropdowns
    const offeringsHub = pages.find(p => p.archetype === 'services_hub' || p.archetype === 'products_hub');
    if (offeringsHub) {
      const detailPages = pages.filter(p => p.parentPageId === offeringsHub.id);
      const childItems: NavigationItem[] = detailPages.slice(0, 6).map((dp, idx) => ({
        id: `nav_${dp.id}`,
        label: dp.title,
        targetPageId: dp.id,
        style: 'standard',
        order: idx + 1
      }));

      primaryItems.push({
        id: `nav_${offeringsHub.id}`,
        label: offeringsHub.title,
        targetPageId: offeringsHub.id,
        style: childItems.length > 0 ? 'dropdown' : 'standard',
        children: childItems.length > 0 ? childItems : undefined,
        order: primaryOrder++
      });
    }

    // 3. About Link
    const aboutPage = pages.find(p => p.archetype === 'about');
    if (aboutPage) {
      primaryItems.push({
        id: 'nav_about',
        label: 'About',
        targetPageId: aboutPage.id,
        style: 'standard',
        order: primaryOrder++
      });
    }

    // 4. Proof Link (Case Studies or Testimonials)
    const proofPage = pages.find(p => p.archetype === 'case_studies_hub' || p.archetype === 'testimonials');
    if (proofPage && primaryItems.length < 6) {
      primaryItems.push({
        id: `nav_${proofPage.id}`,
        label: proofPage.title,
        targetPageId: proofPage.id,
        style: 'standard',
        order: primaryOrder++
      });
    }

    // 5. Locations (if present)
    const locHub = pages.find(p => p.archetype === 'locations_hub');
    if (locHub && primaryItems.length < 6) {
      primaryItems.push({
        id: 'nav_locations',
        label: 'Locations',
        targetPageId: locHub.id,
        style: 'standard',
        order: primaryOrder++
      });
    }

    // 6. Highlighted Contact / CTA Button
    const contactPage = pages.find(p => p.archetype === 'contact');
    if (contactPage) {
      const primaryCta = profile.offerings?.primaryCallToAction;
      primaryItems.push({
        id: 'nav_cta',
        label: primaryCta?.label || 'Get In Touch',
        targetPageId: contactPage.id,
        style: 'cta_button',
        order: primaryOrder++
      });
    }

    // Primary Navigation Menu
    const primaryMenu: NavigationMenu = {
      id: 'primary',
      name: 'Primary Navigation',
      items: primaryItems.slice(0, 7) // Enforce strict <= 7 limit
    };

    // Footer Navigation Menu (clustered)
    const clusters = clusterFooterLinks(pages);
    const footerItems: NavigationItem[] = [
      ...clusters.solutions.slice(0, 5),
      ...clusters.company.slice(0, 4),
      ...clusters.contact.slice(0, 3),
      ...clusters.legal.slice(0, 3)
    ];

    const footerMenu: NavigationMenu = {
      id: 'footer',
      name: 'Footer Navigation',
      items: footerItems
    };

    return {
      primary: primaryMenu,
      footer: footerMenu
    };
  }
}
