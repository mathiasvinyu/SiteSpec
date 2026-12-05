/**
 * Click-to-edit depends on three pieces of real code agreeing on one message shape:
 *   1. the bridge script embedded in every generated page (this file),
 *   2. the preview shell, which forwards that message to whatever embeds it (tests/preview/preview-shell.test.ts),
 *   3. the Studio's Project panel, which reacts to the forwarded message (tests/studio/studio-project-panel.test.ts).
 *
 * This test runs the actual bridge script - extracted from the real template, not reimplemented - against a small
 * stand-in DOM, clicks an element carrying the `data-block-id` the generator writes, and checks the posted message
 * against the shape the other two links expect: `{ source: 'sitespec:canvas', type: 'sitespec:canvas:select',
 * payload: { node: { id, ... } } }`.
 */
import { describe, it, expect } from "vitest";
import vm from "node:vm";
import { generateLivePreviewListenerTemplate } from "../src/interactive/templates/live-preview-listener.js";

/** A minimal element: just enough DOM for the bridge's click handling to run (not its hover overlay visuals). */
class Node {
  attrs: Record<string, string> = {};
  style: Record<string, string> = {};
  className = "";
  children: Node[] = [];
  parentElement: Node | null = null;
  textContent = "";
  constructor(public tag = "div") {}
  hasAttribute(k: string): boolean {
    return k in this.attrs;
  }
  getAttribute(k: string): string | null {
    return this.attrs[k] ?? null;
  }
  setAttribute(k: string, v: string): void {
    this.attrs[k] = v;
  }
  appendChild(c: Node): Node {
    this.children.push(c);
    c.parentElement = this;
    return c;
  }
  getBoundingClientRect(): { top: number; left: number; width: number; height: number } {
    return { top: 0, left: 0, width: 0, height: 0 };
  }
}

function extractInlineScript(): string {
  const template = generateLivePreviewListenerTemplate();
  const match = /<script is:inline define:vars=\{\{ serverUrl \}\}>([\s\S]*?)<\/script>/.exec(template);
  if (!match) throw new Error("Could not find the bridge's inline script in the template; the extraction regex may be stale.");
  return match[1];
}

interface Bridge {
  posted: Array<Record<string, any>>;
  click: (target: Node) => void;
}

/** Runs the real bridge script. `embedded` mirrors whether the page is inside another window, as it is when the preview shell wraps it. */
function runBridge(embedded: boolean, pathname = "/"): Bridge {
  const script = "var serverUrl = 'http://localhost:3000';\n" + extractInlineScript();

  const posted: Array<Record<string, any>> = [];
  const listeners: Record<string, Array<(e: any) => void>> = {};
  const indicator = new Node("div");
  const body = new Node("body");
  const documentElement = new Node("html");

  const windowObj: any = {
    addEventListener: (t: string, f: (e: any) => void) => (listeners[t] ??= []).push(f),
    location: { pathname, href: `http://localhost:4321${pathname}` },
    scrollX: 0,
    scrollY: 0
  };
  // A real browser: window.self is always the window itself; window.top differs only when it is embedded.
  windowObj.self = windowObj;
  windowObj.top = embedded ? {} : windowObj;
  windowObj.parent = { postMessage: (m: Record<string, any>) => posted.push(m) };

  const doc = {
    getElementById: (id: string) => (id === "sitespec-live-preview-indicator" ? indicator : null),
    querySelector: () => null, // every overlay is created fresh; nothing is ever found already on the page
    createElement: (tag: string) => new Node(tag),
    body,
    documentElement
  };

  vm.runInNewContext(script, { window: windowObj, document: doc, Object, Math, Date });

  return {
    posted,
    click: (target: Node) => {
      const handlers = listeners.click ?? [];
      const event = { target, preventDefault: () => undefined, stopPropagation: () => undefined };
      for (const h of handlers) h(event);
    }
  };
}

/** A clicked block, exactly as the generator's BlockDispatcher renders one (see packages/astro-generator/src/interactive/templates/block-dispatcher.ts). */
function renderedBlock(sectionId: string, componentType: string): Node {
  const el = new Node("div");
  el.setAttribute("data-sitespec-block", componentType);
  el.setAttribute("data-block-id", sectionId);
  el.setAttribute("data-block-index", "0");
  return el;
}

describe("the real bridge script, clicked", () => {
  it("posts a selection message whose node.id is the clicked block's data-block-id", () => {
    const bridge = runBridge(true, "/");
    bridge.click(renderedBlock("sec-home-hero", "hero-banner"));

    expect(bridge.posted).toHaveLength(3); // two ready handshakes (Payload's and SiteSpec's), then the selection
    const message = bridge.posted.at(-1)!;
    expect(message).toMatchObject({ source: "sitespec:canvas", type: "sitespec:canvas:select" });
    expect(message.payload.node).toMatchObject({ id: "sec-home-hero", type: "hero-banner", pageSlug: "home" });
  });

  it("reads the page from the URL, the way the preview's route picker expects", () => {
    const bridge = runBridge(true, "/contact");
    bridge.click(renderedBlock("sec-contact-info", "rich-text-block"));
    expect(bridge.posted.at(-1)!.payload.node.pageSlug).toBe("contact");
  });

  it("posts a deselect message when the click lands outside any block", () => {
    const bridge = runBridge(true, "/");
    const outside = new Node("div"); // no data-block-id anywhere in its ancestry
    bridge.click(outside);
    expect(bridge.posted.at(-1)).toMatchObject({ source: "sitespec:canvas", type: "sitespec:canvas:deselect" });
  });

  it("finds the block through a child element, the way a real click on a headline or button would land", () => {
    const bridge = runBridge(true, "/");
    const section = renderedBlock("sec-home-cta", "cta-banner");
    const button = new Node("button");
    section.appendChild(button);
    bridge.click(button);
    expect(bridge.posted.at(-1)!.payload.node.id).toBe("sec-home-cta");
  });

  it("does nothing at all when the page is not embedded, matching the preview shell's own behaviour", () => {
    const bridge = runBridge(false, "/");
    bridge.click(renderedBlock("sec-home-hero", "hero-banner"));
    expect(bridge.posted).toEqual([]);
  });
});
