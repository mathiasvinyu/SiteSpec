import path from "node:path";
import YAML, { isSeq } from "yaml";
import { SpecEditor, type ApplyOptions } from "../blueprint/spec-editor.js";
import { unwrapEdit } from "./edit-errors.js";
import { readableTextOn } from "./readable-text.js";
import {
  CopilotMessage,
  CopilotChangeProposal,
  DiffLine,
  CopilotChatRequest,
  CopilotApplyRequest,
  CopilotApplyResponse
} from "./types.js";
import { NodeMutator } from "./node-mutator.js";

/**
 * Deterministic template assistant for common section and palette updates.
 * Every edit is applied through SpecEditor so comments survive, validation runs,
 * the content hash is re-stamped, and approved specifications are protected.
 */
export class StudioCopilotEngine {
  private workspaceDir: string;
  private specPath: string;

  constructor(workspaceDir: string) {
    this.workspaceDir = path.resolve(workspaceDir);
    this.specPath = path.join(this.workspaceDir, "sitespec.yaml");
  }

  public processMessage(req: CopilotChatRequest): CopilotMessage {
    const rawPrompt = (req.message || "").trim();
    const promptLower = rawPrompt.toLowerCase();
    const pageSlug = req.pageSlug || "home";

    const mutator = new NodeMutator(this.workspaceDir);
    const { doc } = mutator.getRawDocument();
    const specObj = (doc.toJSON() || {}) as Record<string, any>;
    const canonical = this.isCanonicalV1(specObj);

    let proposal: CopilotChangeProposal | undefined;
    let assistantText = "";
    let quickActions: string[] = [];

    if (promptLower.includes("pricing") || promptLower.includes("cost") || promptLower.includes("tier")) {
      const targetPageId = this.pickCtaTargetPageId(specObj);
      const sectionValue = canonical
        ? this.makeCanonicalPricingSection(specObj, pageSlug, targetPageId)
        : {
            id: "pricing-tier",
            type: "PricingTable",
            variant: "card-highlight-tier",
            content: {
              title: "Simple, Transparent Pricing",
              subtitle: "Choose the plan that fits your team.",
              tiers: [
                { name: "Starter", price: "$49/mo", description: "Essential capabilities for small teams.", features: ["Up to 5 seats", "Email support"] },
                { name: "Professional", price: "$129/mo", featured: true, description: "Expanded features for growing teams.", features: ["Unlimited seats", "Priority support", "Custom domain"] },
                { name: "Enterprise", price: "Custom", description: "Governance, SLAs, and dedicated support.", features: ["Dedicated environment", "Custom contracts", "SSO"] }
              ]
            }
          };

      proposal = this.createAddSectionProposal(
        doc,
        pageSlug,
        sectionValue,
        "Add Pricing Table Section",
        "Appends a Pricing Table section template to the page. Review and replace copy with your real pricing before sign-off."
      );
      assistantText = "Prepared a Pricing Table template diff for your review. Applying it validates the spec and updates its content hash.";
      quickActions = ["Add FAQ Section", "Add Contact CTA", "Apply Dark Palette"];
    } else if (promptLower.includes("faq") || promptLower.includes("question") || promptLower.includes("accordion")) {
      const sectionValue = canonical
        ? this.makeCanonicalFaqSection(specObj, pageSlug)
        : {
            id: "faq-section",
            type: "FAQ",
            variant: "accordion-clean",
            content: {
              title: "Frequently Asked Questions",
              subtitle: "Answers to common questions.",
              items: [
                { question: "How does onboarding work?", answer: "Describe your onboarding steps and expected timeline." },
                { question: "What is included in support?", answer: "Outline your support channels and response times." }
              ]
            }
          };

      proposal = this.createAddSectionProposal(
        doc,
        pageSlug,
        sectionValue,
        "Add FAQ Accordion Section",
        "Appends an FAQ accordion template to the page."
      );
      assistantText = "Prepared an FAQ Accordion template diff for your review.";
      quickActions = ["Add Pricing Table", "Add Contact CTA", "Apply Dark Palette"];
    } else if (promptLower.includes("testimonial") || promptLower.includes("review") || promptLower.includes("social proof")) {
      const sectionValue = canonical
        ? this.makeCanonicalSocialProofSection(specObj, pageSlug)
        : {
            id: "testimonials-grid",
            type: "Testimonials",
            variant: "card-highlight",
            content: {
              title: "Customer Proof",
              subtitle: "Verified outcomes and trust signals.",
              testimonials: [
                { quote: "Replace with a real customer quote from your research.", author: "Customer Name", role: "Role", company: "Company" }
              ]
            }
          };

      proposal = this.createAddSectionProposal(
        doc,
        pageSlug,
        sectionValue,
        canonical ? "Add Trust & Social Proof Section" : "Add Testimonials Section",
        "Appends a social-proof section template to the page."
      );
      assistantText = canonical
        ? "Prepared a Trust Badges social-proof template diff (using static items that satisfy the SiteSpec v1 schema without requiring an extra collection binding)."
        : "Prepared a Testimonials section template diff for your review.";
      quickActions = ["Add Pricing Table", "Add FAQ Section", "Add Contact CTA"];
    } else if (promptLower.includes("contact") || promptLower.includes("form") || promptLower.includes("lead") || promptLower.includes("cta")) {
      const targetPageId = this.pickCtaTargetPageId(specObj);
      const sectionValue = canonical
        ? this.makeCanonicalContactSection(specObj, pageSlug, targetPageId)
        : {
            id: "lead-intake",
            type: "ContactForm",
            variant: "split-info-card",
            content: {
              title: "Get in Touch",
              subtitle: "Tell us about your project and goals.",
              fields: ["name", "email", "company", "message"],
              submitLabel: "Send Inquiry"
            }
          };

      proposal = this.createAddSectionProposal(
        doc,
        pageSlug,
        sectionValue,
        "componentType" in sectionValue && sectionValue.componentType === "cta-banner"
          ? "Add Contact Call-to-Action Banner"
          : "Add Contact / Lead Form",
        "Appends a contact conversion section template to the page."
      );
      assistantText = "Prepared a contact section template diff for your review.";
      quickActions = ["Add Pricing Table", "Add FAQ Section", "Apply Dark Palette"];
    } else if (promptLower.includes("dark") || promptLower.includes("palette") || promptLower.includes("theme")) {
      const tokenValue = canonical
        ? {
            backgroundPrimary: "#0b1120",
            backgroundSecondary: "#111827",
            backgroundMuted: "#1e293b",
            surfaceCard: "#111827",
            textPrimary: "#f8fafc",
            textSecondary: "#cbd5e1",
            textMuted: "#94a3b8",
            actionPrimary: "#6366f1",
            actionPrimaryHover: "#818cf8",
            textOnBrand: readableTextOn("#6366f1"),
            linkDefault: "#93c5fd",
            borderSubtle: "#1e293b",
            borderStrong: "#334155"
          }
        : {
            bgPrimary: "#0a0f1d",
            bgSecondary: "#111827",
            textPrimary: "#f9fafb",
            textSecondary: "#9ca3af",
            accent: "#6366f1"
          };

      proposal = this.createTokenProposal(
        doc,
        tokenValue,
        "Apply High-Contrast Dark Palette",
        "Updates semantic color tokens to a WCAG AA compliant dark palette.",
        canonical
      );
      assistantText = "Prepared a WCAG AA high-contrast dark palette diff for your review.";
      quickActions = ["Add Pricing Table", "Add FAQ Section", "Add Contact CTA"];
    } else {
      assistantText = `This drawer provides deterministic spec templates (it does not call an external AI model). For AI-assisted research synthesis, use the Project → Research tab. Pick a template below or ask for pricing, FAQ, social proof, contact CTA, or dark palette.`;
      quickActions = ["Add Pricing Table", "Add FAQ Section", "Add Social Proof", "Apply Dark Palette", "Add Contact CTA"];
    }

    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      text: assistantText,
      timestamp: Date.now(),
      proposal,
      quickActions
    };
  }

  public applyProposal(req: CopilotApplyRequest, edit?: ApplyOptions): CopilotApplyResponse {
    const prop = req.proposal;
    const applyOptions: ApplyOptions = {
      confirmRevokeApproval: edit?.confirmRevokeApproval ?? req.confirmRevokeApproval,
      ifMatch: edit?.ifMatch ?? req.ifMatch
    };

    // Normalize numeric path segments so YAML sequences are indexed by number, not string.
    const normalizedPath: Array<string | number> = prop.targetPath.map((seg) =>
      typeof seg === "string" && /^\d+$/.test(seg) ? Number(seg) : seg
    );

    const result = unwrapEdit(
      new SpecEditor(this.specPath).mutate((doc) => {
        if (prop.operation === "add_section") {
          let sectionsNode = doc.getIn(normalizedPath, true);
          if (!sectionsNode) {
            doc.setIn(normalizedPath, []);
            sectionsNode = doc.getIn(normalizedPath, true);
          }
          if (!isSeq(sectionsNode)) {
            throw new Error(`Target path '${normalizedPath.join(".")}' is not a list of sections`);
          }
          sectionsNode.add(doc.createNode(prop.patchValue));
        } else if (prop.operation === "modify_tokens") {
          for (const [k, v] of Object.entries(prop.patchValue)) {
            doc.setIn([...normalizedPath, k], v);
          }
        } else {
          doc.setIn(normalizedPath, prop.patchValue);
        }
      }, applyOptions)
    );

    return {
      success: true,
      appliedPath: normalizedPath.join("."),
      contentHash: result.contentHash ?? "",
      etag: result.etag,
      revokedApproval: result.revokedApproval
    };
  }

  private isCanonicalV1(specObj: Record<string, any>): boolean {
    return Boolean(specObj.specVersion || specObj.designSystem || Array.isArray(specObj.pages));
  }

  private pickCtaTargetPageId(specObj: Record<string, any>): string | undefined {
    const pages = Array.isArray(specObj.pages) ? specObj.pages : [];
    const contact = pages.find((p: any) => p?.id === "contact" || p?.path === "/contact");
    return (contact ?? pages[0])?.id;
  }

  private uniqueSectionId(specObj: Record<string, any>, pageSlug: string, baseId: string): string {
    const used = new Set<string>();
    const pages = Array.isArray(specObj.pages)
      ? specObj.pages
      : specObj.pages && typeof specObj.pages === "object"
        ? Object.values(specObj.pages)
        : [];
    for (const p of pages as any[]) {
      for (const s of Array.isArray(p?.sections) ? p.sections : []) {
        if (typeof s?.id === "string") used.add(s.id);
      }
    }
    const candidate = `${baseId}-${pageSlug.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`.replace(/^-|-$/g, "");
    if (!used.has(baseId)) return baseId;
    if (!used.has(candidate)) return candidate;
    let n = 2;
    while (used.has(`${baseId}-${n}`)) n++;
    return `${baseId}-${n}`;
  }

  private makeCanonicalPricingSection(specObj: Record<string, any>, pageSlug: string, targetPageId?: string) {
    const cta = (label: string) => (targetPageId ? { label, targetPageId } : { label, externalUrl: "https://example.com/contact" });
    return {
      id: this.uniqueSectionId(specObj, pageSlug, "pricing-tier"),
      componentType: "pricing-table",
      intent: "conversionAction",
      variant: "default",
      region: "main",
      emptyState: "renderStaticPropsOnly",
      props: {
        headline: "Simple, Transparent Pricing",
        subheadline: "Choose the plan that fits your team.",
        tiers: [
          {
            name: "Starter",
            price: "$49",
            period: "/mo",
            description: "Essential capabilities for small teams.",
            features: ["Up to 5 seats", "Email support"],
            cta: cta("Start with Starter")
          },
          {
            name: "Professional",
            price: "$129",
            period: "/mo",
            highlighted: true,
            description: "Expanded features for growing teams.",
            features: ["Unlimited seats", "Priority support", "Custom domain"],
            cta: cta("Choose Professional")
          },
          {
            name: "Enterprise",
            price: "Custom",
            description: "Dedicated governance and support.",
            features: ["Dedicated environment", "Custom agreements", "SSO"],
            cta: cta("Contact Sales")
          }
        ]
      }
    };
  }

  private makeCanonicalFaqSection(specObj: Record<string, any>, pageSlug: string) {
    return {
      id: this.uniqueSectionId(specObj, pageSlug, "faq-section"),
      componentType: "faq-accordion",
      intent: "educationalContent",
      variant: "default",
      region: "main",
      emptyState: "renderStaticPropsOnly",
      props: {
        headline: "Frequently Asked Questions",
        subheadline: "Answers to common questions before getting started.",
        items: [
          { question: "How does onboarding work?", answer: "Describe your onboarding steps and expected timeline." },
          { question: "What is included in support?", answer: "Outline your support channels and response times." }
        ]
      }
    };
  }

  private makeCanonicalSocialProofSection(specObj: Record<string, any>, pageSlug: string) {
    return {
      id: this.uniqueSectionId(specObj, pageSlug, "social-proof"),
      componentType: "trust-badges",
      intent: "socialProof",
      variant: "default",
      region: "main",
      emptyState: "renderStaticPropsOnly",
      props: {
        headline: "Trusted Results & Credentials",
        items: [
          { label: "Verified Customer Outcomes", category: "proof" },
          { label: "WCAG AA Accessible", category: "quality" }
        ]
      }
    };
  }

  private makeCanonicalContactSection(specObj: Record<string, any>, pageSlug: string, targetPageId?: string) {
    const firstFormId = Array.isArray(specObj.forms) && specObj.forms[0]?.id ? String(specObj.forms[0].id) : undefined;
    if (firstFormId) {
      return {
        id: this.uniqueSectionId(specObj, pageSlug, "lead-intake"),
        componentType: "form-section",
        intent: "leadCapture",
        variant: "default",
        region: "main",
        emptyState: "renderStaticPropsOnly",
        props: {
          headline: "Get in Touch",
          supportingCopy: "Tell us about your project and goals.",
          showContactChannels: true
        },
        dataBindings: {
          form: { source: "form", formId: firstFormId }
        }
      };
    }

    return {
      id: this.uniqueSectionId(specObj, pageSlug, "contact-cta"),
      componentType: "cta-banner",
      intent: "conversionAction",
      variant: "default",
      region: "beforeFooter",
      emptyState: "renderStaticPropsOnly",
      props: {
        headline: "Ready to talk?",
        subheadline: "Reach out to discuss scope, timeline, and next steps.",
        primaryCta: targetPageId ? { label: "Get in Touch", targetPageId } : { label: "Get in Touch", externalUrl: "https://example.com/contact" }
      }
    };
  }

  private createAddSectionProposal(
    doc: YAML.Document.Parsed,
    pageSlug: string,
    sectionObj: any,
    title: string,
    explanation: string
  ): CopilotChangeProposal {
    const targetPath: Array<string | number> = ["pages", pageSlug, "sections"];
    let existingSections = doc.getIn(targetPath);

    // Fallback when pages is an array (canonical SiteSpec v1)
    if (!existingSections) {
      const pagesNode = doc.getIn(["pages"]);
      const pagesArr = typeof (pagesNode as any)?.toJSON === "function" ? (pagesNode as any).toJSON() : pagesNode;
      if (Array.isArray(pagesArr)) {
        const pIndex = pagesArr.findIndex(
          (p: any) =>
            p.id === pageSlug ||
            p.slug === pageSlug ||
            p.path === pageSlug ||
            (pageSlug === "home" && (p.path === "/" || p.slug === "/" || p.id === "home" || p.slug === "home"))
        );
        const resolvedIdx = pIndex >= 0 ? pIndex : 0;
        if (pagesArr.length > 0) {
          targetPath.splice(0, targetPath.length, "pages", resolvedIdx, "sections");
          existingSections = doc.getIn(targetPath);
        }
      }
    }

    const beforeArr = existingSections ? ((existingSections as any).toJSON ? (existingSections as any).toJSON() : existingSections) : [];
    const beforeYaml = YAML.stringify(beforeArr);
    const afterArr = Array.isArray(beforeArr) ? [...beforeArr, sectionObj] : [sectionObj];
    const afterYaml = YAML.stringify(afterArr);

    const diffLines = this.calculateDiff(beforeYaml, afterYaml);

    return {
      proposalId: "prop_" + Date.now(),
      title,
      explanation,
      operation: "add_section",
      targetPath,
      patchValue: sectionObj,
      beforeYaml,
      afterYaml,
      diffLines
    };
  }

  private createTokenProposal(
    doc: YAML.Document.Parsed,
    tokens: any,
    title: string,
    explanation: string,
    canonical: boolean
  ): CopilotChangeProposal {
    const targetPath: Array<string | number> = canonical
      ? ["designSystem", "colors", "semantic", "light"]
      : ["design", "tokens", "colors"];
    const existingTokens = doc.getIn(targetPath);
    const beforeYaml = existingTokens ? YAML.stringify((existingTokens as any).toJSON ? (existingTokens as any).toJSON() : existingTokens) : "{}";
    const afterYaml = YAML.stringify(tokens);
    const diffLines = this.calculateDiff(beforeYaml, afterYaml);

    return {
      proposalId: "prop_" + Date.now(),
      title,
      explanation,
      operation: "modify_tokens",
      targetPath,
      patchValue: tokens,
      beforeYaml,
      afterYaml,
      diffLines
    };
  }

  public calculateDiff(beforeText: string, afterText: string): DiffLine[] {
    const beforeLines = beforeText.split("\n").filter((l) => l.trim() !== "");
    const afterLines = afterText.split("\n").filter((l) => l.trim() !== "");
    const diff: DiffLine[] = [];

    const beforeSet = new Set(beforeLines);
    const afterSet = new Set(afterLines);

    for (const line of beforeLines) {
      if (afterSet.has(line)) {
        diff.push({ type: "normal", content: "  " + line });
      } else {
        diff.push({ type: "remove", content: "- " + line });
      }
    }

    for (const line of afterLines) {
      if (!beforeSet.has(line)) {
        diff.push({ type: "add", content: "+ " + line });
      }
    }

    return diff;
  }
}
