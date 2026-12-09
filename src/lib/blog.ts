import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLang, isLang, useTranslations, type Lang } from '../i18n/utils';

export const PAGE_SIZE = 6;

/**
 * Entry ids are path-derived, so a post in src/content/blog/bg/foo.mdx has the
 * id 'bg/foo'. These two split that back apart.
 */
export function entryLang(id: string): Lang {
  const [first] = id.split('/');
  return isLang(first) ? first : defaultLang;
}

/** The language-independent slug: 'bg/foo' -> 'foo'. */
export function entrySlug(id: string): string {
  const parts = id.split('/');
  return isLang(parts[0]) ? parts.slice(1).join('/') : id;
}

function byDateDesc<T extends { data: { date?: Date } }>(a: T, b: T) {
  return (b.data.date?.valueOf() ?? 0) - (a.data.date?.valueOf() ?? 0);
}

/** Every non-draft post authored in `lang`, newest first. */
export async function getPublishedPosts(lang: Lang = defaultLang): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog', ({ id, data }) => !data.draft && entryLang(id) === lang);
  return posts.sort(byDateDesc);
}

/** Local editing previews only; never used by public lists or RSS. */
export async function getDraftPosts(lang: Lang): Promise<CollectionEntry<'blog'>[]> {
  if (!import.meta.env.DEV) return [];
  return (await getLocalizedPosts(lang)).filter(post => post.data.draft).sort(byDateDesc);
}

/**
 * The post list for a locale, with fallback: the default-language set is
 * canonical for slugs. Each language controls its own publication status.
 * English is the fallback only when a translation file does not exist.
 */
export async function getPostsForLang(lang: Lang): Promise<CollectionEntry<'blog'>[]> {
  return (await getLocalizedPosts(lang)).filter(post => !post.data.draft).sort(byDateDesc);
}

async function getLocalizedPosts(lang: Lang): Promise<CollectionEntry<'blog'>[]> {
  const all = await getCollection('blog');
  const source = all.filter(post => entryLang(post.id) === defaultLang);
  if (lang === defaultLang) return source;
  const translated = new Map(all.filter(post => entryLang(post.id) === lang).map(post => [entrySlug(post.id), post]));
  return source.map(post => translated.get(entrySlug(post.id)) ?? post);
}

export function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const dateFormatters: Record<Lang, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
  bg: new Intl.DateTimeFormat('bg-BG', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
};

export function dateFmtFor(lang: Lang): Intl.DateTimeFormat {
  return dateFormatters[lang] ?? dateFormatters[defaultLang];
}

/** Retained for callers that have no locale in hand. */
export const dateFmt = dateFormatters[defaultLang];

// --- pages collection (faq, changelog, privacy, terms) -----------------------

/** Non-draft entries authored in `lang`. */
export async function getPagesForLang(lang: Lang): Promise<CollectionEntry<'pages'>[]> {
  return getCollection('pages', ({ id, data }) => !data.draft && entryLang(id) === lang);
}

/**
 * One page by its language-independent slug, falling back to the default
 * language when no translation exists.
 */
export async function getPageEntry(
  slug: string,
  lang: Lang
): Promise<CollectionEntry<'pages'> | undefined> {
  const all = await getCollection('pages', ({ data }) => !data.draft);
  return (
    all.find((page) => entryLang(page.id) === lang && entrySlug(page.id) === slug) ??
    all.find((page) => entryLang(page.id) === defaultLang && entrySlug(page.id) === slug)
  );
}

/** Display a translated category without changing its URL slug. */
export function categoryLabel(category: string, lang: Lang): string {
  const key = `category.${category}`;
  const label = useTranslations(lang)(key);
  return label === key ? category : label;
}
