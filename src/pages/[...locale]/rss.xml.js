import rss from '@astrojs/rss';
import { getPostsForLang, entrySlug } from '../../lib/blog';
import { locales, localeParam, localePath, useTranslations } from '../../i18n/utils';

export async function getStaticPaths() {
  return locales.map((lang) => ({ params: { locale: localeParam(lang) }, props: { lang } }));
}

export async function GET(context) {
  const { lang } = context.props;
  const posts = await getPostsForLang(lang);
  const t = useTranslations(lang);

  return rss({
    title: t('blog.brand'),
    description: t('blog.pageDesc'),
    customData: `<language>${lang}</language>`,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.subtitle,
      pubDate: post.data.date,
      link: `${localePath(lang, `blog/${entrySlug(post.id)}`)}/`,
    })),
  });
}
