# Tasks: Multi-Page Content Deep-Linking & Rich Text AST Serializer

**Branch**: `feature/022-richtext-ast-serializer` | **Date**: 2026-11-15 | **Status**: In Progress

---

## Task List

- [x] **Task 1: Create AST Serializer Core** `packages/astro-generator/src/serializers/lexical-serializer.ts`
  - Bitmask text format resolution (`1`=bold, `2`=italic, `4`=strikethrough, `8`=underline, `16`=code)
  - Elements: `paragraph`, `heading` (h1-h6), `list` (ul/ol), `listitem`, `quote`, `link`
  - Media & Upload nodes: `<figure><img ... /><figcaption>...</figcaption></figure>`
  - Internal relationship deep-linking resolution (`/services/[slug]`, `/case-studies/[slug]`, etc.)
  - Entity escaping for XSS protection
  - Polymorphic fallback (strings, arrays, Lexical root)

- [x] **Task 2: Export Serializer from Package** `packages/astro-generator/src/index.ts`
  - Re-export `serializeLexicalAst`, `serializeRichText`, and AST types.

- [x] **Task 3: Update RichText.astro Template** `packages/astro-generator/src/registry/templates/RichText.astro`
  - Update template to import and invoke `serializeRichText(content)` and render sanitized HTML with `<Fragment set:html={html} />`.

- [x] **Task 4: Implement Unit Tests** `packages/astro-generator/tests/lexical-serializer.test.ts`
  - Paragraph & headings
  - Complex nested formatting (bold + italic + code)
  - Lists (ordered & unordered)
  - Links with internal doc deep linking & target/rel
  - Embedded upload/media nodes
  - Plain string / markdown fallback
  - XSS injection prevention tests

- [x] **Task 5: Monorepo Verification & Integration Test**
  - Run `npx vitest run packages/astro-generator/tests/lexical-serializer.test.ts`
  - Run full test suite `pnpm test` (all 150+ test files passing)
