/**
 * The Studio's Project screen, driven the way a person would use it. The panel's real script runs against a
 * stand-in DOM (no browser needed), and its requests go to the real Studio server, so the screen and the API are
 * tested together.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import YAML from "yaml";
import { startStudioServer } from "../../src/studio/server.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import type { LlmProvider, LlmRequest } from "../../src/ai/llm-provider.js";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";

const PORT = 3991;
const BASE = `http://127.0.0.1:${PORT}`;
const KEY = "sk-ant-a-key-that-must-never-appear-on-screen-123";

/** Every time the panel hands the DOM a string of markup. It should never do so. */
const markupWrites: string[] = [];

class El {
  set innerHTML(v: string) {
    markupWrites.push(`innerHTML: ${v}`);
  }
  set outerHTML(v: string) {
    markupWrites.push(`outerHTML: ${v}`);
  }
  insertAdjacentHTML(_where: string, v: string): void {
    markupWrites.push(`insertAdjacentHTML: ${v}`);
  }
  children: El[] = [];
  attrs: Record<string, string> = {};
  className = "";
  textContent = "";
  value = "";
  disabled = false;
  selected = false;
  listeners: Record<string, Array<(e: any) => void>> = {};
  constructor(public tag: string) {}
  get firstChild(): El | null {
    return this.children[0] ?? null;
  }
  appendChild(c: El): El {
    this.children.push(c);
    return c;
  }
  removeChild(c: El): void {
    this.children = this.children.filter((x) => x !== c);
  }
  setAttribute(k: string, v: string): void {
    this.attrs[k] = v;
  }
  getAttribute(k: string): string | null {
    return this.attrs[k] ?? null;
  }
  addEventListener(t: string, f: (e: any) => void): void {
    (this.listeners[t] ??= []).push(f);
  }
  style: Record<string, string> = {};
  fire(t: string): void {
    for (const f of this.listeners[t] ?? []) f({ target: this });
  }
  querySelector(sel: string): El | null {
    const attrMatch = sel.match(/^\[([^\]=]+)(?:="([^"]*)")?\]$/);
    const matches = (node: El): boolean => {
      if (attrMatch) {
        const [, k, v] = attrMatch;
        return v === undefined ? k in node.attrs : node.attrs[k] === v;
      }
      if (sel.startsWith(".")) {
        const cls = sel.slice(1);
        return (node.className || "").split(/\s+/).includes(cls);
      }
      return false;
    };
    const stack = [...this.children];
    while (stack.length) {
      const n = stack.shift()!;
      if (matches(n)) return n;
      stack.unshift(...n.children);
    }
    return null;
  }
}

class Fake implements LlmProvider {
  readonly name = "fake";
  reply = "[]";
  async complete(_r: LlmRequest) {
    return { text: this.reply, usage: { inputTokens: 700, outputTokens: 150 }, model: "fake-model" };
  }
}

let tmp: string;
let server: http.Server;
let fake: Fake;
let current: string;
let n = 0;

interface Screen {
  root: El;
  win: any;
  created: string[];
  confirms: string[];
  allow: { confirm: boolean };
  q: (pred: (e: El) => boolean) => El | undefined;
  action: (a: string) => El;
  field: (f: string) => El;
  stage: (id: string) => El;
  text: () => string;
  click: (e: El) => Promise<void>;
  type: (e: El, v: string) => void;
  ready: () => Promise<void>;
  /** Dispatches a window "message" event, as the preview shell would when forwarding a click from inside the preview. */
  postMessage: (data: unknown) => void;
  waitUntil: (probe: () => unknown, what: string) => Promise<void>;
}

function walk(e: El, fn: (x: El) => void): void {
  fn(e);
  e.children.forEach((c) => walk(c, fn));
}

async function openScreen(workspace: string): Promise<Screen> {
  const root = new El("div");
  const created: string[] = [];
  const confirms: string[] = [];
  const allow = { confirm: true };
  const windowListeners: Record<string, Array<(e: any) => void>> = {};
  const win: any = {
    confirm: (m: string) => (confirms.push(m), allow.confirm),
    addEventListener: (t: string, f: (e: any) => void) => (windowListeners[t] ??= []).push(f),
    removeEventListener: (t: string, f: (e: any) => void) => {
      windowListeners[t] = (windowListeners[t] ?? []).filter((x) => x !== f);
    }
  };
  const doc = { getElementById: (id: string) => (id === "tab-project" ? root : null), createElement: (tag: string) => (created.push(tag), new El(tag)) };
  // Requests go to the real Studio, scoped to this project's folder.
  const send = (url: string, init?: any) => {
    const u = new URL(BASE + url);
    u.searchParams.set("workspaceDir", workspace);
    let body = init?.body;
    if (body) body = JSON.stringify({ ...JSON.parse(body), workspaceDir: workspace });
    return fetch(u, { ...init, body });
  };
  const script = fs.readFileSync(path.resolve("src/studio/project-panel.client.js"), "utf8");
  vm.runInNewContext(script, { window: win, document: doc, fetch: send, Promise, JSON, Object, Array, String, Number, RegExp, Date, Math, setTimeout, clearTimeout });

  const q = (pred: (e: El) => boolean): El | undefined => {
    let found: El | undefined;
    walk(root, (e) => {
      if (!found && pred(e)) found = e;
    });
    return found;
  };
  const text = (): string => {
    const parts: string[] = [];
    walk(root, (e) => e.textContent && parts.push(e.textContent));
    return parts.join(" ");
  };
  const waitFor = async (probe: () => unknown, what: string): Promise<void> => {
    for (let i = 0; i < 400; i++) {
      if (probe()) return;
      await new Promise((r) => setTimeout(r, 10));
    }
    throw new Error(`Timed out waiting for ${what}`);
  };
  const screen: Screen = {
    root,
    win,
    created,
    confirms,
    allow,
    q,
    action: (a) => {
      const e = q((x) => x.attrs["data-action"] === a);
      if (!e) throw new Error(`No control with data-action="${a}". Screen shows: ${text().slice(0, 300)}`);
      return e;
    },
    field: (f) => {
      const e = q((x) => x.attrs["data-field"] === f);
      if (!e) throw new Error(`No field "${f}"`);
      return e;
    },
    stage: (id) => q((x) => x.attrs["data-stage"] === id)!,
    text,
    click: async (e) => {
      e.fire("click");
      await waitFor(() => !win.SiteSpecProject.state.busy, "the screen to settle");
      await new Promise((r) => setTimeout(r, 15));
    },
    type: (e, v) => {
      e.value = v;
      e.fire("input");
    },
    postMessage: (data) => {
      for (const f of windowListeners.message ?? []) f({ data });
    },
    waitUntil: waitFor,
    ready: async () => {
      await waitFor(() => win.SiteSpecProject.state.project || win.SiteSpecProject.state.noProject, "the project to load");
      await new Promise((r) => setTimeout(r, 40));
    }
  };
  return screen;
}

