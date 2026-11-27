import { computeContentHash } from "@sitespec/core";
import { ApprovalManifest } from "@sitespec/visualization-core";

/**
 * Builds an approval manifest bound to the canonical content hash of the spec
 * (key order, volatile timestamps and the stored hash do not affect it).
 *
 * This is a tamper-evident record of who reviewed which exact content. It is not
 * a cryptographic signature: nothing here proves the approver's identity.
 */
export function signApprovalManifest(
  specPayload: unknown,
  approver: string,
  checklist: Record<string, boolean>,
  notes = "Approved via Blueprint Visualizer Governance Review",
  automatedGates?: Record<string, boolean>
): ApprovalManifest {
  const specHash = computeContentHash(specPayload).replace(/^sha256:/, "");

  return {
    manifestVersion: "1.0.0",
    specHash,
    approvedAt: new Date().toISOString(),
    approver,
    notes,
    signedChecklist: checklist,
    ...(automatedGates ? { automatedGates } : {})
  };
}
