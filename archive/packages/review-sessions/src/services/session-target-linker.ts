import { SessionTarget, SessionTargetType } from '../models/session.js';

export interface ArtifactReference {
  targetType: SessionTargetType;
  targetId: string;
  title: string;
  version?: string;
  metadata?: Record<string, unknown>;
}

export class SessionTargetLinker {
  public static createTarget(ref: ArtifactReference): SessionTarget {
    return {
      targetType: ref.targetType,
      targetId: ref.targetId,
      title: ref.title,
      version: ref.version,
      metadata: ref.metadata
    };
  }

  public static linkBusinessProfile(profileId: string, title: string, metadata?: Record<string, unknown>): SessionTarget {
    return this.createTarget({
      targetType: 'business_profile',
      targetId: profileId,
      title,
      metadata
    });
  }

  public static linkArchitectureBlueprint(blueprintId: string, title: string, version?: string): SessionTarget {
    return this.createTarget({
      targetType: 'architecture_blueprint',
      targetId: blueprintId,
      title,
      version
    });
  }

  public static linkContentModel(modelId: string, title: string): SessionTarget {
    return this.createTarget({
      targetType: 'content_model',
      targetId: modelId,
      title
    });
  }

  public static linkDesignBlueprint(blueprintId: string, title: string): SessionTarget {
    return this.createTarget({
      targetType: 'design_blueprint',
      targetId: blueprintId,
      title
    });
  }

  public static linkSiteSpec(specId: string, title: string, version?: string): SessionTarget {
    return this.createTarget({
      targetType: 'sitespec',
      targetId: specId,
      title,
      version
    });
  }

  public static linkChangeProposal(proposalId: string, title: string, metadata?: Record<string, unknown>): SessionTarget {
    return this.createTarget({
      targetType: 'change_proposal',
      targetId: proposalId,
      title,
      metadata
    });
  }
}

