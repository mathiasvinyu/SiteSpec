import {
  ContentBlueprintValidator,
  type ContentModelBlueprint,
  type ContentEntity,
  type ContentField,
  type ContentRelationship,
  type BlueprintStatus,
} from '@sitespec/content-blueprint';
import { computeSpecHash } from '../utils/spec-hasher.js';

export interface EntityMutation {
  add?: ContentEntity[];
  update?: Partial<ContentEntity>[];
  remove?: string[];
}

export interface FieldMutation {
  entityName: string;
  add?: ContentField[];
  update?: Partial<ContentField>[];
  remove?: string[];
}

export interface RelationshipMutation {
  add?: ContentRelationship[];
  remove?: string[];
}

export class ReviewService {
  private validator: ContentBlueprintValidator = new ContentBlueprintValidator();

  public submitForReview(blueprint: ContentModelBlueprint, actor: string): ContentModelBlueprint {
    if (blueprint.status !== 'draft' && blueprint.status !== 'changes_requested') {
      throw new Error(`Cannot submit for review from status "${blueprint.status}".`);
    }

    const updated: ContentModelBlueprint = {
      ...blueprint,
      status: 'in_review',
      metadata: {
        ...blueprint.metadata,
        updated_at: new Date().toISOString(),
      },
      review_history: [
        ...blueprint.review_history,
        {
          record_id: `rec_${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor,
          action: 'status_changed',
          from_status: blueprint.status,
          to_status: 'in_review',
          comments: 'Submitted for human review',
        },
      ],
    };

    this.validator.assertValid(updated);
    return updated;
  }

  public requestChanges(
    blueprint: ContentModelBlueprint,
    actor: string,
    comments: string
  ): ContentModelBlueprint {
    if (blueprint.status !== 'in_review') {
      throw new Error(`Cannot request changes on blueprint in status "${blueprint.status}".`);
    }

    const updated: ContentModelBlueprint = {
      ...blueprint,
      status: 'changes_requested',
      metadata: {
        ...blueprint.metadata,
        updated_at: new Date().toISOString(),
      },
      review_history: [
        ...blueprint.review_history,
        {
          record_id: `rec_${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor,
          action: 'status_changed',
          from_status: 'in_review',
          to_status: 'changes_requested',
          comments,
        },
      ],
    };

    this.validator.assertValid(updated);
    return updated;
  }

  public approve(
    blueprint: ContentModelBlueprint,
    actor: string,
    comments?: string
  ): ContentModelBlueprint {
    if (blueprint.status !== 'in_review' && blueprint.status !== 'draft') {
      throw new Error(`Cannot approve blueprint in status "${blueprint.status}".`);
    }

    this.validator.assertValid(blueprint);
    const specHash = computeSpecHash(blueprint);

    const updated: ContentModelBlueprint = {
      ...blueprint,
      status: 'approved',
      metadata: {
        ...blueprint.metadata,
        updated_at: new Date().toISOString(),
        spec_hash: specHash,
      },
      review_history: [
        ...blueprint.review_history,
        {
          record_id: `rec_${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor,
          action: 'approved',
          from_status: blueprint.status,
          to_status: 'approved',
          comments: comments || 'Formally approved for downstream design and generator execution',
        },
      ],
    };

    return updated;
  }

  public mutateEntities(
    blueprint: ContentModelBlueprint,
    mutation: EntityMutation,
    actor: string
  ): ContentModelBlueprint {
    let entities = [...blueprint.entities];

    if (mutation.remove) {
      const removeSet = new Set(mutation.remove);
      entities = entities.filter((e) => !removeSet.has(e.name));
    }

    if (mutation.update) {
      for (const update of mutation.update) {
        const idx = entities.findIndex((e) => e.name === update.name);
        if (idx !== -1) {
          entities[idx] = { ...entities[idx], ...update };
        }
      }
    }

    if (mutation.add) {
      entities.push(...mutation.add);
    }

    const updated: ContentModelBlueprint = {
      ...blueprint,
      entities,
      metadata: {
        ...blueprint.metadata,
        updated_at: new Date().toISOString(),
      },
      review_history: [
        ...blueprint.review_history,
        {
          record_id: `rec_${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor,
          action: 'edited',
          comments: 'Mutated entities',
        },
      ],
    };

    this.validator.assertValid(updated);
    return updated;
  }
}