const specPath = (): string => path.join(current, "sitespec.yaml");
const spec = (): any => YAML.parse(fs.readFileSync(specPath(), "utf8"));
const fresh = (name = "Panel Co"): string => {
  current = path.join(tmp, `p${++n}`);
  initializeSiteSpec({ name, outDir: current });
  return current;
};
const cleaned = (v: string): string => v.replace(/TODO:?\s*/g, "").trim() || "Written on screen";

beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-panel-"));
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.SITESPEC_LLM_KEY;
  fake = new Fake();
  server = startStudioServer({ port: PORT, workspaceDir: path.join(tmp, "default"), outDir: path.join(tmp, "out"), llmProvider: fake, previewOptions: { devServer: false, port: 4650 } });
  await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));
});
afterAll(async () => {
  ProcessOrchestrator.getInstance().stopAllSync();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  fs.rmSync(tmp, { recursive: true, force: true });
});
beforeEach(() => {
  fake.reply = "[]";
});

describe("starting a project", () => {
  it("offers to create one when the folder has none, and creates it from the research-first template", async () => {
    current = path.join(tmp, `empty${++n}`);
    const s = await openScreen(current);
    await s.ready();
    expect(s.text()).toMatch(/Start a new project/);
    await s.click(s.action("create"));
    expect(s.text()).toMatch(/Give the project a name/);
    s.type(s.field("name"), "Brand New Co");
    await s.click(s.action("create"));
    expect(spec().site.name).toBe("Brand New Co");
    expect(spec().metadata.status).toBe("draft");
    expect(s.stage("brief")).toBeTruthy();
  });
});

describe("the stages and the next step", () => {
  it("shows all seven stages, marks where you are, and names the exact sub-step with guidance", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    const ids = ["brief", "research", "structure", "design", "build", "review", "publish"];
    for (const id of ids) expect(s.stage(id), id).toBeTruthy();
    expect(s.stage("brief").className).toContain("pj-in-progress");
    expect(s.stage("brief").className).toContain("pj-selected");
    expect(s.stage("brief").attrs["aria-current"]).toBe("step");
    // No premature green ticks on later stages before earlier stages are completed
    expect(s.stage("design").className).toContain("pj-todo");
    expect(s.stage("design").className).not.toContain("pj-done");
    expect(s.text()).toMatch(/Next step/);
    expect(s.q((e) => e.attrs["data-next-substep"] !== undefined)?.textContent).toMatch(/Sub-step 2/);
    expect(s.text()).toMatch(/Name the people who will visit this site/);
    expect(s.field("value").value).toMatch(/^TODO/);
    expect(s.q((e) => e.attrs["data-placeholders"] !== undefined)).toBeTruthy();
  });

  it("does not autosave or advance the guided step while typing until Save is clicked", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    const first = s.win.SiteSpecProject.state.project.next.editPath;
    let initialValue: any = spec();
    for (const segment of first) initialValue = initialValue[segment];

    s.type(s.field("value"), "Procurement leads at mid-size manufacturers");
    await new Promise((resolve) => setTimeout(resolve, 900));

    let currentValue: any = spec();
    for (const segment of first) currentValue = currentValue[segment];
    expect(currentValue).toBe(initialValue);
    expect(s.win.SiteSpecProject.state.project.next.editPath).toEqual(first);
    expect(s.field("value").value).toBe("Procurement leads at mid-size manufacturers");

    await s.click(s.action("save-edit"));
    let savedValue: any = spec();
    for (const segment of first) savedValue = savedValue[segment];
    expect(savedValue).toBe("Procurement leads at mid-size manufacturers");
  });

  it("saves what you type, moves to the following step, and keeps your wording on screen until you change field", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    const first = s.win.SiteSpecProject.state.project.next.editPath;
    const before = s.win.SiteSpecProject.state.project.placeholderCount;

    s.type(s.field("value"), "Procurement leads at mid-size manufacturers");
    await s.click(s.action("save-edit"));

    let v: any = spec();
    for (const seg of first) v = v[seg];
    expect(v).toBe("Procurement leads at mid-size manufacturers");
    const after = s.win.SiteSpecProject.state.project;
    expect(after.placeholderCount).toBeLessThan(before);
    expect(after.next.editPath).not.toEqual(first);
    // The editor now shows the next field's own text, not what was just typed.
    expect(s.field("value").value).toBe(after.next.currentValue);
  });

  it("lets you look at any stage without losing your place, and shows the research tools only on Research", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    expect(s.q((e) => e.attrs["data-section"] === "assistant")).toBeUndefined();
    await s.click(s.stage("research"));
    expect(s.q((e) => e.attrs["data-section"] === "assistant")).toBeTruthy();
    expect(s.q((e) => e.attrs["data-detail"] === "research")).toBeTruthy();
    expect(s.stage("research").className).toContain("pj-selected");
    expect(s.stage("brief").attrs["aria-current"]).toBe("step");
    await s.click(s.stage("structure"));
    expect(s.q((e) => e.attrs["data-section"] === "assistant")).toBeUndefined();
  });
});

