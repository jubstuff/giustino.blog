import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { SITE } from './blog';

export const OG_SIZE = { width: 1200, height: 630 };

// Satori non legge i font variabili né i woff2 usati dal sito: servono le versioni statiche in woff
const require = createRequire(`${process.cwd()}/package.json`);
const font = async (name: string, pkg: string, subset: string, weight: 400 | 500 | 700) => ({
  name,
  weight,
  style: 'normal' as const,
  data: await readFile(require.resolve(`@fontsource/${pkg}/files/${pkg}-${subset}-${weight}-normal.woff`)),
});
const fonts = Promise.all([
  font('Serif', 'source-serif-4', 'latin', 400),
  font('SerifExt', 'source-serif-4', 'latin-ext', 400),
  font('Sans', 'dm-sans', 'latin', 500),
  font('Sans', 'dm-sans', 'latin', 700),
]);

const box = (style: Record<string, unknown>, children: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

/** Più il titolo è lungo, più è piccolo: anche i più lunghi devono stare nella card. */
const titleSize = (title: string) => (title.length <= 35 ? 104 : title.length <= 60 ? 84 : title.length <= 95 ? 68 : 54);

/** Anteprima per social e chat, con i colori di global.css. */
export async function ogImage(title: string, note = ''): Promise<Buffer> {
  const card = box(
    {
      width: '100%', height: '100%', boxSizing: 'border-box', flexDirection: 'column', justifyContent: 'space-between',
      padding: '64px 72px', background: '#e5e7f2', borderLeft: '20px solid #b50b3e', fontFamily: 'Sans', fontSize: 32, color: '#47484b',
    },
    [
      box({ color: '#b50b3e', fontWeight: 700 }, SITE.title),
      box({ fontFamily: 'Serif, SerifExt', fontSize: titleSize(title), lineHeight: 1.1, color: '#0b0033', textWrap: 'balance' }, title),
      box({ justifyContent: 'space-between' }, [box({}, 'giustino.blog'), box({}, note)]),
    ],
  );
  const svg = await satori(card as Parameters<typeof satori>[0], { ...OG_SIZE, fonts: await fonts });
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}
