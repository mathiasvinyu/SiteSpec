export class ElementPointer {
  /**
   * Validates whether a pointer conforms to RFC 6901 JSON pointer format
   */
  static isValid(pointer: string): boolean {
    if (!pointer) return true; // optional/empty is allowed for document-level feedback
    // Must start with '/' if non-empty
    return pointer.startsWith('/') && !pointer.includes('//');
  }

  /**
   * Normalizes pointer tokens (decodes ~1 and ~0)
   */
  static decodeToken(token: string): string {
    return token.replace(/~1/g, '/').replace(/~0/g, '~');
  }

  /**
   * Evaluates if target object contains the element at pointer
   */
  static resolve(obj: unknown, pointer?: string): unknown {
    if (!pointer || pointer === '' || pointer === '/') return obj;
    if (!this.isValid(pointer)) {
      throw new Error(`Invalid RFC 6901 JSON pointer: '${pointer}'`);
    }

    const tokens = pointer.slice(1).split('/').map(this.decodeToken);
    let current: any = obj;

    for (const token of tokens) {
      if (current === null || current === undefined || typeof current !== 'object') {
        return undefined;
      }
      current = current[token];
    }
    return current;
  }
}

