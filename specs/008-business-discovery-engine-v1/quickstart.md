# Quickstart & Verification Guide: Business Discovery Engine v1

**Feature**: Business Discovery Engine v1 (`specs/008-business-discovery-engine-v1`)  
**Status**: Ready for Implementation  
**Date**: 2026-10-30  

---

## 1. Prerequisites & Environment

- Node.js >= 20.0.0
- Root dependencies installed (`npm install` / root workspace)
- TypeScript 5.5+ and Vitest 2.1+

---

## 2. Running Verification Scenarios

### Scenario A: Deterministic Unit & Contract Testing
Run offline tests verifying schema validation, mock AI extraction, confidence assessment, question generation, and approval locking:

```bash
# Run tests for business-discovery package
npm run test -- packages/business-discovery
```

Expected output:
- `business-profile-schema.test.ts`: Passes all schema validation, invariants, and edge cases.
- `profile-extractor.test.ts`: Passes deterministic extraction with `MockAIProvider`.
- `confidence-evaluator.test.ts`: Accurately identifies missing critical fields and low-confidence assumptions.
- `question-generator.test.ts`: Produces <= 3 targeted questions, avoiding redundancy.
- `review-manager.test.ts`: Enforces human review gating; rejects premature approval; successfully signs off and freezes profile.

---

### Scenario B: End-to-End Programmatic Discovery Run

Execute a scratch runner simulating a complete user discovery flow from narrative to approved profile:

```typescript
import {
  BusinessDiscoveryEngine,
  MockAIProvider
} from '@sitespec/business-discovery';

async function main() {
  const engine = new BusinessDiscoveryEngine({
    provider: new MockAIProvider()
  });

  // Step 1: Start discovery with natural language business narrative
  console.log('1. Starting discovery session with user description...');
  const session = await engine.startSession(`
    We run Veridian Peak Advisory, a boutique wealth management firm in London.
    We help ultra-high-net-worth families preserve wealth through bespoke portfolio structuring and succession planning.
    Our goal is to attract new private banking clients who want personalized fiduciary care.
  `);

  console.log('Session initialized. Current stage:', session.currentStage);
  console.log('Business Name:', session.profile.overview.name);
  console.log('Extracted Services:', session.profile.offerings.services.map(s => s.name));
  console.log('Confidence Score:', session.profile.confidenceReport.overallScore);

  // Step 2: Answer follow-up question
  console.log('\n2. Answering generated follow-up question...');
  const turn2Session = await engine.processTurn(
    session.id,
    'Our primary call to action should be booking a private consultation with our senior fiduciary team.'
  );

  console.log('Updated Stage:', turn2Session.currentStage);
  console.log('Primary CTA:', turn2Session.profile.offerings.primaryCallToAction.label);

  // Step 3: Human Review & Direct Edit
  console.log('\n3. Human review and override...');
  const reviewManager = engine.getReviewManager();
  const modifiedProfile = reviewManager.updateField(
    turn2Session.profile,
    'overview.tagline',
    'Preserving Generational Prosperity with Fiduciary Integrity',
    'reviewer-alex'
  );

  // Step 4: Final Sign-off
  console.log('\n4. Human sign-off and approval...');
  const approvedProfile = reviewManager.approve(modifiedProfile, {
    approvedBy: 'Alex Vance (Lead Solution Architect)',
    notes: 'Verified client offerings and positioning. Approved for IA engine.'
  });

  console.log('Profile Status:', approvedProfile.metadata.status);
  console.log('Approved by:', approvedProfile.metadata.approval?.approvedBy);
  console.log('Verification Complete: Profile is ready for downstream engines!');
}

main().catch(console.error);
```

