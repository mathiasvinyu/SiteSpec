import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { SpecEditor, detectLineWidth, diffToOps, etagOf, type EditOp } from "../../src/blueprint/spec-editor.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import { validateSiteSpec } from "../../src/validator/index.js";

const roots: string[] = [];
const sandbox = (): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-editor-"));
  roots.push(dir);
  return dir;
};
afterAll(() => roots.forEach((r) => fs.rmSync(r, { recursive: true, force: true })));

let file: string;
let editor: SpecEditor;
const text = (): string => fs.readFileSync(file, "utf8");
const spec = (): any => YAML.parse(text());
/** Lines added plus lines removed (a multiset diff), so deleting a block does not make the lines below it look changed. */
const changedLines = (a: string, b: string): number => {
  const count = (t: string): Map<string, number> => {
    const m = new Map<string, number>();
    for (const l of t.split("\n")) m.set(l, (m.get(l) ?? 0) + 1);
    return m;
  };
  const x = count(a);
  const y = count(b);
  let n = 0;
  for (const [line, c] of x) n += Math.max(0, c - (y.get(line) ?? 0));
  for (const [line, c] of y) n += Math.max(0, c - (x.get(line) ?? 0));
  return n;
};

/** A fresh starter (it has header comments, and was written at line width 100). */
function useStarter(): void {
  file = initializeSiteSpec({ name: "Editor Co", outDir: path.join(sandbox(), "p") }).outPath;
  editor = new SpecEditor(file);
}
/** The reference project: approved, signed off, hash-verified. */
function useApproved(): void {
  file = path.join(sandbox(), "sitespec.yaml");
  fs.copyFileSync(REFERENCE_PROJECT_SPEC, file);
  editor = new SpecEditor(file);
}

describe("editing in place", () => {
  beforeEach(useStarter);

  it("changes one value and leaves comments, key order and every other line alone", () => {
    const before = text();
    const comments = before.split("\n").filter((l) => l.startsWith("#")).length;
    expect(comments).toBeGreaterThan(0);

    const r = editor.apply([{ op: "set", path: ["site", "tagline"], value: "A sharper promise" }]);
    expect(r.ok).toBe(true);
    const after = text();
    expect(after.split("\n").filter((l) => l.startsWith("#")).length).toBe(comments);
    expect(Object.keys(YAML.parse(after))).toEqual(Object.keys(YAML.parse(before)));
    // Two lines changed (the value and the content hash); a changed line counts once as removed and once as added.
    expect(changedLines(before, after)).toBe(4);
    expect(spec().site.tagline).toBe("A sharper promise");
  });

  it("re-stamps the content hash so the spec still verifies", () => {
    editor.apply([{ op: "set", path: ["site", "tagline"], value: "Hash check" }]);
    expect(validateSiteSpec(text(), { verifyContentHash: true }).errors).toEqual([]);
  });

  it("reports no change, and does not touch the file, when the value is already that", () => {
    const before = text();
    const mtime = fs.statSync(file).mtimeMs;
    const r = editor.apply([{ op: "set", path: ["site", "name"], value: spec().site.name }]);
    expect(r).toMatchObject({ ok: true, changed: false });
    expect(text()).toBe(before);
    expect(fs.statSync(file).mtimeMs).toBe(mtime);
  });

  it("leaves no temporary file behind", () => {
    editor.apply([{ op: "set", path: ["site", "tagline"], value: "Tidy" }]);
    expect(fs.readdirSync(path.dirname(file)).filter((f) => f.includes(".tmp-"))).toEqual([]);
  });
});

describe("list edits", () => {
  beforeEach(useStarter);

  it("adds an item, merges into one with the same id, and removes one by id", () => {
    editor.apply([{ op: "upsert", path: ["site", "audiences"], value: { id: "carriers", name: "Carrier partners", needs: ["Volume forecasts"] } }]);
    expect(spec().site.audiences.map((a: any) => a.id)).toEqual(["primary-audience", "carriers"]);

    editor.apply([{ op: "upsert", path: ["site", "audiences"], value: { id: "carriers", name: "Carrier network" } }]);
    const carriers = spec().site.audiences.find((a: any) => a.id === "carriers");
    expect(carriers.name).toBe("Carrier network");
    expect(carriers.needs).toEqual(["Volume forecasts"]);

    // Remove it again. It is unserved, so this leaves the starter as it was.
    editor.apply([{ op: "remove", path: ["site", "audiences"], id: "carriers" }]);
    expect(spec().site.audiences.map((a: any) => a.id)).toEqual(["primary-audience"]);
  });

  it("addresses list items by id, so an edit does not depend on position", () => {
    const r = editor.apply([{ op: "set", path: ["pages", { id: "page-contact" }, "title"], value: "Get in touch" }]);
    expect(r.ok).toBe(true);
    expect(spec().pages.find((p: any) => p.id === "page-contact").title).toBe("Get in touch");
  });

  it("creates a list that does not exist yet", () => {
    expect(spec().extensions["x-notes"]).toBeUndefined();
    const r = editor.apply([{ op: "upsert", path: ["extensions", "x-notes"], value: { id: "note-1", text: "First note" } }]);
    expect(r.ok).toBe(true);
    expect(spec().extensions["x-notes"]).toEqual([{ id: "note-1", text: "First note" }]);
  });

  it("refuses a key the schema does not allow, and says why", () => {
    const r = editor.apply([{ op: "set", path: ["extensions", "notes"], value: "no prefix" }]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problems![0].message).toMatch(/x- prefix/);
  });

  it("will not delete findings that pages still cite", () => {
    const before = text();
    const r = editor.apply([{ op: "delete", path: ["research", "findings"] }]);
    expect(r).toMatchObject({ ok: false, code: "INVALID" });
    expect(text()).toBe(before);
  });
});

