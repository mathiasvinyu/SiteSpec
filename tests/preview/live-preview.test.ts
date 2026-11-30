/**
 * The live preview keeps a real generated site in step with the specification while it is being edited.
 * These tests run without Astro (devServer: false) so they are fast; live-preview.e2e.test.ts covers the real
 * dev server.
 */
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { evaluateGenerationGate } from "../../src/cli/generation-gate.js";
import { LivePreview, parseProblem, type PreviewStatus } from "../../src/preview/live-preview.js";

type Doc = Record<string, any>;

let tmp: string;
let specFile: string;
let preview: LivePreview | undefined;

const read = (): Doc => YAML.parse(fs.readFileSync(specFile, "utf8"));
const save = (doc: Doc): void => fs.writeFileSync(specFile, YAML.stringify(doc, { lineWidth: 100 }));
const edit = (fn: (d: Doc) => void): void => {
  const d = read();
  fn(d);
  save(d);
};
const at = (rel: string): string => path.join(preview!.directory, rel);

async function waitFor<T>(what: string, probe: () => T | undefined | false, timeoutMs = 8000): Promise<T> {
  const end = Date.now() + timeoutMs;
  for (;;) {
    const v = probe();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 40));
  }
}

/** Resolves after the next completed build (ready or error) following `since`. */
const nextBuild = (since: PreviewStatus): Promise<PreviewStatus> =>
  waitFor("the next build", () => {
    const s = preview!.getStatus();
    const done = s.state === "ready" || s.state === "error";
    const advanced = s.lastBuild?.at !== since.lastBuild?.at || s.state !== since.state || JSON.stringify(s.problems) !== JSON.stringify(since.problems);
    return done && advanced ? s : undefined;
  });

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-live-"));
});
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));
afterEach(async () => {
  await preview?.stop();
  preview = undefined;
});

async function startFresh(name: string, port: number): Promise<PreviewStatus> {
  const dir = path.join(tmp, name);
  specFile = initializeSiteSpec({ name: "Live Co", outDir: dir }).outPath;
  preview = new LivePreview({ specFile, devServer: false, port, debounceMs: 40 });
  return preview.start();
}

describe("first build", () => {
  it("generates the draft site, reports its pages and counts the placeholders still showing", async () => {
    const s = await startFresh("first", 4460);
    expect(s.state).toBe("ready");
    expect(s.siteName).toBe("Live Co");
    expect(s.routes).toEqual(["/", "/contact", "/privacy-policy"]);
    expect(s.pageCount).toBe(3);
    expect(fs.existsSync(at("src/pages/index.astro"))).toBe(true);
    expect(fs.existsSync(at("package.json"))).toBe(true);

    const gate = evaluateGenerationGate(fs.readFileSync(specFile, "utf8"), { draft: true });
    expect(s.lastBuild?.todoCount).toBe(gate.todoPaths.length);
    expect(s.notices.join(" ")).toMatch(/DRAFT BUILD/);
  });

  it("keeps its build output inside .sitespec/preview next to the spec by default", async () => {
    await startFresh("location", 4461);
    expect(preview!.directory).toBe(path.join(path.dirname(specFile), ".sitespec", "preview"));
  });

  it("accepts a directory path and automatically resolves the sitespec file inside it", async () => {
    const dir = path.join(tmp, "dir-test");
    const created = initializeSiteSpec({ name: "Dir Co", outDir: dir });
    const dirPreview = new LivePreview({ specFile: dir, devServer: false, port: 4469, debounceMs: 40 });
    try {
      const s = await dirPreview.start();
      expect(s.state).toBe("ready");
      expect(s.specFile).toBe(created.outPath);
      expect(s.siteName).toBe("Dir Co");
    } finally {
      await dirPreview.stop();
    }
  });
});

describe("saving the spec", () => {
  it("rebuilds by itself and rewrites only the files that changed", async () => {
    const first = await startFresh("incremental", 4462);
    const untouched = at("src/styles/global.css");
    const before = fs.statSync(untouched).mtimeMs;
    await new Promise((r) => setTimeout(r, 30));

    edit((d) => {
      d.pages[0].sections[0].props.headline = "A brand new headline";
    });
    const next = await nextBuild(first);

    expect(next.state).toBe("ready");
    expect(next.lastBuild!.filesChanged).toBeGreaterThan(0);
    expect(next.lastBuild!.filesChanged).toBeLessThan(10);
    expect(fs.statSync(untouched).mtimeMs).toBe(before);
    expect(fs.readFileSync(at("src/pages/index.astro"), "utf8")).toContain("A brand new headline");
  });

  it("adds a page, then removes its file again when the page is deleted, and never touches node_modules", async () => {
    const first = await startFresh("pages", 4463);
    fs.mkdirSync(at("node_modules"), { recursive: true });
    fs.writeFileSync(at("node_modules/.sentinel"), "keep");

    edit((d) => {
      const contact = d.pages.find((p: Doc) => p.id === "page-contact");
      // A deep clone: shared objects would be written as YAML aliases, which SiteSpec refuses to read.
      const extra = structuredClone(contact);
      d.pages.push({ ...extra, id: "page-extra", slug: "extra", path: "/extra", title: "Extra", isHome: false, sections: [{ ...extra.sections[0], id: "sec-extra-body" }] });
    });
    const added = await nextBuild(first);
    expect(added.state).toBe("ready");
    expect(added.routes).toContain("/extra");
    expect(added.pageCount).toBe(4);
    expect(fs.existsSync(at("src/pages/extra.astro"))).toBe(true);

    edit((d) => {
      d.pages = d.pages.filter((p: Doc) => p.id !== "page-extra");
    });
    const removed = await nextBuild(added);
    expect(removed.state).toBe("ready");
    expect(removed.routes).not.toContain("/extra");
    expect(removed.lastBuild!.filesRemoved).toBeGreaterThan(0);
    expect(fs.existsSync(at("src/pages/extra.astro"))).toBe(false);
    expect(fs.readFileSync(at("node_modules/.sentinel"), "utf8")).toBe("keep");
  });

  it("coalesces rapid saves and ends on the last one", async () => {
    const first = await startFresh("rapid", 4464);
    for (const name of ["First Name", "Second Name", "Final Name"]) {
      edit((d) => {
        d.site.name = name;
      });
      await new Promise((r) => setTimeout(r, 5));
    }
    await waitFor("the final name", () => preview!.getStatus().siteName === "Final Name" && preview!.getStatus().state === "ready");
    expect(preview!.getStatus().lastBuild!.at).not.toBe(first.lastBuild!.at);
  });
});

