import { getCollection, type CollectionEntry } from 'astro:content';
import comments from '../data/comments.json';
import taxonomy from '../data/taxonomy.json';

export const SITE = {
  title: 'Giustino Borzacchiello',
  tagline: 'Entrepreneurship, product management, design & software.',
};

export type Post = CollectionEntry<'posts'>;
export type Lang = 'it' | 'en';

export interface Comment {
  id: number;
  parent?: number;
  author: string;
  url?: string;
  date: string;
  html: string;
}

// Solo in sviluppo e su staging (SHOW_DRAFTS=true): senza la variabile, le bozze restano fuori dalla build
const showDrafts = import.meta.env.DEV || import.meta.env.SHOW_DRAFTS === 'true';
const now = new Date();

/** Etichetta di un post non ancora pubblico, o undefined se è pubblicato. */
export const unpublished = ({ data }: Post) => (data.draft ? 'Bozza' : data.date > now ? 'Programmato' : undefined);

/** Post pubblicati, dal più recente. In sviluppo e su staging si vedono anche bozze e post futuri. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', (post) => showDrafts || !unpublished(post));
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const getComments = (slug: string): Comment[] => (comments as Record<string, Comment[]>)[slug] ?? [];

const zone = 'Europe/Rome';
export const formatDate = (date: Date, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { dateStyle: 'long', timeZone: zone }).format(date);
export const getYear = (date: Date) => Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: zone }).format(date));

export function groupByYear(posts: Post[]): [number, Post[]][] {
  const years = new Map<number, Post[]>();
  for (const post of posts) {
    const year = getYear(post.data.date);
    years.set(year, [...(years.get(year) ?? []), post]);
  }
  return [...years];
}

// Categorie e tag nuovi funzionano anche senza aggiungerli a taxonomy.json: il nome si ricava dallo slug
const fromSlug = (slug: string) => slug.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase());
const categories = taxonomy.categories as Record<string, { name: string; parent?: string }>;
const tags = taxonomy.tags as Record<string, string>;

export const categoryName = (slug: string) => categories[slug]?.name ?? fromSlug(slug);
export const tagName = (slug: string) => tags[slug] ?? fromSlug(slug);
export function categoryPath(slug: string): string {
  const parent = categories[slug]?.parent;
  return parent ? `${categoryPath(parent)}/${slug}` : slug;
}
/** Una categoria contiene anche i post delle sue sottocategorie, come su WordPress. */
export const inCategory = (post: Post, slug: string) =>
  post.data.categories.some((c) => categoryPath(c).split('/').includes(slug));

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", nbsp: ' ' };

/** Riassunto in testo semplice, per le anteprime e i motori di ricerca. */
export function summary(entry: { data: { description?: string }; rendered?: { html: string } }, max = 160): string {
  if (entry.data.description) return entry.data.description;
  const text = (entry.rendered?.html ?? '')
    .replace(/<(pre|figure|iframe|table)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<\/?(?:p|br|div|li|ul|ol|h\d|blockquote|hr)\b[^>]*>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#?\w+);/g, (match, name) => ENTITIES[name] ?? match)
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[\s.,;:–-]+$/, '')}…`;
}
