# From research to a generated site

This is the working loop for a new site: **research → structure → validate → approve → generate**.
Every command here runs from the repository root, straight from source. No build step is needed.

```
audiences + goals ─▶ research sources ─▶ findings ─▶ pages cite findings ─▶ validate ─▶ approve ─▶ generate
        ▲                                                                       │
        └────────────────────  warnings tell you what the research missed ◀─────┘
```

## 1. Scaffold a blank blueprint

```bash
pnpm install
pnpm sitespec init --name "Acme Logistics" --out ../acme
```

`init` defaults to the `research-first` template: a valid, `draft` spec with one audience, one goal,
two research sources, two findings and three pages, wired together. Every placeholder is marked `TODO`:

```bash
grep -n TODO ../acme/sitespec.yaml
```

The other templates (`professional-services`, `saas`, ...) are complete sample sites for fictional
businesses. Use them to see what a finished spec looks like, never as the base for a real client.

## 2. Do the research, then record it

Work top to bottom in `sitespec.yaml`.

| Section | What goes in it | Rules the schema enforces |
| :--- | :--- | :--- |
| `site.audiences` | Who the site is for and what they need | `id` is kebab-case |
| `site.goals` | Outcomes that justify the site; `targetPageId` names the page that delivers it | `priority`: use `primary` for the main one |
| `research.sources` | Where evidence came from | `type` is one of `interview`, `survey`, `analytics`, `stakeholderWorkshop`, `contentAudit`, `competitorReview`, `usabilityTest`, `other`; `date` is `YYYY-MM-DD` |
| `research.findings` | One observed fact each | needs at least one `sourceIds` entry; `confidence` is `low`, `medium` or `high`; optional `audienceIds` and `implication` |
| `research.iaRationale` | Why the page structure follows from the findings | free text |

**Letting the assistant read your notes.** In the Studio's Research stage you can paste notes or a transcript and ask
the assistant to propose findings (see the README). Each proposal carries a quote that must appear word for word in
your notes, and nothing is added until you accept it. Verification shows the quote exists in your notes, not that
the claim is true, so read the statement beside its quote before accepting. The notes go to the model provider you
choose and are stored in `.sitespec/notes/`, which is gitignored by default.

Write findings as observations ("7 of 9 interviewees looked for pricing first"), and put the
consequence in `implication`. A finding with no implication is trivia.

## 3. Make the pages answer to the research

Each page declares what it is for:

```yaml
pages:
  - id: page-home
    purpose: Convince procurement leads we can handle multi-country freight.
    rationale: Finding finding-primary-need shows buyers screen on coverage first.
    audienceIds: [primary-audience]
    goalIds: [primary-conversion]
    evidenceIds: [finding-primary-need]
```

Validation then checks the loop is closed:

| Code | Fires when | What to do |
| :--- | :--- | :--- |
| `VAL-CON-008` | A non-`system` page names no audience | Add `audienceIds`, or set `kind: system` |
| `VAL-CON-009` | An audience is served by no page | Map a page to it, or delete the audience |
| `VAL-CON-011` | A finding is cited by no page | Cite it in some page's `evidenceIds`, or drop it |

These are **warnings**, so a plain `validate` still exits 0. Add `--strict-warnings` to make them fail
(exit code 1), which is what you want while the research is being finalised:

```bash
pnpm sitespec validate ../acme/sitespec.yaml --strict-warnings
```

The checks only activate once at least one page declares `audienceIds` (the finding check also needs
at least one page citing `evidenceIds`). The `research-first` starter does both from the start.

### Revamping an existing site

Record what happens to every legacy URL in `urlMigration`:

```yaml
urlMigration:
  urlMap:
    - id: old-about
      legacyPath: /about-us
      action: redirect        # redirect | merge | retire | keep
      targetPageId: page-home # required for redirect
```

`VAL-REF-002` is an error if a `redirect` has no `targetPageId`. `VAL-CON-010` warns if a legacy
path is still served by a live page but marked something other than `keep`.

## 4. Look at it

```bash
pnpm sitespec dev ../acme/sitespec.yaml     # http://localhost:4400
```

This runs the **real generated site** in Astro dev mode and rebuilds it each time you save the spec, so you see
every research and structure decision reflected in the actual pages. It is a draft preview: it needs a valid spec
but not an approved one, and the bar tells you how many `TODO` placeholders are still on screen.

