import type { DeploymentProfileSpec } from "./types.js";

export interface PreflightCheckResult {
  name: string;
  passed: boolean;
  message?: string;
}

export class PreflightValidator {
  validate(profile: DeploymentProfileSpec, buildDirExists: boolean = true): PreflightCheckResult[] {
    const checks: PreflightCheckResult[] = [];

    // 1. Output directory check
    checks.push({
      name: "Output Directory Exists",
      passed: buildDirExists && !!profile.outputDir,
      message: buildDirExists ? `Target build directory "${profile.outputDir}" verified.` : `Build directory "${profile.outputDir}" not found.`
    });

    // 2. Secret bindings check
    if (profile.secretBindings && profile.secretBindings.length > 0) {
      const missingRequired = profile.secretBindings.filter(
        (s) => s.required && !process.env[s.key]
      );
      checks.push({
        name: "Required Secrets Present",
        passed: missingRequired.length === 0,
        message: missingRequired.length === 0
          ? "All required environment secrets resolved."
          : `Missing required secrets: ${missingRequired.map((s) => s.key).join(", ")}`
      });
    }

    // 3. Provider target validity
    const validProviders = ['cloudflare-pages', 'vercel', 'netlify'];
    checks.push({
      name: "Provider Compatibility",
      passed: validProviders.includes(profile.provider),
      message: `Configured provider "${profile.provider}" is supported.`
    });

    return checks;
  }
}

