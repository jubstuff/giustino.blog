import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { formatDate, getPosts, SITE } from '../../lib/blog';
import { ogImage } from '../../lib/og';

export async function getStaticPaths() {
  const posts = (await getPosts()).filter((post) => !post.data.cover);
  const pages = await getCollection('pages');
  return [
    // Per le pagine senza un'immagine propria: home, archivio, categorie, tag
    { params: { slug: 'site' }, props: { title: SITE.tagline, note: 'Since 2007' } },
    ...posts.map(({ id, data }) => ({ params: { slug: id }, props: { title: data.title, note: formatDate(data.date, data.lang) } })),
    ...pages.map(({ id, data }) => ({ params: { slug: id }, props: { title: data.title } })),
  ];
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await ogImage(props.title, props.note)), { headers: { 'Content-Type': 'image/png' } });
