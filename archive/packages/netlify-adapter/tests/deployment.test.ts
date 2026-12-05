import { describe, it, expect } from "vitest";
import { NetlifyDeployAdapter } from "../src/netlify-deploy-adapter";

describe("NetlifyDeployAdapter", () => {
  it("generates netlify.toml with headers and redirects", () => {
    const adapter = new NetlifyDeployAdapter();
    const profile = {
      id: "netlify-prod",
      provider: "netlify" as const,
      environment: "production" as const,
      outputDir: "dist",
      headers: [
        {
          path: "/*",
          headers: { "Referrer-Policy": "strict-origin-when-cross-origin" }
        }
      ],
      redirects: [
        {
          from: "/old-docs",
          to: "/new-docs",
          status: 301
        }
      ]
    };

    const files = adapter.generate(profile);
    expect(files.length).toBe(1);

    const toml = files[0].content;
    expect(toml).toContain('publish = "dist"');
    expect(toml).toContain('[[headers]]');
    expect(toml).toContain('Referrer-Policy = "strict-origin-when-cross-origin"');
    expect(toml).toContain('[[redirects]]');
    expect(toml).toContain('from = "/old-docs"');
  });
});

