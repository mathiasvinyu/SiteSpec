import * as fs from 'node:fs';
import * as path from 'node:path';
import type { ArchitectureBlueprint } from '../schemas/blueprint.schema.js';
import { BlueprintSerializer } from '../serialization/blueprint-serializer.js';
import { BlueprintValidator } from '../validation/blueprint-validator.js';

export interface RepositoryOptions {
  storageDir: string;
}

export class BlueprintRepository {
  private storageDir: string;
  private serializer: BlueprintSerializer;
  private validator: BlueprintValidator;

  constructor(options: RepositoryOptions) {
    this.storageDir = options.storageDir;
    this.serializer = new BlueprintSerializer();
    this.validator = new BlueprintValidator();
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }
  }

  public save(blueprint: ArchitectureBlueprint): void {
    const report = this.validator.validate(blueprint);
    if (!report.isValid) {
      throw new Error(`Cannot save invalid blueprint: ${report.errors.map(e => e.message).join('; ')}`);
    }

    const filePath = this.getFilePath(blueprint.metadata.id, blueprint.metadata.version);
    const json = this.serializer.serializeToJson(blueprint);
    fs.writeFileSync(filePath, json, 'utf-8');

    // Also persist 'latest.json' pointer for this blueprint ID
    const latestPath = path.join(this.storageDir, `${blueprint.metadata.id}-latest.json`);
    fs.writeFileSync(latestPath, json, 'utf-8');
  }

  public load(blueprintId: string, version?: number): ArchitectureBlueprint {
    const filePath = version !== undefined
      ? this.getFilePath(blueprintId, version)
      : path.join(this.storageDir, `${blueprintId}-latest.json`);

    if (!fs.existsSync(filePath)) {
      throw new Error(`Architecture blueprint '${blueprintId}' (version: ${version ?? 'latest'}) not found at ${filePath}`);
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    return this.serializer.deserializeFromJson(content);
  }

  public delete(blueprintId: string): void {
    const files = fs.readdirSync(this.storageDir);
    for (const file of files) {
      if (file.startsWith(`${blueprintId}-v`) || file === `${blueprintId}-latest.json`) {
        fs.unlinkSync(path.join(this.storageDir, file));
      }
    }
  }

  private getFilePath(blueprintId: string, version: number): string {
    return path.join(this.storageDir, `${blueprintId}-v${version}.json`);
  }
}

