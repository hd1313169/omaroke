import * as stylex from '@stylexjs/stylex';
import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import { PLAY, POKEMON, type Weather } from '../lib/data';
import { WeatherIcon } from './icons';

/*
 * 內文排版（設計稿 2026-11-29 第 6 版）：
 * - 「くらえ！」「よけて！」用明朝體（Noto Serif JP 700）
 * - 傷害與 HP 數字加粗（2 點傷害、傷害 +1、3 HP…）
 * - 提到寶可夢或道具的中文名時，前面加一個小圖示（圖檔來自資料的 image／images 欄位）
 * - 提到天氣（晴、多雲、雨、雷雨）時，前面加對應的天氣小色塊圖示（2026-11-29 Ryan 要求）
 * rich(text) 處理一段文字；<Rich> 會把子元素裡所有文字都處理一次（頁面內容外層用）。
 */

const s = stylex.create({
  kr: { fontFamily: 'var(--font-ja-serif)', fontWeight: 700 },
  num: { fontWeight: 900 },
  mi: {
    display: 'inline-block',
    width: '1.25em',
    height: '1.25em',
    objectFit: 'contain',
    verticalAlign: '-0.3em',
    marginRight: '0.15em',
  },
  px: { imageRendering: 'pixelated' },
  wx: {
    display: 'inline-grid',
    placeItems: 'center',
    width: '1.2em',
    height: '1.2em',
    borderRadius: 4,
    verticalAlign: '-0.25em',
    marginRight: '0.15em',
  },
  wxColor: (w: string) => ({ backgroundColor: `var(--wx-${w})`, color: `var(--on-wx-${w})` }),
});

const WEATHER: Record<string, Weather> = { 雷雨: 'thunderstorm', 多雲: 'partly-cloudy', 晴: 'sunny', 雨: 'rain' };

const base = import.meta.env.BASE_URL;

// 中文名 → 圖。寶可夢取第一個有圖的等級；道具取二合一卡各自的那一半。
// 「力量強化／防禦強化／速度強化」同時也是標記名稱，照設計稿不加圖示。
const ICONS: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const c of POKEMON) if (c.image && !m[c.nameZh]) m[c.nameZh] = c.image;
  for (const c of PLAY) {
    if (c.type !== 'tool' && c.type !== 'held-item') continue;
    const names = c.parts.length ? c.parts.map((p) => p.nameZh) : c.nameZh;
    names.forEach((n, i) => { if (c.images[i] && !n.endsWith('強化') && !m[n]) m[n] = c.images[i]; });
  }
  return m;
})();
const isPixel = (p: string) => /items\/(?!nugget)|misc\/|rival|berry/.test(p);

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RX = new RegExp(
  '(くらえ！|よけて！)'
  + '|((?:傷害|HP)\\s*[+＋]\\s*\\d+|傷害(?:為|變成|變為)\\s*\\d+|傷害\\s*\\d+|\\d+\\s*點傷害|\\d+\\s*點|\\d+\\s*HP)'
  + '|(雷雨|多雲|晴|雨)'
  + '|(' + Object.keys(ICONS).sort((a, b) => b.length - a.length).map(esc).join('|') + ')',
  'g',
);

/** 一段文字 → 加上明朝體、粗體數字、小圖示 */
export function rich(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0, i = 0;
  for (const m of text.matchAll(RX)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const k = i++;
    if (m[1]) out.push(<span key={k} lang="ja" {...stylex.props(s.kr)}>{m[0]}</span>);
    else if (m[2]) out.push(<b key={k} {...stylex.props(s.num)}>{m[0]}</b>);
    else if (m[3]) {
      const w = WEATHER[m[0]];
      out.push(<Fragment key={k}><span aria-hidden="true" {...stylex.props(s.wx, s.wxColor(w))}><WeatherIcon w={w} /></span>{m[0]}</Fragment>);
    } else {
      const src = ICONS[m[0]];
      out.push(<Fragment key={k}><img src={base + src} alt="" loading="lazy" {...stylex.props(s.mi, isPixel(src) && s.px)} />{m[0]}</Fragment>);
    }
    last = at + m[0].length;
  }
  if (i === 0) return text;
  if (last < text.length) out.push(text.slice(last));
  // 包成一個 span：放在 flex 容器（例如 Chip）裡時，才不會被拆成好幾個項目而多出間距
  return <span>{out}</span>;
}

type AnyProps = { children?: ReactNode; label?: ReactNode; norich?: boolean };

function walk(node: ReactNode): ReactNode {
  if (typeof node === 'string') return rich(node);
  if (Array.isArray(node)) return Children.map(node, walk);
  if (!isValidElement(node)) return node;
  const el = node as ReactElement<AnyProps>;
  const { children, label } = el.props;
  if (el.props.norich || (el.type as { norich?: boolean }).norich) return el;
  const next: Partial<AnyProps> = {};
  if (children != null && typeof children !== 'function') next.children = walk(children);
  if (label != null && typeof el.type !== 'string') next.label = walk(label);
  return Object.keys(next).length ? cloneElement(el, next) : el;
}

/** 把子元素裡的文字都套用 rich()（包含元件的 children 和 label） */
export function Rich({ children }: { children: ReactNode }) {
  return <>{walk(children)}</>;
}
