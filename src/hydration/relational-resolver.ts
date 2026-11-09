import type { HydratedRecord } from './types.js';

export class RelationalResolver {
  /**
   * Resolves reference fields between collections ensuring foreign key integrity.
   */
  public static resolveReferences(
    targetCollection: HydratedRecord[],
    fieldName: string,
    sourceCollection: HydratedRecord[]
  ): void {
    if (!sourceCollection || sourceCollection.length === 0) return;

    targetCollection.forEach((record, index) => {
      const sourceItem = sourceCollection[index % sourceCollection.length];
      record.data[fieldName] = {
        id: sourceItem.id,
        slug: sourceItem.slug,
        title: sourceItem.title
      };
    });
  }
}

