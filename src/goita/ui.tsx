import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useState, type ReactNode } from 'react';
import type { Piece } from './data';

/* ポケモンごいた 專用元件。顏色來自 design/tokens.css 第 6 節（[data-game="goita"]）。 */

/* 棋子從上方落下、輕輕壓一下再定位 */
const kfPlace = stylex.keyframes({
  '0%': { opacity: 0, transform: 'translateY(-18px) scale(var(--place-scale))' },
  '55%': { opacity: 1, transform: 'translateY(0) scale(0.96)' },
  '100%': { opacity: 1, transform: 'none' },
});

/* ───────── 六角標題條 ───────── */

const HEX = 'polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%)';
const h = stylex.create({
  base: {
    clipPath: HEX,
    display: 'block',
    backgroundColor: 'var(--gt-ink)',
    color: '#fff',
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-heading)',
    lineHeight: 'var(--lh-tight)',
    textAlign: 'center',
    paddingInline: 24,
  },
  h1: { fontSize: 'var(--fs-h1)', paddingBlock: 12 },
  h2: { justifySelf: 'center', fontSize: 'var(--fs-h3)', paddingBlock: 6, paddingInline: 32 },
});
export function HexTitle({ children, as: Tag = 'h1', id }: { children: ReactNode; as?: 'h1' | 'h2'; id?: string }) {
  return <Tag id={id} {...stylex.props(h.base, h[Tag])}>{children}</Tag>;
}

/* ───────── 棋子 ───────── */

const PENTA = 'polygon(50% 0, 94% 11%, 100% 100%, 0 100%, 6% 11%)';
const k = stylex.create({
  // 尺寸都用 em 換算，外層給一個寬度就會等比例縮放
  box: { position: 'relative', display: 'block', flex: 'none', width: '1em', height: '1.645em', filter: 'drop-shadow(0 0.04em 0.05em rgba(60,34,6,.28))' },
  size: (w: number | string) => ({ fontSize: w }),
  img: { width: '100%', height: '100%', objectFit: 'contain', display: 'block' },
  edge: { position: 'absolute', inset: 0, clipPath: PENTA, backgroundColor: '#0b0b0b' },
  face: {
    position: 'absolute',
    inset: '0.055em',
    clipPath: PENTA,
    display: 'grid',
    gridTemplateRows: '0.5em 1fr 0.24em',
    backgroundColor: '#f7f5f0',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  head: { display: 'grid', alignContent: 'end', justifyItems: 'center', paddingBottom: '0.04em' },
  tone: (bg: string, fg: string) => ({ backgroundColor: bg, color: fg }),
  name: { fontSize: '0.125em', fontWeight: 'var(--fw-heading)', fontFamily: 'var(--font-ja)', lineHeight: 1.3, whiteSpace: 'nowrap' },
  kanji: { alignSelf: 'center', fontSize: '0.56em', fontWeight: 'var(--fw-heading)', fontFamily: 'var(--font-ja)', lineHeight: 1 },
  ink: (c: string) => ({ color: c }),
  pt: { fontSize: '0.13em', fontWeight: 'var(--fw-bold)', fontFamily: 'var(--font-display)', lineHeight: 1.6, backgroundColor: '#dcd8cf' },
  back: { position: 'absolute', inset: '0.055em', clipPath: PENTA, backgroundColor: '#2c2a28' },
  backMark: {
    position: 'absolute', left: '50%', top: '56%', width: '0.42em', height: '0.42em', transform: 'translate(-50%, -50%)',
    borderRadius: '50%', borderWidth: '0.03em', borderStyle: 'solid', borderColor: '#4a4643',
  },
  place: (i: number) => ({
    animationName: kfPlace,
    animationDuration: 'var(--dur-place)',
    animationTimingFunction: 'var(--ease-out)',
    animationFillMode: 'backwards',
    animationDelay: `calc(${i} * var(--place-gap))`,
  }),
});

/** 一枚棋子。有圖用圖（圖載入失敗也會退回），沒圖就用程式畫的：漢字＋日文名＋分數。
 * place：第幾個放上棋盤，會帶落下的動態。 */
export function Koma({ p, size, down = false, place, label }: { p?: Piece; size: number | string; down?: boolean; place?: number; label?: string }) {
  const [broken, setBroken] = useState(false);
  const box = stylex.props(k.box, k.size(size), place != null && k.place(place));
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  if (down || !p) {
    return <span {...a11y} {...box}><i {...stylex.props(k.edge)} /><i {...stylex.props(k.back)} /><i {...stylex.props(k.backMark)} /></span>;
  }
  if (p.image && !broken) {
    return <span {...a11y} {...box}><img src={import.meta.env.BASE_URL + p.image} alt="" onError={() => setBroken(true)} decoding="async" {...stylex.props(k.img)} /></span>;
  }
  return (
    <span {...a11y} {...box}>
      <i {...stylex.props(k.edge)} />
      <span {...stylex.props(k.face)}>
        <span {...stylex.props(k.head, k.tone(`var(--koma-${p.points})`, `var(--on-koma-${p.points})`))}><span lang="ja" {...stylex.props(k.name)}>{p.nameJa}</span></span>
        <span lang="ja" {...stylex.props(k.kanji, k.ink(p.points === 10 ? '#4a4a4a' : `var(--koma-${p.points})`))}>{p.kanji}</span>
        <span {...stylex.props(k.pt)}>{p.points}</span>
      </span>
    </span>
  );
}

/* ───────── 背景：淡淡的棋子漢字 ───────── */

const KANJI = '王馬玉香飛角金銀し';
const PATTERN = Array.from({ length: 16 }, (_, r) => Array.from({ length: 14 }, (_, c) => KANJI[(r * 5 + c * 2 + ((r * c) % 3)) % KANJI.length]).join(''));
const w = stylex.create({
  layer: {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
    fontFamily: 'var(--font-ja)',
    fontWeight: 'var(--fw-heading)',
    lineHeight: 1.08,
    whiteSpace: 'nowrap',
    userSelect: 'none',
  },
  page: { position: 'fixed', fontSize: 72, color: 'var(--gt-wood)', opacity: 0.07 },
  wood: { fontSize: 52, color: 'var(--gt-wood-glyph)', opacity: 0.75 },
  row: { display: 'block' },
});
export function KanjiPattern({ on = 'page' }: { on?: 'page' | 'wood' }) {
  return <div aria-hidden="true" lang="ja" {...stylex.props(w.layer, w[on])}>{PATTERN.map((r, i) => <span key={i} {...stylex.props(w.row)}>{r}</span>)}</div>;
}

/* ───────── 木色盤面 ───────── */

const bd = stylex.create({
  board: {
    position: 'relative',
    overflow: 'hidden',
    isolation: 'isolate',
    borderRadius: 'var(--radius-card)',
    backgroundColor: 'var(--gt-wood)',
    // 官網盤面的上下兩個三角形
    backgroundImage: 'conic-gradient(from -53deg at 50% 50%, var(--gt-wood-deep) 0 106deg, transparent 0 180deg, var(--gt-wood-deep) 0 286deg, transparent 0)',
    color: 'var(--gt-ink)',
  },
  body: { position: 'relative', zIndex: 1 },
});
export function WoodBoard({ children, sx, pattern = true }: { children: ReactNode; sx?: StyleXStyles; pattern?: boolean }) {
  return <div {...stylex.props(bd.board)}>{pattern && <KanjiPattern on="wood" />}<div {...stylex.props(bd.body, sx)}>{children}</div></div>;
}

/** 紅色圓形分數 */
const sc = stylex.create({
  dot: {
    display: 'inline-grid',
    placeContent: 'center',
    gridAutoFlow: 'column',
    alignItems: 'baseline',
    width: 64,
    height: 64,
    flex: 'none',
    borderRadius: '50%',
    color: '#fff',
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-heading)',
    fontSize: '1.625rem',
    lineHeight: 1,
    backgroundColor: 'var(--gt-red)',
    backgroundImage: 'linear-gradient(transparent 46%, var(--gt-red-dark) 0 54%, transparent 0)',
    textShadow: '2px 2px 0 rgba(0,0,0,.55)',
  },
  unit: { fontSize: '0.875rem' },
});
export function PointDot({ n }: { n: number }) {
  return <span {...stylex.props(sc.dot)}>{n}<small {...stylex.props(sc.unit)}>分</small></span>;
}

