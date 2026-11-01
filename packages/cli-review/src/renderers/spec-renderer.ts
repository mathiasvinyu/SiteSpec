import fs from "node:fs";
import yaml from "yaml";

export function renderSpecReview(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`SiteSpec file not found at: ${filePath}`);
  }
  const data = yaml.parse(fs.readFileSync(filePath, "utf8")) as any;
  const lines: string[] = [];
  lines.push(`\n=== Canonical SiteSpec Review ===`);
  lines.push(`Spec Version: ${data.specVersion || "v1"}`);
  lines.push(`Site: ${data.site?.name || "Untitled"}`);
  lines.push(`Pages (${data.pages?.length || 0}):`);
  if (Array.isArray(data.pages)) {
    for (const p of data.pages) {
      lines.push(`  • ${p.title} [${p.route}] (${p.sections?.length || 0} sections)`);
    }
  }
  lines.push(`Design Theme: ${data.design?.theme?.preset || "default"}`);
  return lines.join("\n");
}

