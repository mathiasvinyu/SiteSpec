export interface ProjectMarketplaceDependency {
  assetId: string;
  name: string;
  version: string;
  installedAt: string;
  type: string;
}

export interface ProjectSpecificationManifest {
  name: string;
  version: string;
  dependencies: Record<string, ProjectMarketplaceDependency>;
}

export class ProjectManifestManager {
  createInitialManifest(name: string): ProjectSpecificationManifest {
    return {
      name,
      version: "1.0.0",
      dependencies: {}
    };
  }

  addDependency(
    manifest: ProjectSpecificationManifest,
    dep: ProjectMarketplaceDependency
  ): ProjectSpecificationManifest {
    manifest.dependencies[dep.assetId] = dep;
    return manifest;
  }

  removeDependency(
    manifest: ProjectSpecificationManifest,
    assetId: string
  ): ProjectSpecificationManifest {
    delete manifest.dependencies[assetId];
    return manifest;
  }
}

