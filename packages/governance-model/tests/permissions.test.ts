import { describe, it, expect } from 'vitest';
import {
  ReviewerRole,
  isActionPermitted,
  GovernanceAction
} from '@sitespec/governance-model';

describe('Role Capability Matrix (US2)', () => {
  it('correctly maps Author permissions', () => {
    expect(isActionPermitted(ReviewerRole.AUTHOR, 'SUBMIT_FOR_REVIEW')).toBe(true);
    expect(isActionPermitted(ReviewerRole.AUTHOR, 'ADD_COMMENT')).toBe(true);
    expect(isActionPermitted(ReviewerRole.AUTHOR, 'APPROVE_GATE')).toBe(false);
    expect(isActionPermitted(ReviewerRole.AUTHOR, 'REJECT_GATE')).toBe(false);
  });

  it('correctly maps Reviewer permissions', () => {
    expect(isActionPermitted(ReviewerRole.REVIEWER, 'REQUEST_CHANGES')).toBe(true);
    expect(isActionPermitted(ReviewerRole.REVIEWER, 'ADD_COMMENT')).toBe(true);
    expect(isActionPermitted(ReviewerRole.REVIEWER, 'APPROVE_GATE')).toBe(false);
  });

  it('correctly maps Approver permissions', () => {
    expect(isActionPermitted(ReviewerRole.APPROVER, 'APPROVE_GATE')).toBe(true);
    expect(isActionPermitted(ReviewerRole.APPROVER, 'REJECT_GATE')).toBe(true);
    expect(isActionPermitted(ReviewerRole.APPROVER, 'REQUEST_CHANGES')).toBe(true);
  });

  it('correctly isolates Observer to read-only', () => {
    const actions: GovernanceAction[] = [
      'SUBMIT_FOR_REVIEW',
      'ADD_COMMENT',
      'REQUEST_CHANGES',
      'APPROVE_GATE',
      'ARCHIVE_CYCLE'
    ];
    for (const act of actions) {
      expect(isActionPermitted(ReviewerRole.OBSERVER, act)).toBe(false);
    }
  });

  it('gives Administrator full authority including override', () => {
    expect(isActionPermitted(ReviewerRole.ADMINISTRATOR, 'APPROVE_GATE')).toBe(true);
    expect(isActionPermitted(ReviewerRole.ADMINISTRATOR, 'OVERRIDE_DEADLOCK')).toBe(true);
    expect(isActionPermitted(ReviewerRole.ADMINISTRATOR, 'ARCHIVE_CYCLE')).toBe(true);
  });
});