describe("a spec with problems mid-edit", () => {
  it("keeps the last good build, lists the problems with their codes, and recovers when fixed", async () => {
    const first = await startFresh("broken", 4465);
    const goodRoutes = first.routes;

    edit((d) => {
      d.pages[0].sections[1].props.primaryCta.targetPageId = "page-does-not-exist";
    });
    const broken = await nextBuild(first);

    expect(broken.state).toBe("error");
    expect(broken.showingLastGood).toBe(true);
    expect(broken.problems.length).toBeGreaterThan(0);
    expect(broken.problems[0].code).toMatch(/^VAL-/);
    expect(broken.routes).toEqual(goodRoutes);
    expect(fs.existsSync(at("src/pages/index.astro"))).toBe(true);

    edit((d) => {
      d.pages[0].sections[1].props.primaryCta.targetPageId = "page-contact";
    });
    const fixed = await nextBuild(broken);
    expect(fixed.state).toBe("ready");
    expect(fixed.problems).toEqual([]);
    expect(fixed.showingLastGood).toBe(false);
  });

  it("survives malformed YAML without crashing and recovers", async () => {
    const first = await startFresh("malformed", 4466);
    const good = fs.readFileSync(specFile, "utf8");

    fs.writeFileSync(specFile, "site: [unclosed\n  name: oops\n");
    const broken = await nextBuild(first);
    expect(broken.state).toBe("error");
    expect(broken.problems.length).toBeGreaterThan(0);

    fs.writeFileSync(specFile, good);
    const fixed = await nextBuild(broken);
    expect(fixed.state).toBe("ready");
  });

  it("reports a YAML alias as a problem, because SiteSpec refuses to resolve them", async () => {
    const first = await startFresh("alias", 4471);
    edit((d) => {
      const shared = { id: "page-alias", slug: "alias", path: "/alias", title: "Alias", isHome: false, kind: "static", templateId: d.pages[1].templateId, sections: d.pages[1].sections };
      d.pages.push(shared, { ...shared, id: "page-alias-2", slug: "alias-2", path: "/alias-2" });
    });
    const broken = await nextBuild(first);
    expect(broken.state).toBe("error");
    expect(broken.problems[0].message).toMatch(/Alias/);
  });

  it("reports a missing spec file as a problem instead of throwing", async () => {
    const first = await startFresh("missing", 4467);
    const keep = fs.readFileSync(specFile, "utf8");
    fs.rmSync(specFile);
    await preview!.rebuild("manual");
    const s = preview!.getStatus();
    expect(s.state).toBe("error");
    expect(s.problems[0].message).toMatch(/Cannot read/);
    fs.writeFileSync(specFile, keep);
    expect(first.state).toBe("ready");
  });
});

describe("the preview shell", () => {
  it("serves the page, the status and a manual rebuild", async () => {
    const s = await startFresh("shell", 4468);
    const page = await fetch(s.shellUrl + "/");
    expect(page.status).toBe(200);
    const html = await page.text();
    expect(html).toContain("<iframe");
    expect(html).toContain("SiteSpec Preview");

    const status = (await (await fetch(s.shellUrl + "/api/status")).json()) as PreviewStatus;
    expect(status.state).toBe("ready");
    expect(status.siteName).toBe("Live Co");

    expect((await fetch(s.shellUrl + "/api/rebuild", { method: "POST" })).status).toBe(202);
    expect((await fetch(s.shellUrl + "/nope")).status).toBe(404);
  });

  it("pushes every status change to connected browsers", async () => {
    const s = await startFresh("events", 4469);
    const res = await fetch(s.shellUrl + "/api/events");
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let seen = "";
    const pump = (async () => {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) return;
        seen += decoder.decode(value);
      }
    })();

    await waitFor("the initial event", () => seen.includes("data:"));
    edit((d) => {
      d.site.name = "Pushed Name";
    });
    await waitFor("the pushed rebuild", () => seen.includes("Pushed Name"));
    await reader.cancel();
    await pump.catch(() => undefined);
  });

  it("stops serving when stopped", async () => {
    const s = await startFresh("stop", 4470);
    await preview!.stop();
    preview = undefined;
    await expect(fetch(s.shellUrl + "/api/status")).rejects.toThrow();
  });
});

describe("parseProblem", () => {
  it("splits a gate message into code, path and text", () => {
    expect(parseProblem("[VAL-REF-002] $.urlMigration.urlMap[1].targetPageId: Migration entry needs a target")).toEqual({
      code: "VAL-REF-002",
      path: "$.urlMigration.urlMap[1].targetPageId",
      message: "Migration entry needs a target"
    });
  });
  it("keeps anything else as a plain message", () => {
    expect(parseProblem("Something went wrong")).toEqual({ message: "Something went wrong" });
  });
});
