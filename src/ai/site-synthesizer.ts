import * as fs from "node:fs";
import YAML from "yaml";
import type { LlmProvider } from "./llm-provider.js";
import { extractJsonObject } from "./stage-assistants.js";
import {
  assertClientContentReady,
  type ClientContentReadinessReport,
  type PageContentReadiness,
} from "../studio/client-content.js";
import { SECTION_CATALOG } from "../studio/section-catalog.js";

const CANONICAL_SECTION_TYPES = SECTION_CATALOG.map((c) => c.type);
const VALID_SECTION_TYPES = new Set<string>(CANONICAL_SECTION_TYPES);

export interface SynthesizedSection {
  id: string;
  componentType: string;
  variant?: string;
  props: Record<string, unknown>;
}

export interface SynthesizedPage {
  pageId: string;
  seoTitle?: string;
  seoDescription?: string;
  sections: SynthesizedSection[];
}

export interface SiteSynthesisResult {
  mode: "llm" | "deterministic";
  readiness: ClientContentReadinessReport;
  pages: SynthesizedPage[];
  warnings: string[];
}

export interface SynthesizeSiteOptions {
  specFile: string;
  provider?: LlmProvider;
  /** When true, writes the synthesized sections directly into sitespec.yaml. */
  apply?: boolean;
}

interface ParsedBlock {
  heading?: string;
  paragraphs: string[];
  bullets: string[];
}

function parseMarkdownBlocks(raw: string): ParsedBlock[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: ParsedBlock[] = [];
  let current: ParsedBlock = { paragraphs: [], bullets: [] };

  const flush = () => {
    if (current.heading || current.paragraphs.length > 0 || current.bullets.length > 0) {
      blocks.push(current);
      current = { paragraphs: [], bullets: [] };
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      flush();
      current.heading = headingMatch[1].trim();
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      current.bullets.push(bulletMatch[1].trim());
      continue;
    }

    current.paragraphs.push(trimmed);
  }
  flush();
  return blocks;
}

function slugifyId(prefix: string, index: number): string {
  return `${prefix.replace(/[^a-z0-9-]+/gi, "-").toLowerCase()}-sec-${index + 1}`;
}

/**
 * Deterministic, zero-hallucination mapper that turns client-supplied page content
 * into canonical SiteSpec sections while preserving every word of the client's copy.
 */
