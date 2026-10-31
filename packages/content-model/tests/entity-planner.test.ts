import { describe, it, expect } from 'vitest';
import { EntityPlanner } from '../src/engines/entity-planner.js';

describe('EntityPlanner', () => {
  const planner = new EntityPlanner();

  it('plans professional services default entities', () => {
    const entities = planner.planEntities({
      industry: 'legal',
      pageArchetypes: ['home', 'services', 'about'],
      sectionIntents: ['hero', 'testimonials', 'faq'],
    });

    const names = entities.map((e) => e.name);
    expect(names).toContain('service');
    expect(names).toContain('team_member');
    expect(names).toContain('testimonial');
    expect(names).toContain('faq');
  });

  it('plans healthcare specific entities', () => {
    const entities = planner.planEntities({
      industry: 'healthcare',
      pageArchetypes: ['location-detail'],
      sectionIntents: ['treatments', 'faq'],
    });

    const names = entities.map((e) => e.name);
    expect(names).toContain('service');
    expect(names).toContain('practitioner');
    expect(names).toContain('location');
  });
});

