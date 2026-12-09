import { getRelativeLocaleUrl } from 'astro:i18n';
import { defaultLang, ui, type Lang, type UIKey } from './ui';

export const locales = Object.keys(ui) as Lang[];

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (locales as string[]).includes(value);
}

/**
 * The value to hand a `[...locale]` rest param. The default locale maps to
 * `undefined` so the segment collapses and English keeps its unprefixed URLs.
 */
export function localeParam(lang: Lang): string | undefined {
  return lang === defaultLang ? undefined : lang;
}

/** Reads the locale out of a URL path, e.g. /bg/blog -> 'bg'. */
export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return isLang(first) ? first : defaultLang;
}

/**
 * getStaticPaths for any page that exists once per locale. The default locale
 * gets `undefined`, which collapses the [...locale] segment away.
 */
export function localeStaticPaths() {
  return locales.map((lang) => ({ params: { locale: localeParam(lang) }, props: { lang } }));
}

export function useTranslations(lang: Lang) {
  // Accepts a composed key (e.g. `feat.${id}.title`) as well as a literal one;
  // an unknown key falls back to the default locale, then to the key itself so
  // a typo shows up on the page instead of rendering "undefined".
  return function t(key: UIKey | (string & {})): string {
    const table = ui[lang] as Record<string, string>;
    const fallback = ui[defaultLang] as Record<string, string>;
    return table[key] ?? fallback[key] ?? key;
  };
}

/**
 * Builds a locale-aware path. Wraps Astro's getRelativeLocaleUrl so callers
 * do not have to care that the default locale carries no prefix.
 */
export function localePath(lang: Lang, path = ''): string {
  const clean = path.replace(/^\/+/, '');
  const url = getRelativeLocaleUrl(lang, clean);
  // Astro returns '/en/...' shaped URLs only when prefixDefaultLocale is on;
  // with it off the default locale already comes back unprefixed.
  return url.replace(/\/$/, '') || '/';
}

export { defaultLang, type Lang, type UIKey };