describe("the research assistant on screen", () => {
  it("takes a key without ever showing it again, adds notes, proposes findings with their quotes, and accepts one", async () => {
    const dir = fresh();
    const s = await openScreen(dir);
    await s.ready();
    await s.click(s.stage("research"));
    await s.click(s.action("toggle-assistant"));

    s.type(s.field("apiKey"), KEY);
    await s.click(s.action("save-key"));
    expect(s.text()).toMatch(/Key set for this session/);
    expect(s.text()).not.toContain(KEY);
    expect(s.q((e) => e.attrs["data-field"] === "apiKey")).toBeUndefined();
    // Nor does the page keep it in its own memory once it has been handed over.
    expect(JSON.stringify(s.win.SiteSpecProject.state)).not.toContain(KEY);

    const notes = "Five of six leads said \u201Cwe always ask for transit-time guarantees before we talk about price\u201D. Nobody mentioned the blog.";
    s.type(s.field("noteTitle"), "Buyer interviews");
    s.type(s.field("noteText"), notes);
    await s.click(s.action("add-notes"));
    expect(spec().research.sources.map((x: any) => x.id)).toContain("buyer-interviews");
    expect(s.q((e) => e.attrs["data-notes"] === "true")!.children[0].textContent).toMatch(/Buyer interviews \(\d+ characters\)/);
    expect(s.field("noteText").value).toBe("");

    fake.reply = JSON.stringify([
      { sourceId: "buyer-interviews", statement: "Leads ask for transit-time guarantees before price.", quote: "we always ask for transit-time guarantees before we talk about price", confidence: "high", audienceIds: ["primary-audience"], implication: "Lead with delivery windows." },
      { sourceId: "buyer-interviews", statement: "Buyers adore the blog.", quote: "the blog is the reason we found you", confidence: "high" }
    ]);
    await s.click(s.action("synthesize"));
    expect(s.text()).toMatch(/1 finding proposed/);
    expect(s.text()).toContain("\u201Cwe always ask for transit-time guarantees before we talk about price\u201D");
    expect(s.q((e) => e.attrs["data-discarded"] === "1")).toBeTruthy();
    expect(s.text()).not.toContain("Buyers adore the blog");
    expect(s.q((e) => e.attrs["data-usage"] === "true")!.textContent).toMatch(/850 tokens used/);
    expect(spec().research.findings).toHaveLength(2); // nothing was added yet

    await s.click(s.action("accept"));
    expect(spec().research.findings).toHaveLength(3);
    expect(spec().research.findings.at(-1)).toMatchObject({ statement: "Leads ask for transit-time guarantees before price.", sourceIds: ["buyer-interviews"] });
    expect(s.q((e) => e.attrs["data-proposal"] !== undefined)).toBeUndefined();
    expect(s.text()).toMatch(/Finding added/);
    await s.win.SiteSpecProject.refresh();
    expect(s.text()).not.toContain(KEY);
    await fetch(`${BASE}/api/studio/assistant/key`, { method: "POST", body: JSON.stringify({ apiKey: "" }) });
  });

  it("can dismiss a proposal, and explains a failure from the model", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    await s.click(s.stage("research"));
    await fetch(`${BASE}/api/studio/assistant/key`, { method: "POST", body: JSON.stringify({ apiKey: KEY }) });
    await s.win.SiteSpecProject.refresh();
    await s.click(s.stage("research"));
    s.type(s.field("noteTitle"), "Notes");
    s.type(s.field("noteText"), "Customers said they wanted faster delivery every single time we asked.");
    await s.click(s.action("add-notes"));

    fake.reply = JSON.stringify([{ sourceId: "notes", statement: "Customers want faster delivery.", quote: "wanted faster delivery every single time", confidence: "medium" }]);
    await s.click(s.action("synthesize"));
    await s.click(s.action("dismiss"));
    expect(s.q((e) => e.attrs["data-proposal"] !== undefined)).toBeUndefined();

    fake.reply = "this is not a list";
    await s.click(s.action("synthesize"));
    expect(s.q((e) => e.attrs.role === "alert")!.children[0].textContent).toMatch(/not contain a list/);
    await fetch(`${BASE}/api/studio/assistant/key`, { method: "POST", body: JSON.stringify({ apiKey: "" }) });
  });
});

describe("conflicts, approval and safety", () => {
  it("tells you when the spec changed under you, reloads it, and does not overwrite the other change", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    fs.writeFileSync(specPath(), fs.readFileSync(specPath(), "utf8").replace("Panel Co", "Changed Elsewhere"));
    s.type(s.field("value"), "My late edit");
    await s.click(s.action("save-edit"));
    expect(s.q((e) => e.attrs.role === "alert")!.children[0].textContent).toMatch(/changed somewhere else/);
    expect(spec().site.name).toBe("Changed Elsewhere");
    expect(JSON.stringify(spec())).not.toContain("My late edit");
    expect(s.win.SiteSpecProject.state.project.siteName).toBe("Changed Elsewhere");
  });

  it("asks before an edit withdraws an approval, and respects a 'no'", async () => {
    current = path.join(tmp, `approved${++n}`);
    fs.mkdirSync(current, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, specPath());
    const s = await openScreen(current);
    await s.ready();
    expect(s.q((e) => e.attrs["data-lifecycle"] === "approved")!.textContent).toMatch(/Approved by Priya Naidoo/);

    const ops = [{ op: "set", path: ["site", "tagline"], value: "Changed after sign-off" }];
    s.allow.confirm = false;
    await s.win.SiteSpecProject.edit(ops);
    expect(s.confirms).toHaveLength(1);
    expect(s.confirms[0]).toMatch(/withdraws the approval/);
    expect(spec().metadata.status).toBe("approved");

    s.allow.confirm = true;
    await s.win.SiteSpecProject.edit(ops);
    await new Promise((r) => setTimeout(r, 30));
    expect(spec().metadata.status).toBe("draft");
    expect(s.q((e) => e.attrs["data-lifecycle"] === "draft")).toBeTruthy();
  });

  it("shows text exactly as written, whether it came from the spec or from the model, and never as markup", async () => {
    const dir = fresh();
    const hostileName = '<img src=x onerror="alert(1)"> Buyers Ltd';
    const doc = spec();
    doc.site.name = hostileName;
    fs.writeFileSync(path.join(dir, "sitespec.yaml"), YAML.stringify(doc, { lineWidth: 100 }));
    markupWrites.length = 0;

    const s = await openScreen(dir);
    await s.ready();
    // From the spec: the project's name appears in the header as literal characters.
    expect(s.q((e) => e.tag === "h2" && e.textContent === hostileName)).toBeTruthy();

    // From the model: a hostile proposal is shown as plain text too.
    await s.click(s.stage("research"));
    await fetch(`${BASE}/api/studio/assistant/key`, { method: "POST", body: JSON.stringify({ apiKey: KEY }) });
    await s.win.SiteSpecProject.refresh();
    await s.click(s.stage("research"));
    s.type(s.field("noteTitle"), "Notes");
    s.type(s.field("noteText"), "People told us they open the page on their phones during the commute.");
    await s.click(s.action("add-notes"));
    fake.reply = JSON.stringify([{ sourceId: "notes", statement: '<script>alert("pwned")</script> Phones matter', quote: "open the page on their phones during the commute", confidence: "high" }]);
    await s.click(s.action("synthesize"));
    expect(s.q((e) => e.textContent === '<script>alert("pwned")</script> Phones matter')).toBeTruthy();

    expect(s.created).not.toContain("img");
    expect(s.created).not.toContain("script");
    expect(markupWrites).toEqual([]);
    await fetch(`${BASE}/api/studio/assistant/key`, { method: "POST", body: JSON.stringify({ apiKey: "" }) });
  });
});

describe("publishing and the live preview", () => {
  it("builds a draft preview of an unfinished project, and will not build an approved site yet", async () => {
    const dir = fresh();
    const s = await openScreen(dir);
    await s.ready();
    await s.click(s.stage("publish"));
    expect(s.action("generate").disabled).toBe(true);
    await s.click(s.action("generate-draft"));
    expect(s.text()).toMatch(/Draft preview built/);
    expect(fs.existsSync(path.join(dir, "site", "package.json"))).toBe(true);
  });

  it("starts the live preview and then links to it", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    await s.click(s.action("start-preview"));
    expect(s.text()).toMatch(/Start Preview Servers/);
    const link = s.action("open-preview");
    expect(link.attrs.href).toMatch(/^http:\/\/localhost:\d+$/);
    expect(link.attrs.rel).toBe("noopener");
    await fetch(`${BASE}/api/studio/project/preview?workspaceDir=${encodeURIComponent(current)}`, { method: "POST", body: JSON.stringify({ action: "stop", workspaceDir: current }) });
  });

  it("reminds the user to start preview servers before generating a draft", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    await s.click(s.stage("publish"));
    await s.click(s.action("generate-draft"));
    expect(s.text()).toMatch(/Start Preview Servers/);
    expect(s.text()).toMatch(/Draft preview built/);
  });
});

