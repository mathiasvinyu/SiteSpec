import { describe, it, expect } from 'vitest';
import { FieldPlanner } from '../src/engines/field-planner.js';

describe('FieldPlanner', () => {
  const planner = new FieldPlanner();

  it('generates standard fields for service entities', () => {
    const fields = planner.planFieldsForEntity('service');
    const keys = fields.map((f) => f.key);
    expect(keys).toContain('title');
    expect(keys).toContain('slug');
    expect(keys).toContain('summary');
    expect(keys).toContain('body');
    expect(keys).toContain('featured_image');
  });

  it('generates specific fields for team member entities', () => {
    const fields = planner.planFieldsForEntity('team_member');
    const keys = fields.map((f) => f.key);
    expect(keys).toContain('name');
    expect(keys).toContain('role');
    expect(keys).toContain('bio');
    expect(keys).toContain('photo');
  });
});

