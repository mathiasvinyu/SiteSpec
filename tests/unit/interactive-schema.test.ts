import { describe, it, expect } from "vitest";
import { InteractiveFormSpecSchema } from "../../src/interactive/form-schema.js";
import { SearchFilterSpecSchema } from "../../src/interactive/search-filter-schema.js";
import { PortalBlueprintSpecSchema } from "../../src/interactive/portal-schema.js";

describe("Interactive Schemas Validation", () => {
  it("validates a multi-step interactive wizard spec", () => {
    const validWizard = {
      id: "contractor-estimator",
      title: "Project Cost Estimator",
      layout: "multi-step-wizard",
      steps: [
        {
          id: "step-project-type",
          title: "Select Project Type",
          fields: [
            {
              id: "serviceCategory",
              label: "Service Category",
              type: "select",
              required: true,
              options: [
                { value: "remodel", label: "Home Remodel" },
                { value: "roofing", label: "Roofing & Siding" }
              ]
            }
          ]
        },
        {
          id: "step-contact",
          title: "Your Contact Details",
          fields: [
            {
              id: "email",
              label: "Email Address",
              type: "email",
              required: true,
              validation: {
                pattern: "^[^@]+@[^@]+\\.[^@]+$",
                errorMessage: "Please provide a valid email"
              }
            }
          ]
        }
      ],
      submission: {
        target: "webhook",
        endpoint: "$ESTIMATOR_WEBHOOK_URL",
        successMessage: "Your estimate has been submitted successfully!"
      },
      draftPersistence: true
    };

    const parsed = InteractiveFormSpecSchema.safeParse(validWizard);
    expect(parsed.success).toBe(true);
  });

  it("fails validation when a wizard has zero steps", () => {
    const invalidWizard = {
      id: "invalid-wizard",
      title: "No Steps",
      layout: "multi-step-wizard",
      steps: [],
      submission: {
        target: "api-route",
        endpoint: "/api/intake",
        successMessage: "Submitted"
      }
    };

    const parsed = InteractiveFormSpecSchema.safeParse(invalidWizard);
    expect(parsed.success).toBe(false);
  });

  it("validates a search and faceted filter spec", () => {
    const validSearch = {
      id: "services-filter",
      targetCollection: "services",
      searchableFields: ["title", "summary", "category"],
      facets: [
        {
          key: "category",
          label: "Service Category",
          type: "pill-toggle",
          allowMultiple: true
        }
      ],
      emptyState: {
        title: "No services found",
        message: "Try searching with broader keywords.",
        resetLabel: "Reset filters"
      }
    };

    const parsed = SearchFilterSpecSchema.safeParse(validSearch);
    expect(parsed.success).toBe(true);
  });

  it("validates a client portal blueprint spec", () => {
    const validPortal = {
      id: "client-portal",
      baseRoute: "/portal",
      authGuard: {
        required: true,
        loginPath: "/login",
        unauthorizedRedirect: "/login?redirect=/portal"
      },
      navigation: [
        { id: "overview", label: "Overview", route: "/portal" },
        { id: "documents", label: "Documents", route: "/portal/documents" }
      ],
      views: [
        {
          route: "/",
          title: "Portal Overview",
          widgets: [
            {
              id: "stat-requests",
              type: "metric-card",
              title: "Open Requests",
              config: { count: 3 }
            }
          ]
        }
      ]
    };

    const parsed = PortalBlueprintSpecSchema.safeParse(validPortal);
    expect(parsed.success).toBe(true);
  });
});

