import { createHash } from "crypto";
import { AssetPayload, AssetVersion } from "./version.js";

export function computePayloadChecksum(payload: AssetPayload): string {
  const serialized = JSON.stringify(payload, Object.keys(payload).sort());
  return createHash("sha256").update(serialized).digest("hex");
}

export function packageAssetVersion(
  assetId: string,
  versionNumber: string,
  payload: AssetPayload,
  changelog: string,
  compatibility: AssetVersion["compatibility"],
  validation: AssetVersion["validation"]
): AssetVersion {
  const checksum = computePayloadChecksum(payload);
  return {
    versionId: `ver-${assetId}-${versionNumber}-${Date.now()}`,
    assetId,
    versionNumber,
    changelog,
    specPayload: payload,
    compatibility,
    validation,
    checksum,
    publishedAt: new Date().toISOString()
  };
}

