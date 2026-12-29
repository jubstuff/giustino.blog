import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { categoryName, getPosts, SITE, summary } from '../../lib/blog';

export async function GET(context: APIContext) {
  const posts = (await getPosts()).slice(0, 15);
  return rss({
    title: SITE.title,
    description: SITE.tagline,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      link: `/${post.id}/`,
      pubDate: post.data.date,
      description: summary(post, 300),
      categories: post.data.categories.map(categoryName),
      // Nei lettori RSS i percorsi relativi non funzionano
      content: post.rendered?.html.replace(/(src|href)="\/(?!\/)/g, `$1="${context.site!.origin}/`),
    })),
  });
}
