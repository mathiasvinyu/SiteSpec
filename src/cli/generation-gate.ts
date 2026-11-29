import { parseSiteSpec } from "../canonical/serializer.js";
import { validateSiteSpec } from "../validator/index.js";

export interface GenerationGateOptions {
  /**
   * A draft build is a preview: it skips the approval, content-hash and placeholder checks.
   * Without it, only a valid, approved, hash-verified spec with no TODO placeholders may be generated.
   */
  draft?: boolean;
  /** Treat validator warnings (for example unserved audiences or uncited findings) as blockers. */
  strictWarnings?: boolean;
}

export interface GenerationGateResult {
  ok: boolean;
  draft: boolean;
  /** Reasons generation was refused. Empty when ok. */
  blockers: string[];
  /** Non-blocking things the person should know, including the draft banner. */
  notices: string[];
  warningCount: number;
  /** JSON-path style locations of strings that still contain a TODO placeholder. */
  todoPaths: string[];
}

const PLACEHOLDER = /(^|\W)TODO\b/;

/** Collects the path of every string value that still holds a TODO placeholder. */
export function findPlaceholders(node: unknown, path = "$", out: string[] = []): string[] {
  if (typeof node === "string") {
    if (PLACEHOLDER.test(node)) out.push(path);
  } else if (Array.isArray(node)) {
    node.forEach((item, i) => findPlaceholders(item, `${path}[${i}]`, out));
  } else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      findPlaceholders(value, `${path}.${key}`, out);
    }
  }
  return out;
}

function summarisePaths(paths: string[], limit = 5): string {
  const shown = paths.slice(0, limit).map((p) => `    ${p}`).join("\n");
  return paths.length > limit ? `${shown}\n    ... and ${paths.length - limit} more` : shown;
}

/**
 * Decides whether a specification may be compiled into a site.
 *
 * Approved build (default): valid, content hash verified, approved with sign-off, no TODO placeholders.
 * Draft build (`draft: true`): must still parse and be free of validation errors, nothing else is required.
 */
export function evaluateGenerationGate(rawSpec: string, options: GenerationGateOptions = {}): GenerationGateResult {
  const draft = options.draft === true;
  const blockers: string[] = [];
  const notices: string[] = [];

  const validation = validateSiteSpec(rawSpec, { verifyContentHash: !draft });

  for (const err of validation.errors) {
    blockers.push(`[${err.code}] ${err.path}: ${err.message}`);
  }

  if (options.strictWarnings) {
    for (const warn of validation.warnings) {
      blockers.push(`[${warn.code}] ${warn.path}: ${warn.message} (--strict-warnings)`);
    }
  }

  let todoPaths: string[] = [];
  if (validation.errors.length === 0) {
    todoPaths = findPlaceholders(parseSiteSpec(rawSpec));
  }

  if (!draft && validation.errors.length === 0) {
    if (!validation.readyForGeneration) {
      blockers.push(
        "The specification is not approved. Set metadata.status to \"approved\" with metadata.approval " +
          "(approvedBy, approvedAt), then run `sitespec hash <file> --write`. " +
          "Use --draft to build a preview from an unapproved spec."
      );
    }
    if (todoPaths.length > 0) {
      blockers.push(
        `${todoPaths.length} unresolved TODO placeholder(s) would ship in the site:\n${summarisePaths(todoPaths)}\n` +
          "    Replace them, or use --draft to build a preview."
      );
    }
  }

  if (draft) {
    notices.push("DRAFT BUILD: this spec is not approved or hash-verified. Use it for preview only, never publish it.");
    if (todoPaths.length > 0) {
      notices.push(`${todoPaths.length} TODO placeholder(s) remain and will appear in the generated site.`);
    }
  }

  return {
    ok: blockers.length === 0,
    draft,
    blockers,
    notices,
    warningCount: validation.warnings.length,
    todoPaths
  };
}

/** Formats a refusal for the terminal. */
export function formatGateRefusal(result: GenerationGateResult): string {
  const lines = ["Refusing to generate: the specification did not pass the generation gate.", ""];
  result.blockers.forEach((b, i) => lines.push(`  ${i + 1}. ${b}`));
  return lines.join("\n");
}
