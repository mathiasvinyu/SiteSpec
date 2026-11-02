# Quickstart: Collaborative Review & Approval Workflow v1

This guide demonstrates how to use the Collaborative Review & Approval Workflow v1 via programmatic services and CLI commands.

## 1. Governance CLI Walkthrough

### 1.1 Initiate a Blueprint Review Cycle

```bash
# Create and submit the Architecture Blueprint for review
sitespec review create \
  --target "Architecture Blueprint" \
  --id "blueprint-arch-v1" \
  --title "Architecture Review for v1 release" \
  --assignee "architect@example.com:Approver" \
  --assignee "techlead@example.com:Reviewer"

# Output:
# Review Cycle created: cycle_arch_92819
# State: In Review
# Assigned Approvers: architect@example.com
```

### 1.2 Inspect Open Reviews & Feedback

```bash
# List all active review cycles
sitespec review list

# View details of a specific cycle, including open gates and comments
sitespec review show cycle_arch_92819
```

### 1.3 Add Contextual Feedback to a Specific Element

```bash
# Add a blocking Change Request to a specific blueprint route
sitespec review comment add cycle_arch_92819 \
  --path "/routes/2" \
  --type "Change Request" \
  --content "Route path must use kebab-case instead of camelCase."

# Review status updates to 'Changes Requested'
```

### 1.4 Resolve Feedback & Submit Approval

```bash
# Mark the comment as resolved
sitespec review comment resolve comment_38192

# Submit final gate approval
sitespec approvals grant cycle_arch_92819 \
  --gate "Architecture" \
  --rationale "All routes and component boundaries verified and compliant."

# State: Approved
```

### 1.5 View Immutable Audit History & Activity Timeline

```bash
# View the activity timeline for the specification
sitespec review timeline --target "SiteSpec" --id "sitespec-prod"
```

---

## 2. Programmatic Integration Example

```typescript
import { ReviewWorkflowEngine } from '@sitespec/review-workflow';
import { ApprovalEngine } from '@sitespec/approval-engine';
import { ReviewCommentsService } from '@sitespec/review-comments';
import { AuditTrailService } from '@sitespec/audit-trail';
import { TargetType, ReviewerRole, FeedbackType } from '@sitespec/governance-model';

// 1. Initialize Review Cycle
const cycle = await reviewWorkflowEngine.createCycle({
  targetType: TargetType.ARCHITECTURE_BLUEPRINT,
  targetId: 'arch-blueprint-v1',
  targetVersion: '1.0.0',
  targetContentHash: 'sha256:8f4c2e...',
  title: 'Architecture Blueprint Review',
  authorId: 'user_author_1',
  authorName: 'Alex Author'
});

// 2. Assign Approver
await reviewWorkflowEngine.assignStakeholder(cycle.id, {
  actorId: 'user_approver_1',
  actorName: 'Pat Approver',
  role: ReviewerRole.APPROVER,
  targetType: TargetType.ARCHITECTURE_BLUEPRINT,
  targetId: 'arch-blueprint-v1',
  assignedBy: 'user_author_1'
});

// 3. Submit for Review
await reviewWorkflowEngine.submitForReview(cycle.id, 'user_author_1');

// 4. Record Approval Decision
const decisionResult = await approvalEngine.recordDecision({
  cycleId: cycle.id,
  gateId: cycle.gates[0].id,
  actorId: 'user_approver_1',
  actorName: 'Pat Approver',
  decision: 'Approve',
  rationale: 'Architecture approved for downstream content model design.',
  contentHash: 'sha256:8f4c2e...'
});

console.log(`Gate approved: ${decisionResult.approved}`);
```

