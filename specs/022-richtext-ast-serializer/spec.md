# Feature Specification: Multi-Page Content Deep-Linking & Rich Text AST Serializer

**Feature Branch**: `feature/022-richtext-ast-serializer`  
**Feature Number**: `022`  
**Created**: 2026-11-15  
**Status**: Draft  
**Input**: Sequence Roadmap Feature 2: "Multi-Page Content Deep-Linking & Rich Text Serializer (richtext-ast) - Complete rich-text component renderer converting Payload Lexical AST / Sanity Portable Text into responsive, accessible Astro HTML components with embedded media and internal content deep-linking."

---

## 1. Executive Summary

Headless CMS platforms store editorial copy as structured Abstract Syntax Trees (ASTs)—such as Payload's Lexical JSON nodes or Sanity's Portable Text blocks—rather than raw, unescaped HTML strings. 

Currently, frontend templates must either treat rich text fields as raw text strings or rely on third-party client-side rendering libraries.

**Feature 022** delivers the **Astro Rich Text AST Serializer & Content Deep-Linker**:
1. **Universal Rich Text Astro Component (`RichText.astro`)**: An isomorphic server-side serializer that accepts Lexical JSON / Portable Text / Markdown ASTs and compiles them into accessible, sanitized semantic HTML (`<p>`, `<h2>`, `<blockquote>`, `<ul>`, `<code>`, `<figure>`).
2. **Embedded Media & Upload Block Resolution**: Automatically resolves embedded media upload IDs into responsive Astro `<img />` elements with srcset, dimensions, and captions.
3. **Internal Content Deep-Linking**: Converts CMS relationship links (e.g. linking to a `service` or `case-study` document) into canonical site URLs (`/services/[slug]`) during serialization.

---

## 2. User Scenarios & Testing *(mandatory)*

### User Story 1 - Flawless Editorial Rich Text Rendering (Priority: P1) 🎯 MVP

As a content author writing long-form case studies or service guides in Payload CMS,  
I want headers, bullet lists, bold/italic text, blockquotes, and links created in the Lexical editor to render with beautiful typography on the Astro website,  
So that my editorial formatting looks professional and matches our brand design system.

**Why this priority**: Long-form editorial content is the core reason businesses adopt headless CMS platforms.

**Independent Test**:
1. In Payload Admin, enter a case study body with an `h2`, bold text, a 3-item unordered list, and a hyperlink.
2. Build and view the Astro page `http://localhost:4321/case-studies/[slug]`.
3. Verify that all typography tags render semantically within `.prose` typography styles.

**Acceptance Scenarios**:
1. **Given** a Lexical AST with root children (paragraph, heading, list, quote), **When** passed to `<RichText content={content} />`, **Then** it produces semantic HTML without unrendered JSON brackets or raw tags.
2. **Given** inline formats (bold, italic, strikethrough, underline, code), **When** serialized, **Then** matching semantic tags (`<strong>`, `<em>`, `<s>`, `<u>`, `<code>`) are emitted.

---

### User Story 2 - Embedded Media & Image Resolution (Priority: P2)

As a content editor embedding photos, diagrams, or graphics into rich text articles,  
I want embedded media nodes to automatically render as responsive image figures with alt text and captions,  
So that articles include rich visuals without broken image URLs.

**Why this priority**: Modern articles require visual media inline with text.

**Independent Test**:
1. In Payload, embed an uploaded image inside a Lexical body field.
2. Render the article in Astro; verify it outputs `<figure><img src="..." alt="..." /><figcaption>...</figcaption></figure>`.

---

### User Story 3 - CMS Document Relationship Deep-Linking (Priority: P3)

As a digital marketer adding callouts or links to other services in a case study,  
I want links pointing to other CMS documents to resolve to their live URL paths rather than document IDs,  
So that site visitors can navigate smoothly between related services and articles.

**Why this priority**: Enhances internal site link equity (SEO) and user journey conversion.

---

## 3. Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: `@sitespec/astro-generator` MUST export a `serializeRichText(node)` utility converting Lexical and standard AST nodes into clean HTML strings.
- **FR-002**: `@sitespec/astro-generator` MUST provide a registry component `src/components/registry/RichText.astro` that wraps `serializeRichText`.
- **FR-003**: The serializer MUST handle:
  - Paragraphs (`p`)
  - Headings (`h1`, `h2`, `h3`, `h4`, `h5`, `h6`)
  - Unordered (`ul`) and Ordered (`ol`) lists with list items (`li`)
  - Blockquotes (`blockquote`)
  - Inline formatting (bold, italic, underline, strikethrough, code)
  - Links (`a` with `href`, `rel`, `target`)
- **FR-004**: The serializer MUST support fallback string handling (if plain text or markdown string is passed instead of an AST object).
- **FR-005**: All routable dynamic detail templates (`[collection]/[slug].astro`) MUST use `<RichText />` for rich text body fields.

### Non-Functional Requirements
- **NFR-001 (Zero External Runtime Dependencies)**: Pure TypeScript AST traversal with zero reliance on heavy browser DOM libraries or unsafe `eval()`.
- **NFR-002 (XSS Protection)**: All text nodes and attribute values MUST be properly HTML-escaped during traversal.

---

## 4. Success Criteria *(mandatory)*

- **SC-001**: Complex Lexical AST payloads render into clean semantic HTML without errors.
- **SC-002**: 100% green tests in workspace unit test suite (`pnpm test`).
