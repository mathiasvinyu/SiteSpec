import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { ProjectManifestManager, ProjectSpecificationManifest } from "./manifest-manager.js";

export interface AssetInstallationRecord {
  installationId: string;
  assetId: string;
  version: string;
  projectId: string;
  installedAt: string;
  status: "active" | "outdated" | "customized" | "removed";
}

export class AcceleratorDistributionService {
  private installations = new Map<string, AssetInstallationRecord[]>();
  private manifestManager = new ProjectManifestManager();

  constructor(private registry: MarketplaceRegistry) {}

  installAsset(
    assetId: string,
    projectId: string,
    manifest: ProjectSpecificationManifest
  ): { installation: AssetInstallationRecord; manifest: ProjectSpecificationManifest } {
    const asset = this.registry.getAssetById(assetId);
    if (!asset) {
      throw new Error(`Asset not found: ${assetId}`);
    }

    const installation: AssetInstallationRecord = {
      installationId: `inst-${projectId}-${asset.id}-${Date.now()}`,
      assetId: asset.id,
      version: asset.currentVersion,
      projectId,
      installedAt: new Date().toISOString(),
      status: "active"
    };

    const projectInstalls = this.installations.get(projectId) || [];
    projectInstalls.push(installation);
    this.installations.set(projectId, projectInstalls);

    asset.stats.downloads += 1;

    this.manifestManager.addDependency(manifest, {
      assetId: asset.id,
      name: asset.name,
      version: asset.currentVersion,
      installedAt: installation.installedAt,
      type: asset.type
    });

    return { installation, manifest };
  }

  updateAsset(
    assetId: string,
    projectId: string,
    targetVersion: string,
    manifest: ProjectSpecificationManifest
  ): { installation: AssetInstallationRecord; manifest: ProjectSpecificationManifest } {
    const installs = this.installations.get(projectId) || [];
    const record = installs.find((i) => i.assetId === assetId && i.status === "active");
    if (!record) {
      throw new Error(`Active installation not found for asset ${assetId} in project ${projectId}`);
    }

    record.version = targetVersion;
    if (manifest.dependencies[assetId]) {
      manifest.dependencies[assetId].version = targetVersion;
    }

    return { installation: record, manifest };
  }

  listInstallations(projectId: string): AssetInstallationRecord[] {
    return this.installations.get(projectId) || [];
  }
}

