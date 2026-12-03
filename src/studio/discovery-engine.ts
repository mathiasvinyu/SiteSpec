import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSiteSpec } from "../canonical/serializer.js";
import { readableTextOn } from "./readable-text.js";
import { INDUSTRY_RECIPES } from "@sitespec/accelerator-engine";

export interface StudioWizardData {
  businessName: string;
  tagline?: string;
  archetype?: 'professional-services' | 'local-business' | 'saas' | 'enterprise' | 'contractor';
  contactEmail?: string;
  contactPhone?: string;
  headline?: string;
  subheadline?: string;
  colorTheme?: 'navy-corporate' | 'emerald-modern' | 'purple-digital' | 'slate-minimal' | 'amber-warm';
  fontMood?: string;
  primaryOfferings?: Array<{ title: string; description: string }>;
  enableEstimatorWizard?: boolean;
  enableInstantSearch?: boolean;
  enableClientPortal?: boolean;
  enableCmsHydration?: boolean;
}


const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveBaseTemplate(archetype: string): string {
  const filename = archetype === "professional-services" ? "professional-services.sitespec.yaml" : `${archetype}.sitespec.yaml`;
  const candidatePaths = [
    path.resolve(__dirname, "../templates", filename),
    path.resolve(__dirname, "../../templates", filename),
    path.resolve(__dirname, "../../../packages/create-sitespec/templates", filename)
  ];

  for (const p of candidatePaths) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(`Base template "${filename}" not found`);
}

export function generateSiteSpecFromDiscovery(data: StudioWizardData): any {
  // Load base valid archetype template
  const templatePath = resolveBaseTemplate(data.archetype || "professional-services");
  const rawYaml = fs.readFileSync(templatePath, "utf8");
  const baseSpec = parseSiteSpec(rawYaml) as any;

  const slug = data.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  // Customize Identity
  baseSpec.site.name = data.businessName;
  baseSpec.site.primaryDomain = `https://${slug}.com`;
  baseSpec.site.tagline = data.tagline || data.businessName;
  baseSpec.business.brandName = data.businessName;
  baseSpec.business.legalName = `${data.businessName} LLC`;
  if (data.archetype) {
    baseSpec.business.industry = data.archetype;
  }

  if (data.contactEmail && baseSpec.business.contacts?.[0]) {
    baseSpec.business.contacts[0].email = data.contactEmail;
  }

  // Customize Hero copy
  const homePage = baseSpec.pages?.find((p: any) => p.isHome || p.path === "/");
  if (homePage) {
    // If we have an industry recipe for this archetype, apply its distinct section wireframe
    const recipe = data.archetype ? INDUSTRY_RECIPES[data.archetype] : undefined;
    if (recipe && recipe.homeSections?.length) {
      homePage.sections = recipe.homeSections.map((sec: any) => ({
        id: sec.id,
        componentType: sec.componentType,
        variant: sec.variant,
        intent: sec.intent,
        region: sec.region || 'main',
        emptyState: sec.emptyState || 'renderStaticPropsOnly',
        props: { ...sec.props }
      }));
    }

    const heroSection = homePage.sections?.find((s: any) => s.componentType === "Hero" || s.id?.includes("hero"));
    if (heroSection?.props) {
      if (data.headline) heroSection.props.headline = data.headline;
      if (data.subheadline) heroSection.props.subheadline = data.subheadline;
    }
  }

  // Customize Design Tokens
  const colorPalettes: Record<string, { primary: string; secondary: string; accent: string }> = {
    'navy-corporate': { primary: '#1e3a8a', secondary: '#0284c7', accent: '#f59e0b' },
    'emerald-modern': { primary: '#065f46', secondary: '#0d9488', accent: '#10b981' },
    'purple-digital': { primary: '#581c87', secondary: '#7c3aed', accent: '#ec4899' },
    'slate-minimal': { primary: '#334155', secondary: '#475569', accent: '#2563eb' },
    'amber-warm': { primary: '#78350f', secondary: '#b45309', accent: '#d97706' }
  };

  const themeKey = data.colorTheme || 'navy-corporate';
  const palette = colorPalettes[themeKey] || colorPalettes['navy-corporate'];

  if (baseSpec.designSystem?.colors?.semantic?.light) {
    baseSpec.designSystem.colors.semantic.light.actionPrimary = palette.primary;
    // Text on the brand colour must stay readable whatever theme is chosen (some templates ship black text).
    baseSpec.designSystem.colors.semantic.light.textOnBrand = readableTextOn(palette.primary);
    baseSpec.designSystem.colors.semantic.light.linkDefault = palette.primary;
    baseSpec.designSystem.colors.semantic.light.actionSecondary = palette.secondary;
  }


  // Interactive modules
  if (data.enableEstimatorWizard) {
    baseSpec.interactiveForms = [
      {
        id: "project-cost-estimator",
        title: "Project Cost Estimator",
        layout: "multi-step-wizard",
        steps: [
          {
            id: "step-scope",
            title: "Project Scope",
            fields: [
              {
                id: "serviceType",
                label: "Service Type",
                type: "select",
                required: true,
                options: [
                  { value: "advisory", label: "Strategic Advisory" },
                  { value: "audit", label: "Financial Audit & Review" }
                ]
              }
            ]
          },
          {
            id: "step-contact",
            title: "Contact Details",
            fields: [
              {
                id: "email",
                label: "Email Address",
                type: "email",
                required: true
              }
            ]
          }
        ],
        submission: {
          target: "webhook",
          endpoint: "/api/submit-form",
          successMessage: "Thank you for submitting!"
        }
      }
    ];
  }

  if (data.enableInstantSearch) {
    baseSpec.searchFilters = [
      {
        id: "capabilities-search",
        targetCollection: "services",
        searchableFields: ["title", "summary", "category"],
        facets: [
          {
            key: "category",
            label: "Capability Category",
            type: "pill-toggle",
            allowMultiple: false
          }
        ],
        emptyState: {
          title: "No capabilities found",
          message: "Try searching with broader terms.",
          resetLabel: "Reset filters"
        }
      }
    ];
  }

  if (data.enableClientPortal) {
    baseSpec.portals = [
      {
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
            title: "Client Portal Hub",
            widgets: [
              {
                id: "open-engagements",
                type: "metric-card",
                title: "Active Engagements",
                config: { count: 1 }
              }
            ]
          }
        ]
      }
    ];
  }

  // A wizard-built spec is a new draft. Any sign-off the sample template carried belongs to a fictional
  // business and does not cover this content, so it must not carry over.
  baseSpec.metadata.status = "draft";
  delete baseSpec.metadata.approval;

  return baseSpec;
}