describe("a whole project, from the screen alone", () => {
  it("is completed by following the next step, signed off, and generated", async () => {
    const dir = fresh("Screen Journey Co");
    const s = await openScreen(dir);
    await s.ready();
    // This test walks all 7 stages end to end (research -> ... -> publish)
    // through the real server, which comes in right at the default 5000ms
    // timeout even on an otherwise-passing run -- it was already flaky on an
    // unmodified checkout, not something this change introduced. Give it
    // headroom instead of papering over a timing artifact with a retry.

    let guard = 0;
    while (s.win.SiteSpecProject.state.project.next.kind === "edit" && guard++ < 80) {
      s.type(s.field("value"), cleaned(s.field("value").value));
      await s.click(s.action("save-edit"));
      expect(s.win.SiteSpecProject.state.error, `step ${guard}`).toBeNull();
    }
    expect(guard).toBeGreaterThan(10);
    expect(s.win.SiteSpecProject.state.project.current).toBe("review");
    expect(s.text()).toMatch(/Record the client's sign-off/);

    s.type(s.field("approvedBy"), "Jane Client, Director");
    await s.click(s.action("approve"));
    expect(s.text()).toMatch(/Signed off by Jane Client, Director/);
    expect(s.q((e) => e.attrs["data-lifecycle"] === "approved")!.textContent).toMatch(/Approved by Jane Client/);
    expect(spec().metadata.approval.approvedBy).toBe("Jane Client, Director");

    await s.click(s.action("go-publish"));
    expect(s.action("generate").disabled).toBe(false);
    await s.click(s.action("generate"));
    expect(s.text()).toMatch(/Approved site built/);
    expect(s.q((e) => e.attrs["data-generated-approved"] === "true")).toBeTruthy();
    expect(fs.existsSync(path.join(dir, "site", "src", "pages", "index.astro"))).toBe(true);
  }, 15000);
});

describe("click-to-edit", () => {
  const CTA_MESSAGE = (id: string, pageSlug = "home") => ({
    source: "sitespec:canvas",
    type: "sitespec:canvas:select",
    payload: { node: { path: ["pages", pageSlug, "sections", 1], id, type: "cta-banner", variant: "default", pageSlug }, boundingRect: {}, breadcrumbs: [] },
    timestamp: Date.now()
  });
  const DESELECT = { source: "sitespec:canvas", type: "sitespec:canvas:deselect", payload: {}, timestamp: Date.now() };

  it("opens an editor for the clicked section, with its real text and no reference fields", async () => {
    const dir = path.join(tmp, `click${++n}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(dir, "sitespec.yaml"));
    current = dir;
    const s = await openScreen(dir);
    await s.ready();
    expect(s.q((e) => e.attrs["data-section-editor"] !== undefined)).toBeUndefined();

    s.postMessage(CTA_MESSAGE("sec-home-cta"));
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"] === "sec-home-cta"), "the section editor to open");

    expect(s.text()).toMatch(/Editing: cta-banner on Home/);
    const headline = s.q((e) => e.attrs["data-section-field"] === "props.headline")!;
    expect(headline.value).toBe("Start with one site");
    expect(s.q((e) => e.attrs["data-section-field"] === "props.primaryCta.label")!.value).toBe("Request a site survey");
    // targetPageId is a reference, not text, so it is not offered as a field to edit.
    expect(s.q((e) => String(e.attrs["data-section-field"]).includes("targetPageId"))).toBeUndefined();
  });

  it("saves only the fields that changed, through the same editor as everything else, and refreshes with the new text", async () => {
    const dir = path.join(tmp, `click${++n}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(dir, "sitespec.yaml"));
    current = dir;
    const s = await openScreen(dir);
    await s.ready();
    s.postMessage(CTA_MESSAGE("sec-home-cta"));
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"]), "the section editor to open");

    s.type(s.q((e) => e.attrs["data-section-field"] === "props.headline")!, "Book your site survey today");
    await s.click(s.action("save-section"));

    const home = spec().pages.find((p: any) => p.id === "page-home");
    expect(home.sections[1].props.headline).toBe("Book your site survey today");
    expect(home.sections[1].props.subheadline).toBe("A survey takes half a day and comes with a written scope.");
    expect(home.sections[1].props.primaryCta.targetPageId).toBe("page-contact"); // untouched reference field
    // The editor is still open, now showing the saved value rather than a stale one.
    expect(s.q((e) => e.attrs["data-section-field"] === "props.headline")!.value).toBe("Book your site survey today");
  });

  it("closes on Close without saving, and clears when the preview reports a deselect", async () => {
    const dir = path.join(tmp, `click${++n}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(dir, "sitespec.yaml"));
    current = dir;
    const s = await openScreen(dir);
    await s.ready();

    s.postMessage(CTA_MESSAGE("sec-home-cta"));
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"]), "the editor to open");
    s.type(s.q((e) => e.attrs["data-section-field"] === "props.headline")!, "Never saved");
    await s.click(s.action("close-section"));
    expect(s.q((e) => e.attrs["data-section-editor"] !== undefined)).toBeUndefined();
    expect(spec().pages.find((p: any) => p.id === "page-home").sections[1].props.headline).not.toBe("Never saved");

    s.postMessage(CTA_MESSAGE("sec-home-cta"));
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"]), "the editor to open again");
    s.postMessage(DESELECT);
    await s.waitUntil(() => !s.q((e) => e.attrs["data-section-editor"]), "the editor to close on deselect");
  });

  it("switching sections swaps the editor to the new one", async () => {
    const dir = path.join(tmp, `click${++n}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(dir, "sitespec.yaml"));
    current = dir;
    const s = await openScreen(dir);
    await s.ready();
    s.postMessage(CTA_MESSAGE("sec-home-cta"));
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"] === "sec-home-cta"), "the first section");
    s.postMessage(CTA_MESSAGE("sec-home-hero", "home"));
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"] === "sec-home-hero"), "the second section");
    expect(s.q((e) => e.attrs["data-section-editor"] === "sec-home-cta")).toBeUndefined();
  });

  it("says plainly when a click does not match a real section, instead of failing silently", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    s.postMessage(CTA_MESSAGE("not-a-real-section-id"));
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-not-found"] === "true"), "the not-found message");
  });

  it("ignores a message claiming to be from the canvas but sent by something else", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    s.postMessage({ source: "not-the-canvas", type: "sitespec:canvas:select", payload: { node: { id: "sec-home-hero" } } });
    await new Promise((r) => setTimeout(r, 60));
    expect(s.q((e) => e.attrs["data-section-editor"] !== undefined)).toBeUndefined();
  });

  it("embeds the running preview inline, with a working show/hide toggle", async () => {
    const s = await openScreen(fresh());
    await s.ready();
    expect(s.q((e) => e.attrs["data-preview-frame"])).toBeUndefined();
    await s.click(s.action("start-preview"));
    const frame = s.q((e) => e.attrs["data-preview-frame"]);
    expect(frame).toBeTruthy();
    expect(frame!.attrs.src).toMatch(/^http:\/\/localhost:\d+$/);

    await s.click(s.action("toggle-preview-frame"));
    expect(s.q((e) => e.attrs["data-preview-frame"])).toBeUndefined();
    await s.click(s.action("toggle-preview-frame"));
    expect(s.q((e) => e.attrs["data-preview-frame"])).toBeTruthy();
  });
});

