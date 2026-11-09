export type CMSFieldType = 'text' | 'textarea' | 'wysiwyg' | 'number' | 'boolean' | 'date' | 'image' | 'relationship' | 'repeater' | 'select';
export interface FieldMappingResult {
    targetCMS: 'wordpress' | 'payload' | 'sanity';
    sourceType: string;
    cmsType: string;
    options?: Record<string, unknown>;
}
export declare class ContractMapper {
    static mapToWordPress(sourceType: string): string;
    static mapToPayload(sourceType: string): string;
    static mapToSanity(sourceType: string): string;
}
//# sourceMappingURL=contract-mapper.d.ts.map