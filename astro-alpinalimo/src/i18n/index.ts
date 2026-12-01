import en from './en.json';
import es from './es.json';

export type Locale = 'es' | 'en';
export const english = en;
export const spanish = es;

// BASE_URL may or may not end with "/" ("/grupod" when --base is passed on the CLI,
// "/grupod/" from the config), so strip the prefix without assuming either form.
function stripBasePath(pathname: string): string {
  const basePath = import.meta.env.BASE_URL.replace(/\/+$/, '');
  if (!basePath) return pathname;
  if (pathname === basePath) return '/';
  return pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length) : pathname;
}

export function getLocale(pathname: string): Locale {
  const sitePath = stripBasePath(pathname);
  return sitePath === '/en' || sitePath.startsWith('/en/') ? 'en' : 'es';
}

export function getLocalePath(pathname: string, locale: Locale): string {
  const sitePath = stripBasePath(pathname);
  const pathWithoutLocale = sitePath.replace(/^\/(?:en|es)(?=\/|$)/, '') || '/';
  const localePath = locale === 'en'
      ? `/en${pathWithoutLocale === '/' ? '/' : pathWithoutLocale}`
      : pathWithoutLocale;
  return localePath;
}