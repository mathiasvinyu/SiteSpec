import fs from "node:fs";
import yaml from "yaml";

export function renderContentReview(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Content model not found at: ${filePath}`);
  }
  const data = yaml.parse(fs.readFileSync(filePath, "utf8")) as any;
  const lines: string[] = [];
  lines.push(`\n=== Content Model Blueprint Review ===`);
  const entities = data.entities || data.contentTypes || [];
  lines.push(`Content Entities (${entities.length}):`);
  for (const ent of entities) {
    const fieldCount = ent.fields ? (Array.isArray(ent.fields) ? ent.fields.length : Object.keys(ent.fields).length) : 0;
    lines.push(`  • ${ent.name || ent.id} (${fieldCount} fields)`);
  }
  return lines.join("\n");
}

