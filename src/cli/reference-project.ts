import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * The tracked reference project: a complete, approved, hash-verified spec for a fictional client that
 * includes research, traceability and URL migration. Used as the default for demo commands and as the
 * test fixture for the blueprint layer, so nothing depends on untracked files.
 */
export const REFERENCE_PROJECT_SPEC = path.resolve(here, "../../fixtures/reference-project/sitespec.yaml");
