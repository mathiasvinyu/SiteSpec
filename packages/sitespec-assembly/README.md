# @sitespec/sitespec-assembly

Pure functional blueprint aggregation, mapping, cross-validation, and normalization engine for SiteSpec.

## Features

- **Blueprint Mapping**: Transforms `BusinessProfile`, `ArchitectureBlueprint`, `ContentModelBlueprint`, and `DesignSystemBlueprint` into canonical `SiteSpec v1`.
- **Cross-Blueprint Validation**: Detects dangling entity references, navigation targets, route collisions, and missing tokens before synthesis.
- **AST Normalization & Canonical Hashing**: Deterministic JSON serialization and SHA-256 content hashing.
- **Zero I/O**: Pure domain compiler without network or filesystem dependencies.

