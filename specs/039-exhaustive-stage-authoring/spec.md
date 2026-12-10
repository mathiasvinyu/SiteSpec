# Feature Specification: Exhaustive 7-Stage Authoring & Interactive Structure Builder

**Feature Branch**: `039-exhaustive-stage-authoring`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Exhaust each of the Brief, Research, Structure, Design, Build, Review & Approve, Publish stages so there are enough rich artefacts to produce a premium output. The Structure stage should actively help shape the sitemap and each page's sections, all without pre-made templates or hand-editing raw YAML."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Shape the Sitemap & Per-Page Section Plans in Structure (Priority: P1)

In the **Structure** stage, a user constructs and refines their website's information architecture from scratch: adding, editing, reordering, and removing pages; assigning URL paths, purposes, rationales, and navigation placement; linking each page to the audiences it serves, goals it supports, and research findings that justify it; and adding, reordering, or removing canonical sections on every page.

**Why this priority**: Structure is the bridge between research insights and page content. Without interactive sitemap and section-plan shaping, users starting from a blank scaffold cannot shape a real multi-page website without editing YAML by hand.

**Independent Test**: Open a blank project on the Structure stage, add a new page (e.g. "Services" at `/services`), link it to an audience, goal, and research finding, add two sections (e.g. a Feature Grid and an FAQ Accordion) to that page, reorder them, and verify the specification validates cleanly with updated navigation and zero traceability gaps.

**Acceptance Scenarios**:

1. **Given** a project in the Structure stage, **When** a user creates a new page with a title, URL path, purpose, and rationale, **Then** the page is added to the sitemap with valid SEO defaults and primary navigation wiring, and immediately appears in the Structure outline.
2. **Given** an existing page in the Structure stage, **When** a user links or unlinks target audiences, goals, and research findings on that page, **Then** the traceability checks update immediately and highlight any remaining unserved audiences, unsupported goals, or uncited findings.
3. **Given** any page in the Structure stage, **When** a user adds a section from the canonical section catalog (such as Hero, Page Header, Feature Grid, Split Content, Stats Band, Process Steps, FAQ Accordion, Pricing Table, Trust Badges, CTA Banner, Rich Text, or Comparison Matrix), **Then** the section is inserted with schema-valid starter slots ready for copywriting in the Build stage, and can be reordered or removed.
4. **Given** a project with multiple pages, **When** a user deletes a non-home page, **Then** the system asks for confirmation, removes the page and any primary-navigation link targeting it, and refuses deletion if the home page is targeted or if deletion would leave zero pages.

---

### User Story 2 - Exhaust Brief & Research Artefacts Directly in the Studio (Priority: P1)

In the **Brief** and **Research** stages, a user builds complete, rich business and evidence artefacts through structured controls—defining site identity, business summary, value proposition, target audiences with concrete needs, prioritized goals, research sources, and findings—without editing raw YAML.

**Why this priority**: Downstream structure, copy, and design decisions are only as strong as the Brief and Research artefacts feeding them. Today users can only fill placeholders one text box at a time via the Next Step card and cannot add/edit/remove audiences, goals, sources, or manual findings.

**Independent Test**: Open a blank project, edit site identity and business summary, add a second target audience and a secondary goal in Brief, add a manual research source and finding in Research, and confirm every stage check updates live and the specification validates with a fresh content hash.

**Acceptance Scenarios**:

1. **Given** a project in the Brief stage, **When** a user edits site name, tagline, domain, business summary, and value proposition, **Then** all changes persist atomically and pass specification validation.
2. **Given** a project in the Brief stage, **When** a user adds, edits, or removes an audience (name and needs) or a goal (name and primary/secondary priority), **Then** the updated lists persist cleanly and prevent removing the last remaining audience or primary goal without warning/validation protection.
3. **Given** a project in the Research stage, **When** a user adds or edits a research source (title, type, date, notes) and adds or edits a finding (statement, confidence, implication, linked sources, linked audiences), **Then** the finding appears in the Research list and becomes immediately selectable as evidence in the Structure stage.
4. **Given** a project in the Research stage, **When** a user also pastes notes and runs the BYOK Research Assistant, **Then** quote-verified accepted findings integrate seamlessly alongside manually authored sources and findings.

---

### User Story 3 - Exhaust Design Direction, Rich Build Editing & Review Traceability (Priority: P2)

In the **Design**, **Build**, and **Review & Approve** stages, a user shapes full visual direction (brand personality, visual density, surface style, corner style, WCAG-verified colours, and typography), authors complete section copy including adding/removing repeating list items and picking CTA target pages, and inspects a full traceability and validation summary before recording sign-off.

**Why this priority**: Premium generated output requires expressive visual direction beyond 4 colours and full authoring over repeating section lists (feature cards, FAQ Q&As, pricing tiers, process steps) plus clear confidence during Review & Approve.

**Independent Test**: In Design, update brand personality, density, surface style, corner style, colours, and fonts; in Build, open a Feature Grid or FAQ section, add a new item, edit its text, link a CTA to another page, and remove an extra item; in Review & Approve, inspect the traceability summary and record sign-off.

**Acceptance Scenarios**:

