import type { SecretBinding } from "./types.js";

export class SecretBindingResolver {
  resolve(bindings: SecretBinding[], env: Record<string, string | undefined> = process.env): {
    resolved: Record<string, string>;
    missing: string[];
  } {
    const resolved: Record<string, string> = {};
    const missing: string[] = [];

    for (const binding of bindings) {
      const val = env[binding.key];
      if (val !== undefined && val !== "") {
        resolved[binding.key] = val;
      } else if (binding.required) {
        missing.push(binding.key);
      }
    }

    return { resolved, missing };
  }
}

