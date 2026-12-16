import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  assertClientContentReady,
  ClientContentRequiredError,
  evaluateClientContentReadiness,
  loadClientContent,
  upsertClientPageContent,
} from "../../src/studio/client-content.js";

const tmpDirs: string[] = [];

function makeTempSpecFile(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-client-content-"));
  tmpDirs.push(dir);
  const specFile = path.join(dir, "sitespec.yaml");
  fs.writeFileSync(specFile, "version: '1.0'\n", "utf-8");
  return specFile;
}

afterEach(() => {
  while (tmpDirs.length) {
    const dir = tmpDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("client-content intake and readiness gate", () => {
  const pages = [
    { id: "page-home", title: "Home", path: "/" },
    { id: "page-services", title: "Services", path: "/services" },
  ];

  it("blocks generation when pages are missing content", () => {
    const specFile = makeTempSpecFile();
    const report = evaluateClientContentReadiness(pages, loadClientContent(specFile));
    expect(report.allReady).toBe(false);
    expect(report.readyCount).toBe(0);
    expect(report.missingPageIds).toEqual(["page-home", "page-services"]);
    expect(() => assertClientContentReady(specFile, pages)).toThrow(ClientContentRequiredError);
  });

  it("flags too-short and placeholder content", () => {
    const specFile = makeTempSpecFile();
    upsertClientPageContent(specFile, "page-home", "Too short.");
    upsertClientPageContent(
      specFile,
      "page-services",
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor."
    );
    const report = evaluateClientContentReadiness(pages, loadClientContent(specFile));
    expect(report.allReady).toBe(false);
    expect(report.pages[0].status).toBe("too_short");
    expect(report.pages[1].status).toBe("placeholder");
  });

  it("passes readiness gate once all pages have real client content", () => {
    const specFile = makeTempSpecFile();
    upsertClientPageContent(
      specFile,
      "page-home",
      "Northstar Logistics delivers temperature-controlled freight across 14 European hubs with 99.4% on-time arrival.",
      "Emphasize reliability and cold-chain compliance."
    );
    upsertClientPageContent(
      specFile,
      "page-services",
      "We offer dedicated refrigerated lanes, customs brokerage, and real-time GPS telemetry for pharmaceutical shippers."
    );
    const report = assertClientContentReady(specFile, pages);
    expect(report.allReady).toBe(true);
    expect(report.readyCount).toBe(2);
    expect(report.pages[0].notes).toBe("Emphasize reliability and cold-chain compliance.");
  });
});