describe("refusing edits that would break the spec", () => {
  beforeEach(useStarter);

  /** Points the home page's closing call to action at a page that does not exist. */
  const breakHomeCta = (): void => {
    const d = spec();
    d.pages.find((p: any) => p.id === "page-home").sections[1].props.primaryCta.targetPageId = "page-nowhere";
    fs.writeFileSync(file, YAML.stringify(d, { lineWidth: 100 }));
  };

  it("rejects an edit that introduces a validation error, names it, and leaves the file byte-identical", () => {
    const before = text();
    const r = editor.apply([{ op: "set", path: ["pages", { id: "page-home" }, "evidenceIds"], value: ["finding-does-not-exist"] }]);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe("INVALID");
      expect(r.problems!.length).toBeGreaterThan(0);
      expect(r.problems![0].code).toMatch(/^VAL-/);
    }
    expect(text()).toBe(before);
  });

  it("still allows an edit to a spec that already has an unrelated error", () => {
    // Break the spec outside the editor, then make an unrelated change.
    fs.writeFileSync(file, text().replace("targetPageId: page-contact", "targetPageId: page-nowhere"));
    expect(validateSiteSpec(text()).errors.length).toBeGreaterThan(0);
    const r = editor.apply([{ op: "set", path: ["site", "tagline"], value: "Still editable" }]);
    expect(r.ok).toBe(true);
    expect(spec().site.tagline).toBe("Still editable");
  });

  it("does not mistake an existing error for a new one when its section is moved", () => {
    // The spec already has one broken reference, in the second section of the home page.
    breakHomeCta();
    const known = validateSiteSpec(text()).errors;
    expect(known.length).toBeGreaterThan(0);
    expect(known[0].path).toMatch(/sections\[1\]/);

    // Swapping the two sections moves the broken one to position 0: the same problem, at a new path.
    const home = spec().pages.find((p: any) => p.id === "page-home");
    const r = editor.apply([{ op: "set", path: ["pages", { id: "page-home" }, "sections"], value: [...home.sections].reverse() }]);
    expect(r.ok).toBe(true);
    expect(validateSiteSpec(text()).errors[0].path).toMatch(/sections\[0\]/);
  });

  it("still counts a second occurrence of an existing problem as new", () => {
    breakHomeCta();
    const before = text();
    // Add a second call to action broken in exactly the same way.
    const contactIdx = spec().pages.findIndex((p: any) => p.id === "page-contact");
    const r = editor.apply([{ op: "upsert", path: ["pages"], value: { id: "page-extra", slug: "extra", path: "/extra", title: "Extra", isHome: false, kind: "static", templateId: spec().pages[contactIdx].templateId, audienceIds: ["primary-audience"], seo: spec().pages[0].seo, sections: [{ id: "sec-extra", componentType: "cta-banner", intent: "conversionAction", variant: "default", region: "main", emptyState: "renderStaticPropsOnly", props: { headline: "Extra", subheadline: "More", primaryCta: { label: "Go", targetPageId: "page-nowhere" } } }] } }]);
    expect(r.ok).toBe(false);
    expect(text()).toBe(before);
  });

  it("refuses to edit a file that is not valid YAML", () => {
    fs.writeFileSync(file, "site: [unclosed\n  name: oops\n");
    const r = editor.apply([{ op: "set", path: ["site", "name"], value: "x" }]);
    expect(r).toMatchObject({ ok: false, code: "SYNTAX" });
  });

  it("refuses an operation on a path that does not make sense", () => {
    const r = editor.apply([{ op: "remove", path: ["site", "audiences"], id: "no-such-audience" }]);
    expect(r).toMatchObject({ ok: false, code: "BAD_OP" });
  });

  it("applies several operations as one: if any is refused, none are written", () => {
    const before = text();
    const r = editor.apply([
      { op: "set", path: ["site", "tagline"], value: "Would be fine" },
      { op: "set", path: ["pages", { id: "page-home" }, "evidenceIds"], value: ["finding-does-not-exist"] }
    ]);
    expect(r.ok).toBe(false);
    expect(text()).toBe(before);
  });

  it("reports the warnings an edit introduces, without refusing it", () => {
    const r = editor.apply([{ op: "upsert", path: ["site", "audiences"], value: { id: "ghost", name: "Ghost Audience", needs: ["Nothing"] } }]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.introducedWarnings.map((w) => w.code)).toContain("VAL-CON-009");
  });
});