1. **Given** a project in the Design stage, **When** a user updates brand personality traits, visual density (`spacious`, `balanced`, `compact`), surface style (`flat`, `subtle-elevation`, `bordered`, `glass`), corner style (`sharp`, `rounded`, `pill`), semantic colours, typography, or corner radius, **Then** all tokens validate against WCAG AA contrast rules and persist cleanly.
2. **Given** a section with a repeating list of items (such as feature items, FAQ Q&As, pricing tiers, process steps, stats, or trust badges) in the Build stage or click-to-edit panel, **When** a user adds a new item, edits any item's text fields, or removes an item (while at least one item remains), **Then** the updated list saves cleanly through the validated editor.
3. **Given** a section with a call-to-action in the Build stage or click-to-edit panel, **When** a user selects a target page from the project's current sitemap, **Then** the CTA target reference updates safely without typing raw page IDs.
4. **Given** a project in the Review & Approve stage, **When** a user inspects the review screen, **Then** they see a complete summary of audiences served, goals supported, findings cited, open validation issues, and placeholder counts before recording named sign-off.

---

### Edge Cases

- **Duplicate page paths or IDs**: Attempting to add a page whose URL path already exists (e.g. `/about` twice) MUST be refused cleanly with an inline explanation without corrupting the specification.
- **Deleting an audience, goal, source, finding, or page that is referenced elsewhere**: Removing a referenced item MUST either cleanly refuse with the exact validation reason or clean up dependent navigation links atomically so the specification never ends up invalid.
- **Editing an approved specification from any stage form**: Every new Brief, Research, Structure, Design, or Build form MUST enforce the same approval-revocation confirmation and concurrent-edit conflict detection as existing edits.
- **Empty or single-item constraints**: Removing the last section of a page, the home page, or the last required item in a section list (e.g. the only FAQ item) MUST be prevented cleanly in the UI and validated on the backend.
- **AI Research Assistant + manual Research coexistence**: Accepting AI-proposed findings MUST never overwrite or conflict with manually added sources or findings.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The **Brief** stage MUST provide structured editing for site identity (name, tagline, primary domain), business profile (summary, value proposition, industry), audiences (add, edit, remove, needs list), and goals (add, edit, remove, priority).
- **FR-002**: The **Research** stage MUST provide structured creation, editing, and removal of research sources and findings (linked to sources and audiences, with confidence level and implication) alongside the existing notes upload and quote-verified AI synthesis workflow.
- **FR-003**: The **Structure** stage MUST provide an interactive Sitemap Builder allowing users to add new pages (title, URL path, purpose, rationale, navigation toggle), edit page metadata, reorder pages, and remove non-home pages (cleaning up navigation references atomically).
- **FR-004**: The **Structure** stage MUST allow users to link and unlink audiences, goals, and research findings on each page with live traceability gap feedback.
- **FR-005**: The **Structure** stage MUST allow users to add canonical sections from the supported component catalog onto any page (with valid starter props and automatic CTA target resolution), reorder sections, and remove sections (when a page has more than one section).
- **FR-006**: The **Design** stage MUST allow editing brand personality tags, visual density, surface style, corner style, semantic colours (with live WCAG contrast feedback and automatic readable `textOnBrand`), typography font families, and corner radius.
- **FR-007**: The **Build** stage and inline section editor MUST support adding and removing items in repeating section lists (feature items, FAQ items, stats, process steps, trust badges, pricing tiers) and choosing CTA target pages from a dropdown of existing project pages.
- **FR-008**: The **Review & Approve** stage MUST present an auditable traceability summary (audience coverage, goal support, finding citations, placeholder count, and validation status) directly above the sign-off action.
- **FR-009**: Every edit across all seven stages MUST route exclusively through the single validated specification editor, preserving YAML comments/formatting, stamping the canonical content hash, checking ETags, and requiring explicit confirmation before revoking an existing approval.

### Key Entities

- **Brief Artefacts**: Site identity, business summary/value proposition, target audiences (with needs), and prioritized goals.
- **Research Artefacts**: Research sources (type, title, date, notes), raw notes/transcripts, and evidence-backed findings (statement, confidence, implication, source links, audience links).
- **Sitemap & Section Plan**: Ordered list of pages (title, path, purpose, rationale, navigation presence, audience/goal/finding links) and each page's ordered list of canonical sections from the component catalog.
- **Design Direction**: Brand personality traits, visual density, surface style, corner style, WCAG-verified semantic colour tokens, typography families, and radii.
- **Section Content**: Editable text fields, nested object fields, repeating list items, and validated page-reference CTA links.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user starting from a blank scaffold can complete all 7 stages—adding at least one new audience, one new goal, one new research source & finding, one new page with newly added sections, customized design direction, and edited list-item copy—and reach an approved, generated multi-page website using **zero manual YAML edits**.
- **SC-002**: 100% of stage edits preserve existing YAML comments, produce a specification with zero validation errors and a verified content hash, and enforce approval-revocation confirmation on approved projects.
- **SC-003**: Users can add a new page and compose its sections in the Structure stage in under 30 seconds with immediate traceability and navigation synchronization.
- **SC-004**: 100% of automated unit, integration, panel, standalone CLI, and real-browser Playwright end-to-end tests pass on branch `039-exhaustive-stage-authoring`.

## Assumptions

- This feature focuses on exhausting the **data model, backend authoring actions, and stage-level interactive editors** inside the existing Project screen so every stage can produce rich artefacts cleanly.
- The visual polish, top-level persistent **+ New Project** header chrome, and novice-first layout redesign of the overall Studio shell will follow in the next dedicated feature branch (`040-novice-studio-ui-rework`), building directly on the exhaustive stage capabilities established here.
- All canonical component types available to add in the Structure stage come strictly from the schema's closed canonical component catalog (`CANONICAL_COMPONENT_TYPES`)—no pre-made industry page templates or canned marketing copy.
