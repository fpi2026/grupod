import en from './en.json';
import es from './es.json';

export type Locale = 'es' | 'en';
export const english = en;
export const spanish = es;

export function getLocale(pathname: string): Locale {
  const basePath = import.meta.env.BASE_URL;
  const sitePath = pathname.startsWith(basePath) ? `/${pathname.slice(basePath.length)}` : pathname;
  return sitePath === '/es' || sitePath.startsWith('/es/') ? 'es' : 'en';
}

export function getLocalePath(pathname: string, locale: Locale): string {
  const basePath = import.meta.env.BASE_URL;
  const sitePath = pathname.startsWith(basePath) ? `/${pathname.slice(basePath.length)}` : pathname;
  const pathWithoutLocale = sitePath.replace(/^\/(?:en|es)(?=\/|$)/, '') || '/';
  const localePath = locale === 'es'
    ? `/es${pathWithoutLocale === '/' ? '/' : pathWithoutLocale}`
    : pathWithoutLocale;
  return localePath;
}