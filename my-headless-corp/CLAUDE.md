# AI Agent Architecture & Guidelines for My Headless Corp

Welcome, AI Agent (Claude Code, Antigravity, Cursor, Copilot).

## ⚠️ Fundamental Rule: The Specification Is The Single Source Of Truth
**Never hand-edit code or schemas directly inside `apps/web` or `apps/cms` without first reviewing and updating `sitespec.yaml`.**
The entire digital web property is deterministically compiled from `sitespec.yaml`.

## Project Topology
- `sitespec.yaml`: Canonical SiteSpec definition of routes, themes, content collections, and page blueprints.
- `apps/web/`: Astro frontend application. Renders pages dynamically using block components and fetches data from Payload CMS.
- `apps/cms/`: Payload CMS v3 Next.js backend. Defines collections, globals, and Lexical rich-text fields.

## Prescribed Workflow For New Features or Content Changes
1. **Analyze `sitespec.yaml`**: Locate the relevant route, design token, or collection definition.
2. **Modify `sitespec.yaml`**: Add or adjust page routes, block patterns, or fields in the specification.
3. **Validate**:
   ```bash
   sitespec validate sitespec.yaml
   ```
4. **Compile & Regenerate**:
   ```bash
   sitespec generate sitespec.yaml --cms payload
   ```
5. **Develop & Verify**:
   ```bash
   pnpm dev:web    # Test frontend on http://localhost:4321
   pnpm dev:cms    # Test CMS on http://localhost:3000/admin
   ```
