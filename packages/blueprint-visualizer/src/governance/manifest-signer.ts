import { ApprovalManifest } from "@sitespec/visualization-core";
import crypto from "node:crypto";

export function signApprovalManifest(
  specPayload: unknown,
  approver: string,
  checklist: Record<string, boolean>,
  notes = "Approved via Blueprint Visualizer Governance Review"
): ApprovalManifest {
  const serialized = JSON.stringify(specPayload);
  const specHash = crypto.createHash("sha256").update(serialized).digest("hex");

  return {
    manifestVersion: "1.0.0",
    specHash,
    approvedAt: new Date().toISOString(),
    approver,
    notes,
    signedChecklist: checklist
  };
}

