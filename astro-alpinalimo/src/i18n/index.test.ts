import { describe, expect, it } from 'vitest';
import { getLocale, getLocalePath } from './index';

describe('default English locale routing', () => {
  it('uses English at the root and Spanish only under /es/', () => {
    expect(getLocale('/')).toBe('en');
    expect(getLocale('/en/')).toBe('en');
    expect(getLocale('/es/')).toBe('es');
    expect(getLocale('/es/privacy-policy/')).toBe('es');
  });

  it('switches between English root routes and Spanish prefixed routes', () => {
    expect(getLocalePath('/es/privacy-policy/', 'en')).toBe('/privacy-policy/');
    expect(getLocalePath('/privacy-policy/', 'es')).toBe('/es/privacy-policy/');
    expect(getLocalePath('/en/', 'en')).toBe('/');
    expect(getLocalePath('/en/', 'es')).toBe('/es/');
  });
});
