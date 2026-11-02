# Governance & Review Workflow Guide (v1)

SiteSpec introduces an organizational governance layer allowing multiple stakeholders to participate in blueprint, proposal, and SiteSpec reviews without mutating the canonical specification directly.

In accordance with the SiteSpec Constitution:
> **The Specification Is The Product.**
> Human review and approval are mandatory before deterministic website generation can proceed.

---

## 1. Architecture & Packages

The governance system is partitioned into 5 modular packages:
- `@sitespec/governance-model`: Core domain schemas, validation guards, and role permissions.
- `@sitespec/review-comments`: Threaded discussions, RFC 6901 JSON pointer element anchoring, and change request blocker tracking.
- `@sitespec/approval-engine`: Strategy evaluator (`Single`, `Multi`, `Majority`, `Mandatory Approver`), sequential staged gates (`Architecture` $\rightarrow$ `Content` $\rightarrow$ `Design` $\rightarrow$ `SiteSpec`), and generator lockout guards.
- `@sitespec/audit-trail`: Append-only JSON Lines ledger with SHA-256 hash chaining and milestone timeline aggregation.
- `@sitespec/review-workflow`: Orchestration engine, assignment manager, AI Refinement proposal integration, event bus, and CLI interface.

---

## 2. Review Lifecycle

```text
Draft
  ↓ (Submit For Review)
In Review  <-------> Changes Requested (via Change Request blocker)
  ↓ (Gate Approvals)
Approved
  ↓ (Archive)
Archived
```

### Automatic Mid-Review Invalidation
If the underlying specification content hash changes while a review cycle is active or approved, the engine automatically:
1. Resets the review state to `Changes Requested`.
2. Invalidates previous approval decisions.
3. Requires re-review against the updated baseline hash.

---

## 3. Reviewer Roles & Capabilities

| Action | Author | Reviewer | Approver | Observer | Administrator |
|---|:---:|:---:|:---:|:---:|:---:|
| Edit Draft / Submit | ✓ | - | - | - | ✓ |
| Add Comment / Ask Question | ✓ | ✓ | ✓ | - | ✓ |
| Request Changes (Blocker) | - | ✓ | ✓ | - | ✓ |
| Resolve Change Request | ✓ | ✓ | ✓ | - | ✓ |
| Approve / Reject Gate | - | - | ✓ | - | ✓ |
| Assign Stakeholders | - | - | - | - | ✓ |
| Override Deadlocks | - | - | - | - | ✓ |

> **Separation of Duties**: An `Author` cannot approve their own specification unless an `Administrator` explicitly grants an override.

---

## 4. CLI Commands

### 4.1 Create a Review Cycle
```bash
sitespec review create \
  --target "Architecture Blueprint" \
  --id "blueprint-arch-v1" \
  --title "Architecture Review for v1 release"
```

### 4.2 List Review Cycles
```bash
sitespec review list
```

### 4.3 Inspect Review Cycle
```bash
sitespec review show <cycleId>
```

---

## 5. Verification & Testing

To run the complete governance test suite across all 5 packages and integration tests:

```bash
npm test
```

