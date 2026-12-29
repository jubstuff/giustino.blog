# giustino.blog

Blog personale di Giustino Borzacchiello, online dal 2007. Astro statico, contenuti in Markdown.

## Pubblicare un post

1. Crea `src/content/posts/<anno>/<slug>.md`. Il nome del file è l'URL: `la-mia-idea.md` → `/la-mia-idea/`. L'anno della cartella non finisce nell'URL.
2. Frontmatter:

   ```yaml
   ---
   title: "Titolo"
   date: 2026-12-29T10:00:00+01:00
   lang: en            # it o en: la lingua del testo
   categories: [thoughts]
   tags: [product]     # facoltativi
   description: "..."  # facoltativa: altrimenti è l'inizio del testo
   cover: /images/2026/foto.jpg  # facoltativa, con coverAlt
   draft: true         # finché non è pronto
   ---
   ```

3. Usa le categorie già presenti in `src/data/taxonomy.json`, quando ce n'è una adatta. Per i tag nuovi aggiungi lì il nome solo se quello ricavato dallo slug non va bene (`ai` → `AI`).
4. Le immagini nuove vanno in `public/images/<anno>/`, larghe al massimo 1600 px e con un testo alternativo.
5. L'anteprima per social e chat (`og:image`) è la `cover`. Se manca, la build la genera dal titolo in `/og/<slug>.png` (`src/lib/og.ts`). Se cambi la grafica, aumenta `?v=` in `Base.astro`: le immagini restano in cache 30 giorni.
6. Per commentare un testo senza toccarlo c'è la nota a margine, in penna rossa. Va subito prima del paragrafo a cui si affianca, o in fondo al post, con le righe vuote attorno al testo:

   ```html
   <aside class="note">

   Il commento, in Markdown.

   </aside>
   ```
7. Controlla con `npm run dev` e `npm run build`.

## Da bozza a pubblicato

C'è un solo branch, `main`: ogni push aggiorna entrambi i siti in circa un minuto.

| | Bozze e post con data futura | Google |
|---|---|---|
| https://staging.giustino.blog | visibili, con un'etichetta | escluso (`noindex` in `nginx.conf`) |
| https://giustino.blog | esclusi dalla build | indicizzato |

1. **Bozza:** crea il post con `draft: true` e fai push. Dai a Giustino il link `https://staging.giustino.blog/<slug>/`.
2. **Pubblicazione, solo quando Giustino lo chiede:** togli `draft: true`, metti in `date` il momento attuale e fai push. Poi controlla che `https://giustino.blog/<slug>/` risponda 200.

- Un post con data futura non esce da solo: esce al primo push dopo quella data.
- Le modifiche a grafica e codice in `main` arrivano su entrambi i siti insieme. Se sono grosse, lavora su un branch e provale in locale.
- Il repo è pubblico: le bozze si possono leggere su GitHub. Non metterci nulla di riservato.
- `SHOW_DRAFTS=true` va impostata solo nell'app Coolify di staging, mai in quella di produzione.

Le parole sono di Giustino: correggi refusi e formattazione, ma non riscrivere il testo se non lo chiede.

## Aspetto

L'idea è la penna rossa: Giustino si corregge e lascia vedere la versione di prima.

- Colori e misure sono le variabili in cima a `src/styles/global.css`. Il rosso è solo della penna: cancellature, sottolineature, note.
- Un solo carattere, Besley. `@fontsource/besley` resta alla versione 5: dalla 6 mancano i file `.woff` che servono alle anteprime.
- La frase cancellata in home è in `src/pages/index.astro`. Se cambia lavoro o città, aggiorna anche `src/content/pages/about-me.md`.
- Il marchio è la g minuscola di Besley cancellata in rosso: `public/favicon.svg`, da cui derivano `favicon.png` (96 px) e `apple-touch-icon.png` (180 px). Le icone restano in cache 30 giorni: se cambiano, aumenta `?v=` nei link di `Base.astro` e `404.astro`.
- La 404 è lo schermo di un editor Pascal, il linguaggio con cui Giustino ha iniziato. È l'unica pagina senza `Base.astro`: quello stile non si usa altrove.

## Regole

- **Gli URL non cambiano mai.** Se rinomini un post, aggiungi il redirect in `nginx.conf`.
- I file in `public/wp-content/uploads/` mantengono il percorso di WordPress perché sono linkati da fuori: non spostarli.
- `src/data/comments.json` è l'archivio dei commenti di WordPress (2007-2020). I commenti sono chiusi: il file non si modifica.
- Il vecchio WordPress è su `wp.giustino.blog`, in `noindex`: è un archivio, non si pubblica più lì.
- I post vecchi restano come sono, anche quando sono invecchiati.
- Niente tracker o script di terze parti.

## Comandi

```bash
npm run dev      # http://localhost:4321
npm run build    # controllo dei tipi + build in dist/
docker build -t giustino-blog . && docker run --rm -p 8080:80 giustino-blog   # con i redirect di nginx
```

Un push su `main` pubblica su Coolify in circa un minuto.

`WP_URL=https://wp.giustino.blog npm run import:wp` importa dall'archivio i post che mancano. Quando non serve più, elimina `scripts/`, il comando e le dipendenze `turndown` e `cheerio` (`sharp` serve alle anteprime).
