import { describe, it, expect } from "vitest";
import { PortalBlueprintGenerator } from "../src/interactive/portal-generator";

describe("PortalBlueprintGenerator", () => {
  it("generates middleware guard and protected portal view templates", () => {
    const generator = new PortalBlueprintGenerator();
    const portalSpec = {
      id: "client-portal",
      baseRoute: "/portal",
      authGuard: {
        required: true,
        loginPath: "/login",
        unauthorizedRedirect: "/login?redirect=/portal"
      },
      navigation: [
        { id: "overview", label: "Overview", route: "/portal" },
        { id: "docs", label: "Documents", route: "/portal/docs" }
      ],
      views: [
        {
          route: "/",
          title: "Account Overview",
          widgets: [
            { id: "stat-1", type: "metric-card", title: "Active Files", config: { count: 12 } }
          ]
        }
      ]
    };

    const files = generator.generate(portalSpec);
    expect(files.length).toBe(2);

    const middleware = files.find((f) => f.path === "src/middleware.ts");
    expect(middleware).toBeDefined();
    expect(middleware?.content).toContain("/portal");
    expect(middleware?.content).toContain("sitespec_session");

    const view = files.find((f) => f.path === "src/pages/portal/index.astro");
    expect(view).toBeDefined();
    expect(view?.content).toContain("Account Overview");
    expect(view?.content).toContain("PortalLayout");
  });
});

