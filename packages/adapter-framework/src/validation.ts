import type { AdapterValidationResult, DiagnosticItem } from './types.js';

export function createValidResult(diagnostics: DiagnosticItem[] = []): AdapterValidationResult {
  return {
    valid: true,
    diagnostics
  };
}

export function createInvalidResult(diagnostics: DiagnosticItem[]): AdapterValidationResult {
  return {
    valid: false,
    diagnostics
  };
}

export function createDiagnostic(
  severity: 'info' | 'warning' | 'error',
  code: string,
  message: string,
  extra?: { target?: string; remediation?: string }
): DiagnosticItem {
  return {
    severity,
    code,
    message,
    ...(extra?.target ? { target: extra.target } : {}),
    ...(extra?.remediation ? { remediation: extra.remediation } : {})
  };
}

