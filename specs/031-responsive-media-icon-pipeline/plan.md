# Implementation Plan - Feature 031: Responsive CMS Media Pipeline & SVG Icon System

## Technical Architecture

### 1. CMS Image Component (`CMSImage.astro`)
- File: `packages/astro-generator/src/interactive/templates/cms-image.ts`
- Normalizes input media:
  - If given a Payload object: `{ url: '/media/img.png', alt: '...', width: 1200, height: 800, sizes?: {...} }`
  - If given a string URL or asset ID: resolves against asset dictionary or prepends `PAYLOAD_PUBLIC_SERVER_URL`
- Outputs:
  ```html
  <img
    src={resolvedUrl}
    alt={resolvedAlt}
    width={width}
    height={height}
    loading={priority ? 'eager' : 'lazy'}
    decoding="async"
    class={className}
    style={`aspect-ratio: ${aspectRatio}; object-fit: cover; ...`}
  />
  ```

### 2. Zero-JS SVG Icon Component (`Icon.astro`)
- File: `packages/astro-generator/src/interactive/templates/icon.ts`
- Dictionary of curated SVG paths:
  - `shield`, `shield-check`, `zap`, `cpu`, `lock`, `check`, `arrow-right`, `external-link`, `globe`, `server`, `database`, `code`, `chart`, `layers`, `refresh`, `star`, `sparkles`, `user`, etc.
- Renders:
  ```html
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <Fragment set:html={iconSvgPath} />
  </svg>
  ```

### 3. Registry Component Integration
- Update `FeatureGrid.astro`: render `<Icon name={item.icon || 'zap'} />` inside feature card badges.
- Update `PricingTable.astro`: render `<Icon name="check" size={18} />` for tier feature checkmarks.
- Update `Hero.astro`: support background image rendering with `<CMSImage />`.

### 4. Engine Registration & Test Suite
- Add generator entries in `packages/astro-generator/src/generator.ts`.
- Add test suite in `packages/astro-generator/tests/media-icon.test.ts`.
- Synchronize files to `my-headless-corp/apps/web`.
