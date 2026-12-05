/**
 * Tests the preview shell's real script against a small stand-in DOM (no browser is needed).
 * It runs the exact code the page ships, so a regression in how it renders status shows up here.
 */
import { describe, it, expect, beforeEach } from "vitest";
import vm from "node:vm";
import { renderPreviewShell } from "../../src/preview/preview-shell.js";

class El {
  children: El[] = [];
  attrs: Record<string, string> = {};
  classes = new Set<string>();
  textContent = "";
  className = "";
  value = "";
  src = "";
  href = "";
  style: Record<string, string> = {};
  listeners: Record<string, Array<(e: unknown) => void>> = {};
  constructor(public id = "") {}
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
  getAttribute(k: string): string | undefined {
    return this.attrs[k];
  }
  addEventListener(type: string, fn: (e: unknown) => void): void {
    (this.listeners[type] ??= []).push(fn);
  }
  fire(type: string, event: unknown = {}): void {
    for (const fn of this.listeners[type] ?? []) fn(event);
  }
  closest(): El {
    return this;
  }
  classList = {
    add: (c: string) => this.classes.add(c),
    remove: (c: string) => this.classes.delete(c),
    contains: (c: string) => this.classes.has(c)
  };
  get hidden(): boolean {
    return this.classes.has("hidden");
  }
}

interface Harness {
  els: Record<string, El>;
  push(status: Record<string, unknown>): void;
  message(data: unknown): void;
  fetched: Array<{ url: string; method?: string }>;
  text(el: El): string;
  parentMessages: unknown[];
}

function boot(options: { embedded?: boolean } = {}): Harness {
  const html = renderPreviewShell();
  const script = /<script>([\s\S]*)<\/script>/.exec(html)![1];

  // Build one element per id in the markup, with the classes it starts with.
  const els: Record<string, El> = {};
  for (const m of html.matchAll(/<(\w+)([^>]*?)\sid="([^"]+)"([^>]*)>/g)) {
    const el = new El(m[3]);
    const cls = /class="([^"]*)"/.exec(m[2] + m[4]);
    for (const c of (cls?.[1] ?? "").split(/\s+/).filter(Boolean)) el.classes.add(c);
    els[m[3]] = el;
  }
  // The device switcher's buttons.
  for (const m of html.matchAll(/<button data-w="([^"]+)"( class="on")?>/g)) {
    const b = new El();
    b.setAttribute("data-w", m[1]);
    if (m[2]) b.classes.add("on");
    els.devices.appendChild(b);
  }

  const fetched: Harness["fetched"] = [];
  let statusPayload: unknown = {};
  const windowListeners: Record<string, Array<(e: unknown) => void>> = {};
  let source: { onmessage?: (e: { data: string }) => void } = {};

  const parentMessages: unknown[] = [];
  const windowObj: any = { addEventListener: (t: string, fn: (e: unknown) => void) => (windowListeners[t] ??= []).push(fn) };
  // Mirrors a real browser: window.top is the window itself unless this page is embedded in another one.
  windowObj.top = options.embedded ? {} : windowObj;
  windowObj.parent = { postMessage: (m: unknown) => parentMessages.push(m) };

  const context = vm.createContext({
    document: { getElementById: (id: string) => els[id], createElement: () => new El() },
    window: windowObj,
    fetch: (url: string, init?: { method?: string }) => {
      fetched.push({ url, method: init?.method });
      return Promise.resolve({ json: () => Promise.resolve(statusPayload) });
    },
    EventSource: function (this: unknown) {
      source = this as typeof source;
    }
  });
  vm.runInContext(script, context);

  return {
    els,
    fetched,
    push: (status) => source.onmessage!({ data: JSON.stringify(status) }),
    message: (data) => (windowListeners.message ?? []).forEach((fn) => fn({ data })),
    text: (el) => [el.textContent, ...el.children.map((c) => c.textContent)].join(" | "),
    parentMessages
  };
}

