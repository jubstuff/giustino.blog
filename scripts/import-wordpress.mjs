// Importa post, pagine, commenti e immagini dal WordPress pubblico.
//
//   npm run import:wp            crea solo i file che mancano
//   npm run import:wp -- --force riscrive anche quelli esistenti (perde le modifiche a mano!)
//
// Serve solo finché giustino.blog è su WordPress: dopo il cambio si può eliminare.
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import * as cheerio from 'cheerio';
import sharp from 'sharp';
import TurndownService from 'turndown';

const WP = process.env.WP_URL ?? 'https://giustino.blog';
const FORCE = process.argv.includes('--force');
const MAX_WIDTH = 1600;
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (giustino.blog import)' };
const report = { posts: 0, pages: 0, comments: 0, images: 0, missing: [] };

async function fetchAll(type, fields) {
  const items = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await fetch(`${WP}/wp-json/wp/v2/${type}?per_page=100&page=${page}&_fields=${fields}`, { headers: HEADERS });
    if (!res.ok) throw new Error(`${type} pagina ${page}: HTTP ${res.status}`);
    pages = Number(res.headers.get('x-wp-totalpages'));
    items.push(...(await res.json()));
  }
  return items;
}

async function save(file, data) {
  if (existsSync(file) && !FORCE) return;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
}

const text = (html) => cheerio.load(html, null, false).root().text().trim();

// "2007-09-10T09:23:03" + ora GMT → "2007-09-10T09:23:03+02:00"
function withOffset(local, gmt) {
  const min = Math.round((Date.parse(`${local}Z`) - Date.parse(`${gmt}Z`)) / 60000);
  const pad = (n) => String(Math.floor(n)).padStart(2, '0');
  return `${local}${min < 0 ? '-' : '+'}${pad(Math.abs(min) / 60)}:${pad(Math.abs(min) % 60)}`;
}

// ---------- immagini ----------

const images = new Map(); // percorso locale → Promise<boolean>

// Toglie il proxy di Jetpack (i0.wp.com/dominio/percorso) e restituisce l'URL di origine
function origin(src) {
  const url = new URL(src.startsWith('//') ? `https:${src}` : src, WP);
  if (!/^i\d\.wp\.com$/.test(url.hostname)) return url;
  const path = url.pathname.replace(/^\/+/, '');
  // Il vecchio "http:///wp-content/…" diventava i0.wp.com//wp-content/…: era un file del blog
  return path.startsWith('wp-content/') ? new URL(`/${path}`, WP) : new URL(`https://${path}`);
}

const withoutSize = (path) => path.replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1');

async function download(candidates, file) {
  if (existsSync(file)) return true;
  for (const url of candidates) {
    try {
      const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30000) });
      if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) continue;
      let data = Buffer.from(await res.arrayBuffer());
      const meta = await sharp(data).metadata();
      if (meta.width > MAX_WIDTH && ['jpeg', 'png', 'webp'].includes(meta.format)) {
        data = await sharp(data).rotate().resize({ width: MAX_WIDTH }).toFormat(meta.format, { quality: 82 }).toBuffer();
      }
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, data);
      report.images++;
      return true;
    } catch {
      // prova il candidato successivo
    }
  }
  return false;
}

// Scarica l'immagine e restituisce il percorso locale, o null se non esiste più da nessuna parte
async function localImage(src) {
  const url = origin(src);
  const path = decodeURIComponent(withoutSize(url.pathname));
  const own = /(^|\.)giustino\.blog$/.test(url.hostname);
  let local = path;
  if (!own) {
    let name = path.split('/').pop();
    if (name.length > 80) name = name.slice(0, 24);
    if (!/\.\w{3,4}$/.test(name)) name += '.jpg';
    local = `/images/esterne/${name}`;
  }
  if (!images.has(local)) {
    const candidates = own
      ? [new URL(path, WP), new URL(url.pathname, WP)]
      : [new URL(url), new URL(`http://${url.host}${url.pathname}`), new URL(src, WP), `https://web.archive.org/web/2009id_/http://${url.host}${url.pathname}`];
    images.set(local, download(candidates, `public${local}`));
  }
  return (await images.get(local)) ? encodeURI(local) : null;
}

// ---------- HTML → Markdown ----------

const turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '_', hr: '---' });
turndown.keep(['iframe', 'sup', 'small', 'cite', 'big', 's', 'del']);

// "<div>" scritto nel testo deve restare testo, non diventare HTML
const escape = turndown.escape.bind(turndown);
turndown.escape = (s) => escape(s.replace(/&(?=#?\w+;)/g, '&amp;').replace(/</g, '&lt;')).replace(/~~/g, '\\~\\~');

const block = (html) => `\n\n${html.replace(/\s*\n\s*/g, ' ').trim()}\n\n`;
turndown.addRule('html', {
  filter: (node) => node.nodeName === 'TABLE' || node.nodeName === 'FIGURE' || (node.nodeName === 'DIV' && node.getAttribute('class') === 'gallery'),
  replacement: (_, node) => block(node.outerHTML),
});
turndown.addRule('li', {
  filter: 'li',
  replacement: (content, node) => {
    const list = node.parentNode;
    const start = Number(list.getAttribute('start') ?? 1);
    const items = [...list.childNodes].filter((n) => n.nodeName === 'LI');
    const marker = list.nodeName === 'OL' ? `${start + items.indexOf(node)}. ` : '- ';
    const body = content.trim().replace(/\n/g, `\n${' '.repeat(marker.length)}`);
    return `${marker}${body}${node.nextSibling ? '\n' : ''}`;
  },
});
turndown.addRule('pre', {
  filter: 'pre',
  replacement: (_, node) => {
    const code = node.textContent.replace(/^\n+|\s+$/g, '');
    const fence = '`'.repeat(Math.max(3, ...(code.match(/`{3,}/g) ?? []).map((m) => m.length + 1)));
    return `\n\n${fence}${node.getAttribute('data-lang') ?? ''}\n${code}\n${fence}\n\n`;
  },
});

const LANGS = { js: 'js', javascript: 'js', jsx: 'jsx', php: 'php', css: 'css', scss: 'scss', html: 'html', sql: 'sql', bash: 'bash', sh: 'bash', shell: 'bash', ruby: 'ruby', c: 'c', json: 'json', python: 'python', powershell: 'powershell', yaml: 'yaml', vim: 'viml', twig: 'twig', njk: 'html' };

let slugs = new Set();
function localLink(href) {
  let url;
  try {
    url = new URL(href, WP);
  } catch {
    return href;
  }
  // Vecchi permalink del 2007-2008: /index.php/2007/09/13/titolo.html/
  const old = /^(?:www\.)?jubstuff\.netsons\.org$/.test(url.hostname) && url.pathname.match(/\/([^/]+)\.html\/?$/);
  if (old && slugs.has(old[1])) return `/${old[1]}/`;
  if (url.hostname === 'giustino.blog') return url.pathname + url.search + url.hash;
  return href;
}

async function clean(html, name) {
  const $ = cheerio.load(html, null, false);

  $('.instagram-media').each((_, el) => {
    const url = $(el).attr('data-instgrm-permalink').split('?')[0];
    $(el).replaceWith(`<p><a href="${url}">${url}</a></p>`);
  });
  $('script.speakerdeck-embed').each((_, el) => {
    $(el).replaceWith(`<iframe src="https://speakerdeck.com/player/${$(el).attr('data-id')}" title="Speaker Deck" allowfullscreen></iframe>`);
  });
  // Flash: i video di Vimeo hanno ancora un player, gli altri no
  $('object').each((_, el) => {
    const movie = $(el).find('param[name="movie"]').attr('value') ?? '';
    const vimeo = movie.match(/clip_id=(\d+)/);
    const youtube = movie.match(/youtube\.com\/v\/([\w-]+)/);
    if (vimeo) $(el).replaceWith(`<iframe src="https://player.vimeo.com/video/${vimeo[1]}" title="Vimeo" allowfullscreen></iframe>`);
    else if (youtube) $(el).replaceWith(`<iframe src="https://www.youtube-nocookie.com/embed/${youtube[1]}" title="YouTube" allowfullscreen></iframe>`);
    else {
      report.missing.push(`${name}: video Flash ${movie}`);
      $(el).remove();
    }
  });
  $('script, style, meta, noscript').remove();
  $('strike').each((_, el) => { el.tagName = 's'; });
  // "<em><br>testo</em>" non è un corsivo valido in Markdown: porto fuori gli a capo
  $('em, strong, i, b').each((_, el) => {
    while (el.firstChild?.name === 'br') $(el.firstChild).insertBefore(el);
    while (el.lastChild?.name === 'br') $(el.lastChild).insertAfter(el);
  });
  // I <br> all'inizio o alla fine di un paragrafo sono resti di <!--more-->
  $('p').each((_, el) => {
    const isBreak = (n) => n && (n.name === 'br' || n.type === 'comment' || (n.type === 'text' && !n.data.replace(/\u00a0/g, 'x').trim()));
    while (isBreak(el.firstChild)) $(el.firstChild).remove();
    while (isBreak(el.lastChild)) $(el.lastChild).remove();
  });

  for (const el of $('img').toArray()) {
    const src = $(el).attr('src');
    const local = await localImage(src);
    const alt = $(el).attr('alt') ?? '';
    if (!local) {
      report.missing.push(`${name}: immagine ${origin(src).href}`);
      $(el).replaceWith(`<em>[immagine non più disponibile${alt ? `: ${alt}` : ''}]</em>`);
      continue;
    }
    const title = $(el).attr('title');
    el.attribs = { src: local, alt, ...(title && title !== alt ? { title } : {}) };
  }
  for (const el of $('a[href]').toArray()) {
    const href = $(el).attr('href').replace(/\u200b/g, '').trim();
    let target = localLink(href);
    if (/\.(jpe?g|png|gif|webp)$/i.test(href.split('?')[0]) && /giustino\.blog/.test(href)) target = (await localImage(href)) ?? target;
    const title = $(el).attr('title');
    const id = $(el).attr('id');
    el.attribs = { href: target, ...(title ? { title } : {}), ...(id ? { id } : {}) };
  }
  $('.tiled-gallery, .gallery, .wp-block-gallery').each((_, el) => {
    const items = $(el).find('img').toArray().map((img) => {
      const caption = $(img).closest('.tiled-gallery-item, .gallery-item, figure').find('.tiled-gallery-caption, .wp-caption-text, figcaption').first().text().trim();
      const picture = $.html($(img).parent('a').length ? $(img).parent('a') : img);
      return `<figure>${picture}${caption ? `<figcaption>${cheerio.load('<i></i>', null, false)('i').text(caption).html()}</figcaption>` : ''}</figure>`;
    });
    $(el).replaceWith(`<div class="gallery">${items.join('')}</div>`);
  });
  $('figure').each((_, el) => {
    if ($(el).closest('.gallery').length) return;
    const caption = $(el).find('figcaption').html();
    const frame = $(el).find('iframe');
    if (frame.length && !caption) return void $(el).replaceWith(frame);
    if (!caption && !$(el).find('table').length) return void $(el).replaceWith(`<p>${$(el).html()}</p>`);
    el.attribs = {};
    $(el).find('figcaption').each((_, c) => { c.attribs = {}; });
  });
  $('iframe').each((_, el) => {
    const src = $(el).attr('src').replace(/^\/\//, 'https://').replace('www.youtube.com/embed', 'www.youtube-nocookie.com/embed').replace(/\?.*(feature|version)=.*/, '');
    const title = $(el).attr('title') ?? new URL(src).hostname;
    el.attribs = { src, title, allowfullscreen: '' };
    if (!$(el).parent().is('figure')) $(el).wrap('<div></div>');
  });
  $('pre').each((_, el) => {
    const classes = `${$(el).attr('class') ?? ''} ${$(el).find('code').attr('class') ?? ''}`;
    const lang = classes.toLowerCase().split(/[\s:;]+/).map((c) => LANGS[c.replace(/^(language|lang)-/, '')]).find(Boolean);
    $(el).find('br').replaceWith('\n');
    el.attribs = lang ? { 'data-lang': lang } : {};
  });
  return $.html();
}

const toMarkdown = async (html, name) => `${turndown.turndown(await clean(html, name)).trim()}\n`.replace(/^[ \t]+$/gm, '');

function frontmatter(data) {
  const lines = Object.entries(data).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length));
  // Una stringa JSON è anche YAML valido
  return `---\n${lines.map(([k, v]) => `${k}: ${v instanceof Date ? v.toISOString() : k === 'date' ? v : JSON.stringify(v)}`).join('\n')}\n---\n\n`;
}

// I post sono in italiano o in inglese e WordPress non lo sa: conto le parole più comuni
function language(content, categories) {
  const words = text(content).toLowerCase().match(/\p{L}+/gu) ?? [];
  const count = (list) => words.filter((w) => list.includes(w)).length;
  const it = count(['di', 'che', 'il', 'la', 'un', 'per', 'non', 'è', 'una', 'sono', 'del', 'con', 'ho', 'le', 'si', 'mi']);
  const en = count(['the', 'of', 'and', 'to', 'is', 'you', 'that', 'it', 'for', 'with', 'this', 'are', 'my', 'was', 'have']);
  if (it === en) return categories.some((c) => ['italiano', 'pensieri'].includes(c)) ? 'it' : 'en';
  return it > en ? 'it' : 'en';
}

// ---------- esecuzione ----------

const [posts, pages, comments, categories, tags, media] = await Promise.all([
  fetchAll('posts', 'id,date,date_gmt,slug,title,content,categories,tags,featured_media'),
  fetchAll('pages', 'id,date,date_gmt,link,title,content'),
  fetchAll('comments', 'id,post,parent,date,date_gmt,author_name,author_url,content'),
  fetchAll('categories', 'id,slug,name,count,parent'),
  fetchAll('tags', 'id,slug,name,count'),
  fetchAll('media', 'id,source_url,alt_text'),
]);
slugs = new Set(posts.map((p) => p.slug));
const byId = (list) => new Map(list.map((x) => [x.id, x]));
const catById = byId(categories);
const tagById = byId(tags);
const mediaById = byId(media);
const postById = byId(posts);

for (const p of posts) {
  const slug = decodeURIComponent(p.slug);
  const cats = p.categories.map((id) => catById.get(id)?.slug).filter(Boolean);
  const cover = mediaById.get(p.featured_media);
  const body = await toMarkdown(p.content.rendered, slug);
  const coverPath = cover && (await localImage(cover.source_url));
  const head = frontmatter({
    title: text(p.title.rendered),
    date: withOffset(p.date, p.date_gmt),
    lang: language(p.content.rendered, cats),
    categories: cats,
    tags: p.tags.map((id) => tagById.get(id)?.slug).filter(Boolean),
    cover: coverPath || undefined,
    coverAlt: cover?.alt_text,
  });
  await save(`src/content/posts/${p.date.slice(0, 4)}/${slug}.md`, head + body);
  report.posts++;
}

for (const p of pages) {
  const path = new URL(p.link).pathname.replace(/^\/|\/$/g, '');
  const head = frontmatter({ title: text(p.title.rendered), date: withOffset(p.date, p.date_gmt), lang: language(p.content.rendered, []) });
  await save(`src/content/pages/${path}.md`, head + (await toMarkdown(p.content.rendered, path)));
  report.pages++;
}

await localImage(`${WP}/wp-content/uploads/2023/01/cropped-giustino-favicon.png`);

const threads = {};
for (const c of comments.sort((a, b) => a.date_gmt.localeCompare(b.date_gmt) || a.id - b.id)) {
  const post = postById.get(c.post);
  if (!post) {
    report.missing.push(`commento ${c.id}: post ${c.post} non pubblico`);
    continue;
  }
  (threads[decodeURIComponent(post.slug)] ??= []).push({
    id: c.id,
    ...(c.parent ? { parent: c.parent } : {}),
    author: text(c.author_name),
    ...(c.author_url ? { url: c.author_url } : {}),
    date: withOffset(c.date, c.date_gmt),
    html: c.content.rendered.trim(),
  });
  report.comments++;
}
await save('src/data/comments.json', `${JSON.stringify(threads, null, 2)}\n`);

const taxonomy = {
  categories: Object.fromEntries(categories.map((c) => [c.slug, { name: text(c.name), ...(c.parent ? { parent: catById.get(c.parent).slug } : {}) }])),
  tags: Object.fromEntries(tags.map((t) => [decodeURIComponent(t.slug), text(t.name)])),
};
await save('src/data/taxonomy.json', `${JSON.stringify(taxonomy, null, 2)}\n`);

console.log(JSON.stringify(report, null, 2));
