import type { CANONICAL_COMPONENT_TYPES } from "../schema/components.js";

export type CanonicalComponentType = (typeof CANONICAL_COMPONENT_TYPES)[number];

export interface SectionCatalogItem {
  type: CanonicalComponentType;
  label: string;
  description: string;
  defaultRegion: "hero" | "main" | "beforeFooter";
  requiresForm?: boolean;
}

export interface RepeatableListSpec {
  path: Array<string | number>;
  label: string;
  count: number;
  minItems: number;
  itemTemplate: unknown;
}

/**
 * Closed catalog of static-safe canonical section types that can be added to any page
 * in Structure/Build without requiring external collection bindings or pre-made industry templates.
 */
export const SECTION_CATALOG: readonly SectionCatalogItem[] = [
  {
    type: "hero-banner",
    label: "Hero Banner",
    description: "Opening headline, supporting statement, and primary call to action.",
    defaultRegion: "hero"
  },
  {
    type: "page-header",
    label: "Page Header",
    description: "Clean page title, short introduction, and breadcrumbs.",
    defaultRegion: "hero"
  },
  {
    type: "feature-grid",
    label: "Feature Grid",
    description: "Multi-column grid of capabilities, offerings, or key points.",
    defaultRegion: "main"
  },
  {
    type: "split-content",
    label: "Split Content",
    description: "Two-column narrative block with headline, body copy, and optional call to action.",
    defaultRegion: "main"
  },
  {
    type: "stats-band",
    label: "Stats Band",
    description: "Key figures and metrics with short labels and context.",
    defaultRegion: "main"
  },
  {
    type: "process-steps",
    label: "Process Steps",
    description: "Numbered step-by-step explanation of how something works.",
    defaultRegion: "main"
  },
  {
    type: "trust-badges",
    label: "Trust Badges",
    description: "Credentials, certifications, guarantees, or standards.",
    defaultRegion: "main"
  },
  {
    type: "faq-accordion",
    label: "FAQ Accordion",
    description: "Expandable list of common questions and direct answers.",
    defaultRegion: "main"
  },
  {
    type: "pricing-table",
    label: "Pricing Table",
    description: "Structured tiers or engagement options with features and calls to action.",
    defaultRegion: "main"
  },
  {
    type: "comparison-matrix",
    label: "Comparison Matrix",
    description: "Side-by-side comparison table across criteria and options.",
    defaultRegion: "main"
  },
  {
    type: "rich-text-block",
    label: "Rich Text Block",
    description: "Long-form narrative section with heading and prose.",
    defaultRegion: "main"
  },
  {
    type: "cta-banner",
    label: "CTA Banner",
    description: "Closing call-to-action band guiding visitors to the next step.",
    defaultRegion: "beforeFooter"
  },
  {
    type: "form-section",
    label: "Form Section",
    description: "Embedded enquiry or lead-capture form bound to a project form.",
    defaultRegion: "main",
    requiresForm: true
  }
] as const;

export function getAvailableSectionCatalog(spec: Record<string, any>): Array<{ type: string; label: string; description: string }> {
  const hasForm = Array.isArray(spec.forms) && spec.forms.length > 0;
  return SECTION_CATALOG.filter((item) => !item.requiresForm || hasForm).map(({ type, label, description }) => ({
    type,
    label,
    description
  }));
}

