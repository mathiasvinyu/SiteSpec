import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import {
  CopilotMessage,
  CopilotChangeProposal,
  DiffLine,
  CopilotChatRequest,
  CopilotApplyRequest,
  CopilotApplyResponse
} from "./types.js";
import { NodeMutator } from "./node-mutator.js";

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
    const specObj = doc.toJSON() || {};

    let proposal: CopilotChangeProposal | undefined;
    let assistantText = "";
    let quickActions: string[] = [];

    // Pattern Recognition for Common Architectural Modifications
    if (promptLower.includes("pricing") || promptLower.includes("cost") || promptLower.includes("tier")) {
      const sectionValue = {
        id: "pricing-tier",
        type: "PricingTable",
        variant: "card-highlight-tier",
        content: {
          title: "Simple, Transparent Pricing",
          subtitle: "Choose the plan that fits your growth trajectory.",
          tiers: [
            { name: "Starter", price: "$49/mo", description: "Essential capabilities for small teams.", features: ["Up to 5 seats", "Community Support", "Basic Analytics"] },
            { name: "Professional", price: "$129/mo", featured: true, description: "Advanced automation for scaling operations.", features: ["Unlimited seats", "24/7 Dedicated Support", "Custom Domain", "Full Audit Logs"] },
            { name: "Enterprise", price: "Custom", description: "Enterprise-grade governance and SLAs.", features: ["Dedicated VPC", "Custom Contracts", "Single Sign-On (SAML)", "99.99% Uptime SLA"] }
          ]
        }
      };

      proposal = this.createAddSectionProposal(doc, pageSlug, sectionValue, "Add 3-Tier Pricing Table", "Appends standard responsive PricingTable to the page sections.");
      assistantText = "I have synthesized a standard 3-tier Pricing Table with Starter, Professional, and Enterprise plans, complete with feature checklists.";
      quickActions = ["Switch to annual billing discount", "Add comparison matrix", "Highlight the Professional tier"];
    } else if (promptLower.includes("faq") || promptLower.includes("question") || promptLower.includes("accordion")) {
      const sectionValue = {
        id: "faq-section",
        type: "FAQ",
        variant: "accordion-clean",
        content: {
          title: "Frequently Asked Questions",
          subtitle: "Everything you need to know about our platform and specifications.",
          items: [
            { question: "How does SiteSpec ensure zero code drift?", answer: "SiteSpec compiles websites directly from the canonical specification (sitespec.yaml), making the spec the single source of truth." },
            { question: "Can I connect my headless CMS?", answer: "Yes, SiteSpec supports bidirectional synchronization with Payload CMS v3, WordPress ACF, and Sanity." },
            { question: "Is accessibility guaranteed?", answer: "All generated components are audited against WCAG AA color contrast standards automatically." }
          ]
        }
      };

      proposal = this.createAddSectionProposal(doc, pageSlug, sectionValue, "Add FAQ Accordion Section", "Inserts FAQ accordion section into page sections.");
      assistantText = "I've generated a clean FAQ accordion section with questions regarding specification purity, CMS sync, and accessibility.";
      quickActions = ["Change to two-column layout", "Add contact support link", "Add search bar"];
    } else if (promptLower.includes("testimonial") || promptLower.includes("review") || promptLower.includes("social proof")) {
      const sectionValue = {
        id: "testimonials-grid",
        type: "Testimonials",
        variant: "card-highlight",
        content: {
          title: "Trusted by Industry Leaders",
          subtitle: "See how engineering teams accelerate delivery with SiteSpec.",
          testimonials: [
            { quote: "SiteSpec eliminated drift between design and production code entirely.", author: "Alex Rivera", role: "VP of Engineering", company: "CloudScale" },
            { quote: "Generating both Astro and Payload CMS from one spec saved our agency hundreds of hours.", author: "Elena Rostova", role: "Technical Director", company: "Apex Digital" }
          ]
        }
      };

      proposal = this.createAddSectionProposal(doc, pageSlug, sectionValue, "Add Testimonials Section", "Inserts Testimonials social proof section into page sections.");
      assistantText = "I have synthesized a Testimonials section showcasing customer reviews and company logos.";
      quickActions = ["Convert to 3D motion carousel", "Add customer star ratings", "Add case study links"];
    } else if (promptLower.includes("contact") || promptLower.includes("form") || promptLower.includes("lead")) {
      const sectionValue = {
        id: "lead-intake",
        type: "ContactForm",
        variant: "split-info-card",
        content: {
          title: "Get in Touch",
          subtitle: "Our solutions architects are ready to help you plan your architecture.",
          fields: ["name", "email", "company", "message"],
          submitLabel: "Schedule Architecture Review"
        }
      };

      proposal = this.createAddSectionProposal(doc, pageSlug, sectionValue, "Add Contact / Lead Form", "Appends ContactForm section to the page sections.");
      assistantText = "I've added a ContactForm component with lead intake fields and a call-to-action button.";
      quickActions = ["Add multi-step project estimator", "Add office location map", "Make background dark"];
    } else if (promptLower.includes("dark") || promptLower.includes("palette") || promptLower.includes("theme")) {
      const tokenValue = {
        bgPrimary: "#0a0f1d",
        bgSecondary: "#111827",
        textPrimary: "#f9fafb",
        textSecondary: "#9ca3af",
        accent: "#6366f1"
      };

      proposal = this.createTokenProposal(doc, tokenValue, "Apply High-Contrast Dark Palette", "Updates design system tokens for dark mode theme.");
      assistantText = "I've generated a high-contrast modern dark palette with deep slate backgrounds and an indigo accent.";
      quickActions = ["Switch to emerald accent", "Adjust typography contrast", "Revert to light palette"];
    } else {
      // Generic Refinement fallback
      assistantText = `I understand you want to "${rawPrompt}". I can help you add sections, switch color palettes, reorder layouts, or customize copy. Select one of the quick actions below to proceed:`;
      quickActions = ["Add 3-Tier Pricing Table", "Add FAQ Section", "Add Testimonials Section", "Apply Dark Palette", "Add Contact Form"];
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

  public applyProposal(req: CopilotApplyRequest): CopilotApplyResponse {
    const mutator = new NodeMutator(this.workspaceDir);
    const { doc } = mutator.getRawDocument();
    const prop = req.proposal;

    if (prop.operation === "add_section") {
      let sectionsNode = doc.getIn(prop.targetPath);
      if (!sectionsNode) {
        doc.setIn(prop.targetPath, []);
        sectionsNode = doc.getIn(prop.targetPath);
      }
      (sectionsNode as any).items.push(prop.patchValue);
    } else if (prop.operation === "modify_tokens") {
      for (const [k, v] of Object.entries(prop.patchValue)) {
        doc.setIn([...prop.targetPath, k], v);
      }
    } else {
      doc.setIn(prop.targetPath, prop.patchValue);
    }

    const serialized = doc.toString();
    fs.writeFileSync(this.specPath, serialized, "utf8");

    return {
      success: true,
      appliedPath: prop.targetPath.join("."),
      contentHash: "hash_" + Date.now()
    };
  }

  private createAddSectionProposal(
    doc: YAML.Document.Parsed,
    pageSlug: string,
    sectionObj: any,
    title: string,
    explanation: string
  ): CopilotChangeProposal {
    const targetPath = ["pages", pageSlug, "sections"];
    let existingSections = doc.getIn(targetPath);

    // Fallback if pages is array
    if (!existingSections) {
      const pagesNode = doc.getIn(["pages"]);
      const pagesArr = typeof (pagesNode as any)?.toJSON === "function" ? (pagesNode as any).toJSON() : pagesNode;
      if (Array.isArray(pagesArr)) {
        const pIndex = pagesArr.findIndex((p: any) => p.slug === pageSlug || (pageSlug === "home" && (p.slug === "/" || p.slug === "home")));
        if (pIndex >= 0) {
          targetPath.splice(0, targetPath.length, "pages", String(pIndex), "sections");
          existingSections = doc.getIn(targetPath);
        }
      }
    }

    const beforeYaml = existingSections ? YAML.stringify((existingSections as any).toJSON ? (existingSections as any).toJSON() : existingSections) : "[]";
    const afterArr = existingSections ? [...((existingSections as any).toJSON ? (existingSections as any).toJSON() : existingSections), sectionObj] : [sectionObj];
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
    explanation: string
  ): CopilotChangeProposal {
    const targetPath = ["design", "tokens", "colors"];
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
    const beforeLines = beforeText.split("\n").filter(l => l.trim() !== "");
    const afterLines = afterText.split("\n").filter(l => l.trim() !== "");
    const diff: DiffLine[] = [];

    const beforeSet = new Set(beforeLines);
    const afterSet = new Set(afterLines);

    // Output normal or removed lines
    for (const line of beforeLines) {
      if (afterSet.has(line)) {
        diff.push({ type: "normal", content: "  " + line });
      } else {
        diff.push({ type: "remove", content: "- " + line });
      }
    }

    // Output added lines
    for (const line of afterLines) {
      if (!beforeSet.has(line)) {
        diff.push({ type: "add", content: "+ " + line });
      }
    }

    return diff;
  }
}
