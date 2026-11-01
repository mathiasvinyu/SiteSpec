import fs from "node:fs";
import yaml from "yaml";

export function renderBusinessReview(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Business profile not found at: ${filePath}`);
  }
  const data = yaml.parse(fs.readFileSync(filePath, "utf8")) as any;
  const lines: string[] = [];
  lines.push(`\n=== Business Profile Review ===`);
  lines.push(`Company/Entity: ${data.name || data.identity?.name || "Unknown"}`);
  lines.push(`Industry: ${data.industry || data.identity?.industry || "General"}`);
  lines.push(`Target Audiences: ${(data.targetAudiences || []).join(", ") || "none specified"}`);
  return lines.join("\n");
}

