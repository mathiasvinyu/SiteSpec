# Contract: CLI Command Interface

This document specifies the CLI command extension for running the Astro generator via the `sitespec` executable.

## Command Invocation

```bash
sitespec generate <spec-file> [options]
```

## Options & Arguments

| Argument / Flag | Description | Default |
|---|---|---|
| `<spec-file>` | Path to the SiteSpec YAML or JSON file | *(required)* |
| `--target, -t` | Generator target adapter (v1 supports `astro`) | `astro` |
| `--out-dir, -o` | Output directory path | `./dist/generated-site` |
| `--clean` | Wipe the output directory before generating | `false` (sync mode) |
| `--skip-validation` | Skip spec validation before generating (not recommended) | `false` |
| `--debug` | Print verbose generation diagnostics | `false` |

## Exit Codes

- `0`: Generation completed successfully.
- `1`: SiteSpec validation failed or pre-flight generation checks failed.
- `2`: File system or emission error.

## Example Usage

```bash
# Generate from canonical example
sitespec generate examples/veridian-peak-advisory.sitespec.yaml --target astro --out-dir ./dist/veridian-site

# Run generated build
cd ./dist/veridian-site
npm install
npm run build
```

