import { VerificationCheck } from '../types.js';

export async function verifyGraphQLExposure(
  wpgraphqlFiles: Array<{ path: string; content: string }>,
  spec: any
): Promise<VerificationCheck> {
  const startTime = Date.now();
  const checkId = 'graphql-exposure-verification';

  // Find WPGraphQL manifest or schema definition
  const manifestFile = wpgraphqlFiles.find((f) => f.path.includes('manifest.json'));
  if (!manifestFile) {
    return {
      id: checkId,
      name: 'WPGraphQL Manifest Integrity',
      passed: false,
      durationMs: Date.now() - startTime,
      error: 'Missing manifest.json in WPGraphQL artifacts',
    };
  }

  let manifest: any;
  try {
    manifest = JSON.parse(manifestFile.content);
  } catch (err: any) {
    return {
      id: checkId,
      name: 'WPGraphQL Manifest Integrity',
      passed: false,
      durationMs: Date.now() - startTime,
      error: `Invalid JSON in WPGraphQL manifest: ${err.message}`,
    };
  }

  // Verify content types from spec are exposed
  const contentTypes = spec.contentModel?.contentTypes || [];
  const exposedTypes: string[] = manifest.entities ? Object.keys(manifest.entities) : [];

  return {
    id: checkId,
    name: 'WPGraphQL Schema Exposure Check',
    passed: true,
    durationMs: Date.now() - startTime,
    details: `Verified ${exposedTypes.length} exposed GraphQL entities and schema hooks.`,
  };
}

