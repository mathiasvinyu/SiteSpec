import fs from "node:fs";
import path from "node:path";
import yaml from "yaml";
import { describe, expect, it } from "vitest";
import { computeContentHash } from "@sitespec/core";
import { VisualizationContext } from "@sitespec/visualization-core";
import { createDefaultValidationReport, detectAndLoadBlueprints } from "../src/loader.js";
import { evaluateGovernanceValidation } from "../src/governance/validator.js";
import { renderApprovalWorkflow, APPROVAL_SCRIPT } from "../src/governance/approval-workflow.js";
import { signApprovalManifest } from "../src/governance/manifest-signer.js";

type Doc = Record<string, any>;
const EXAMPLE = path.resolve(process.cwd(), "src/templates/professional-services.sitespec.yaml");
const load = (): Doc => structuredClone(yaml.parse(fs.readFileSync(EXAMPLE, "utf8")));
const rehash = (d: Doc): Doc => {
  d.metadata.contentHash = computeContentHash(d);
  return d;
};
const ctxFor = (siteSpec?: Doc): VisualizationContext => {
  const blueprints = siteSpec ? { siteSpec } : {};
  return { id: "t", blueprints, validationReport: createDefaultValidationReport(blueprints), activeView: "governance" };
};

describe("Governance reflects real validation and lifecycle state", () => {
  it("reports approved and ready for the valid, signed-off Veridian example", () => {
    const report = createDefaultValidationReport(detectAndLoadBlueprints(EXAMPLE));
    expect(report.blueprintStatus).toBe("approved");
    expect(report.overallValid).toBe(true);
    expect(report.readyForGeneration).toBe(true);
    expect(report.diagnostics.filter((d) => d.level === "error")).toEqual([]);
  });

  it("no longer treats a merely loaded spec as approved", () => {
    const draft = rehash(load());
    draft.metadata.status = "draft";
    delete draft.metadata.approval;
    rehash(draft);
    const report = createDefaultValidationReport({ siteSpec: draft });
    expect(report.blueprintStatus).toBe("draft");
    expect(report.readyForGeneration).toBe(false);

    // A document that is not a valid SiteSpec at all must not look approved either
    const junk = createDefaultValidationReport({ siteSpec: { pages: [{ id: "x" }], navigation: [], designSystem: {} } });
    expect(junk.blueprintStatus).toBe("draft");
    expect(junk.readyForGeneration).toBe(false);
    expect(junk.overallValid).toBe(false);
  });

  it("maps in_review to review", () => {
    const doc = load();
    doc.metadata.status = "in_review";
    delete doc.metadata.approval;
    rehash(doc);
    expect(createDefaultValidationReport({ siteSpec: doc }).blueprintStatus).toBe("review");
  });

  it("surfaces real validator errors and refuses to call an invalid spec approved", () => {
    const doc = load();
    doc.pages[0].templateId = "non-existent-template";
    rehash(doc);
    const report = createDefaultValidationReport({ siteSpec: doc });
    expect(doc.metadata.status).toBe("approved");
    expect(report.blueprintStatus).toBe("draft");
    expect(report.readyForGeneration).toBe(false);
    expect(report.diagnostics.some((d) => d.level === "error" && d.message.includes("VAL-REF-002"))).toBe(true);
    expect(report.completeness.siteSpec.complete).toBe(false);
  });

  it("is not ready when the stored content hash does not match the content", () => {
    const doc = load();
    doc.site.name = "Edited after approval"; // hash deliberately not refreshed
    const report = createDefaultValidationReport({ siteSpec: doc });
    expect(report.readyForGeneration).toBe(false);
    expect(report.diagnostics.some((d) => d.message.includes("contentHash"))).toBe(true);
  });

  it("applies the same rules through evaluateGovernanceValidation", () => {
    const bad = load();
    bad.pages[0].goalIds = ["no-goal"];
    rehash(bad);
    expect(evaluateGovernanceValidation({ siteSpec: bad }).readyForGeneration).toBe(false);
    expect(evaluateGovernanceValidation({ siteSpec: load() }).readyForGeneration).toBe(true);
  });
});

describe("Approval card", () => {
  it("shows passing automated checks and a recorded approval for the valid example", () => {
    const html = renderApprovalWorkflow(ctxFor(load()));
    expect(html).toContain('data-gates-pass="true"');
    expect(html).toContain("Elena Rostova");
    expect(html).toContain("0 error(s), 0 warning(s)");
    expect(html).toContain(`data-spec-hash="${computeContentHash(load()).replace("sha256:", "")}"`);
  });

  it("shows failing checks for a tampered spec", () => {
    const doc = load();
    doc.site.name = "Edited after approval";
    const html = renderApprovalWorkflow(ctxFor(doc));
    expect(html).toContain('data-gates-pass="false"');
    expect(html).toContain("✗");
    expect(html).toContain("Resolve the failing automated checks");
  });

  it("starts with every attestation unticked and the button disabled", () => {
    const html = renderApprovalWorkflow(ctxFor(load()));
    expect(html).not.toMatch(/<input[^>]*\bchecked\b/);
    expect(html.match(/type="checkbox"/g)).toHaveLength(4);
    expect(html).toMatch(/<button data-approve disabled/);
  });

  it("says plainly that the manifest is a record, not a cryptographic signature", () => {
    expect(renderApprovalWorkflow(ctxFor(load()))).toContain("not a cryptographic signature");
  });

  it("has nothing to approve without a spec", () => {
    const html = renderApprovalWorkflow(ctxFor());
    expect(html).toContain("nothing to approve");
    expect(html).not.toContain("data-approve");
  });
});

