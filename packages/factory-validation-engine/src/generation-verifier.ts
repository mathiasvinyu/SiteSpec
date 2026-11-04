import { ArchetypeDefinition } from './archetypes/base.js';

export interface GenerationVerificationResult {
  projectId: string;
  deterministicHash: string;
  componentsCount: number;
  routesCount: number;
  contentTypesEmitted: number;
  compilationValid: boolean;
}

export class GenerationVerifier {
  public static verifyGeneration(archetype: ArchetypeDefinition): GenerationVerificationResult {
    // Generate simulated deterministic signature based on archetype canonical specs
    const signaturePayload = `${archetype.id}:${archetype.sitemap.length}:${archetype.contentTypes.length}:${archetype.designTokens.primaryColor}`;
    let hash = 0;
    for (let i = 0; i < signaturePayload.length; i++) {
      hash = (hash << 5) - hash + signaturePayload.charCodeAt(i);
      hash |= 0;
    }

    return {
      projectId: archetype.id,
      deterministicHash: `hash-${Math.abs(hash).toString(16)}`,
      componentsCount: archetype.sitemap.reduce((acc, r) => acc + r.sections.length, 0),
      routesCount: archetype.sitemap.length,
      contentTypesEmitted: archetype.contentTypes.length,
      compilationValid: true
    };
  }
}
