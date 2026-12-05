import type { DeploymentProfileSpec, GeneratedConfigFile } from "../../../src/deployment/types.js";

export class VercelDeployAdapter {
  generate(profile: DeploymentProfileSpec): GeneratedConfigFile[] {
    const files: GeneratedConfigFile[] = [];

    const config: Record<string, any> = {
      framework: "astro",
      cleanUrls: true
    };

    if (profile.headers && profile.headers.length > 0) {
      config.headers = profile.headers.map((h) => ({
        source: h.path,
        headers: Object.entries(h.headers).map(([k, v]) => ({ key: k, value: v }))
      }));
    }

    if (profile.redirects && profile.redirects.length > 0) {
      config.redirects = profile.redirects.map((r) => ({
        source: r.from,
        destination: r.to,
        permanent: r.status === 308 || r.status === 301
      }));
    }

    files.push({
      path: "vercel.json",
      content: JSON.stringify(config, null, 2)
    });

    return files;
  }
}