/* 條列：項目符號用棋子的五角形。有先後順序的步驟傳 numbered，五角形裡放編號。
 * 不用共用的 Bullets：它會替「波波」等名稱加上おまロケ的小圖示。 */
const ls = stylex.create({
  list: { margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 },
  li: { display: 'grid', gridTemplateColumns: '1.5rem minmax(0, 1fr)', columnGap: 6, alignItems: 'start' },
  mark: { justifySelf: 'center', width: '0.625rem', height: '0.75rem', marginTop: '0.45em' },
  num: { width: '1.375rem', height: '1.625rem', marginTop: 0, fontSize: '0.8125rem' },
});
export function List({ items, numbered }: { items: string[]; numbered?: boolean }) {
  const Tag = numbered ? 'ol' : 'ul';
  return (
    <Tag {...stylex.props(ls.list)}>
      {items.map((t, i) => (
        <li key={t} {...stylex.props(ls.li)}>
          <Penta n={numbered ? i + 1 : undefined} sx={[ls.mark, numbered && ls.num]} />
          <span>{t}</span>
        </li>
      ))}
    </Tag>
  );
}

const pm = stylex.create({
  base: { display: 'grid', placeItems: 'center', paddingTop: '0.1em', clipPath: PENTA, backgroundColor: 'var(--gt-ink)', color: 'var(--text-inverse)', fontFamily: 'var(--font-display)', lineHeight: 1 },
});
/** 棋子形狀的記號（裝飾用；順序由清單本身提供給螢幕報讀） */
export function Penta({ n, sx }: { n?: ReactNode; sx?: StyleXStyles | StyleXStyles[] }) {
  return <span aria-hidden="true" {...stylex.props(pm.base, sx)}>{n}</span>;
}
