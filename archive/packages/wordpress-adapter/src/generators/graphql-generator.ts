export interface WPGraphQLQueryBundle {
  queryName: string;
  queryDocument: string;
  fragmentDocument: string;
}

export class WPGraphQLGenerator {
  public static generate(
    cptKey: string,
    graphqlSingleName: string,
    graphqlPluralName: string,
    fields: Array<{ name: string; type: string }>
  ): WPGraphQLQueryBundle {
    const singleLower = graphqlSingleName.charAt(0).toLowerCase() + graphqlSingleName.slice(1);
    const pluralLower = graphqlPluralName.charAt(0).toLowerCase() + graphqlPluralName.slice(1);

    const fieldSelections = fields.map(f => `    ${f.name}`).join('\n');

    const fragmentDocument = `fragment ${graphqlSingleName}Fields on ${graphqlSingleName} {
  id
  title
  slug
${fieldSelections ? `${fieldSelections}\n` : ''}}
`;

    const queryDocument = `query Get${graphqlPluralName}($first: Int = 10, $after: String) {
  ${pluralLower}(first: $first, after: $after) {
    pageInfo {
      hasNextPage
      endCursor
    }
    nodes {
      ...${graphqlSingleName}Fields
    }
  }
}
${fragmentDocument}`;

    return {
      queryName: `Get${graphqlPluralName}`,
      queryDocument,
      fragmentDocument
    };
  }
}

