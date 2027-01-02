import type { APIRoute } from 'astro';
import { entrySlug, getPostsForLang } from '../../../lib/blog';
import { shareImage } from '../../../lib/share-image';
import { locales } from '../../../i18n/utils';

export async function getStaticPaths() {
  const perLang = await Promise.all(locales.map(async lang => (await getPostsForLang(lang))
    .filter(post => post.data.image)
    .map(post => ({ params: { lang, slug: entrySlug(post.id) }, props: { image: post.data.image! } }))));
  return perLang.flat();
}

export const GET: APIRoute = ({ props }) => shareImage(props.image);
