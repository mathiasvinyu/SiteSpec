import { describe, it, expect, beforeEach } from 'vitest';
import {
  ReviewCommentsService,
  CommentStore,
  ChangeRequestBlocker
} from '../src/index.js';
import {
  TargetType,
  FeedbackType,
  FeedbackStatus,
  ReviewerRole
} from '@sitespec/governance-model';
import * as path from 'path';
import * as fs from 'fs';

describe('ReviewCommentsService (US3)', () => {
  const testDir = path.resolve(process.cwd(), '.sitespec', 'test-comments-us3');
  let service: ReviewCommentsService;

  beforeEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
    const store = new CommentStore(testDir);
    service = new ReviewCommentsService(store);
  });

  it('anchors comment to blueprint element and checks blockers', async () => {
    const cycleId = 'cycle-123';

    // Add general comment
    await service.addFeedback({
      reviewCycleId: cycleId,
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      elementPath: '/routes/0',
      authorId: 'rev-1',
      authorName: 'Sam Reviewer',
      authorRole: ReviewerRole.REVIEWER,
      type: FeedbackType.COMMENT,
      content: 'Looks clean.'
    });

    expect(await service.hasBlockingChangeRequests(cycleId)).toBe(false);

    // Add blocking Change Request
    const cr = await service.addFeedback({
      reviewCycleId: cycleId,
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      elementPath: '/routes/1',
      authorId: 'rev-1',
      authorName: 'Sam Reviewer',
      authorRole: ReviewerRole.REVIEWER,
      type: FeedbackType.CHANGE_REQUEST,
      content: 'Missing auth guard on route /dashboard.'
    });

    expect(await service.hasBlockingChangeRequests(cycleId)).toBe(true);

    // Resolve Change Request
    await service.updateFeedbackStatus(cycleId, cr.id, FeedbackStatus.RESOLVED, 'author-1');
    expect(await service.hasBlockingChangeRequests(cycleId)).toBe(false);
  });
});

