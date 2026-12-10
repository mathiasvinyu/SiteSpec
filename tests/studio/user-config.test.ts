import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  ConfigPathError,
  StudioConfigStore,
  defaultSitesDir,
  expandHomePath,
  formatDisplayPath
} from "../../src/studio/user-config.js";

describe("StudioConfigStore & Sites Root paths (047)", () => {
  const dirs: string[] = [];

  afterEach(() => {
    while (dirs.length) fs.rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  const makeTemp = () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-cfg-"));
    dirs.push(dir);
    return dir;
  };

  it("expands ~ paths, formats display paths, and rejects empty, relative, or root paths", () => {
    const fakeHome = "/Users/tester";
    expect(defaultSitesDir(fakeHome)).toBe("/Users/tester/SiteSpec Sites");
    expect(expandHomePath("~/Client Sites", fakeHome)).toBe("/Users/tester/Client Sites");
    expect(expandHomePath("~", fakeHome)).toBe("/Users/tester");
    expect(expandHomePath("/Volumes/Work/Sites", fakeHome)).toBe("/Volumes/Work/Sites");
    expect(formatDisplayPath("/Users/tester/Client Sites/acme", fakeHome)).toBe("~/Client Sites/acme");
    expect(formatDisplayPath("/Volumes/Work/Sites", fakeHome)).toBe("/Volumes/Work/Sites");

    for (const bad of ["", "   ", "relative/path", "../outside", "/"]) {
      expect(() => expandHomePath(bad, fakeHome)).toThrow(ConfigPathError);
    }
  });

  it("persists custom sitesDir, resets to default, and manages recentProjects cleanly", () => {
    const tmp = makeTemp();
    const fakeHome = path.join(tmp, "home");
    const cfgFile = path.join(tmp, "config.json");
    const store = new StudioConfigStore({ configPath: cfgFile, homeDir: fakeHome });

    expect(store.getSitesDir()).toBe(path.join(fakeHome, "SiteSpec Sites"));

    const saved = store.setSitesDir("~/My Custom Sites");
    expect(saved).toBe(path.join(fakeHome, "My Custom Sites"));
    expect(store.getSitesDir()).toBe(path.join(fakeHome, "My Custom Sites"));
    expect(fs.existsSync(cfgFile)).toBe(true);

    // Recent projects deduplicate and keep newest first
    const p1 = path.join(tmp, "custom-a");
    const p2 = path.join(tmp, "custom-b");
    store.addRecentProject(p1);
    store.addRecentProject(p2);
    store.addRecentProject(p1);
    expect(store.getRecentProjects()).toEqual([p1, p2]);

    store.removeRecentProject(p1);
    expect(store.getRecentProjects()).toEqual([p2]);

    // Resetting sitesDir restores default while preserving recentProjects
    const reset = store.resetSitesDir();
    expect(reset).toBe(path.join(fakeHome, "SiteSpec Sites"));
    expect(store.getSitesDir()).toBe(path.join(fakeHome, "SiteSpec Sites"));
    expect(store.getRecentProjects()).toEqual([p2]);
  });
});