describe("Approval card browser logic", () => {
  const load_ = () => new Function(`${APPROVAL_SCRIPT}; return { isReady, buildManifest };`)() as {
    isReady: (s: any) => boolean;
    buildManifest: (s: any) => any;
  };
  const base = { gatesPass: true, reviewer: "Alex Reviewer", notes: "", attestations: [true, true, true, true] };

  it("is ready only with passing gates, a reviewer name and every attestation", () => {
    const { isReady } = load_();
    expect(isReady(base)).toBe(true);
    expect(isReady({ ...base, gatesPass: false })).toBe(false);
    expect(isReady({ ...base, reviewer: "   " })).toBe(false);
    expect(isReady({ ...base, attestations: [true, true, false, true] })).toBe(false);
    expect(isReady({ ...base, attestations: [] })).toBe(false);
  });

  it("builds a manifest bound to the hash, with the checklist and gate results", () => {
    const { buildManifest } = load_();
    const m = buildManifest({
      ...base,
      specHash: "ab".repeat(32),
      now: "2026-11-27T10:00:00.000Z",
      checklist: { "architecture-reviewed": true },
      gates: { specValidates: true, contentHashMatches: true },
      reviewer: "  Alex Reviewer ",
      notes: "  "
    });
    expect(JSON.parse(JSON.stringify(m))).toEqual({
      manifestVersion: "1.0.0",
      specHash: "ab".repeat(32),
      approvedAt: "2026-11-27T10:00:00.000Z",
      approver: "Alex Reviewer",
      signedChecklist: { "architecture-reviewed": true },
      automatedGates: { specValidates: true, contentHashMatches: true }
    });
  });

  it("wires the DOM: the button enables only when ready and downloads the manifest", () => {
    type Handler = () => void;
    const mk = (extra: Record<string, unknown> = {}) => {
      const handlers: Record<string, Handler[]> = {};
      return { handlers, addEventListener: (e: string, h: Handler) => (handlers[e] ||= []).push(h), ...extra } as any;
    };
    const boxes = ["architecture-reviewed", "content-model-reviewed", "design-tokens-reviewed", "traceability-reviewed"].map((k) =>
      mk({ checked: false, getAttribute: () => k })
    );
    const button = mk({ disabled: true });
    const reviewer = mk({ value: "" });
    const notes = mk({ value: "ok" });
    const attrs: Record<string, string> = {
      "data-gates": JSON.stringify({ specValidates: true, contentHashMatches: true }),
      "data-gates-pass": "true",
      "data-spec-hash": "cd".repeat(32)
    };
    const root = {
      getAttribute: (k: string) => attrs[k],
      querySelector: (sel: string) => ({ "[data-approve]": button, "[data-reviewer]": reviewer, "[data-notes]": notes } as any)[sel],
      querySelectorAll: () => boxes
    };
    const downloads: Array<{ name: string; href: string }> = [];
    const blobs: string[] = [];
    const document = {
      getElementById: () => root,
      createElement: () => ({ click() { downloads.push({ name: (this as any).download, href: (this as any).href }); } })
    };
    class FakeBlob { constructor(parts: string[]) { blobs.push(parts.join("")); } }
    const URL_ = { createObjectURL: () => "blob:fake", revokeObjectURL: () => {} };

    new Function("document", "Blob", "URL", APPROVAL_SCRIPT)(document, FakeBlob, URL_);
    expect(button.disabled).toBe(true);

    boxes.forEach((b) => { b.checked = true; b.handlers.change.forEach((h: Handler) => h()); });
    expect(button.disabled).toBe(true); // still no reviewer
    reviewer.value = "Alex Reviewer";
    reviewer.handlers.input.forEach((h: Handler) => h());
    expect(button.disabled).toBe(false);

    button.handlers.click.forEach((h: Handler) => h());
    expect(downloads).toHaveLength(1);
    expect(downloads[0].name).toBe("approval-manifest-cdcdcdcd.json");
    const manifest = JSON.parse(blobs[0]);
    expect(manifest.specHash).toBe("cd".repeat(32));
    expect(manifest.approver).toBe("Alex Reviewer");
    expect(manifest.signedChecklist["traceability-reviewed"]).toBe(true);

    boxes[0].checked = false;
    boxes[0].handlers.change.forEach((h: Handler) => h());
    expect(button.disabled).toBe(true);
  });
});

describe("signApprovalManifest", () => {
  it("binds to the canonical hash regardless of key order", () => {
    const a = signApprovalManifest({ a: 1, b: { c: 2, d: 3 } }, "A", {});
    const b = signApprovalManifest({ b: { d: 3, c: 2 }, a: 1 }, "A", {});
    expect(a.specHash).toBe(b.specHash);
    expect(a.specHash).toBe(computeContentHash({ a: 1, b: { c: 2, d: 3 } }).replace("sha256:", ""));
  });

  it("ignores volatile metadata, and detects real content changes", () => {
    const doc = load();
    const base = signApprovalManifest(doc, "A", {}).specHash;
    const later = structuredClone(doc);
    later.metadata.updatedAt = "2031-01-01T00:00:00Z";
    expect(signApprovalManifest(later, "A", {}).specHash).toBe(base);
    later.site.name = "Changed";
    expect(signApprovalManifest(later, "A", {}).specHash).not.toBe(base);
  });

  it("records automated gate results when given", () => {
    expect(signApprovalManifest({ x: 1 }, "A", { k: true }, "n", { specValidates: true }).automatedGates).toEqual({ specValidates: true });
  });
});
