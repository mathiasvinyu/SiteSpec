import { describe, it, expect } from "vitest";
import { InteractiveFormGenerator } from "../src/interactive/interactive-form-generator";

describe("InteractiveFormGenerator", () => {
  it("generates page and api route for a multi-step form spec", () => {
    const generator = new InteractiveFormGenerator();
    const mockSpec = {
      id: "contractor-estimator",
      title: "Cost Estimator",
      layout: "multi-step-wizard",
      steps: [
        {
          id: "step-1",
          title: "Service Scope",
          fields: [{ id: "scope", label: "Project Scope", type: "text", required: true }]
        },
        {
          id: "step-2",
          title: "Contact Info",
          fields: [{ id: "email", label: "Email", type: "email", required: true }]
        }
      ],
      submission: {
        target: "webhook",
        endpoint: "$ZAPIER_WEBHOOK",
        successMessage: "Thank you for submitting!"
      }
    };

    const files = generator.generate(mockSpec);
    expect(files.length).toBe(2);

    const page = files.find((f) => f.path === "src/pages/contractor-estimator.astro");
    expect(page).toBeDefined();
    expect(page?.content).toContain("Wizard");
    expect(page?.content).toContain("Cost Estimator");
    expect(page?.content).toContain("/api/submit-form");

    const apiRoute = files.find((f) => f.path === "src/pages/api/submit-form.ts");
    expect(apiRoute).toBeDefined();
    expect(apiRoute?.content).toContain("APIRoute");
  });
});

