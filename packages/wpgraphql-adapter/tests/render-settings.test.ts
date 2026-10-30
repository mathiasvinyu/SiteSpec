import { describe, it, expect } from 'vitest';
import { renderSettingsHooks } from '../src/renderers/php/settings.js';
import type { GraphQLSettingsExposure } from '../src/types/ir.js';

describe('renderSettingsHooks', () => {
  it('renders register_graphql_object_type and register_graphql_field for RootQuery siteSettings', () => {
    const settings: GraphQLSettingsExposure = {
      queryFieldName: 'siteSettings',
      typeName: 'SiteSettings',
      fields: [
        {
          name: 'contact_email',
          fieldName: 'contactEmail',
          type: 'String',
          isList: false,
          isNullable: true
        }
      ]
    };

    const php = renderSettingsHooks(settings);
    expect(php).toContain("register_graphql_object_type('SiteSettings'");
    expect(php).toContain("register_graphql_field('RootQuery', 'siteSettings'");
    expect(php).toContain("'contactEmail' => [");
    expect(php).toContain("get_option('contact_email'");
  });
});

