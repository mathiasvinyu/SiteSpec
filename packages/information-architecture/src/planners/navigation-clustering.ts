import type { PageDefinition, NavigationItem } from '@sitespec/architecture-blueprint';

export interface GroupedFooterLinks {
  solutions: NavigationItem[];
  company: NavigationItem[];
  legal: NavigationItem[];
  contact: NavigationItem[];
}

export function clusterFooterLinks(pages: PageDefinition[]): GroupedFooterLinks {
  const solutions: NavigationItem[] = [];
  const company: NavigationItem[] = [];
  const legal: NavigationItem[] = [];
  const contact: NavigationItem[] = [];

  let solOrder = 1;
  let compOrder = 1;
  let legOrder = 1;
  let conOrder = 1;

  for (const page of pages) {
    if (page.archetype === 'service_detail' || page.archetype === 'product_detail' || page.archetype === 'services_hub' || page.archetype === 'products_hub') {
      solutions.push({
        id: `foot_${page.id}`,
        label: page.title,
        targetPageId: page.id,
        style: 'standard',
        order: solOrder++
      });
    } else if (page.archetype === 'about' || page.archetype === 'case_studies_hub' || page.archetype === 'testimonials' || page.archetype === 'blog_hub') {
      company.push({
        id: `foot_${page.id}`,
        label: page.title,
        targetPageId: page.id,
        style: 'standard',
        order: compOrder++
      });
    } else if (page.archetype === 'legal') {
      legal.push({
        id: `foot_${page.id}`,
        label: page.title,
        targetPageId: page.id,
        style: 'standard',
        order: legOrder++
      });
    } else if (page.archetype === 'contact' || page.archetype === 'locations_hub') {
      contact.push({
        id: `foot_${page.id}`,
        label: page.title,
        targetPageId: page.id,
        style: 'standard',
        order: conOrder++
      });
    }
  }

  return { solutions, company, legal, contact };
}

