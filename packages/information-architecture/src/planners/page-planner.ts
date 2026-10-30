import type { PageDefinition, PageArchetype } from '@sitespec/architecture-blueprint';
import type { BusinessProfile } from '@sitespec/business-discovery';
import { resolveIndustryHeuristic } from '../archetypes/industry-heuristics.js';
import { generateSlug, constructPath } from './route-generator.js';

export class PagePlanner {
  public planPages(profile: BusinessProfile): PageDefinition[] {
    const pages: PageDefinition[] = [];
    const heuristic = resolveIndustryHeuristic(profile.overview.industry, profile.overview.businessModel);
    const personaIds = [
      profile.audience.primaryPersona.name,
      ...profile.audience.secondaryPersonas.map(p => p.name)
    ];

    // 1. Root Home Page
    pages.push({
      id: 'page_home',
      title: 'Home',
      slug: '',
      path: '/',
      archetype: 'home',
      descriptionIntent: `Main homepage for ${profile.overview.name}. ${profile.overview.summary}`,
      targetPersonaIds: personaIds,
      sectionPlans: []
    });

    // 2. About Page
    pages.push({
      id: 'page_about',
      title: 'About',
      slug: 'about',
      path: '/about',
      archetype: 'about',
      descriptionIntent: `Background, mission, and team credentials of ${profile.overview.name}.`,
      targetPersonaIds: personaIds,
      sectionPlans: []
    });

    // 3. Offerings Hub & Detail Pages
    const isProductBusiness = profile.overview.businessModel === 'retail' || (profile.offerings.products && profile.offerings.products.length > 0 && (!profile.offerings.services || profile.offerings.services.length === 0));

    if (isProductBusiness) {
      const hubSlug = 'products';
      const hubId = 'page_products_hub';
      pages.push({
        id: hubId,
        title: heuristic.hubTitle || 'Products',
        slug: hubSlug,
        path: `/${hubSlug}`,
        archetype: 'products_hub',
        descriptionIntent: `Full product catalog for ${profile.overview.name}.`,
        targetPersonaIds: personaIds,
        sectionPlans: []
      });

      profile.offerings.products?.forEach(prod => {
        const slug = generateSlug(prod.name);
        pages.push({
          id: `page_prod_${generateSlug(prod.id || prod.name)}`,
          title: prod.name,
          slug,
          path: constructPath(`/${hubSlug}`, slug),
          archetype: 'product_detail',
          parentPageId: hubId,
          descriptionIntent: prod.description || prod.valueProposition || `Details for ${prod.name}`,
          targetPersonaIds: personaIds,
          sectionPlans: []
        });
      });
    } else {
      const hubSlug = 'services';
      const hubId = 'page_services_hub';
      pages.push({
        id: hubId,
        title: heuristic.hubTitle || 'Services',
        slug: hubSlug,
        path: `/${hubSlug}`,
        archetype: 'services_hub',
        descriptionIntent: `Overview of services and expertise offered by ${profile.overview.name}.`,
        targetPersonaIds: personaIds,
        sectionPlans: []
      });

      profile.offerings.services?.forEach(svc => {
        const slug = generateSlug(svc.name);
        pages.push({
          id: `page_svc_${generateSlug(svc.id || svc.name)}`,
          title: svc.name,
          slug,
          path: constructPath(`/${hubSlug}`, slug),
          archetype: 'service_detail',
          parentPageId: hubId,
          descriptionIntent: svc.description || svc.valueProposition || `Details and process for ${svc.name}`,
          targetPersonaIds: svc.targetAudience ? [svc.targetAudience] : personaIds,
          sectionPlans: []
        });
      });
    }

    // 4. Locations (if multi-location or physical locations present)
    if (profile.locations && profile.locations.physicalAddresses && profile.locations.physicalAddresses.length > 0) {
      const locHubId = 'page_locations_hub';
      pages.push({
        id: locHubId,
        title: 'Locations',
        slug: 'locations',
        path: '/locations',
        archetype: 'locations_hub',
        descriptionIntent: `Service areas and office locations for ${profile.overview.name}.`,
        targetPersonaIds: personaIds,
        sectionPlans: []
      });

      profile.locations.physicalAddresses.forEach((loc, idx) => {
        const cityName = loc.city || `Location ${idx + 1}`;
        const slug = generateSlug(cityName);
        pages.push({
          id: `page_loc_${slug}`,
          title: cityName,
          slug,
          path: constructPath('/locations', slug),
          archetype: 'location_detail',
          parentPageId: locHubId,
          descriptionIntent: `Local presence, address, and contact details for ${cityName}.`,
          targetPersonaIds: personaIds,
          sectionPlans: []
        });
      });
    }

    // 5. Proof / Trust Building Pages
    if (heuristic.hasCaseStudies) {
      pages.push({
        id: 'page_case_studies',
        title: 'Case Studies',
        slug: 'case-studies',
        path: '/case-studies',
        archetype: 'case_studies_hub',
        descriptionIntent: `Client success stories and proven outcomes by ${profile.overview.name}.`,
        targetPersonaIds: personaIds,
        sectionPlans: []
      });
    } else {
      pages.push({
        id: 'page_testimonials',
        title: 'Testimonials',
        slug: 'testimonials',
        path: '/testimonials',
        archetype: 'testimonials',
        descriptionIntent: `Customer reviews and patient/client feedback for ${profile.overview.name}.`,
        targetPersonaIds: personaIds,
        sectionPlans: []
      });
    }

    // 6. Contact / Conversion Endpoint
    pages.push({
      id: 'page_contact',
      title: 'Contact',
      slug: 'contact',
      path: '/contact',
      archetype: 'contact',
      descriptionIntent: `Consultation intake, inquiries, and direct communication with ${profile.overview.name}.`,
      targetPersonaIds: personaIds,
      sectionPlans: []
    });

    // 7. Privacy / Legal
    pages.push({
      id: 'page_privacy',
      title: 'Privacy Policy',
      slug: 'privacy',
      path: '/privacy',
      archetype: 'legal',
      descriptionIntent: `Privacy policies and regulatory disclosures for ${profile.overview.name}.`,
      targetPersonaIds: personaIds,
      sectionPlans: []
    });

    return pages;
  }
}