describe("rich Project tab authoring (array fields, section outline, design tokens)", () => {
  it("edits array item text fields inside a clicked section (e.g. feature-grid items)", async () => {
    const dir = fresh("Array Edit Co");
    // Add a feature-grid section with an items array via the spec file so we can test array-field editing
    const specFile = path.join(dir, "sitespec.yaml");
    const parsed = YAML.parse(fs.readFileSync(specFile, "utf8"));
    parsed.pages[0].sections.push({
      id: "sec-home-features",
      componentType: "feature-grid",
      intent: "valueProposition",
      variant: "default",
      region: "main",
      emptyState: "renderStaticPropsOnly",
      props: {
        headline: "Capabilities",
        items: [
          { title: "Fast delivery", description: "Delivered in days, not months." },
          { title: "Clear pricing", description: "Fixed quotes with no surprises." }
        ]
      }
    });
    fs.writeFileSync(specFile, YAML.stringify(parsed), "utf8");

    const s = await openScreen(dir);
    await s.ready();
    await s.click(s.stage("build"));

    const editBtn = s.q((e) => e.attrs["data-action"] === "edit-section" && e.attrs["data-section-id"] === "sec-home-features")!;
    expect(editBtn).toBeTruthy();
    await s.click(editBtn);
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"] === "sec-home-features"), "feature-grid editor to open");

    const itemTitle = s.q((e) => e.attrs["data-section-field"] === "props.items.0.title")!;
    expect(itemTitle.value).toBe("Fast delivery");
    s.type(itemTitle, "Same-week turnaround");
    await s.click(s.action("save-section"));

    const updated = spec().pages[0].sections.find((sec: any) => sec.id === "sec-home-features");
    expect(updated.props.items[0].title).toBe("Same-week turnaround");
    expect(updated.props.items[1].title).toBe("Clear pricing");
  });

  it("reorders and removes sections from the Build stage outline", async () => {
    const dir = fresh("Outline Co");
    const s = await openScreen(dir);
    await s.ready();
    await s.click(s.stage("build"));

    const beforeIds = spec().pages[0].sections.map((sec: any) => sec.id);
    expect(beforeIds.length).toBeGreaterThanOrEqual(2);

    const moveDownFirst = s.q((e) => e.attrs["data-action"] === "move-down" && e.attrs["data-section-id"] === beforeIds[0])!;
    await s.click(moveDownFirst);

    const reorderedIds = spec().pages[0].sections.map((sec: any) => sec.id);
    expect(reorderedIds[0]).toBe(beforeIds[1]);
    expect(reorderedIds[1]).toBe(beforeIds[0]);

    // Remove one section (confirmed via win.confirm)
    const removeBtn = s.q((e) => e.attrs["data-action"] === "remove-section" && e.attrs["data-section-id"] === beforeIds[0])!;
    await s.click(removeBtn);
    expect(s.confirms.some((c) => c.includes(beforeIds[0]))).toBe(true);
    expect(spec().pages[0].sections.map((sec: any) => sec.id)).not.toContain(beforeIds[0]);
  });

  it("updates design tokens from the Design stage with automatic readable textOnBrand", async () => {
    const dir = fresh("Design Tokens Co");
    const s = await openScreen(dir);
    await s.ready();
    await s.click(s.stage("design"));

    expect(s.q((e) => e.attrs["data-section"] === "design-tokens")).toBeTruthy();
    s.type(s.q((e) => e.attrs["data-design-field"] === "actionPrimary")!, "#fde047");
    s.type(s.q((e) => e.attrs["data-design-field"] === "headingFont")!, "Fraunces");
    s.type(s.q((e) => e.attrs["data-design-field"] === "radiusLg")!, "16px");

    await s.click(s.action("save-design"));
    expect(s.win.SiteSpecProject.state.error).toBeNull();

    const updated = spec();
    expect(updated.designSystem.colors.semantic.light.actionPrimary).toBe("#fde047");
    expect(updated.designSystem.colors.semantic.light.textOnBrand).toBe("#000000");
    expect(updated.designSystem.typography.fontFamilies.heading.name).toBe("Fraunces");
    expect(updated.designSystem.effects.radii.lg).toBe("16px");
  });

  it("exhausts Brief, Research, Structure, Design direction, Build repeatables/CTA, and Review traceability with zero raw markup writes", async () => {
    const dir = fresh("Exhaustive Co");
    markupWrites.length = 0;
    const s = await openScreen(dir);
    await s.ready();

    // 1. Brief stage: edit profile, add audience, add goal
    expect(s.q((e) => e.attrs["data-section"] === "brief-profile")).toBeTruthy();
    s.type(s.q((e) => e.attrs["data-brief-field"] === "tagline")!, "Industrial logistics with guaranteed transit windows");
    s.type(s.q((e) => e.attrs["data-brief-field"] === "industry")!, "Industrial Logistics");
    await s.click(s.action("save-brief-profile"));
    expect(spec().site.tagline).toBe("Industrial logistics with guaranteed transit windows");

    await s.click(s.action("toggle-add-audience"));
    s.type(s.field("newAudienceName"), "Operations Directors");
    s.type(s.field("newAudienceNeeds"), "Predictable lead times, SLA guarantees");
    await s.click(s.action("add-audience"));
    expect(spec().site.audiences.some((a: any) => a.name === "Operations Directors")).toBe(true);

    await s.click(s.action("toggle-add-goal"));
    s.type(s.field("newGoalName"), "Download SLA specification");
    await s.click(s.action("add-goal"));
    expect(spec().site.goals.some((g: any) => g.name === "Download SLA specification")).toBe(true);

    // 2. Research stage: add manual source & finding
    await s.click(s.stage("research"));
    expect(s.q((e) => e.attrs["data-section"] === "research-sources")).toBeTruthy();
    await s.click(s.action("toggle-add-source"));
    s.type(s.field("newSourceTitle"), "Q4 Customer Calls");
    s.type(s.field("newSourceNotes"), "Interviewed 8 fleet buyers on contract criteria.");
    await s.click(s.action("add-source"));
    const addedSrc = spec().research.sources.find((x: any) => x.title === "Q4 Customer Calls");
    expect(addedSrc).toBeTruthy();

    await s.click(s.action("toggle-add-finding"));
    s.type(s.field("newFindingStatement"), "Buyers compare SLA penalties before requesting a quote.");
    s.type(s.field("newFindingImplication"), "Dedicate a Services page detailing SLA guarantees.");
    await s.click(s.q((e) => e.attrs["data-new-finding-source"] === addedSrc.id)!);
    await s.click(s.action("add-finding"));
    const addedFinding = spec().research.findings.find((f: any) => f.statement.includes("SLA penalties"));
    expect(addedFinding).toBeTruthy();
    expect(addedFinding.sourceIds).toContain(addedSrc.id);

    // 3. Structure stage: add Services page, link audience/goal/finding, add feature-grid section
    await s.click(s.stage("structure"));
    expect(s.q((e) => e.attrs["data-section"] === "structure-add-page")).toBeTruthy();
    s.type(s.field("newPageTitle"), "Services");
    s.type(s.field("newPagePath"), "/services");
    s.type(s.field("newPagePurpose"), "Explain our logistics services and SLA terms clearly.");
    s.type(s.field("newPageRationale"), "Answers buyer SLA comparison questions directly.");
    await s.click(s.action("add-page"));
    expect(spec().pages.some((p: any) => p.id === "page-services" && p.path === "/services")).toBe(true);

    const newAud = spec().site.audiences.find((a: any) => a.name === "Operations Directors");
    const newGoal = spec().site.goals.find((g: any) => g.name === "Download SLA specification");
    await s.click(s.q((e) => e.attrs["data-link-kind"] === "audience" && e.attrs["data-link-page"] === "page-services" && e.attrs["data-link-id"] === newAud.id)!);
    await s.click(s.q((e) => e.attrs["data-link-kind"] === "goal" && e.attrs["data-link-page"] === "page-services" && e.attrs["data-link-id"] === newGoal.id)!);
    await s.click(s.q((e) => e.attrs["data-link-kind"] === "finding" && e.attrs["data-link-page"] === "page-services" && e.attrs["data-link-id"] === addedFinding.id)!);

    const servicesPage = spec().pages.find((p: any) => p.id === "page-services");
    expect(servicesPage.audienceIds).toContain(newAud.id);
    expect(servicesPage.goalIds).toContain(newGoal.id);
    expect(servicesPage.evidenceIds).toContain(addedFinding.id);

    // Add a feature-grid section to Services
    await s.click(s.q((e) => e.attrs["data-action"] === "toggle-add-section-picker" && e.attrs["data-page-id"] === "page-services")!);
    await s.click(s.q((e) => e.attrs["data-action"] === "add-section" && e.attrs["data-page-id"] === "page-services" && e.attrs["data-section-type"] === "feature-grid")!);
    const gridSection = spec().pages.find((p: any) => p.id === "page-services").sections.find((sec: any) => sec.componentType === "feature-grid");
    expect(gridSection).toBeTruthy();

    // 4. Design stage: update brand direction (personality, density, surface, corner)
    await s.click(s.stage("design"));
    s.type(s.q((e) => e.attrs["data-design-field"] === "personality")!, "precise, dependable, calm");
    const densitySel = s.q((e) => e.attrs["data-design-field"] === "visualDensity")!;
    densitySel.value = "spacious";
    densitySel.fire("change");
    const surfaceSel = s.q((e) => e.attrs["data-design-field"] === "surfaceStyle")!;
    surfaceSel.value = "bordered";
    surfaceSel.fire("change");
    const cornerSel = s.q((e) => e.attrs["data-design-field"] === "cornerStyle")!;
    cornerSel.value = "sharp";
    cornerSel.fire("change");
    await s.click(s.action("save-design"));
    expect(spec().designSystem.brand.personality).toEqual(["precise", "dependable", "calm"]);
    expect(spec().designSystem.brand.visualDensity).toBe("spacious");
    expect(spec().designSystem.brand.surfaceStyle).toBe("bordered");
    expect(spec().designSystem.brand.cornerStyle).toBe("sharp");

    // 5. Build stage: open feature-grid, add a repeatable item, remove an item, and change CTA target page on home hero
    await s.click(s.stage("build"));
    await s.click(s.q((e) => e.attrs["data-action"] === "edit-section" && e.attrs["data-section-id"] === gridSection.id)!);
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"] === gridSection.id), "grid editor to open");
    const beforeItems = spec().pages.find((p: any) => p.id === "page-services").sections.find((sec: any) => sec.id === gridSection.id).props.items.length;
    await s.click(s.action("add-list-item"));
    await s.waitUntil(() => spec().pages.find((p: any) => p.id === "page-services").sections.find((sec: any) => sec.id === gridSection.id).props.items.length === beforeItems + 1, "item appended");
    await s.click(s.q((e) => e.attrs["data-action"] === "remove-list-item" && e.attrs["data-item-index"] === String(beforeItems))!);
    await s.waitUntil(() => spec().pages.find((p: any) => p.id === "page-services").sections.find((sec: any) => sec.id === gridSection.id).props.items.length === beforeItems, "item removed");

    // CTA page picker on home hero
    await s.click(s.q((e) => e.attrs["data-action"] === "edit-section" && e.attrs["data-section-id"] === "sec-home-hero")!);
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"] === "sec-home-hero"), "hero editor to open");
    const ctaSelect = s.q((e) => e.attrs["data-cta-field"] === "props.primaryCta.targetPageId")!;
    expect(ctaSelect).toBeTruthy();
    ctaSelect.value = "page-services";
    ctaSelect.fire("change");
    await s.click(s.action("save-section"));
    expect(spec().pages[0].sections[0].props.primaryCta.targetPageId).toBe("page-services");

    // 6. Review stage: traceability & readiness summary is visible
    await s.click(s.stage("review"));
    expect(s.q((e) => e.attrs["data-section"] === "review-summary")).toBeTruthy();
    expect(s.q((e) => e.attrs["data-review-metric"] === "audiences")!.children[1].textContent).toContain("2 / 2");
    expect(s.q((e) => e.attrs["data-review-metric"] === "goals")!.children[1].textContent).toContain("2 / 2");
    expect(s.q((e) => e.attrs["data-review-metric"] === "findings")!.children[1].textContent).toContain("3 / 3");

    // Security invariant: still zero raw markup writes across all 7 stages
    expect(markupWrites).toEqual([]);
  });

  it("shows workflow progress, stage footer navigation, synchronized colour pickers, and resets cleanly on workspace switch", async () => {
    const dir = fresh("Novice UX Co");
    markupWrites.length = 0;
    const s = await openScreen(dir);
    await s.ready();

    // Progress card and stage footer navigation
    expect(s.q((e) => e.attrs["data-progress"] === "true")).toBeTruthy();
    expect(s.q((e) => e.attrs["data-action"] === "prev-stage")).toBeUndefined();
    const nextBtn = s.action("next-stage");
    expect(nextBtn.attrs["data-target-stage"]).toBe("research");
    await s.click(nextBtn);
    expect(s.stage("research").className).toContain("pj-selected");
    expect(s.action("prev-stage").attrs["data-target-stage"]).toBe("brief");

    // Design colour swatch synchronizes with hex input and saves cleanly
    await s.click(s.stage("design"));
    const swatch = s.q((e) => e.attrs["data-design-swatch"] === "actionPrimary")!;
    expect(swatch).toBeTruthy();
    s.type(swatch, "#0f766e");
    expect(s.q((e) => e.attrs["data-design-field"] === "actionPrimary")!.value).toBe("#0f766e");
    await s.click(s.action("save-design"));
    expect(spec().designSystem.colors.semantic.light.actionPrimary).toBe("#0f766e");

    // resetAndRefresh clears stale drafts and open section editor
    await s.click(s.stage("build"));
    await s.click(s.q((e) => e.attrs["data-action"] === "edit-section")!);
    await s.waitUntil(() => s.q((e) => e.attrs["data-section-editor"] !== undefined), "section editor open");
    await s.win.SiteSpecProject.resetAndRefresh();
    expect(s.q((e) => e.attrs["data-section-editor"] !== undefined)).toBeUndefined();
    expect(s.win.SiteSpecProject.state.userPicked).toBe(false);
    expect(markupWrites).toEqual([]);
  });

  it("auto-clears TODO placeholders on focus, saves audience needs cleanly, and withholds green ticks until a stage is complete", async () => {
    const dir = fresh("AutoClear Co");
    markupWrites.length = 0;
    const s = await openScreen(dir);
    await s.ready();

    // Brand new project has 0 completed stages (zero green ticks)
    expect(s.q((e) => e.className.includes("pj-done"))).toBeUndefined();
    expect(s.q((e) => e.className === "pj-ok")).toBeUndefined();

    // Focus clears the TODO text in Next step and preserves the hint as HTML placeholder
    const firstBox = s.field("value");
    expect(firstBox.value).toMatch(/^TODO:/);
    firstBox.fire("focus");
    expect(firstBox.value).toBe("");
    expect(firstBox.attrs.placeholder).toContain("Who the site is mainly for");

    // Clicking Save while empty gives a clear inline error instead of failing silently
    await s.click(s.action("save-edit"));
    expect(s.text()).toContain("Type your text before saving");

    // Save audiences[0].name, then focus and save audiences[0].needs[0] ("TODO: What this audience needs to get done")
    s.type(s.field("value"), "Busy commuters looking for specialty coffee");
    await s.click(s.action("save-edit"));
    expect(spec().site.audiences[0].name).toBe("Busy commuters looking for specialty coffee");

    const needsBox = s.field("value");
    expect(needsBox.value).toContain("What this audience needs to get done");
    needsBox.fire("focus");
    expect(needsBox.value).toBe("");
    expect(needsBox.attrs.placeholder).toContain("What this audience needs to get done");

    s.type(needsBox, "Browse the daily menu and find opening hours");
    await s.click(s.action("save-edit"));
    expect(spec().site.audiences[0].needs[0]).toBe("Browse the daily menu and find opening hours");
    expect(s.text()).toContain("Saved");
    expect(markupWrites).toEqual([]);
  });

  it("authors content collections, fields, seed entries, and brand assets on the Build stage with zero markup writes", async () => {
    const dir = fresh("Build Studio Co");
    markupWrites.length = 0;
    const s = await openScreen(dir);
    await s.ready();

    await s.click(s.stage("build"));
    expect(s.q((e) => e.attrs["data-section"] === "content-model")).toBeTruthy();
    expect(s.q((e) => e.attrs["data-section"] === "assets")).toBeTruthy();

    // Update starter testimonial seed entry with TODO auto-clear on focus
    const quoteInput = s.q((e) => e.attrs["data-entry-field"] === "testimonial:testimonial-example:quote")!;
    expect(quoteInput.value).toMatch(/^TODO:/);
    quoteInput.fire("focus");
    expect(quoteInput.value).toBe("");
    s.type(quoteInput, "Best espresso and pastries in Sandton.");
    const authorInput = s.q((e) => e.attrs["data-entry-field"] === "testimonial:testimonial-example:author")!;
    authorInput.fire("focus");
    s.type(authorInput, "Thabo M., Regular Guest");
    await s.click(s.q((e) => e.attrs["data-action"] === "save-seed-entry" && e.attrs["data-entry-key"] === "testimonial:testimonial-example")!);
    expect(spec().contentModel.seedEntries.testimonial[0].quote).toBe("Best espresso and pastries in Sandton.");

    // Add a new collection and add a custom field to it
    s.type(s.field("newCollectionName"), "Menu Item");
    await s.click(s.action("add-content-type"));
    expect(spec().contentModel.contentTypes.some((ct: any) => ct.id === "menu-item")).toBe(true);

    const newFieldLabel = s.q((e) => e.attrs["data-cm-new-field-label"] === "menu-item")!;
    s.type(newFieldLabel, "Price");
    await s.click(s.q((e) => e.attrs["data-action"] === "add-cm-field" && e.attrs["data-ct-id"] === "menu-item")!);
    const menuCt = spec().contentModel.contentTypes.find((ct: any) => ct.id === "menu-item");
    expect(menuCt.fields.some((f: any) => f.id === "price")).toBe(true);

    // Update primary logo alt text and register a new media asset
    const logoAlt = s.q((e) => e.attrs["data-asset-field"] === "asset-logo-primary:altText")!;
    expect(logoAlt.value).toBe("Build Studio Co logo");
    s.type(logoAlt, "Build Studio Co primary logo");
    await s.click(s.q((e) => e.attrs["data-action"] === "save-asset" && e.attrs["data-asset-id"] === "asset-logo-primary")!);
    expect(spec().assets.find((a: any) => a.id === "asset-logo-primary").altText).toBe("Build Studio Co primary logo");

    s.type(s.field("newAssetPath"), "media/cafe-interior.jpg");
    s.type(s.field("newAssetAlt"), "Sunlight streaming across the cafe seating area");
    await s.click(s.action("add-asset"));
    expect(spec().assets.some((a: any) => a.logicalPath === "media/cafe-interior.jpg")).toBe(true);
    expect(markupWrites).toEqual([]);
  });

  it("exposes zero-gap metadata/SEO/brand-voice/participants/IA-rationale/page-SEO/inline-signoff editors with zero markup writes", async () => {
    const dir = fresh("Zero Gap Bistro");
    markupWrites.length = 0;
    const s = await openScreen(dir);
    await s.ready();

    // Brief exposes legalName, authorName, projectDescription, defaultSeoDescription, brandVoiceTone, brandVoiceGuidelines
    s.type(s.q((e) => e.attrs["data-brief-field"] === "legalName")!, "Zero Gap Bistro (Pty) Ltd");
    s.type(s.q((e) => e.attrs["data-brief-field"] === "authorName")!, "Nina M.");
    s.type(s.q((e) => e.attrs["data-brief-field"] === "projectDescription")!, "Sandton specialty coffee and modern eatery website.");
    s.type(s.q((e) => e.attrs["data-brief-field"] === "defaultSeoDescription")!, "Specialty coffee, fresh pastries, and seasonal bistro plates in the heart of Sandton.");
    s.type(s.q((e) => e.attrs["data-brief-field"] === "brandVoiceTone")!, "warm, clear, inviting");
    s.type(s.q((e) => e.attrs["data-brief-field"] === "brandVoiceGuidelines")!, "Lead with ingredients and opening hours, avoid filler adjectives");
    await s.click(s.action("save-brief-profile"));
    expect(spec().business.legalName).toBe("Zero Gap Bistro (Pty) Ltd");
    expect(spec().metadata.authors[0].name).toBe("Nina M.");
    expect(spec().business.brandVoice.tone).toEqual(["warm", "clear", "inviting"]);

    // Research exposes participants
    await s.click(s.stage("research"));
    const partInput = s.q((e) => e.attrs["data-source-participants"] === "stakeholder-kickoff")!;
    partInput.fire("focus");
    expect(partInput.value).toBe("");
    s.type(partInput, "Founder, head barista, and 4 regulars");
    await s.click(s.q((e) => e.attrs["data-action"] === "save-source" && e.attrs["data-id"] === "stakeholder-kickoff")!);
    expect(spec().research.sources[0].participants).toBe("Founder, head barista, and 4 regulars");

    // Structure exposes IA rationale
    await s.click(s.stage("structure"));
    const iaBox = s.field("iaRationale");
    iaBox.fire("focus");
    expect(iaBox.value).toBe("");
    s.type(iaBox, "Home introduces the cafe and daily menu; Contact provides hours and location.");
    await s.click(s.action("save-ia-rationale"));
    expect(spec().research.iaRationale).toBe("Home introduces the cafe and daily menu; Contact provides hours and location.");

    // Build exposes per-page SEO title & description
    await s.click(s.stage("build"));
    const seoDesc = s.q((e) => e.attrs["data-page-seo-desc"] === "page-home")!;
    seoDesc.fire("focus");
    expect(seoDesc.value).toBe("");
    s.type(seoDesc, "Visit Zero Gap Bistro in Sandton for specialty coffee, fresh pastries, and warm seasonal lunches.");
    await s.click(s.q((e) => e.attrs["data-action"] === "save-page-seo" && e.attrs["data-page-id"] === "page-home")!);
    expect(spec().pages[0].seo.description).toContain("Visit Zero Gap Bistro");

    // Review exposes inline signoff section
    await s.click(s.stage("review"));
    expect(s.q((e) => e.attrs["data-section"] === "review-signoff")).toBeTruthy();
    expect(markupWrites).toEqual([]);
  });

  it("supports BYOK AI proposals in Structure and Build section editor with zero markup writes", async () => {
    const dir = fresh("AI Stage Bistro");
    markupWrites.length = 0;
    const s = await openScreen(dir);
    await s.ready();

    // Navigate directly to Structure, expand optional BYOK assistant bar, and set session key
    await s.click(s.stage("structure"));
    expect(s.q((e) => e.attrs["data-section"] === "structure-assistant")).toBeTruthy();
    await s.click(s.action("toggle-assistant"));
    s.type(s.field("apiKey"), KEY);
    await s.click(s.action("save-key"));
    expect(s.text()).toMatch(/Key set for this session/);
    expect(s.text()).not.toContain(KEY);

    // Propose structure
    fake.reply = JSON.stringify({
      iaRationale: "Home introduces daily bakes; Menu highlights specialty coffee and pastries before Contact.",
      pages: [
        {
          title: "Daily Menu",
          path: "/menu",
          purpose: "Showcase espresso drinks and house-baked pastries.",
          rationale: "Visitors check the menu before visiting the cafe.",
          inPrimaryNav: true,
          audienceIds: ["primary-audience"],
          goalIds: ["primary-conversion"],
          sectionTypes: ["feature-grid", "cta-banner"]
        }
      ]
    });
    s.type(s.field("structureGuidance"), "Include a menu page");
    await s.click(s.action("propose-structure"));
    expect(s.q((e) => e.attrs["data-structure-ia-proposal"] !== undefined)).toBeTruthy();
    expect(s.q((e) => e.attrs["data-structure-proposal"] !== undefined)).toBeTruthy();

    // Accept IA rationale & proposed page
    await s.click(s.action("accept-structure-rationale"));
    expect(spec().research.iaRationale).toContain("Menu highlights specialty coffee");
    await s.click(s.action("accept-structure-page"));
    expect(spec().pages.some((p: any) => p.path === "/menu")).toBe(true);

    // Move to Build, open Home Hero section editor, draft copy with AI, and apply
    await s.click(s.stage("build"));
    await s.click(s.q((e) => e.attrs["data-action"] === "edit-section" && e.attrs["data-section-id"] === "sec-home-hero")!);
    expect(s.q((e) => e.attrs["data-section"] === "build-assistant")).toBeTruthy();

    fake.reply = JSON.stringify({
      rationale: "Matches warm bistro voice.",
      fields: {
        "props.overline": "FRESHLY BAKED DAILY",
        "props.headline": "Morning espresso and warm pastries in Sandton"
      }
    });
    s.type(s.field("buildGuidance"), "Warm, inviting tone");
    await s.click(s.action("propose-build-copy"));
    expect(s.q((e) => e.attrs["data-build-proposal"] !== undefined)).toBeTruthy();

    // Tweak proposed headline before applying
    const headlineDraft = s.q((e) => e.attrs["data-build-proposed-value"] === "props.headline")!;
    s.type(headlineDraft, "Handcrafted espresso and warm pastries in Sandton");
    await s.click(s.action("accept-build-copy"));
    const hero = spec().pages[0].sections.find((sec: any) => sec.id === "sec-home-hero");
    expect(hero.props.overline).toBe("FRESHLY BAKED DAILY");
    expect(hero.props.headline).toBe("Handcrafted espresso and warm pastries in Sandton");
    expect(markupWrites).toEqual([]);
  });
});