- Saving a spec with a problem does not break the preview. The last good build stays on screen and the problems
  are listed with their codes until you fix them.
- Adding a page makes it appear; deleting one removes it (the generator deletes the files for pages that no longer
  exist). Dependencies are installed once, on the first run, into `.sitespec/preview/`.
- `pnpm sitespec preview` is the older blueprint preview that renders the spec itself rather than the generated
  site. `pnpm studio` is a separate guided wizard that picks an archetype template and overlays your copy; it does
  not collect research.

### Inspect the blueprint

```bash
pnpm sitespec visualize ../acme/sitespec.yaml     # http://localhost:4200
```

Every tab is derived from the spec and says so when the spec defines nothing for it (there is no sample data).
The ones that matter most for this process:

- **User Journeys** and **Lineage Traceability**: each page traced to the audiences it serves, the goals it
  supports and the findings (and their sources) that justify it, plus the gaps: audiences no page serves,
  pages that name no audience, goals no page supports, findings no page cites.
- **Governance & Review**: how finished each part of the spec is (the share of its text that is not a `TODO`
  placeholder) and the four rules the generation gate applies, each shown as holding or not.

## 5. Review and approve

Statuses are `draft`, `in_review`, `approved`, `archived`. To approve, set both the status and the
approval record, then re-stamp the hash:

```yaml
metadata:
  status: approved
  approval:
    approvedBy: Jane Client, Director
    approvedAt: 2026-12-01T09:00:00Z
```

```bash
pnpm sitespec hash ../acme/sitespec.yaml --write
pnpm sitespec validate ../acme/sitespec.yaml --strict-warnings --verify-hash
# ...
# Ready for Generation:   YES
```

"Ready for Generation" means *valid and approved with sign-off*. Any later edit changes the content
hash, so `--verify-hash` fails with `VAL-CON-001` until someone re-stamps it. That is the intended
tamper evidence: an approved blueprint can't be quietly changed.

## 6. Generate

`generate` is gated, so there are two kinds of build.

**Draft build** (a preview while you research and structure; no approval needed):

```bash
pnpm sitespec generate ../acme/sitespec.yaml --out ../acme-site --clean --draft
```

It still requires a spec that passes validation, but skips the approval, content-hash and placeholder
checks, prints a `DRAFT BUILD` warning, and says how many `TODO` placeholders will appear in the site.
Never publish a draft build.

**Approved build** (the real thing):

```bash
pnpm sitespec generate ../acme/sitespec.yaml --out ../acme-site --clean
cd ../acme-site && npm install && npm run build
```

This refuses unless **all** of these hold, and the refusal lists each failure with its fix:

1. The spec passes validation with no errors.
2. `metadata.status` is `approved` with an `approval` record.
3. The content hash matches the content (an edit after sign-off fails here until re-stamped).
4. No string in the spec still contains a `TODO` placeholder.

Add `--strict-warnings` to also refuse while the validator reports warnings. A refused build never
touches the output folder.

## What is and is not enforced

- `generate` enforces the gate above. `spin`, `create-sitespec` and the Studio build button still
  compile without it, so treat anything they produce as a draft.
- `validate` only checks the content hash when you pass `--verify-hash`.
- `research` itself is optional in the schema, and a spec with no research validates. The
  `research-first` starter has it, but nothing forces you to keep it.
- `hash --write` changes only the hash value, so your key order and comments are preserved.

## Gotchas

- Edit with a YAML 1.2 tool (or by hand). A YAML 1.1 round-trip (for example PyYAML) rewrites the
  unquoted `createdAt` / `updatedAt` values and makes them fail with `Invalid datetime`.
- IDs are kebab-case everywhere, and references (`sourceIds`, `audienceIds`, `evidenceIds`,
  `targetPageId`) must match an existing id.
- Pages linked from navigation must be `static` or `collectionIndex`, not `system`.
- Test runs rewrite tracked files under `.sitespec/` and `tmp/`. Discard those before committing.
- `generate --clean` currently behaves like a normal sync: it does not delete files the generator did not write.
- `site.tagline` is not rendered by any generated page, so editing it changes nothing in the preview.
