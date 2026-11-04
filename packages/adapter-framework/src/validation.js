export function createValidResult(diagnostics = []) {
    return {
        valid: true,
        diagnostics
    };
}
export function createInvalidResult(diagnostics) {
    return {
        valid: false,
        diagnostics
    };
}
export function createDiagnostic(severity, code, message, extra) {
    return {
        severity,
        code,
        message,
        ...(extra?.target ? { target: extra.target } : {}),
        ...(extra?.remediation ? { remediation: extra.remediation } : {})
    };
}
//# sourceMappingURL=validation.js.map