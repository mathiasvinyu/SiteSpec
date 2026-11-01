import fs from "node:fs";
import path from "node:path";
import yaml from "yaml";

export interface ArtifactMetadata {
  schemaVersion?: string;
  generatedAt: string;
  sourceFiles?: string[];
  approved?: boolean;
  approver?: string;
  approvedAt?: string;
}

export class ArtefactRegistry {
  static loadYaml<T = unknown>(filePath: string): T {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Artefact not found at path: ${filePath}`);
    }
    const raw = fs.readFileSync(filePath, "utf8");
    return yaml.parse(raw) as T;
  }

  static saveYaml<T = unknown>(filePath: string, data: T, metadata?: Partial<ArtifactMetadata>): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    
    // Inject metadata comment or property if standard object
    let payload = data;
    if (metadata && typeof data === "object" && data !== null && !Array.isArray(data)) {
      payload = {
        _metadata: {
          generatedAt: new Date().toISOString(),
          ...metadata
        },
        ...data
      };
    }

    const content = yaml.stringify(payload);
    fs.writeFileSync(filePath, content, "utf8");
  }

  static approveArtefact(filePath: string, approver: string = "User"): void {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Cannot approve missing artefact: ${filePath}`);
    }
    const data = this.loadYaml<any>(filePath);
    if (typeof data === "object" && data !== null) {
      data._metadata = {
        ...(data._metadata || {}),
        approved: true,
        approver,
        approvedAt: new Date().toISOString()
      };
      this.saveYaml(filePath, data);
    }
  }
}

