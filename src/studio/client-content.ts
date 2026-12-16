import * as fs from "node:fs";
import * as path from "node:path";

export const CLIENT_CONTENT_FILENAME = "client-content.json";
export const MIN_CLIENT_CONTENT_CHARS = 40;

const PLACEHOLDER_PATTERNS = [
  /\blorem\s+ipsum\b/i,
  /\bTODO\b/,
  /\bTBD\b/,
  /\bplaceholder\b/i,
  /\[insert\s+[^\]]+\]/i,
];

export interface ClientPageContent {
  pageId: string;
  rawContent: string;
  notes?: string;
  updatedAt: string;
}

export interface ClientContentStore {
  version: 1;
  pages: Record<string, ClientPageContent>;
}

export type PageContentStatusKind = "ready" | "missing" | "too_short" | "placeholder";

export interface PageContentReadiness {
  pageId: string;
  pageTitle: string;
  pagePath: string;
  status: PageContentStatusKind;
  charCount: number;
  wordCount: number;
  message: string;
  rawContent: string;
  notes: string;
  updatedAt: string | null;
}

export interface ClientContentReadinessReport {
  allReady: boolean;
  readyCount: number;
  totalPages: number;
  missingPageIds: string[];
  pages: PageContentReadiness[];
}

export class ClientContentRequiredError extends Error {
  readonly code = "CLIENT_CONTENT_REQUIRED";
  readonly report: ClientContentReadinessReport;

  constructor(report: ClientContentReadinessReport) {
    const missingNames = report.pages
      .filter((p) => p.status !== "ready")
      .map((p) => `${p.pageTitle} (${p.status})`)
      .join(", ");
    super(
      `Client-supplied content is required for all pages before SiteSpec can generate the website. Incomplete pages: ${missingNames || "none"}.`
    );
    this.name = "ClientContentRequiredError";
    this.report = report;
  }
}

export function clientContentPathForSpec(specFile: string): string {
  return path.join(path.dirname(specFile), CLIENT_CONTENT_FILENAME);
}

export function loadClientContent(specFile: string): ClientContentStore {
  const filePath = clientContentPathForSpec(specFile);
  if (!fs.existsSync(filePath)) {
    return { version: 1, pages: {} };
  }
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw) as Partial<ClientContentStore>;
    const pages: Record<string, ClientPageContent> = {};
    if (parsed && typeof parsed.pages === "object" && parsed.pages !== null) {
      for (const [pageId, entry] of Object.entries(parsed.pages)) {
        if (entry && typeof entry.rawContent === "string") {
          pages[pageId] = {
            pageId,
            rawContent: entry.rawContent,
            notes: typeof entry.notes === "string" ? entry.notes : undefined,
            updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : new Date().toISOString(),
          };
        }
      }
    }
    return { version: 1, pages };
  } catch {
    return { version: 1, pages: {} };
  }
}

export function saveClientContent(specFile: string, store: ClientContentStore): void {
  const filePath = clientContentPathForSpec(specFile);
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2) + "\n", "utf-8");
  fs.renameSync(tmpPath, filePath);
}

export function upsertClientPageContent(
  specFile: string,
  pageId: string,
  rawContent: string,
  notes?: string
): ClientContentStore {
  const trimmedId = pageId.trim();
  if (!trimmedId) {
    throw new Error("pageId is required.");
  }
  const store = loadClientContent(specFile);
  const cleaned = rawContent.replace(/\r\n/g, "\n");
  if (!cleaned.trim() && !(notes && notes.trim())) {
    delete store.pages[trimmedId];
  } else {
    store.pages[trimmedId] = {
      pageId: trimmedId,
      rawContent: cleaned,
      notes: notes?.trim() ? notes.trim() : undefined,
      updatedAt: new Date().toISOString(),
    };
  }
  saveClientContent(specFile, store);
  return store;
}

export function evaluatePageContent(rawContent: string): {
  status: PageContentStatusKind;
  charCount: number;
  wordCount: number;
  message: string;
} {
  const trimmed = rawContent.trim();
  const charCount = trimmed.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  if (charCount === 0) {
    return {
      status: "missing",
      charCount: 0,
      wordCount: 0,
      message: "No client content supplied yet.",
    };
  }
  if (charCount < MIN_CLIENT_CONTENT_CHARS) {
    return {
      status: "too_short",
      charCount,
      wordCount,
      message: `Supply at least ${MIN_CLIENT_CONTENT_CHARS} characters of real page content (${charCount}/${MIN_CLIENT_CONTENT_CHARS}).`,
    };
  }
  for (const pattern of PLACEHOLDER_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        status: "placeholder",
        charCount,
        wordCount,
        message: "Remove placeholder text (TODO, TBD, Lorem ipsum) and supply real client content.",
      };
    }
  }
  return {
    status: "ready",
    charCount,
    wordCount,
    message: `Ready (${wordCount} words).`,
  };
}

export interface SpecPageSummary {
  id: string;
  title?: string;
  path?: string;
  slug?: string;
}

export function evaluateClientContentReadiness(
  specPages: SpecPageSummary[],
  store: ClientContentStore
): ClientContentReadinessReport {
  const pages: PageContentReadiness[] = specPages.map((p) => {
    const entry = store.pages[p.id];
    const rawContent = entry?.rawContent ?? "";
    const notes = entry?.notes ?? "";
    const evalResult = evaluatePageContent(rawContent);
    return {
      pageId: p.id,
      pageTitle: p.title || p.id,
      pagePath: p.path || p.slug || "/",
      status: evalResult.status,
      charCount: evalResult.charCount,
      wordCount: evalResult.wordCount,
      message: evalResult.message,
      rawContent,
      notes,
      updatedAt: entry?.updatedAt ?? null,
    };
  });

  const readyCount = pages.filter((p) => p.status === "ready").length;
  const missingPageIds = pages.filter((p) => p.status !== "ready").map((p) => p.pageId);
  return {
    allReady: pages.length > 0 && readyCount === pages.length,
    readyCount,
    totalPages: pages.length,
    missingPageIds,
    pages,
  };
}

export function assertClientContentReady(
  specFile: string,
  specPages: SpecPageSummary[]
): ClientContentReadinessReport {
  const store = loadClientContent(specFile);
  const report = evaluateClientContentReadiness(specPages, store);
  if (!report.allReady) {
    throw new ClientContentRequiredError(report);
  }
  return report;
}
