/**
 * End to end, with the real Astro dev server: edit the spec and check what a browser would be served.
 *
 * Opt-in because the first run installs the generated site's dependencies (network access, about a minute):
 *   SITESPEC_PREVIEW_E2E=1 pnpm test:preview
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { LivePreview } from "../../src/preview/live-preview.js";

type Doc = Record<string, any>;

const RUN = Boolean(process.env.SITESPEC_PREVIEW_E2E);

let tmp: string;
let specFile: string;
let preview: LivePreview;
let siteUrl = "";

const edit = (fn: (d: Doc) => void): void => {
  const d = YAML.parse(fs.readFileSync(specFile, "utf8"));
  fn(d);
  fs.writeFileSync(specFile, YAML.stringify(d, { lineWidth: 100 }));
};

const get = async (route: string): Promise<{ status: number; body: string }> => {
  const res = await fetch(siteUrl + route);
  return { status: res.status, body: await res.text() };
};

async function eventually<T>(what: string, probe: () => Promise<T | undefined | false>, timeoutMs = 30_000): Promise<T> {
  const end = Date.now() + timeoutMs;
  let last: unknown;
  for (;;) {
    try {
      const v = await probe();
      if (v) return v;
    } catch (err) {
      last = err;
    }
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}${last ? ` (${(last as Error).message})` : ""}`);
    await new Promise((r) => setTimeout(r, 300));
  }
}

describe.skipIf(!RUN)("live preview with the real Astro dev server", () => {
  beforeAll(async () => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-e2e-"));
    specFile = initializeSiteSpec({ name: "E2E Co", outDir: path.join(tmp, "project") }).outPath;
    preview = new LivePreview({ specFile, port: 4490, debounceMs: 100 });
    const status = await preview.start();
    siteUrl = status.siteUrl ?? "";
  }, 600_000);

  afterAll(async () => {
    await preview?.stop();
    fs.rmSync(tmp, { recursive: true, force: true });
  }, 60_000);

  it("serves the real generated site once started", async () => {
    expect(preview.getStatus().state).toBe("ready");
    expect(siteUrl).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    const home = await get("/");
    expect(home.status).toBe(200);
    expect(home.body).toContain("Home | E2E Co");
    expect((await get("/contact")).status).toBe(200);
  }, 120_000);

  it("shows an edit in the browser without restarting anything", async () => {
    edit((d) => {
      d.pages[0].sections[0].props.headline = "Headline changed while the preview was running";
    });
    await eventually("the new headline to be served", async () => (await get("/")).body.includes("Headline changed while the preview was running"));
  }, 60_000);

  it("serves a new page when one is added and a 404 once it is removed", async () => {
    edit((d) => {
      const extra = structuredClone(d.pages.find((p: Doc) => p.id === "page-contact"));
      d.pages.push({ ...extra, id: "page-extra", slug: "extra", path: "/extra", title: "Extra", isHome: false, sections: [{ ...extra.sections[0], id: "sec-extra-body" }] });
    });
    await eventually("/extra to be served", async () => (await get("/extra")).status === 200);

    edit((d) => {
      d.pages = d.pages.filter((p: Doc) => p.id !== "page-extra");
    });
    await eventually("/extra to disappear", async () => (await get("/extra")).status === 404);
  }, 90_000);

  it("keeps serving the last good site while the spec is broken, then recovers", async () => {
    edit((d) => {
      d.pages[0].sections[1].props.primaryCta.targetPageId = "page-does-not-exist";
    });
    await eventually("the problem to be reported", async () => preview.getStatus().state === "error");
    expect(preview.getStatus().showingLastGood).toBe(true);
    const during = await get("/");
    expect(during.status).toBe(200);
    expect(during.body).toContain("Headline changed while the preview was running");

    edit((d) => {
      d.pages[0].sections[1].props.primaryCta.targetPageId = "page-contact";
    });
    await eventually("the preview to recover", async () => preview.getStatus().state === "ready");
    expect(preview.getStatus().problems).toEqual([]);
  }, 60_000);

  it("shuts the dev server down when stopped", async () => {
    await preview.stop();
    await expect(fetch(siteUrl + "/")).rejects.toThrow();
  }, 30_000);
});