const ready = {
  state: "ready",
  siteName: "Acme Co",
  siteUrl: "http://127.0.0.1:4321",
  routes: ["/", "/about", "/contact"],
  pageCount: 3,
  problems: [],
  showingLastGood: false,
  notices: [],
  lastBuild: { at: "2026-12-01T09:00:00Z", durationMs: 120, filesChanged: 2, filesRemoved: 0, todoCount: 0, warningCount: 0 }
};

let h: Harness;
beforeEach(() => {
  h = boot();
});

describe("preview shell", () => {
  it("shows an up-to-date site: pill, counts, page list and the live site in the frame", () => {
    h.push(ready);
    expect(h.els.pill.textContent).toBe("Up to date");
    expect(h.els.pill.className).toBe("pill ready");
    expect(h.els.site.textContent).toBe("Acme Co");
    expect(h.els.meta.textContent).toContain("3 pages");
    expect(h.els.meta.textContent).toContain("2 files changed");
    expect(h.els.route.children.map((o) => o.textContent)).toEqual(["/", "/about", "/contact"]);
    expect(h.els.frame.src).toBe("http://127.0.0.1:4321/");
    expect(h.els.frame.hidden).toBe(false);
    expect(h.els.empty.hidden).toBe(true);
    expect(h.els.open.href).toBe("http://127.0.0.1:4321/");
    expect(h.els.problems.hidden).toBe(true);
  });

  it("says when dependencies are installing and keeps the frame hidden until the site is up", () => {
    h.push({ ...ready, state: "installing", siteUrl: undefined, routes: [], lastBuild: undefined, pageCount: 0 });
    expect(h.els.pill.textContent).toBe("Installing dependencies (first run only)");
    expect(h.els.pill.className).toBe("pill busy");
    expect(h.els.frame.hidden).toBe(true);
    expect(h.els.empty.hidden).toBe(false);
  });

  it("lists the problems and says the last good build is still showing", () => {
    h.push({
      ...ready,
      state: "error",
      showingLastGood: true,
      problems: [{ code: "VAL-REF-002", path: "$.pages[0]", message: "Target page does not exist" }]
    });
    expect(h.els.pill.className).toBe("pill error");
    expect(h.els.problems.hidden).toBe(false);
    const rows = h.els.problems.children.map((c) => c.textContent);
    expect(rows[0]).toBe("The spec has problems. Showing the last good build.");
    expect(rows[1]).toBe("VAL-REF-002  $.pages[0]  Target page does not exist");
    expect(h.els.frame.hidden).toBe(false);
  });

  it("says there is nothing to show yet when the first build has problems", () => {
    h.push({ ...ready, state: "error", siteUrl: undefined, routes: [], showingLastGood: false, lastBuild: undefined, problems: [{ message: "Bad YAML" }] });
    expect(h.els.problems.children[0].textContent).toMatch(/nothing to show yet/);
    expect(h.els.empty.textContent).toMatch(/Fix the problems above/);
    expect(h.els.frame.hidden).toBe(true);
  });

  it("truncates a long problem list and says how many more there are", () => {
    const problems = Array.from({ length: 15 }, (_, i) => ({ code: "VAL-X", message: `problem ${i}` }));
    h.push({ ...ready, state: "error", showingLastGood: true, problems });
    expect(h.els.problems.children).toHaveLength(1 + 12 + 1);
    expect(h.els.problems.children.at(-1)!.textContent).toBe("... and 3 more");
  });

  it("shows notices such as the draft warning and hides them when there are none", () => {
    h.push({ ...ready, notices: ["DRAFT BUILD: not approved.", "42 TODO placeholder(s) remain."] });
    expect(h.els.notice.hidden).toBe(false);
    expect(h.els.notice.textContent).toContain("DRAFT BUILD");
    h.push({ ...ready, notices: [] });
    expect(h.els.notice.hidden).toBe(true);
  });

  it("never turns problem text into markup", () => {
    h.push({ ...ready, state: "error", showingLastGood: true, problems: [{ message: '<img src=x onerror="alert(1)">' }] });
    expect(h.els.problems.children[1].textContent).toBe('<img src=x onerror="alert(1)">');
    expect(h.els.problems.children[1].children).toHaveLength(0);
  });

  it("follows the page picker and falls back to the home page when the current page disappears", () => {
    h.push(ready);
    h.els.route.value = "/contact";
    h.els.route.fire("change");
    expect(h.els.frame.src).toBe("http://127.0.0.1:4321/contact");
    expect(h.els.open.href).toBe("http://127.0.0.1:4321/contact");

    h.push({ ...ready, routes: ["/", "/about"], pageCount: 2 });
    expect(h.els.route.value).toBe("/");
    expect(h.els.frame.src).toBe("http://127.0.0.1:4321/");
  });

  it("does not reload the frame when a rebuild leaves the pages unchanged", () => {
    h.push(ready);
    h.els.route.value = "/about";
    h.els.route.fire("change");
    const before = h.els.frame.src;
    h.push({ ...ready, lastBuild: { ...ready.lastBuild, at: "2026-12-01T09:05:00Z" } });
    expect(h.els.frame.src).toBe(before);
  });

  it("switches the preview width from the device buttons", () => {
    h.push(ready);
    const [desktop, tablet, mobile] = h.els.devices.children;
    h.els.devices.fire("click", { target: mobile });
    expect(h.els.frame.style.width).toBe("390px");
    expect(mobile.classes.has("on")).toBe(true);
    expect(desktop.classes.has("on")).toBe(false);
    h.els.devices.fire("click", { target: tablet });
    expect(h.els.frame.style.width).toBe("820px");
  });

  it("reports what was clicked inside the site, and clears it again", () => {
    h.push(ready);
    h.message({ source: "sitespec:canvas", type: "sitespec:canvas:select", payload: { node: { type: "hero", pageSlug: "home", id: "sec-home-hero" } } });
    expect(h.els.foot.textContent).toBe("Selected: hero on the home page (sec-home-hero)");
    h.message({ source: "sitespec:canvas", type: "sitespec:canvas:deselect" });
    expect(h.els.foot.textContent).toMatch(/Click a section/);
    h.message({ source: "something-else", type: "sitespec:canvas:select", payload: { node: { type: "evil" } } });
    expect(h.els.foot.textContent).toMatch(/Click a section/);
  });

  it("asks for a rebuild with a POST", () => {
    h.els.rebuild.fire("click");
    expect(h.fetched.at(-1)).toEqual({ url: "/api/rebuild", method: "POST" });
  });
});

