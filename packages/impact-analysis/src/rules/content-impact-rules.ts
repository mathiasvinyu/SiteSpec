import type { SemanticChange, ChangeSet } from '@sitespec/change-analysis';
import type { ImpactItem, ImpactRule } from '../types.js';

export const contentEntityImpactRule: ImpactRule = {
  id: 'rule_content_entity',
  name: 'Content Entity Downstream Impact',
  appliesTo: (change: SemanticChange) => change.category === 'CONTENT_ENTITY',
  evaluate: (change: SemanticChange, _context: ChangeSet): ImpactItem[] => {
    const impacts: ImpactItem[] = [];
    const entityName = change.identifier;

    if (change.type === 'ADDED') {
      impacts.push({
        id: `impact_acf_add_${entityName}`,
        sourceChangeId: change.id,
        target: 'ACF_FIELD_GROUP',
        severity: 'MAJOR',
        title: `Create ACF Custom Post Type / Field Group: ${entityName}`,
        description: `New entity '${entityName}' must be registered as a WordPress CPT and configured with an ACF field group.`,
        recommendedAction: `Run 'sitespec build --adapter acf' to generate PHP field group definition.`,
        breaking: false
      });
      impacts.push({
        id: `impact_wpgraphql_add_${entityName}`,
        sourceChangeId: change.id,
        target: 'WPGRAPHQL_SCHEMA',
        severity: 'MINOR',
        title: `WPGraphQL Schema Exposure: ${entityName}`,
        description: `GraphQL schema will expose query field '${entityName.toLowerCase()}s' for headless querying.`,
        recommendedAction: `Add GraphQL query documents in Astro frontend components.`,
        breaking: false
      });
      impacts.push({
        id: `impact_astro_add_${entityName}`,
        sourceChangeId: change.id,
        target: 'ASTRO_PAGE_TEMPLATE',
        severity: 'MAJOR',
        title: `Astro Template Creation: ${entityName}`,
        description: `Front-end requires single/archive template handling for '${entityName}'.`,
        recommendedAction: `Generate Astro route 'src/pages/${entityName.toLowerCase()}/[slug].astro'.`,
        breaking: false
      });
    } else if (change.type === 'REMOVED') {
      impacts.push({
        id: `impact_acf_rem_${entityName}`,
        sourceChangeId: change.id,
        target: 'ACF_FIELD_GROUP',
        severity: 'CRITICAL',
        title: `Deprecate/Delete ACF Field Group: ${entityName}`,
        description: `Entity '${entityName}' removed from specification. Existing WordPress database records may be orphaned!`,
        recommendedAction: `Archive existing WP posts before decommissioning post type.`,
        breaking: true
      });
      impacts.push({
        id: `impact_wpgraphql_rem_${entityName}`,
        sourceChangeId: change.id,
        target: 'WPGRAPHQL_SCHEMA',
        severity: 'CRITICAL',
        title: `Breaking GraphQL Schema Deletion: ${entityName}`,
        description: `Query field '${entityName.toLowerCase()}s' will cease to exist. Astro queries requesting this field will throw errors.`,
        recommendedAction: `Remove GraphQL queries referencing '${entityName}' from Astro components.`,
        breaking: true
      });
    }

    return impacts;
  }
};

export const contentFieldImpactRule: ImpactRule = {
  id: 'rule_content_field',
  name: 'Content Field Downstream Impact',
  appliesTo: (change: SemanticChange) => change.category === 'CONTENT_FIELD',
  evaluate: (change: SemanticChange, _context: ChangeSet): ImpactItem[] => {
    const impacts: ImpactItem[] = [];
    const fieldName = change.identifier;
    const entityName = (change.details?.entityName as string) || 'Entity';

    if (change.type === 'ADDED') {
      impacts.push({
        id: `impact_acf_field_add_${fieldName}`,
        sourceChangeId: change.id,
        target: 'ACF_FIELD_GROUP',
        severity: 'MINOR',
        title: `Add ACF Field '${fieldName}' to ${entityName}`,
        description: `New field '${fieldName}' will be registered in ACF field group.`,
        recommendedAction: `Regenerate ACF adapter files.`,
        breaking: false
      });
      impacts.push({
        id: `impact_astro_field_add_${fieldName}`,
        sourceChangeId: change.id,
        target: 'ASTRO_COMPONENT',
        severity: 'INFO',
        title: `Field Available in UI: ${entityName}.${fieldName}`,
        description: `New data point can now be rendered in component UI.`,
        recommendedAction: `Bind '${fieldName}' in UI presentation layer.`,
        breaking: false
      });
    } else if (change.type === 'REMOVED') {
      impacts.push({
        id: `impact_acf_field_rem_${fieldName}`,
        sourceChangeId: change.id,
        target: 'ACF_FIELD_GROUP',
        severity: 'MAJOR',
        title: `Remove ACF Field '${fieldName}'`,
        description: `Field '${fieldName}' will no longer be stored or saved in WordPress.`,
        recommendedAction: `Verify no content editors rely on this field.`,
        breaking: true
      });
      impacts.push({
        id: `impact_wpgraphql_field_rem_${fieldName}`,
        sourceChangeId: change.id,
        target: 'WPGRAPHQL_SCHEMA',
        severity: 'CRITICAL',
        title: `Breaking GraphQL Field Removal: ${fieldName}`,
        description: `Queries selecting '${fieldName}' on '${entityName}' will fail validation.`,
        recommendedAction: `Update Astro queries and remove property access.`,
        breaking: true
      });
    }

    return impacts;
  }
};

