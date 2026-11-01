import fs from "node:fs";
import yaml from "yaml";

export function renderDesignReview(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Design system blueprint not found at: ${filePath}`);
  }
  const data = yaml.parse(fs.readFileSync(filePath, "utf8")) as any;
  const lines: string[] = [];
  lines.push(`\n=== Design System Blueprint Review ===`);
  const colors = data.colors || data.palette || {};
  lines.push(`Color Tokens: ${Object.keys(colors).length} defined`);
  const fonts = data.typography || data.fonts || {};
  lines.push(`Typography Fonts: ${Object.keys(fonts).length} configured`);
  return lines.join("\n");
}

