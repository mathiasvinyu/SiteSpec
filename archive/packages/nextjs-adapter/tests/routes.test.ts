import { describe, it, expect } from 'vitest';
import { compileNextJsRoutes } from '../src/generators/routes.js';

describe('Next.js Route Compilation', () => {
  it('maps pages into App Router page hierarchy', () => {
    const pages = [
      { id: 'p1', slug: 'home', title: 'Home' },
      { id: 'p2', slug: 'about', title: 'About Us' },
      { id: 'p3', slug: 'services/consulting', title: 'Consulting' }
    ];

    const routes = compileNextJsRoutes(pages);
    expect(routes.length).toBe(3);
    expect(routes[0].path).toBe('/');
    expect(routes[0].componentPath).toBe('app/page.tsx');
    expect(routes[1].path).toBe('/about');
    expect(routes[1].componentPath).toBe('app/about/page.tsx');
    expect(routes[2].path).toBe('/services/consulting');
    expect(routes[2].componentPath).toBe('app/services/consulting/page.tsx');
  });
});

