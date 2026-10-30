import {
  DiscoveryEngine,
  MockAIProvider,
  ProfileSerializer
} from '../src/index';
import validFixture from '../tests/fixtures/wealth-management-profile.json';
import {
  SAMPLE_INITIAL_DESCRIPTION,
  SAMPLE_STAGE2_AUDIENCE_REPLY
} from '../tests/fixtures/sample-conversations';

async function main() {
  console.log('=== Business Discovery Engine v1: End-to-End Verification ===\n');

  // 1. Initialize engine with provider
  const provider = new MockAIProvider(validFixture);
  const engine = new DiscoveryEngine({ provider });

  // 2. Start discovery from raw narrative
  console.log('Step 1: Starting session with natural language description...');
  const session = await engine.startSession(SAMPLE_INITIAL_DESCRIPTION);
  console.log(`- Session ID: ${session.id}`);
  console.log(`- Current Stage: ${session.currentStage}`);
  console.log(`- Extracted Business: ${session.profile.overview.name}`);
  console.log(`- Core Services: ${session.profile.offerings.services.map((s) => s.name).join(', ')}`);
  console.log(`- Initial Confidence Score: ${session.profile.confidenceReport.overallScore}%\n`);

  // 3. User responds to follow-up stage
  console.log('Step 2: Processing conversational response...');
  const turn2Session = await engine.processTurn(session.id, SAMPLE_STAGE2_AUDIENCE_REPLY);
  console.log(`- Advanced Stage: ${turn2Session.currentStage}`);
  console.log(`- Updated Version: v${turn2Session.profile.metadata.version}\n`);

  // 4. Human Review & Mutation
  console.log('Step 3: Human review and direct field update...');
  const reviewManager = engine.getReviewManager();
  const modifiedProfile = reviewManager.updateField(
    turn2Session.profile,
    'overview.tagline',
    'Preserving Generational Prosperity with Fiduciary Integrity',
    'reviewer-alex'
  );
  console.log(`- Updated Tagline: "${modifiedProfile.overview.tagline}"`);
  console.log(`- Profile Status: ${modifiedProfile.metadata.status}\n`);

  // 5. Human Sign-Off & Approval
  console.log('Step 4: Executing human sign-off...');
  const approvedProfile = reviewManager.approve(modifiedProfile, {
    approvedBy: 'Alex Vance (Lead Solution Architect)',
    notes: 'Approved for downstream Information Architecture synthesis.'
  });
  console.log(`- Approval Status: ${approvedProfile.metadata.status}`);
  console.log(`- Approved By: ${approvedProfile.metadata.approval?.approvedBy}`);
  console.log(`- Approved At: ${approvedProfile.metadata.approval?.approvedAt}\n`);

  // 6. Serialization
  const snapshot = ProfileSerializer.createSnapshot(approvedProfile);
  console.log(`- Snapshot Created (Frozen: ${Object.isFrozen(snapshot)})`);
  console.log('\n=== Verification Successful: Ready for IA & SiteSpec Pipelines! ===');
}

main().catch((err) => {
  console.error('Execution failed:', err);
  process.exit(1);
});