export function slugifyKebab(input: string, fallback = "item"): string {
  const slug = String(input ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  if (!slug || !/^[a-z]/.test(slug)) return `${fallback}-${slug || "1"}`.replace(/-+$/, "");
  return slug;
}

export function uniqueKebabId(base: string, existingIds: Iterable<string>): string {
  const taken = new Set(existingIds);
  const clean = slugifyKebab(base);
  if (!taken.has(clean)) return clean;
  for (let i = 2; i < 1000; i++) {
    const candidate = `${clean}-${i}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${clean}-${Date.now()}`;
}

export function resolveDefaultTargetPageId(spec: Record<string, any>, excludePageId?: string): string {
  const pages = Array.isArray(spec.pages) ? (spec.pages as Array<Record<string, any>>) : [];
  const contact = pages.find((p) => p.id !== excludePageId && (p.id === "page-contact" || p.slug === "contact"));
  if (contact?.id) return String(contact.id);
  const nonHome = pages.find((p) => p.id !== excludePageId && !p.isHome && p.kind === "static");
  if (nonHome?.id) return String(nonHome.id);
  const home = pages.find((p) => p.isHome) ?? pages[0];
  return home?.id ? String(home.id) : "page-home";
}

function pickRegion(preferred: "hero" | "main" | "beforeFooter", allowedRegions?: Set<string>): "hero" | "main" | "beforeFooter" | string {
  if (!allowedRegions || allowedRegions.size === 0) return preferred;
  if (allowedRegions.has(preferred)) return preferred;
  if (allowedRegions.has("main")) return "main";
  return Array.from(allowedRegions)[0] ?? preferred;
}

export interface BuildSectionOptions {
  pageSlug: string;
  existingSectionIds: string[];
  targetPageId: string;
  firstFormId?: string;
  allowedRegions?: Set<string>;
}

/**
 * Creates a strictly schema-valid ComponentInstance for a canonical section type,
 * using neutral structural starter copy and valid page/form references.
 */
export function buildSectionInstance(componentType: string, options: BuildSectionOptions): Record<string, unknown> {
  const entry = SECTION_CATALOG.find((item) => item.type === componentType);
  if (!entry) {
    throw new Error(`Unsupported section type "${componentType}".`);
  }
  const region = pickRegion(entry.defaultRegion, options.allowedRegions);
  const shortType = componentType.replace(/-banner$|-block$|-section$|-accordion$|-table$|-matrix$/, "");
  const id = uniqueKebabId(`sec-${slugifyKebab(options.pageSlug, "page")}-${shortType}`, options.existingSectionIds);
  const targetPageId = options.targetPageId;

  switch (entry.type) {
    case "hero-banner":
      return {
        id,
        componentType: "hero-banner",
        intent: "brandIntroduction",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          overline: "Overview",
          headline: "Main headline",
          subheadline: "Supporting sentence explaining the core value.",
          primaryCta: { label: "Get in touch", targetPageId }
        }
      };
    case "page-header":
      return {
        id,
        componentType: "page-header",
        intent: "brandIntroduction",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Page headline",
          subheadline: "Brief introduction to what visitors will find on this page.",
          showBreadcrumbs: true
        }
      };
    case "feature-grid":
      return {
        id,
        componentType: "feature-grid",
        intent: "valueProposition",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Key capabilities",
          subheadline: "Outline the main areas of value.",
          columns: 3,
          items: [
            { title: "First capability", description: "Explain what this delivers and why it matters." },
            { title: "Second capability", description: "Describe the concrete outcome for the visitor." }
          ]
        }
      };
    case "split-content":
      return {
        id,
        componentType: "split-content",
        intent: "valueProposition",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Focused detail",
          body: "Explain the topic clearly with concrete specifics your audience cares about.",
          mediaPosition: "right",
          cta: { label: "Take the next step", targetPageId }
        }
      };
    case "stats-band":
      return {
        id,
        componentType: "stats-band",
        intent: "trustBuilding",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Key figures",
          items: [
            { value: "100%", label: "Primary metric", context: "Short context for this figure" },
            { value: "24h", label: "Typical response", context: "Expected turnaround time" }
          ]
        }
      };
    case "process-steps":
      return {
        id,
        componentType: "process-steps",
        intent: "educationalContent",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "How it works",
          subheadline: "Clear steps from start to finish.",
          steps: [
            { stepNumber: 1, title: "First step", description: "Describe how the process begins." },
            { stepNumber: 2, title: "Second step", description: "Explain what happens next." }
          ]
        }
      };
    case "trust-badges":
      return {
        id,
        componentType: "trust-badges",
        intent: "trustBuilding",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Credentials & assurance",
          items: [
            { label: "Verified standard", category: "Quality" },
            { label: "Independent review", category: "Trust" }
          ]
        }
      };
    case "faq-accordion":
      return {
        id,
        componentType: "faq-accordion",
        intent: "educationalContent",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Frequently asked questions",
          subheadline: "Direct answers to common visitor questions.",
          items: [
            { question: "What is the most common question?", answer: "Give a clear, honest answer here." }
          ]
        }
      };
    case "pricing-table":
      return {
        id,
        componentType: "pricing-table",
        intent: "conversionAction",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Options & pricing",
          subheadline: "Transparent scope for each option.",
          tiers: [
            {
              name: "Standard",
              price: "Custom",
              period: "per engagement",
              description: "Core scope tailored to your requirements.",
              features: ["Core deliverable", "Direct support"],
              cta: { label: "Request scope", targetPageId }
            }
          ]
        }
      };
    case "comparison-matrix":
      return {
        id,
        componentType: "comparison-matrix",
        intent: "educationalContent",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Comparison",
          columns: ["Option A", "Option B"],
          rows: [{ feature: "Core criterion", values: ["Included", "Optional"] }]
        }
      };
    case "rich-text-block":
      return {
        id,
        componentType: "rich-text-block",
        intent: "educationalContent",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Section heading",
          content: "Write the detailed copy for this section."
        }
      };
    case "cta-banner":
      return {
        id,
        componentType: "cta-banner",
        intent: "conversionAction",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Ready to move forward?",
          subheadline: "Invite visitors to take the next step.",
          primaryCta: { label: "Get in touch", targetPageId }
        }
      };
    case "form-section": {
      if (!options.firstFormId) {
        throw new Error("Cannot add a form-section because the specification has no forms defined.");
      }
      return {
        id,
        componentType: "form-section",
        intent: "leadCapture",
        variant: "default",
        region,
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Send an enquiry",
          supportingCopy: "Share your details and we will respond promptly.",
          showContactChannels: true
        },
        dataBindings: {
          form: {
            source: "form",
            formId: options.firstFormId
          }
        }
      };
    }
    default:
      throw new Error(`Unsupported section type "${componentType}".`);
  }
}

