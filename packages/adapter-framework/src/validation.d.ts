import type { AdapterValidationResult, DiagnosticItem } from './types.js';
export declare function createValidResult(diagnostics?: DiagnosticItem[]): AdapterValidationResult;
export declare function createInvalidResult(diagnostics: DiagnosticItem[]): AdapterValidationResult;
export declare function createDiagnostic(severity: 'info' | 'warning' | 'error', code: string, message: string, extra?: {
    target?: string;
    remediation?: string;
}): DiagnosticItem;
//# sourceMappingURL=validation.d.ts.map