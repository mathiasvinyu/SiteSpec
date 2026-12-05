import type { DeploymentProfileSpec, GeneratedConfigFile } from "../../../src/deployment/types.js";

export class NetlifyDeployAdapter {
  generate(profile: DeploymentProfileSpec): GeneratedConfigFile[] {
    const files: GeneratedConfigFile[] = [];

    let toml = `[build]
  publish = "${profile.outputDir || 'dist'}"
  command = "pnpm build"
`;

    if (profile.headers && profile.headers.length > 0) {
      for (const h of profile.headers) {
        toml += `\n[[headers]]
  for = "${h.path}"
  [headers.values]
`;
        for (const [key, val] of Object.entries(h.headers)) {
          toml += `    ${key} = "${val}"\n`;
        }
      }
    }

    if (profile.redirects && profile.redirects.length > 0) {
      for (const r of profile.redirects) {
        toml += `\n[[redirects]]
  from = "${r.from}"
  to = "${r.to}"
  status = ${r.status || 301}
`;
      }
    }

    files.push({
      path: "netlify.toml",
      content: toml
    });

    return files;
  }
}

