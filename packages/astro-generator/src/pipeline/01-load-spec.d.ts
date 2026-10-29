import type { GenerationDiagnostic, SiteSpec } from '../types.js';
export interface LoadedSpecResult {
    spec: SiteSpec;
    diagnostics: GenerationDiagnostic[];
    isValid: boolean;
}
export declare function loadAndValidateSpec(specInput: SiteSpec): LoadedSpecResult;
