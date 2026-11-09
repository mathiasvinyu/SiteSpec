export class ContractMapper {
    static mapToWordPress(sourceType) {
        switch (sourceType.toLowerCase()) {
            case 'richtext':
            case 'markdown':
                return 'wysiwyg';
            case 'image':
            case 'media':
                return 'image';
            case 'number':
            case 'integer':
            case 'decimal':
                return 'number';
            case 'boolean':
                return 'true_false';
            case 'date':
            case 'datetime':
                return 'date_time_picker';
            case 'reference':
            case 'relationship':
                return 'relationship';
            case 'repeater':
                return 'repeater';
            case 'select':
            case 'enum':
                return 'select';
            case 'longtext':
                return 'textarea';
            default:
                return 'text';
        }
    }
    static mapToPayload(sourceType) {
        switch (sourceType.toLowerCase()) {
            case 'richtext':
            case 'markdown':
                return 'richText';
            case 'image':
            case 'media':
                return 'upload';
            case 'number':
            case 'integer':
            case 'decimal':
                return 'number';
            case 'boolean':
                return 'checkbox';
            case 'date':
            case 'datetime':
                return 'date';
            case 'reference':
            case 'relationship':
                return 'relationship';
            case 'repeater':
                return 'array';
            case 'select':
            case 'enum':
                return 'select';
            case 'longtext':
                return 'textarea';
            default:
                return 'text';
        }
    }
    static mapToSanity(sourceType) {
        switch (sourceType.toLowerCase()) {
            case 'richtext':
            case 'markdown':
                return 'array'; // blockContent in Sanity
            case 'image':
            case 'media':
                return 'image';
            case 'number':
            case 'integer':
            case 'decimal':
                return 'number';
            case 'boolean':
                return 'boolean';
            case 'date':
                return 'date';
            case 'datetime':
                return 'datetime';
            case 'reference':
            case 'relationship':
                return 'reference';
            case 'repeater':
                return 'array';
            case 'select':
            case 'enum':
                return 'string';
            case 'longtext':
                return 'text';
            default:
                return 'string';
        }
    }
}
//# sourceMappingURL=contract-mapper.js.map