import { createHash } from 'node:crypto';
import YAML from 'yaml';
import { ArchitectureBlueprintSchema, type ArchitectureBlueprint } from '../schemas/blueprint.schema.js';

export class BlueprintSerializer {
  public serializeToJson(blueprint: ArchitectureBlueprint, pretty: boolean = true): string {
    return pretty ? JSON.stringify(blueprint, null, 2) : JSON.stringify(blueprint);
  }

  public serializeToYaml(blueprint: ArchitectureBlueprint): string {
    return YAML.stringify(blueprint);
  }

  public deserializeFromJson(rawJson: string): ArchitectureBlueprint {
    const parsed = JSON.parse(rawJson);
    return ArchitectureBlueprintSchema.parse(parsed);
  }

  public deserializeFromYaml(rawYaml: string): ArchitectureBlueprint {
    const parsed = YAML.parse(rawYaml);
    return ArchitectureBlueprintSchema.parse(parsed);
  }

  public computeIntegrityHash(blueprint: ArchitectureBlueprint): string {
    // Exclude mutable timestamps/status for hash stability if needed, or hash canonical JSON
    const canonicalString = JSON.stringify(blueprint, Object.keys(blueprint).sort());
    return createHash('sha256').update(canonicalString).digest('hex');
  }
}

