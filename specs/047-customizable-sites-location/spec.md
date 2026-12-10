# Feature Specification: Customizable Sites Location (LocalWP-Style Sites Root)

**Feature Branch**: `047-customizable-sites-location`
**Created**: 2026-12-11
**Status**: Active

## Summary

Adopt a LocalWP-style customizable Sites Root for SiteSpec Studio so creators always know and control where new projects live on disk, rather than accidentally creating projects inside the SiteSpec source repository.

## User Scenarios & Acceptance Criteria

1. **Configurable Default Sites Folder (`~/.sitespec/config.json`)**:
   - SiteSpec Studio stores user-level Studio preferences in `~/.sitespec/config.json` (overridable via `SITESPEC_CONFIG_FILE` / `options.configFile` for test isolation).
   - Default Sites Root is `~/SiteSpec Sites` (overridable via `--sites-dir <path>`, `SITESPEC_SITES_DIR`, or the saved `sitesDir` in `config.json`).
   - When Studio is launched with no explicit `--dir` workspace (e.g. `pnpm studio` from the SiteSpec repo root), new projects default to the Sites Root (`~/SiteSpec Sites/<slug>`) instead of the repo root.
   - When Studio is launched with an explicit `--dir <projectDir>` pointing to an existing project (or workspace), sibling-folder creation remains the default unless overridden by `--sites-dir` or the creator's custom destination input.
2. **Choose Destination Location on Project Creation (`+ New Project` Modal)**:
   - The **+ New Project** modal displays a **Save location (parent folder)** input pre-filled with the active default parent folder, supporting `~/...` and absolute paths.
   - A live destination preview displays the exact path that will be created (e.g. `~/SiteSpec Sites/harbor-bakery`).
   - An optional **"Save as default sites folder"** toggle lets the creator persist a custom parent path as their new default Sites Root in `~/.sitespec/config.json`.
   - Projects created outside the default Sites Root are recorded in `recentProjects` so they remain visible in the **Project Switcher**.
3. **Studio Sites Folder Settings (`GET / POST /api/studio/settings`)**:
   - Accessible from the **Project Switcher** header and **⚙ Dev Tools** menu via a clean **Sites Folder Settings** modal (`#sites-settings-modal`).
   - Displays the current Sites Root, default `~/SiteSpec Sites`, and lets the user save a new path or reset to default; saving immediately updates the active Sites Root and refreshes the Project Switcher list.
4. **Transparent Empty-Workspace Creation**:
   - When creating a project from the empty-workspace onboarding screen (`renderCreate`), the UI displays the exact folder path where `sitespec.yaml` will be written and supports creating inside the configured Sites Root when running from a non-project root like the SiteSpec repo.
5. **Security & Validation**:
   - Destination paths must resolve to absolute paths (after `~` expansion) and cannot point to filesystem root (`/`) or overwrite an existing `sitespec.yaml` (`409 SPEC_EXISTS`).
   - Archiving or deleting a project prunes it from `recentProjects`.
