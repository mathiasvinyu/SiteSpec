# Implementation Plan: Multi-Page Content Deep-Linking & Rich Text AST Serializer

**Branch**: `feature/022-richtext-ast-serializer` | **Date**: 2026-11-15 | **Spec**: [specs/022-richtext-ast-serializer/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/022-richtext-ast-serializer/spec.md)

---

## 1. Summary

This plan designs the universal Rich Text AST Serializer in `@sitespec/astro-generator`. It allows Astro applications to take raw JSON AST structures emitted by Payload CMS Lexical Editor (and Sanity Portable Text) and deterministically compile them into semantic, styled HTML on the server.

The implementation consists of:
1. **`serializeLexicalAst(root)` Utility**: A pure functional recursive AST walker converting Lexical node types (`root`, `paragraph`, `heading`, `list`, `listitem`, `quote`, `link`, `upload`, `text`) into sanitized HTML.
2. **`RichText.astro` Component**: An Astro registry component that accepts `content: any` (Lexical JSON, Portable Text array, or plain string) and renders the serialized markup inside a styled `.prose` container.
3. **Dynamic Template Integration**: Binds `RichText.astro` into collection detail routes (e.g. `src/pages/services/[slug].astro`, `src/pages/case-studies/[slug].astro`).

---

## 2. Technical Context

- **Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0
- **Target Monorepo Packages**:
  - `@sitespec/astro-generator`
  - `@sitespec/adapter-framework`
- **Testing Framework**: Vitest (Unit & Integration tests)
- **Constraints**:
  - Zero client-side JavaScript required: serialization happens entirely at build/SSR time.
  - XSS Protection: HTML entity escaping on all text values.

---

## 3. Constitution Check

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Does rich text support canonical field definitions? | **PASS** | Supports any field of type `richText` or `markdown`. |
| **III. Single Source of Truth** | Does content live in the CMS? | **PASS** | CMS holds the content tree; Astro renders it natively. |
| **VI. Deterministic Generation** | Is AST serialization deterministic? | **PASS** | Pure recursive AST traversal mapping nodes to HTML. |

---

## 4. Phase 0: Research & Key Design Decisions

See [specs/022-richtext-ast-serializer/research.md](file:///Volumes/Sandbox/SiteSpec/specs/022-richtext-ast-serializer/research.md) for detailed Lexical node specifications:
- **Decision 1: Bitmask Format Flags in Lexical**:
  Payload's Lexical text nodes represent inline formats as bitmask numbers:
  - `1`: Bold (`<strong>`)
  - `2`: Italic (`<em>`)
  - `4`: Strikethrough (`<s>`)
  - `8`: Underline (`<u>`)
  - `16`: Code (`<code>`)
  The walker parses these bitmasks sequentially to wrap text nodes in the appropriate tags.
- **Decision 2: Polymorphic Input Support**:
  If `content` is an object with `root` (Lexical), an array (Sanity/Slate), or a plain string, `serializeRichText()` handles all three gracefully.

---

## 5. Phase 1: Data Model, Contracts & File Structure

### Artifacts Emitted
```text
specs/022-richtext-ast-serializer/
├── spec.md               # User requirements & functional criteria
├── plan.md               # Implementation strategy (this document)
├── research.md           # Lexical AST structure analysis
├── data-model.md         # Node schemas & AST interface definitions
├── quickstart.md         # Developer verification guide
└── contracts/
    └── richtext.ts       # TypeScript AST interfaces
```

### Proposed Codebase Changes
1. **`packages/astro-generator`**:
   - `src/serializers/lexical-serializer.ts`: Pure AST recursive compiler with bitmask format parsing and HTML escaping.
   - `src/registry/templates/RichText.astro`: Updated registry component embedding `serializeLexicalAst`.
   - `tests/lexical-serializer.test.ts`: Exhaustive test suite for paragraphs, headings, lists, quotes, inline formats, and links.

---

## 6. Execution Gates & Validation
- Unit tests in `packages/astro-generator/tests/lexical-serializer.test.ts` verifying all AST node types and bitmask formats.
- Full workspace test suite execution (`pnpm test`) passing with 100% green status.
