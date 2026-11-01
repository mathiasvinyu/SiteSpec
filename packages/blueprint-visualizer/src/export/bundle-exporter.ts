import { VisualizationContext } from "@sitespec/visualization-core";
import { renderShellHtml } from "../shell/shell.js";
import fs from "node:fs";
import path from "node:path";

export function exportStandaloneHtmlBundle(context: VisualizationContext, outputPath: string): string {
  const fullHtml = renderShellHtml(context);
  const resolved = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, fullHtml, "utf-8");
  return resolved;
}

