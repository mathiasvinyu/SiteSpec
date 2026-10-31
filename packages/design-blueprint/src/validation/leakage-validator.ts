export interface LeakageViolation {
  path: string;
  foundPattern: string;
  message: string;
}

export interface LeakageValidationResult {
  valid: boolean;
  violations: LeakageViolation[];
}

const FORBIDDEN_PATTERNS = [
  { regex: /tailwind/i, label: "tailwind" },
  { regex: /astro/i, label: "astro" },
  { regex: /react/i, label: "react" },
  { regex: /class=/i, label: "class=" },
  { regex: /className/i, label: "className" },
  { regex: /var\(--/i, label: "var(--" },
  { regex: /style=/i, label: "style=" },
];

/**
 * Recursively scans all string properties of a blueprint to ensure zero framework or CSS leakage
 */
export function validateTechnologyLeakage(obj: unknown, currentPath = "$"): LeakageValidationResult {
  const violations: LeakageViolation[] = [];

  function scan(val: unknown, path: string) {
    if (typeof val === "string") {
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.regex.test(val)) {
          violations.push({
            path,
            foundPattern: pattern.label,
            message: `Technology leakage detected: found "${pattern.label}" in "${path}"`,
          });
        }
      }
    } else if (Array.isArray(val)) {
      val.forEach((item, index) => scan(item, `${path}[${index}]`));
    } else if (val !== null && typeof val === "object") {
      for (const [key, prop] of Object.entries(val)) {
        scan(prop, `${path}.${key}`);
      }
    }
  }

  scan(obj, currentPath);

  return {
    valid: violations.length === 0,
    violations,
  };
}

