# @sitespec/wordpress-adapter

WordPress Adapter v1 for the SiteSpec Platform.

Compiles validated, canonical SiteSpec website specifications into an intermediate WordPress Model Definition (WP-IR) and renders deterministic, drop-in WordPress plugin bundles.

## Features

- **Intermediate Representation (WP-IR)**: SiteSpec AST is first mapped to a strongly typed `WordPressModelDefinition` before rendering code.
- **Custom Post Types (CPTs)**: Registers CPTs with labels, hierarchical attributes, slugs, rewrite rules, and REST API exposure (`show_in_rest: true`).
- **Taxonomies**: Maps built-in categories/tags and custom hierarchical/flat taxonomies with strict CPT bindings.
- **Navigation**: Generates menu locations (`register_nav_menus`) and REST-compatible menu hierarchy structures.
- **Global Settings**: Registers core and business metadata via `register_setting` with JSON Schema validation and REST exposure without relying on ACF.
- **Native Relationships**: Models parent-child hierarchies and cross-entity references (`register_post_meta`) without external plugin dependencies.
- **Provenance & Idempotency**: Banners and `manifest.json` include SHA-256 specification hashes ensuring 100% deterministic, repeatable builds.

## Usage

```typescript
import { compileWordPressAdapter } from '@sitespec/wordpress-adapter';

const bundle = compileWordPressAdapter(siteSpec, {
  pluginSlug: 'my-site-content-model',
  pluginName: 'My Site Content Model'
});

// bundle.files contains plugin.php, manifest.json, and inc/*.php files
```

