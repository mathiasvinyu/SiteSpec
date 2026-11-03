# Quickstart & Verification Scenarios: Collaborative Real-Time Reviews v1

**Date**: 2026-11-03  
**Status**: Completed  
**Branch**: `collaborative-real-time-reviews`

This guide walks through creating and interacting with a governed collaborative review session.

---

## Scenario 1: Creating and Joining a Review Session

Initialize a review session bound to an architecture blueprint or change proposal:

```typescript
import { ReviewSessionService } from '@sitespec/review-sessions';
import { PresenceService } from '@sitespec/presence';

const sessionService = new ReviewSessionService();
const presenceService = new PresenceService();

// 1. Host creates the session
const session = await sessionService.createSession({
  title: 'Architecture Review: Storefront Modernization',
  targetType: 'blueprint',
  targetId: 'blueprint-storefront-v1',
  hostUserId: 'user-arch-1',
  hostDisplayName: 'Alice (Lead Architect)',
  hostRole: 'Author'
});

console.log(`Created review session: ${session.sessionId} [${session.status}]`);

// 2. Reviewer joins
const reviewer = await sessionService.joinSession({
  sessionId: session.sessionId,
  userId: 'user-rev-2',
  displayName: 'Bob (Reviewer)',
  role: 'Reviewer'
});

// 3. Approver joins
const approver = await sessionService.joinSession({
  sessionId: session.sessionId,
  userId: 'user-app-3',
  displayName: 'Carol (Stakeholder / Approver)',
  role: 'Approver'
});
```

---

## Scenario 2: Adding Contextual Annotations & Discussion

Attach comments and questions directly to specific blueprint entities or pages:

```typescript
import { AnnotationService } from '@sitespec/review-annotations';

const annotationService = new AnnotationService();

// Bob asks a question on an entity
const annotation = await annotationService.createAnnotation({
  sessionId: session.sessionId,
  targetType: 'entity',
  targetKey: 'entities/Order/fields/customerTaxId',
  creatorId: 'user-rev-2',
  creatorName: 'Bob',
  creatorRole: 'Reviewer',
  initialComment: {
    type: 'question',
    content: 'Is customerTaxId mandatory for consumer orders, or only B2B?'
  }
});

// Alice replies with a clarification
await annotationService.addComment({
  sessionId: session.sessionId,
  annotationId: annotation.annotationId,
  authorId: 'user-arch-1',
  authorName: 'Alice',
  authorRole: 'Author',
  type: 'reply',
  content: 'It is optional for B2C and validated only when taxExempt is true.'
});

// Approver records a Decision Note and resolves thread
await annotationService.addComment({
  sessionId: session.sessionId,
  annotationId: annotation.annotationId,
  authorId: 'user-app-3',
  authorName: 'Carol',
  authorRole: 'Approver',
  type: 'decision_note',
  content: 'Agreed. Documented as optional with conditional B2B validation.'
});

await annotationService.resolveThread({
  sessionId: session.sessionId,
  annotationId: annotation.annotationId,
  resolverId: 'user-app-3',
  status: 'resolved',
  resolutionNote: 'Approved conditional validation.'
});
```

---

## Scenario 3: Real-Time Approval Decision & Session Close

Reviewers observe live approval decisions and conclude the session into the audit trail:

```typescript
import { ApprovalEngineService } from '@sitespec/approval-engine';
import { ActivityFeedService } from '@sitespec/activity-feed';

const feedService = new ActivityFeedService();

// Carol approves the proposal
await sessionService.recordApproval({
  sessionId: session.sessionId,
  proposalId: 'prop-modernize-checkout',
  approverId: 'user-app-3',
  approverName: 'Carol',
  approverRole: 'Approver',
  decision: 'approved',
  notes: 'All open questions resolved in review session.'
});

// Host concludes session
const closedSession = await sessionService.closeSession(
  session.sessionId,
  'user-arch-1',
  'Review successfully concluded with full stakeholder alignment.'
);

// Verify live feed has full chronological timeline
const feed = await feedService.getFeed(session.sessionId);
console.log(`Session events recorded: ${feed.length}`);
```

