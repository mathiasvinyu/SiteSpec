import type { DeploymentProfileSpec, GeneratedConfigFile } from "../../../src/deployment/types.js";

export class CloudflarePagesAdapter {
  generate(profile: DeploymentProfileSpec): GeneratedConfigFile[] {
    const files: GeneratedConfigFile[] = [];

    // 1. wrangler.toml
    let toml = `name = "${profile.id}"
pages_build_output_dir = "${profile.outputDir || 'dist'}"
compatibility_date = "2024-01-01"
compatibility_flags = ["nodejs_compat"]
`;

    if (profile.environment === 'production' && profile.customDomains && profile.customDomains.length > 0) {
      toml += `route = "${profile.customDomains[0]}/*"\n`;
    }

    files.push({
      path: "wrangler.toml",
      content: toml
    });

    // 2. _headers
    if (profile.headers && profile.headers.length > 0) {
      let headersContent = "";
      for (const h of profile.headers) {
        headersContent += `${h.path}\n`;
        for (const [key, value] of Object.entries(h.headers)) {
          headersContent += `  ${key}: ${value}\n`;
        }
      }
      files.push({
        path: `${profile.outputDir}/_headers`,
        content: headersContent
      });
    }

    // 3. _redirects
    if (profile.redirects && profile.redirects.length > 0) {
      let redirectsContent = "";
      for (const r of profile.redirects) {
        redirectsContent += `${r.from} ${r.to} ${r.status || 301}\n`;
      }
      files.push({
        path: `${profile.outputDir}/_redirects`,
        content: redirectsContent
      });
    }

    return files;
  }
}

