# Data Model: CMS Theme & Styling Entities

**Feature**: `019-cms-design-styling`

---

## 1. Domain Entities

### `CMSThemeTokenSet`
Captures normalized color and typography tokens ready for injection into target admin dashboards:
- `primary` (string): Hex color code for main actions and brand identity.
- `primaryHover` (string): Darkened/lightened shade for hover states.
- `primaryActive` (string): Active state shade.
- `primaryContrastText` (string): `#ffffff` or `#0f172a`, calculated dynamically via WCAG luminance.
- `fontFamily` (string, optional): Font family inherited from `spec.designSystem.typography.fontFamilies.body`.

### `CMSBrandIdentity`
Information used to brand the admin UI headers and browser tabs:
- `brandName` (string): Display name of the business or application.
- `logoUrl` (string, optional): Direct URL/path to brand logo.
- `monogram` (string): 2-letter uppercase initials for compact icons/favicons.
- `faviconUrl` (string, optional): Favicon link.

### `CMSThemeArtifact`
Represents generated files written to the target CMS project directory:
- `path` (string): Destination path relative to CMS root (e.g., `src/app/(payload)/custom.scss`).
- `content` (string): The code content of the file.
- `type` (enum): `'stylesheet' | 'component' | 'config-fragment'`.

---

## 2. Mapping from SiteSpec

| SiteSpec Property | Target CMS Theme Property |
| :--- | :--- |
| `spec.site.name` | `CMSBrandIdentity.brandName` |
| `spec.designSystem.colors.semantic.light.actionPrimary` | `CMSThemeTokenSet.primary` |
| `spec.designSystem.colors.semantic.light.actionSecondary` | `CMSThemeTokenSet.accent` |
| `spec.designSystem.brand.logoUrl` | `CMSBrandIdentity.logoUrl` |
| Calculated monogram from `spec.site.name` | `CMSBrandIdentity.monogram` |
| Calculated luminance against white | `CMSThemeTokenSet.primaryContrastText` |
