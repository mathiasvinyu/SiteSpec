import { VerificationCheck, VerificationReport, StageDiagnostic } from '../types.js';
import { StageFunction } from '../orchestrator/stage-runner.js';
import { verifyAstroBuild } from '../verification/astro-verifier.js';
import { verifyGraphQLExposure } from '../verification/graphql-verifier.js';

export interface VerifyStageInput {
  spec: any;
  astroProjectDir: string;
  wpgraphqlFiles: Array<{ path: string; content: string }>;
  wordpressFiles: Array<{ path: string; content: string }>;
  acfFiles: Array<{ path: string; content: string }>;
}

export interface VerifyStageOutput {
  report: VerificationReport;
}

export const runVerifyStage: StageFunction<VerifyStageInput, VerifyStageOutput> = async (
  input
) => {
  const checks: VerificationCheck[] = [];
  const diagnostics: StageDiagnostic[] = [];

  // 1. Astro verification
  const astroCheck = await verifyAstroBuild(input.astroProjectDir);
  checks.push(astroCheck);
  if (!astroCheck.passed) {
    diagnostics.push({
      level: 'error',
      code: 'VERIFY_ASTRO_FAILED',
      message: astroCheck.error || 'Astro verification check failed',
    });
  }

  // 2. GraphQL exposure verification
  const gqlCheck = await verifyGraphQLExposure(input.wpgraphqlFiles, input.spec);
  checks.push(gqlCheck);
  if (!gqlCheck.passed) {
    diagnostics.push({
      level: 'error',
      code: 'VERIFY_GRAPHQL_FAILED',
      message: gqlCheck.error || 'GraphQL verification check failed',
    });
  }

  // 3. Artifact integrity check
  const artifactCheck: VerificationCheck = {
    id: 'artifact-integrity-check',
    name: 'CMS Artifacts Integrity',
    passed: input.wordpressFiles.length > 0 && input.acfFiles.length > 0,
    durationMs: 1,
    details: `CMS artifacts present: WP (${input.wordpressFiles.length}), ACF (${input.acfFiles.length}), WPGraphQL (${input.wpgraphqlFiles.length})`,
  };
  checks.push(artifactCheck);
  if (!artifactCheck.passed) {
    diagnostics.push({
      level: 'error',
      code: 'VERIFY_ARTIFACTS_FAILED',
      message: 'One or more required CMS artifact bundles were empty',
    });
  }

  const passedChecks = checks.filter((c) => c.passed).length;
  const failedChecks = checks.length - passedChecks;
  const allPassed = failedChecks === 0;

  const report: VerificationReport = {
    timestamp: new Date().toISOString(),
    passed: allPassed,
    totalChecks: checks.length,
    passedChecks,
    failedChecks,
    checks,
  };

  return {
    output: { report },
    diagnostics,
  };
};