export function synthesizePageDeterministic(
  page: PageContentReadiness,
  siteName: string,
  targetPageId?: string
): SynthesizedPage {
  const blocks = parseMarkdownBlocks(page.rawContent);
  const sections: SynthesizedSection[] = [];
  const isHome = page.pagePath === "/" || page.pageId === "page-home";

  // 1. Hero section from the first block (or page title + opening paragraph)
  const first = blocks[0] ?? { paragraphs: [page.rawContent.trim()], bullets: [] };
  const heroHeadline = first.heading || page.pageTitle || siteName;
  const heroSubheadline =
    first.paragraphs[0] ||
    (blocks[1]?.paragraphs[0] ?? `Explore ${heroHeadline} at ${siteName}.`);

  const heroProps: Record<string, unknown> = {
    eyebrow: isHome ? siteName : page.pageTitle,
    headline: heroHeadline,
    subheadline: heroSubheadline,
  };
  if (targetPageId) {
    heroProps.primaryCta = {
      label: isHome ? "Get Started" : "Contact Us",
      targetPageId,
    };
  }
  sections.push({
    id: slugifyId(page.pageId, sections.length),
    componentType: "hero-banner",
    variant: isHome ? "centered" : "split",
    props: heroProps,
  });

  // If the first block had extra paragraphs or bullets, emit them as a follow-up section
  const firstExtraBullets = first.bullets;
  const firstExtraParagraphs = first.paragraphs.slice(1);
  if (firstExtraBullets.length >= 2) {
    sections.push({
      id: slugifyId(page.pageId, sections.length),
      componentType: "feature-grid",
      props: {
        heading: "Key Highlights",
        items: firstExtraBullets.slice(0, 6).map((b) => {
          const [titlePart, ...rest] = b.split(/:\s+|\s+-\s+/);
          return rest.length > 0
            ? { title: titlePart.trim(), description: rest.join(" - ").trim() }
            : { title: b.slice(0, 60), description: b };
        }),
      },
    });
  } else if (firstExtraParagraphs.length > 0) {
    sections.push({
      id: slugifyId(page.pageId, sections.length),
      componentType: "rich-text-block",
      props: {
        heading: page.pageTitle,
        body: firstExtraParagraphs.join("\n\n"),
      },
    });
  }

  // 2. Remaining blocks -> map to feature-grid, faq, split-content, or rich-text-block
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i];
    const heading = block.heading || `${page.pageTitle} Details`;

    // Detect FAQ-like block (heading contains FAQ/Questions or bullets contain '?')
    const looksLikeFaq =
      /\b(faq|questions|q&a)\b/i.test(heading) ||
      (block.bullets.length >= 2 && block.bullets.every((b) => b.includes("?")));

    if (looksLikeFaq && block.bullets.length > 0) {
      sections.push({
        id: slugifyId(page.pageId, sections.length),
        componentType: "faq-accordion",
        props: {
          heading,
          items: block.bullets.map((b) => {
            const qIdx = b.indexOf("?");
            if (qIdx !== -1 && qIdx < b.length - 1) {
              return {
                question: b.slice(0, qIdx + 1).trim(),
                answer: b.slice(qIdx + 1).replace(/^[\s:-]+/, "").trim() || b,
              };
            }
            return { question: b, answer: block.paragraphs[0] || b };
          }),
        },
      });
      continue;
    }

    if (block.bullets.length >= 2) {
      sections.push({
        id: slugifyId(page.pageId, sections.length),
        componentType: "feature-grid",
        props: {
          heading,
          intro: block.paragraphs[0] || undefined,
          items: block.bullets.slice(0, 6).map((b) => {
            const [titlePart, ...rest] = b.split(/:\s+|\s+-\s+/);
            return rest.length > 0
              ? { title: titlePart.trim(), description: rest.join(" - ").trim() }
              : { title: b.slice(0, 60), description: b };
          }),
        },
      });
      continue;
    }

    const bodyText = [...block.paragraphs, ...block.bullets].join("\n\n");
    if (bodyText.length <= 420 && sections.length % 2 === 1) {
      sections.push({
        id: slugifyId(page.pageId, sections.length),
        componentType: "split-content",
        props: {
          heading,
          body: bodyText,
        },
      });
    } else {
      sections.push({
        id: slugifyId(page.pageId, sections.length),
        componentType: "rich-text-block",
        props: {
          heading,
          body: bodyText,
        },
      });
    }
  }

  // 3. Closing CTA banner if there is a target page and no CTA banner yet
  if (targetPageId && !sections.some((s) => s.componentType === "cta-banner")) {
    sections.push({
      id: slugifyId(page.pageId, sections.length),
      componentType: "cta-banner",
      props: {
        heading: `Ready to work with ${siteName}?`,
        body: page.notes || heroSubheadline,
        primaryCta: {
          label: "Get in Touch",
          targetPageId,
        },
      },
    });
  }

  const seoDescription = heroSubheadline.slice(0, 155);
  return {
    pageId: page.pageId,
    seoTitle: isHome ? siteName : `${page.pageTitle} | ${siteName}`,
    seoDescription,
    sections,
  };
}

export const SITE_SYNTHESIS_SYSTEM_PROMPT = `You are a world-class web architect for SiteSpec.
Given a client's mandatory supplied page content, decompose the page into an engaging sequence of canonical SiteSpec sections.
Rules:
1. Use ONLY these componentType values: ${CANONICAL_SECTION_TYPES.join(", ")}.
2. Every headline, paragraph, bullet, stat, and quote MUST be grounded strictly in the client's supplied content. NEVER invent statistics, testimonials, or placeholder text.
3. Return ONLY a JSON object with shape:
{
  "seoTitle": "string",
  "seoDescription": "string",
  "sections": [
    { "componentType": "hero", "variant": "centered", "props": { "headline": "...", "subheadline": "..." } }
  ]
}`;