describe("forwarding clicks to a host page (the Studio)", () => {
  const SELECT = { source: "sitespec:canvas", type: "sitespec:canvas:select", payload: { node: { id: "sec-home-hero", type: "hero-banner", pageSlug: "home" } } };
  const DESELECT = { source: "sitespec:canvas", type: "sitespec:canvas:deselect", payload: {} };

  it("passes a selection message on, unchanged, when the shell is embedded in another page", () => {
    const embedded = boot({ embedded: true });
    embedded.push(ready);
    embedded.message(SELECT);
    expect(embedded.parentMessages).toEqual([SELECT]);
  });

  it("also forwards a deselect", () => {
    const embedded = boot({ embedded: true });
    embedded.message(DESELECT);
    expect(embedded.parentMessages).toEqual([DESELECT]);
  });

  it("does not forward when the shell is opened on its own (window.top is itself)", () => {
    const standalone = boot({ embedded: false });
    standalone.message(SELECT);
    expect(standalone.parentMessages).toEqual([]);
    // It still updates its own footer either way.
    expect(standalone.els.foot.textContent).toMatch(/Selected: hero-banner on the home page \(sec-home-hero\)/);
  });

  it("never forwards a message from something other than the embedded site", () => {
    const embedded = boot({ embedded: true });
    embedded.message({ source: "not-the-canvas", type: "sitespec:canvas:select", payload: { node: { id: "x" } } });
    expect(embedded.parentMessages).toEqual([]);
  });
});
