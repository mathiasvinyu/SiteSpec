import fs from "node:fs";
import path from "node:path";
import yaml from "yaml";

export function renderArchitectureReview(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Architecture blueprint not found at: ${filePath}`);
  }
  const data = yaml.parse(fs.readFileSync(filePath, "utf8")) as any;
  const lines: string[] = [];
  lines.push(`\n=== Architecture Blueprint Review ===`);
  lines.push(`Title / Site: ${data.siteIdentity?.name || "Unnamed Site"}`);
  lines.push(`Pages (${data.pages?.length || 0}):`);
  if (Array.isArray(data.pages)) {
    for (const page of data.pages) {
      lines.push(`  • ${page.title || page.id} (route: ${page.route || "/"}) [purpose: ${page.purpose || "general"}]`);
    }
  }
  lines.push(`Navigation menus: ${data.navigation ? Object.keys(data.navigation).join(", ") : "none"}`);
  return lines.join("\n");
}

