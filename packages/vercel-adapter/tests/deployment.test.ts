import { describe, it, expect } from "vitest";
import { VercelDeployAdapter } from "../src/vercel-deploy-adapter";

describe("VercelDeployAdapter", () => {
  it("generates vercel.json with security headers and redirects", () => {
    const adapter = new VercelDeployAdapter();
    const profile = {
      id: "vercel-prod",
      provider: "vercel" as const,
      environment: "production" as const,
      outputDir: "dist",
      headers: [
        {
          path: "/(.*)",
          headers: { "X-Content-Type-Options": "nosniff" }
        }
      ],
      redirects: [
        {
          from: "/legacy",
          to: "/modern",
          status: 308
        }
      ]
    };

    const files = adapter.generate(profile);
    expect(files.length).toBe(1);

    const vercelJson = JSON.parse(files[0].content);
    expect(vercelJson.framework).toBe("astro");
    expect(vercelJson.cleanUrls).toBe(true);
    expect(vercelJson.headers[0].source).toBe("/(.*)");
    expect(vercelJson.headers[0].headers[0].key).toBe("X-Content-Type-Options");
    expect(vercelJson.redirects[0].permanent).toBe(true);
  });
});