/**
 * Describes repeatable arrays inside a section's props so the Studio editor can
 * safely add or remove items while respecting minimum-item schema constraints.
 */
export function getRepeatableListSpecs(
  componentType: string,
  props: Record<string, any>,
  defaultTargetPageId: string
): RepeatableListSpec[] {
  const specs: RepeatableListSpec[] = [];

  if (componentType === "feature-grid" && Array.isArray(props.items)) {
    specs.push({
      path: ["props", "items"],
      label: "Feature items",
      count: props.items.length,
      minItems: 1,
      itemTemplate: { title: "New capability", description: "Describe this capability." }
    });
  } else if (componentType === "faq-accordion" && Array.isArray(props.items)) {
    specs.push({
      path: ["props", "items"],
      label: "FAQ items",
      count: props.items.length,
      minItems: 1,
      itemTemplate: { question: "New question?", answer: "Write a concise answer." }
    });
  } else if (componentType === "stats-band" && Array.isArray(props.items)) {
    specs.push({
      path: ["props", "items"],
      label: "Stat items",
      count: props.items.length,
      minItems: 1,
      itemTemplate: { value: "0", label: "Metric label", context: "Short context" }
    });
  } else if (componentType === "trust-badges" && Array.isArray(props.items)) {
    specs.push({
      path: ["props", "items"],
      label: "Trust badge items",
      count: props.items.length,
      minItems: 1,
      itemTemplate: { label: "New credential", category: "Standard" }
    });
  } else if (componentType === "process-steps" && Array.isArray(props.steps)) {
    specs.push({
      path: ["props", "steps"],
      label: "Process steps",
      count: props.steps.length,
      minItems: 1,
      itemTemplate: { stepNumber: props.steps.length + 1, title: "New step", description: "Describe this step." }
    });
  } else if (componentType === "pricing-table" && Array.isArray(props.tiers)) {
    specs.push({
      path: ["props", "tiers"],
      label: "Pricing tiers",
      count: props.tiers.length,
      minItems: 1,
      itemTemplate: {
        name: "New option",
        price: "Custom",
        period: "per project",
        description: "Summary of what is included.",
        features: ["Included deliverable"],
        cta: { label: "Enquire", targetPageId: defaultTargetPageId }
      }
    });
  } else if (componentType === "comparison-matrix" && Array.isArray(props.rows)) {
    const colCount = Array.isArray(props.columns) && props.columns.length >= 2 ? props.columns.length : 2;
    specs.push({
      path: ["props", "rows"],
      label: "Comparison rows",
      count: props.rows.length,
      minItems: 1,
      itemTemplate: { feature: "New criterion", values: Array.from({ length: colCount }, () => "Included") }
    });
  } else if (componentType === "hero-banner" && Array.isArray(props.badgeItems)) {
    specs.push({
      path: ["props", "badgeItems"],
      label: "Hero badges",
      count: props.badgeItems.length,
      minItems: 0,
      itemTemplate: "Highlight"
    });
  }

  return specs;
}
