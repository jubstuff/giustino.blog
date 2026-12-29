import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { SITE } from './blog';

export const OG_SIZE = { width: 1200, height: 630 };

// Satori non legge i font variabili né i woff2 usati dal sito: servono le versioni statiche in woff
const require = createRequire(`${process.cwd()}/package.json`);
const font = async (name: string, subset: string, weight: 400 | 800) => ({
  name,
  weight,
  style: 'normal' as const,
  data: await readFile(require.resolve(`@fontsource/besley/files/besley-${subset}-${weight}-normal.woff`)),
});
const fonts = Promise.all([font('Besley', 'latin', 400), font('Besley', 'latin', 800), font('BesleyExt', 'latin-ext', 800)]);

const box = (style: Record<string, unknown>, children: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

/** Il tratto di penna sotto il titolo. */
const pen = {
  type: 'svg',
  props: {
    width: 440, height: 32, viewBox: '0 0 440 32', style: { marginTop: 20, marginLeft: -8 },
    children: { type: 'path', props: { d: 'M8 15C115 24 265 8 430 19', fill: 'none', stroke: '#c8102e', 'stroke-width': 13, 'stroke-linecap': 'round' } },
  },
};

/** Più il titolo è lungo, più è piccolo: anche i più lunghi devono stare nella card. */
const titleSize = (title: string) => (title.length <= 35 ? 100 : title.length <= 60 ? 78 : title.length <= 95 ? 62 : 48);

/** Anteprima per social e chat, con i colori di global.css. */
export async function ogImage(title: string, note = ''): Promise<Buffer> {
  const card = box(
    {
      width: '100%', height: '100%', boxSizing: 'border-box', flexDirection: 'column', justifyContent: 'space-between',
      padding: '60px 72px', background: '#e5e7f2', fontFamily: 'Besley, BesleyExt', fontSize: 30, color: '#0b0033',
    },
    [
      box({}, SITE.title),
      box({ flexDirection: 'column' }, [
        box({ fontWeight: 800, fontSize: titleSize(title), lineHeight: 1.08, letterSpacing: '-0.025em', textWrap: 'balance' }, title),
        pen,
      ]),
      box({ justifyContent: 'space-between' }, [box({}, 'giustino.blog'), box({ color: '#5d5d80' }, note)]),
    ],
  );
  const svg = await satori(card as Parameters<typeof satori>[0], { ...OG_SIZE, fonts: await fonts });
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}
