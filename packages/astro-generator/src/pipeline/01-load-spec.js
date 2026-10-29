import { validateSiteSpec } from '@sitespec/core';
export function loadAndValidateSpec(specInput) {
    const diagnostics = [];
    const validation = validateSiteSpec(specInput);
    if (!validation.valid) {
        for (const err of validation.errors) {
            diagnostics.push({
                level: 'error',
                code: err.code || 'VALIDATION_ERROR',
                message: err.message,
                path: err.path
            });
        }
    }
    if (validation.warnings) {
        for (const warn of validation.warnings) {
            diagnostics.push({
                level: 'warning',
                code: warn.code || 'VALIDATION_WARNING',
                message: warn.message,
                path: warn.path
            });
        }
    }
    return {
        spec: specInput,
        diagnostics,
        isValid: validation.valid
    };
}
