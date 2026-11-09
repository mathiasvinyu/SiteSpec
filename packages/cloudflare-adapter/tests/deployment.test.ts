import { describe, it, expect } from "vitest";
import { CloudflarePagesAdapter } from "../src/cloudflare-pages-adapter";

describe("CloudflarePagesAdapter", () => {
  it("generates wrangler.toml, _headers, and _redirects", () => {
    const adapter = new CloudflarePagesAdapter();
    const profile = {
      id: "cf-prod",
      provider: "cloudflare-pages" as const,
      environment: "production" as const,
      outputDir: "dist",
      customDomains: ["example.com"],
      headers: [
        {
          path: "/*",
          headers: { "X-Frame-Options": "DENY" }
        }
      ],
      redirects: [
        {
          from: "/old-path",
          to: "/new-path",
          status: 301
        }
      ]
    };

    const files = adapter.generate(profile);
    expect(files.length).toBe(3);

    const wrangler = files.find((f) => f.path === "wrangler.toml");
    expect(wrangler?.content).toContain('pages_build_output_dir = "dist"');
    expect(wrangler?.content).toContain('route = "example.com/*"');

    const headers = files.find((f) => f.path === "dist/_headers");
    expect(headers?.content).toContain("X-Frame-Options: DENY");

    const redirects = files.find((f) => f.path === "dist/_redirects");
    expect(redirects?.content).toContain("/old-path /new-path 301");
  });
});

