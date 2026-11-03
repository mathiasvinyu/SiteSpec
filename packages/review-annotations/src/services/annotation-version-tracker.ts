import { ReviewAnnotation } from '../models/annotation.js';

export interface VersionMigrationResult {
  migratedCount: number;
  unresolvedAnchors: ReviewAnnotation[];
}

export class AnnotationVersionTracker {
  public static checkVersionCompatibility(
    annotations: ReviewAnnotation[],
    currentArtifactVersion: string
  ): { compatible: ReviewAnnotation[]; needsReview: ReviewAnnotation[] } {
    const compatible: ReviewAnnotation[] = [];
    const needsReview: ReviewAnnotation[] = [];

    for (const ann of annotations) {
      if (!ann.artifactVersion || ann.artifactVersion === currentArtifactVersion) {
        compatible.push(ann);
      } else {
        needsReview.push(ann);
      }
    }

    return { compatible, needsReview };
  }
}