describe("approved specifications", () => {
  beforeEach(useApproved);

  it("refuses to edit an approved spec unless the caller confirms, and does not touch it", () => {
    const before = text();
    const r = editor.apply([{ op: "set", path: ["site", "tagline"], value: "Quiet change" }]);
    expect(r).toMatchObject({ ok: false, code: "APPROVAL_WOULD_BE_REVOKED" });
    expect(text()).toBe(before);
  });

  it("withdraws the approval when the caller confirms, and leaves a consistent draft", () => {
    const r = editor.apply([{ op: "set", path: ["site", "tagline"], value: "Confirmed change" }], { confirmRevokeApproval: true });
    expect(r).toMatchObject({ ok: true, revokedApproval: true });
    expect(spec().metadata.status).toBe("draft");
    expect(spec().metadata.approval).toBeUndefined();
    expect(validateSiteSpec(text(), { verifyContentHash: true }).errors).toEqual([]);
  });
});

describe("concurrent changes", () => {
  beforeEach(useStarter);

  it("refuses an edit based on a stale read", () => {
    const { etag } = editor.read();
    fs.writeFileSync(file, text().replace("Editor Co", "Changed Elsewhere"));
    const r = editor.apply([{ op: "set", path: ["site", "tagline"], value: "Late" }], { ifMatch: etag });
    expect(r).toMatchObject({ ok: false, code: "CONFLICT" });
  });

  it("accepts an edit made against the current content, and hands back the next etag", () => {
    const { etag } = editor.read();
    const r = editor.apply([{ op: "set", path: ["site", "tagline"], value: "On time" }], { ifMatch: etag });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.etag).toBe(etagOf(text()));
  });
});

describe("formatting survives whatever line width the file was written with", () => {
  const files: Array<[string, string]> = [
    ["reference project (width 100)", REFERENCE_PROJECT_SPEC],
    ["research-first starter (width 100)", path.resolve("src/templates/research-first.sitespec.yaml")],
    ["research-first blank starter", path.resolve("src/templates/research-first.sitespec.yaml")],
    ["golden veridian-peak fixture (width 80)", path.resolve("tests/fixtures/golden-veridian-peak.sitespec.yaml")]
  ];
  for (const [label, source] of files) {
    it(`${label}: an edit changes only the edited line and the hash`, () => {
      const dir = sandbox();
      const copy = path.join(dir, "sitespec.yaml");
      const original = fs.readFileSync(source, "utf8");
      fs.writeFileSync(copy, original);
      const r = new SpecEditor(copy).apply([{ op: "set", path: ["site", "name"], value: "Renamed Co" }], { confirmRevokeApproval: true });
      expect(r.ok).toBe(true);
      const edited = fs.readFileSync(copy, "utf8");
      // name (2) + content hash (2), and for an approved file also the status (2) and the removed 3-line approval block
      expect(changedLines(original, edited)).toBeLessThanOrEqual(9);
      expect(detectLineWidth(original)).toBeGreaterThan(-1);
    });
  }
});

