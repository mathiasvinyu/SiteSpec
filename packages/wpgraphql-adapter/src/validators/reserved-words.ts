/**
 * Exhaustive dictionary of reserved keywords in GraphQL and WPGraphQL.
 */

export const GRAPHQL_RESERVED_TYPES = new Set([
  'Query',
  'Mutation',
  'Subscription',
  'Node',
  'PageInfo',
  'String',
  'Int',
  'Float',
  'Boolean',
  'ID',
  'RootQuery',
  'RootMutation'
]);

export const WPGRAPHQL_RESERVED_TYPES = new Set([
  'User',
  'Post',
  'Page',
  'MediaItem',
  'ContentNode',
  'ContentType',
  'Taxonomy',
  'TermNode',
  'Comment',
  'Menu',
  'MenuItem',
  'Plugin',
  'Theme',
  'Settings'
]);

export function isReservedTypeName(name: string): boolean {
  return GRAPHQL_RESERVED_TYPES.has(name) || WPGRAPHQL_RESERVED_TYPES.has(name);
}