async function synthesizePageWithLlm(
  provider: LlmProvider,
  page: PageContentReadiness,
  siteName: string,
  targetPageId?: string
): Promise<{ page: SynthesizedPage; warnings: string[] }> {
  const warnings: string[] = [];
  const prompt = [
    `Site: ${siteName}`,
    `Page: ${page.pageTitle} (${page.pagePath})`,
    page.notes ? `Client notes: ${page.notes}` : "",
    "",
    "Client-supplied page content:",
    page.rawContent,
  ]
    .filter(Boolean)
    .join("\n");

  const res = await provider.complete({
    system: SITE_SYNTHESIS_SYSTEM_PROMPT,
    prompt,
    maxTokens: 2000,
  });

  const parsed = extractJsonObject(res.text);
  const rawSections = Array.isArray(parsed.sections) ? parsed.sections : [];
  const validSections: SynthesizedSection[] = [];

  for (const item of rawSections) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const componentType = typeof rec.componentType === "string" ? rec.componentType.trim() : "";
    if (!VALID_SECTION_TYPES.has(componentType)) {
      warnings.push(`Dropped unsupported section type "${componentType}" on page ${page.pageId}.`);
      continue;
    }
    const props =
      rec.props && typeof rec.props === "object" && !Array.isArray(rec.props)
        ? (rec.props as Record<string, unknown>)
        : {};
    validSections.push({
      id: slugifyId(page.pageId, validSections.length),
      componentType,
      variant: typeof rec.variant === "string" ? rec.variant : undefined,
      props,
    });
  }

  if (validSections.length === 0) {
    warnings.push(`LLM returned no valid sections for ${page.pageId}; fell back to deterministic mapper.`);
    return {
      page: synthesizePageDeterministic(page, siteName, targetPageId),
      warnings,
    };
  }

  return {
    page: {
      pageId: page.pageId,
      seoTitle: typeof parsed.seoTitle === "string" ? parsed.seoTitle : undefined,
      seoDescription: typeof parsed.seoDescription === "string" ? parsed.seoDescription : undefined,
      sections: validSections,
    },
    warnings,
  };
}

export async function synthesizeSiteFromClientContent(
  options: SynthesizeSiteOptions
): Promise<SiteSynthesisResult> {
  const rawYaml = fs.readFileSync(options.specFile, "utf-8");
  const spec = (YAML.parse(rawYaml) || {}) as Record<string, any>;
  const specPages: Array<Record<string, any>> = Array.isArray(spec.pages) ? spec.pages : [];
  const siteName = String(spec.site?.name || "SiteSpec Website");

  // Hard gate: client MUST supply real content for every page before SiteSpec goes to work.
  const readiness = assertClientContentReady(
    options.specFile,
    specPages.map((p) => ({
      id: String(p.id || ""),
      title: String(p.title || p.id || ""),
      path: typeof p.path === "string" ? p.path : undefined,
      slug: typeof p.slug === "string" ? p.slug : undefined,
    }))
  );

  // Pick a sensible default CTA target page (prefer contact/about/second page, fallback to home)
  const contactPage =
    specPages.find((p) => /contact|book|demo|start/i.test(String(p.id || p.path || ""))) ||
    specPages[specPages.length - 1] ||
    specPages[0];
  const defaultTargetPageId = contactPage ? String(contactPage.id) : undefined;

  const synthesizedPages: SynthesizedPage[] = [];
  const warnings: string[] = [];
  const mode: "llm" | "deterministic" = options.provider ? "llm" : "deterministic";

  for (const pageReadiness of readiness.pages) {
    if (options.provider) {
      try {
        const res = await synthesizePageWithLlm(
          options.provider,
          pageReadiness,
          siteName,
          defaultTargetPageId
        );
        synthesizedPages.push(res.page);
        warnings.push(...res.warnings);
      } catch (err) {
        warnings.push(
          `LLM synthesis failed for ${pageReadiness.pageId} (${(err as Error).message}); used deterministic mapper.`
        );
        synthesizedPages.push(
          synthesizePageDeterministic(pageReadiness, siteName, defaultTargetPageId)
        );
      }
    } else {
      synthesizedPages.push(
        synthesizePageDeterministic(pageReadiness, siteName, defaultTargetPageId)
      );
    }
  }

  if (options.apply) {
    const byId = new Map(synthesizedPages.map((p) => [p.pageId, p]));
    for (const page of specPages) {
      const synth = byId.get(String(page.id));
      if (!synth) continue;
      page.sections = synth.sections;
      if (synth.seoTitle || synth.seoDescription) {
        page.seo = {
          ...(page.seo || {}),
          ...(synth.seoTitle ? { title: synth.seoTitle } : {}),
          ...(synth.seoDescription ? { description: synth.seoDescription } : {}),
        };
      }
    }
    const tmpPath = `${options.specFile}.tmp`;
    fs.writeFileSync(tmpPath, YAML.stringify(spec), "utf-8");
    fs.renameSync(tmpPath, options.specFile);
  }

  return {
    mode,
    readiness,
    pages: synthesizedPages,
    warnings,
  };
}
