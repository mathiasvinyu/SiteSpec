import { describe, it, expect, beforeEach } from 'vitest';
import { AnnotationService } from '../src/services/annotation-service.js';
import { AnnotationVersionTracker } from '../src/services/annotation-version-tracker.js';

describe('AnnotationService', () => {
  let service: AnnotationService;

  beforeEach(() => {
    service = new AnnotationService();
  });

  it('anchors review discussions to specific entity attributes and lists them', async () => {
    const ann1 = await service.createAnnotation({
      sessionId: 'sess-alpha',
      targetType: 'entity',
      targetKey: 'entities/Order/fields/customerTaxId',
      title: 'Tax Field Validation',
      creatorId: 'user-1',
      creatorName: 'Alice',
      initialComment: {
        type: 'question',
        content: 'Should this be required for EU orders?'
      }
    });

    const ann2 = await service.createAnnotation({
      sessionId: 'sess-alpha',
      targetType: 'page',
      targetKey: 'pages/checkout',
      title: 'Checkout Step 2',
      creatorId: 'user-2',
      creatorName: 'Bob',
      initialComment: {
        type: 'comment',
        content: 'Needs address lookup widget.'
      }
    });

    const entityAnns = service.listForTarget('entity', 'entities/Order/fields/customerTaxId');
    expect(entityAnns).toHaveLength(1);
    expect(entityAnns[0].annotationId).toBe(ann1.annotationId);

    const sessionAnns = service.listForSession('sess-alpha');
    expect(sessionAnns).toHaveLength(2);
  });

  it('detects version compatibility with AnnotationVersionTracker', async () => {
    const ann1 = await service.createAnnotation({
      sessionId: 'sess-beta',
      targetType: 'entity',
      targetKey: 'entities/Product',
      artifactVersion: '1.0.0',
      creatorId: 'u1',
      creatorName: 'User 1',
      initialComment: { type: 'review_note', content: 'v1 note' }
    });

    const ann2 = await service.createAnnotation({
      sessionId: 'sess-beta',
      targetType: 'entity',
      targetKey: 'entities/Product',
      artifactVersion: '2.0.0',
      creatorId: 'u2',
      creatorName: 'User 2',
      initialComment: { type: 'review_note', content: 'v2 note' }
    });

    const { compatible, needsReview } = AnnotationVersionTracker.checkVersionCompatibility(
      [ann1, ann2],
      '2.0.0'
    );

    expect(compatible).toHaveLength(1);
    expect(compatible[0].artifactVersion).toBe('2.0.0');
    expect(needsReview).toHaveLength(1);
    expect(needsReview[0].artifactVersion).toBe('1.0.0');
  });
});