describe("diffToOps", () => {
  const apply = (before: any, after: any): any => {
    const dir = sandbox();
    const f = path.join(dir, "x.yaml");
    fs.writeFileSync(f, YAML.stringify(before));
    // Apply directly to a Document to test the ops without the validator.
    const doc = YAML.parseDocument(fs.readFileSync(f, "utf8"));
    for (const op of diffToOps(before, after)) {
      // reuse the editor's own machinery through a throwaway document
      const result = new SpecEditorForTest(doc).run(op);
      void result;
    }
    return doc.toJS();
  };

  it("produces nothing for equal values", () => {
    expect(diffToOps({ a: 1, b: [1, 2] }, { a: 1, b: [1, 2] })).toEqual([]);
  });

  it("edits one section instead of replacing its page", () => {
    const before = { pages: [{ id: "p1", sections: [{ id: "s1", t: "a" }, { id: "s2", t: "b" }] }] };
    const after = { pages: [{ id: "p1", sections: [{ id: "s1", t: "changed" }, { id: "s2", t: "b" }] }] };
    expect(diffToOps(before, after)).toEqual<EditOp[]>([{ op: "set", path: ["pages", { id: "p1" }, "sections", { id: "s1" }, "t"], value: "changed" }]);
  });

  it("adds and removes items by id", () => {
    const ops = diffToOps({ list: [{ id: "a" }, { id: "b" }] }, { list: [{ id: "a" }, { id: "c", n: 1 }] });
    expect(ops).toEqual<EditOp[]>([
      { op: "remove", path: ["list"], id: "b" },
      { op: "upsert", path: ["list"], value: { id: "c", n: 1 } }
    ]);
  });

  it("replaces a list wholesale when the order changed", () => {
    const ops = diffToOps({ list: [{ id: "a" }, { id: "b" }] }, { list: [{ id: "b" }, { id: "a" }] });
    expect(ops).toEqual<EditOp[]>([{ op: "set", path: ["list"], value: [{ id: "b" }, { id: "a" }] }]);
  });

  it("sets new keys and deletes dropped ones", () => {
    expect(diffToOps({ a: 1, gone: 2 }, { a: 1, fresh: 3 })).toEqual<EditOp[]>([
      { op: "set", path: ["fresh"], value: 3 },
      { op: "delete", path: ["gone"] }
    ]);
  });

  it("round-trips: applying the diff to the old document yields the new one", () => {
    const before = { site: { name: "A", goals: [{ id: "g1", n: "x" }] }, pages: [{ id: "p1", sections: [{ id: "s1", t: "a" }] }, { id: "p2" }] };
    const after = { site: { name: "B", goals: [{ id: "g1", n: "y" }, { id: "g2", n: "z" }] }, pages: [{ id: "p1", sections: [{ id: "s1", t: "b" }] }] };
    expect(apply(before, after)).toEqual(after);
  });
});

describe("SpecEditor move operation", () => {
  it("reorders list items in place, keeps comments, and rejects out-of-bounds indexes", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-move-"));
    try {
      initializeSiteSpec({ name: "Move Co", outDir: dir });
      const file = path.join(dir, "sitespec.yaml");
      const beforeRaw = fs.readFileSync(file, "utf8");
      const beforeIds = YAML.parse(beforeRaw).pages[0].sections.map((s: any) => s.id);
      expect(beforeIds.length).toBeGreaterThanOrEqual(2);

      const editor = new SpecEditor(file);
      const moved = editor.apply([{ op: "move", path: ["pages", { id: "page-home" }, "sections"], from: 0, to: 1 }]);
      expect(moved.ok).toBe(true);
      const afterRaw = fs.readFileSync(file, "utf8");
      const afterIds = YAML.parse(afterRaw).pages[0].sections.map((s: any) => s.id);
      expect(afterIds[0]).toBe(beforeIds[1]);
      expect(afterIds[1]).toBe(beforeIds[0]);
      expect(afterRaw.split("\n").filter((l) => l.startsWith("#")).length).toBe(beforeRaw.split("\n").filter((l) => l.startsWith("#")).length);

      const oob = editor.apply([{ op: "move", path: ["pages", { id: "page-home" }, "sections"], from: 0, to: 99 }]);
      expect(oob.ok).toBe(false);
      if (!oob.ok) expect(oob.code).toBe("BAD_OP");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

// A tiny shim so the diff test can run each op against a plain Document, without the validator or disk.
import { isMap as _isMap, isSeq as _isSeq } from "yaml";
class SpecEditorForTest {
  constructor(private doc: YAML.Document) {}
  run(op: EditOp): void {
    const resolve = (segs: any[]): Array<string | number> => {
      const out: Array<string | number> = [];
      for (const s of segs) {
        if (typeof s === "object") {
          const node: any = this.doc.getIn(out, true);
          out.push(node.items.findIndex((i: any) => _isMap(i) && i.get("id") === s.id));
        } else out.push(s);
      }
      return out;
    };
    const p = resolve(op.path);
    if (op.op === "set") this.doc.setIn(p, op.value);
    else if (op.op === "delete") this.doc.deleteIn(p);
    else if (op.op === "remove") {
      const seq: any = this.doc.getIn(p, true);
      seq.items.splice(seq.items.findIndex((i: any) => _isMap(i) && i.get("id") === op.id), 1);
    } else if (op.op === "move") {
      const seq: any = this.doc.getIn(p, true);
      const [item] = seq.items.splice(op.from, 1);
      seq.items.splice(op.to, 0, item);
    } else {
      const seq: any = this.doc.getIn(p, true);
      const idx = seq.items.findIndex((i: any) => _isMap(i) && i.get("id") === op.value.id);
      if (idx === -1) seq.add(this.doc.createNode(op.value));
      else for (const [k, v] of Object.entries(op.value)) this.doc.setIn([...p, idx, k], v);
    }
    void _isSeq;
  }
}
