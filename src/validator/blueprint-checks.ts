import { SiteSpecV1, ValidationDiagnostic } from "../types/sitespec.js";

function ref(
  diagnostics: ValidationDiagnostic[],
  path: string,
  message: string,
  suggestion?: string
): void {
  diagnostics.push({ code: "VAL-REF-002", stage: "VAL-REF", severity: "error", path, message, suggestion });
}

function duplicates(
  diagnostics: ValidationDiagnostic[],
  items: Array<{ id: string }>,
  collectionPath: string,
  entity: string
): Set<string> {
  const seen = new Set<string>();
  items.forEach((item, idx) => {
    if (seen.has(item.id)) {
      diagnostics.push({
        code: "VAL-REF-001",
        stage: "VAL-REF",
        severity: "error",
        path: `${collectionPath}[${idx}].id`,
        message: `Duplicate ${entity} id '${item.id}' detected`
      });
    }
    seen.add(item.id);
  });
  return seen;
}

/** Stage 2: referential integrity for research, page traceability and migration. */
export function runBlueprintReferentialChecks(spec: SiteSpecV1): ValidationDiagnostic[] {
  const d: ValidationDiagnostic[] = [];
  const audienceIds = new Set(spec.site.audiences.map((a) => a.id));
  const goalIds = new Set(spec.site.goals.map((g) => g.id));
  const pageIds = new Set(spec.pages.map((p) => p.id));

  let sourceIds = new Set<string>();
  let findingIds = new Set<string>();

  if (spec.research) {
    sourceIds = duplicates(d, spec.research.sources, "$.research.sources", "research source");
    findingIds = duplicates(d, spec.research.findings, "$.research.findings", "research finding");
    spec.research.findings.forEach((f, i) => {
      f.sourceIds.forEach((sid, j) => {
        if (!sourceIds.has(sid)) {
          ref(d, `$.research.findings[${i}].sourceIds[${j}]`, `Finding '${f.id}' cites unknown research source '${sid}'`, "Add the source under research.sources or fix the id");
        }
      });
      (f.audienceIds ?? []).forEach((aid, j) => {
        if (!audienceIds.has(aid)) {
          ref(d, `$.research.findings[${i}].audienceIds[${j}]`, `Finding '${f.id}' references unknown audience '${aid}'`);
        }
      });
    });
  }

  spec.pages.forEach((page, i) => {
    (page.audienceIds ?? []).forEach((aid, j) => {
      if (!audienceIds.has(aid)) {
        ref(d, `$.pages[${i}].audienceIds[${j}]`, `Page '${page.id}' references unknown audience '${aid}'`, "Use an id from site.audiences");
      }
    });
    (page.goalIds ?? []).forEach((gid, j) => {
      if (!goalIds.has(gid)) {
        ref(d, `$.pages[${i}].goalIds[${j}]`, `Page '${page.id}' references unknown goal '${gid}'`, "Use an id from site.goals");
      }
    });
    (page.evidenceIds ?? []).forEach((eid, j) => {
      if (!findingIds.has(eid)) {
        ref(
          d,
          `$.pages[${i}].evidenceIds[${j}]`,
          spec.research
            ? `Page '${page.id}' cites unknown research finding '${eid}'`
            : `Page '${page.id}' cites research finding '${eid}' but the spec has no research section`,
          "Add the finding under research.findings"
        );
      }
    });
  });

  if (spec.urlMigration) {
    duplicates(d, spec.urlMigration.urlMap, "$.urlMigration.urlMap", "migration entry");
    const seenPaths = new Set<string>();
    spec.urlMigration.urlMap.forEach((entry, i) => {
      const norm = entry.legacyPath.length > 1 ? entry.legacyPath.replace(/\/+$/, "").toLowerCase() : entry.legacyPath;
      if (seenPaths.has(norm)) {
        d.push({
          code: "VAL-REF-001",
          stage: "VAL-REF",
          severity: "error",
          path: `$.urlMigration.urlMap[${i}].legacyPath`,
          message: `Legacy path '${entry.legacyPath}' is mapped more than once`
        });
      }
      seenPaths.add(norm);
      const needsTarget = entry.action === "redirect" || entry.action === "merge";
      if (needsTarget && !entry.targetPageId) {
        ref(d, `$.urlMigration.urlMap[${i}].targetPageId`, `Migration entry '${entry.id}' uses '${entry.action}' and requires a targetPageId`);
      }
      if (entry.targetPageId && !pageIds.has(entry.targetPageId)) {
        ref(d, `$.urlMigration.urlMap[${i}].targetPageId`, `Migration entry '${entry.id}' targets unknown page '${entry.targetPageId}'`);
      }
    });
  }

  return d;
}

function normalise(p: string): string {
  return p.length > 1 ? p.replace(/\/+$/, "").toLowerCase() : p;
}

/**
 * Stage 3: traceability warnings. Opt-in: only active once at least one page
 * declares audienceIds, so legacy specs are not flooded with warnings.
 */
export function runBlueprintConsistencyChecks(spec: SiteSpecV1): ValidationDiagnostic[] {
  const d: ValidationDiagnostic[] = [];
  const warn = (code: string, path: string, message: string, suggestion?: string) =>
    d.push({ code, stage: "VAL-CON", severity: "warning", path, message, suggestion });

  const traceabilityInUse = spec.pages.some((p) => (p.audienceIds ?? []).length > 0);
  if (traceabilityInUse) {
    const served = new Set<string>();
    spec.pages.forEach((p) => (p.audienceIds ?? []).forEach((a) => served.add(a)));

    spec.pages.forEach((page, i) => {
      if (page.kind === "system") return;
      if ((page.audienceIds ?? []).length === 0) {
        warn(
          "VAL-CON-008",
          `$.pages[${i}].audienceIds`,
          `Page '${page.id}' does not declare which audience it serves`,
          "Add audienceIds, or mark the page kind as 'system' if it serves no audience"
        );
      }
    });

    spec.site.audiences.forEach((a, i) => {
      if (!served.has(a.id)) {
        warn("VAL-CON-009", `$.site.audiences[${i}]`, `Audience '${a.id}' is not served by any page`, "Map at least one page to this audience or remove it");
      }
    });
  }

  if (spec.research && spec.pages.some((p) => (p.evidenceIds ?? []).length > 0)) {
    const cited = new Set<string>();
    spec.pages.forEach((p) => (p.evidenceIds ?? []).forEach((e) => cited.add(e)));
    spec.research.findings.forEach((f, i) => {
      if (!cited.has(f.id)) {
        warn("VAL-CON-011", `$.research.findings[${i}]`, `Finding '${f.id}' does not inform any page`, "Cite it from a page's evidenceIds or drop it");
      }
    });
  }

  if (spec.urlMigration) {
    const live = new Map(spec.pages.filter((p) => !p.path.includes("{")).map((p) => [normalise(p.path), p.id]));
    spec.urlMigration.urlMap.forEach((entry, i) => {
      const hit = live.get(normalise(entry.legacyPath));
      if (hit && entry.action !== "keep") {
        warn(
          "VAL-CON-010",
          `$.urlMigration.urlMap[${i}].legacyPath`,
          `Legacy path '${entry.legacyPath}' is still served by page '${hit}' but is marked '${entry.action}'`,
          "Use action 'keep' or change the page path"
        );
      }
    });
  }

  return d;
}
