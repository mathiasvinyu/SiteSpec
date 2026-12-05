import { describe, it, expect } from 'vitest';
import { ElementPointer } from '../src/element-pointer.js';

describe('ElementPointer RFC 6901 (US3)', () => {
  it('validates pointers', () => {
    expect(ElementPointer.isValid('')).toBe(true);
    expect(ElementPointer.isValid('/pages/0/title')).toBe(true);
    expect(ElementPointer.isValid('pages/0/title')).toBe(false);
    expect(ElementPointer.isValid('/pages//title')).toBe(false);
  });

  it('resolves elements in deep objects', () => {
    const blueprint = {
      pages: [
        { id: 'home', title: 'Home Page', sections: [{ type: 'hero' }] }
      ]
    };

    expect(ElementPointer.resolve(blueprint, '/pages/0/title')).toBe('Home Page');
    expect(ElementPointer.resolve(blueprint, '/pages/0/sections/0/type')).toBe('hero');
    expect(ElementPointer.resolve(blueprint, '/pages/99')).toBeUndefined();
  });
});

