import { describe, it, expect } from 'vitest';
import { normalizeNavigation } from '../src/normalizer/navigation.js';
import { renderNavigationPhp } from '../src/renderers/php/navigation.js';
import { createProvenanceMetadata } from '../src/utils/provenance.js';

describe('User Story 2: Navigation Normalization & Rendering', () => {
  const sampleNav = {
    primaryHeader: {
      title: 'Main Navigation',
      items: [
        { id: 'nav-home', label: 'Home', href: '/' },
        {
          id: 'nav-services',
          label: 'Services',
          href: '/services',
          children: [
            { id: 'nav-advisory', label: 'Advisory', href: '/services/advisory' }
          ]
        }
      ]
    },
    footer: {
      linkColumns: [
        {
          title: 'Company',
          links: [
            { id: 'nav-about', label: 'About Us', href: '/about' }
          ]
        }
      ]
    }
  };

  it('normalizes menu locations and hierarchical menu items', () => {
    const navDef = normalizeNavigation(sampleNav);
    expect(navDef.locations).toHaveLength(2);
    expect(navDef.locations[0].key).toBe('primary-header');
    expect(navDef.locations[1].key).toBe('footer-column-1');

    expect(navDef.menus).toHaveLength(2);
    const primaryMenu = navDef.menus[0];
    expect(primaryMenu.items).toHaveLength(2);
    expect(primaryMenu.items[1].children).toHaveLength(1);
    expect(primaryMenu.items[1].children![0].title).toBe('Advisory');
  });

  it('renders PHP code registering locations and REST menu endpoints', () => {
    const navDef = normalizeNavigation(sampleNav);
    const provenance = createProvenanceMetadata('test-spec', '1.0.0', {});
    const php = renderNavigationPhp(navDef, provenance);

    expect(php).toContain("register_nav_menus([");
    expect(php).toContain("'primary-header' => __('Primary Header Navigation', 'sitespec')");
    expect(php).toContain("register_rest_route('sitespec/v1', '/navigation'");
  });
});

