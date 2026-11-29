import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { PlayKind, PokemonType, Weather } from '../lib/data';
import { KIND_ZH, TYPES, WEATHER_ZH } from '../lib/data';
import { StatusIcon, TypeIcon, WeatherIcon, type StatusId } from './icons';
import { GIOVANNI, OAK, type Art } from '../lib/images';
import { rich } from './rich';

/* 動畫 keyframes（StyleX 需在使用的檔案內定義；時間長度來自 tokens.css） */
const kfDeal = stylex.keyframes({ from: { opacity: 0, transform: 'translateY(var(--deal-offset-y)) rotate(var(--deal-rotate))' }, to: { opacity: 1, transform: 'none' } });
// 內容因規則切換而改變時：亮黃底再慢慢退掉（兩組相同的 keyframes 交替使用，才能重播又不重建內容）
const kfChangedA = stylex.keyframes({ from: { backgroundColor: 'var(--changed-color)', boxShadow: '0 0 0 4px var(--changed-color)' }, to: { backgroundColor: 'transparent', boxShadow: '0 0 0 4px transparent' } });
const kfChangedB = stylex.keyframes({ from: { backgroundColor: 'var(--changed-color)', boxShadow: '0 0 0 4px var(--changed-color)' }, to: { backgroundColor: 'transparent', boxShadow: '0 0 0 4px transparent' } });
const kfToast = stylex.keyframes({ '0%': { opacity: 0, transform: 'translate(-50%, 8px)' }, '12%': { opacity: 1, transform: 'translate(-50%, 0)' }, '85%': { opacity: 1, transform: 'translate(-50%, 0)' }, '100%': { opacity: 0, transform: 'translate(-50%, 0)' } });
const kfTypewriter = stylex.keyframes({ from: { clipPath: 'inset(0 100% 0 0)' }, to: { clipPath: 'inset(0 0 0 0)' } });

/* 共用元件。樣式值一律引用 design/tokens.css 的 CSS 變數（唯一 token 來源）。 */

const hover = 'linear-gradient(var(--state-hover), var(--state-hover))';


/* ───────── 文字 ───────── */

const t = stylex.create({
  sectionTitle: {
    display: 'inline-block',
    justifySelf: 'start',
    alignSelf: 'flex-start',
    backgroundColor: 'var(--bg-inverse)',
    color: 'var(--text-inverse)',
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-heading)',
    fontSize: 'var(--fs-h1)',
    lineHeight: 'var(--lh-tight)',
    paddingBlock: 4,
    paddingInline: 12,
    transform: 'rotate(-2deg)',
  },
  h2: { fontSize: 'var(--fs-h2)' },
  display: { fontSize: 'var(--fs-display)' },
  h3: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h3)', lineHeight: 1.3 },
  note: { color: 'var(--text-sub)', fontSize: 'var(--fs-small)' },
  sub: { color: 'var(--text-sub)' },
  boxNote: {
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-input)',
    paddingBlock: 4,
    paddingInline: 12,
  },
  groupLabel: {
    justifySelf: 'start',
    alignSelf: 'flex-start',
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-input)',
    paddingBlock: 2,
    paddingInline: 12,
  },
});

export function SectionTitle({ children, as: Tag = 'h1', size = 'h1', id, sx }: {
  children: ReactNode; as?: 'h1' | 'h2' | 'span'; size?: 'h1' | 'h2' | 'display'; id?: string; sx?: StyleXStyles;
}) {
  return <Tag id={id} {...stylex.props(t.sectionTitle, size === 'h2' && t.h2, size === 'display' && t.display, sx)}>{children}</Tag>;
}
export function H3({ children, id, as: Tag = 'h3', sx }: { children: ReactNode; id?: string; as?: 'h2' | 'h3'; sx?: StyleXStyles }) {
  return <Tag id={id} {...stylex.props(t.h3, sx)}>{children}</Tag>;
}
export function GroupLabel({ children, id }: { children: ReactNode; id?: string }) {
  return <h2 id={id} {...stylex.props(t.h3, t.groupLabel)}>{children}</h2>;
}
export function Note({ children, boxed, sx }: { children: ReactNode; boxed?: boolean; sx?: StyleXStyles }) {
  return <p {...stylex.props(t.note, boxed && t.boxNote, sx)}>{children}</p>;
}
export function Sub({ children }: { children: ReactNode }) {
  return <p {...stylex.props(t.sub)}>{children}</p>;
}

/** 打字機標題（C 火箭隊潛入，只用在首頁與攻略頁標題） */
const tw = stylex.create({
  base: {
    display: 'inline-block',
    whiteSpace: 'nowrap',
    animationName: { default: kfTypewriter, '@media (prefers-reduced-motion: reduce)': 'none' },
    animationFillMode: 'backwards',
  },
  timing: (n: number, delay: number) => ({
    animationDuration: `min(calc(${n} * var(--dur-type-char)), var(--type-max))`,
    animationTimingFunction: `steps(${n}, end)`,
    animationDelay: `${delay}ms`,
  }),
});
export function Typewriter({ text, delay = 150 }: { text: string; delay?: number }) {
  return <span {...stylex.props(tw.base, tw.timing([...text].length, delay))}>{text}</span>;
}

/* ───────── 容器 ───────── */

const c = stylex.create({
  card: {
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    padding: 16,
  },
  // minmax(0,1fr)：橫向捲動的 Chips 不會把整欄撐寬（iOS Safari 會）
  stack: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' },
  gap: (g: number) => ({ gap: g }),
});
export function Card({ children, as: Tag = 'section', sx, ...rest }: {
  children: ReactNode; as?: 'section' | 'div' | 'article'; sx?: StyleXStyles; 'aria-label'?: string; 'aria-labelledby'?: string;
}) {
  return <Tag {...rest} {...stylex.props(c.card, sx)}>{children}</Tag>;
}
export function Stack({ children, gap = 12, as: Tag = 'div', sx, ...rest }: {
  children: ReactNode; gap?: number; as?: 'div' | 'section' | 'ul'; sx?: StyleXStyles; 'aria-labelledby'?: string; 'aria-label'?: string;
}) {
  return <Tag {...rest} {...stylex.props(c.stack, c.gap(gap), sx)}>{children}</Tag>;
}

/* ───────── 按鈕 ───────── */

const b = stylex.create({
  base: {
    appearance: 'none',
    font: 'inherit',
    fontWeight: 'var(--fw-bold)',
    minHeight: 'var(--btn-h)',
    paddingBlock: 0,
    paddingInline: 24,
    borderRadius: 'var(--radius-pill)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    textDecoration: 'none',
    textAlign: 'center',
    transitionProperty: 'transform, box-shadow',
    transitionDuration: 'var(--dur-fast)',
    transitionTimingFunction: 'var(--ease-out)',
    backgroundImage: { default: null, ':hover': hover },
    transform: { default: null, ':active': 'translate(2px, 2px)' },
  },
  block: { width: '100%' },
  primary: {
    backgroundColor: 'var(--bg-inverse)',
    color: 'var(--text-inverse)',
    boxShadow: { default: 'var(--shadow-hard-sm)', ':active': 'none' },
  },
  secondary: { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    textDecoration: 'underline',
    color: 'inherit',
    paddingInline: 8,
    minHeight: 'var(--tap-min)',
  },
  disabled: {
    backgroundColor: 'var(--disabled-bg)',
    color: 'var(--disabled-text)',
    borderColor: 'var(--disabled-bg)',
    boxShadow: 'none',
    cursor: 'not-allowed',
    transform: 'none',
    backgroundImage: 'none',
  },
  icon: {
    appearance: 'none',
    backgroundColor: 'transparent',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'transparent',
    color: 'var(--text-main)',
    width: 'var(--tap-min)',
    height: 'var(--tap-min)',
    borderRadius: 'var(--radius-pill)',
    display: 'grid',
    placeItems: 'center',
    cursor: 'pointer',
    textDecoration: 'none',
    flex: 'none',
    backgroundImage: { default: null, ':hover': hover },
  },
});

type BtnVariant = 'primary' | 'secondary' | 'ghost';
interface BtnProps {
  children: ReactNode;
  variant?: BtnVariant;
  to?: string;
  onClick?: () => void;
  disabled?: boolean;
  block?: boolean;
  sx?: StyleXStyles;
  viewTransition?: boolean;
}
export function Button({ children, variant = 'primary', to, onClick, disabled, block, sx, viewTransition }: BtnProps) {
  const props = stylex.props(b.base, b[variant], block && b.block, disabled && b.disabled, sx);
  if (to) return <Link to={to} viewTransition={viewTransition} {...props}>{children}</Link>;
  return <button type="button" onClick={onClick} disabled={disabled} {...props}>{children}</button>;
}
export function IconButton({ label, onClick, to, pressed, children }: {
  label: string; onClick?: () => void; to?: string; pressed?: boolean; children: ReactNode;
}) {
  if (to) return <Link to={to} aria-label={label} {...stylex.props(b.icon)}>{children}</Link>;
  return <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} {...stylex.props(b.icon)}>{children}</button>;
}

/* ───────── 分段選擇、Chip、搜尋 ───────── */

const s = stylex.create({
  seg: {
    display: 'flex',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-pill)',
    overflow: 'hidden',
    backgroundColor: 'var(--bg-card)',
    position: 'relative',
    isolation: 'isolate',
  },
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: -1,
    backgroundColor: 'var(--bg-inverse)',
    transitionProperty: 'transform',
    transitionDuration: 'var(--dur-switch)',
    transitionTimingFunction: 'var(--ease-out)',
  },
  changed: { borderRadius: 6 },
  changedBlock: { display: 'block' },
  flashA: { animationName: kfChangedA, animationDuration: 'var(--dur-changed)', animationTimingFunction: 'ease-out' },
  flashB: { animationName: kfChangedB, animationDuration: 'var(--dur-changed)', animationTimingFunction: 'ease-out' },
  toastWrap: { position: 'fixed', left: 0, right: 0, bottom: 0, height: 0, zIndex: 'var(--z-toast)', pointerEvents: 'none' },
  toast: {
    position: 'fixed',
    left: '50%',
    bottom: 'calc(var(--nav-h) + 28px + env(safe-area-inset-bottom))',
    transform: 'translate(-50%, 0)',
    opacity: 0,
    backgroundColor: 'var(--bg-inverse)',
    color: 'var(--text-inverse)',
    fontWeight: 'var(--fw-bold)',
    paddingBlock: 10,
    paddingInline: 18,
    borderRadius: 'var(--radius-pill)',
    boxShadow: 'var(--shadow-toast)',
    whiteSpace: 'nowrap',
    animationName: kfToast,
    animationDuration: '2000ms',
    animationTimingFunction: 'ease-out',
  },
  item: {
    appearance: 'none',
    flex: 1,
    font: 'inherit',
    fontWeight: 'var(--fw-bold)',
    minHeight: 'var(--tap-min)',
    paddingBlock: 0,
    paddingInline: 16,
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: 'var(--text-main)',
    cursor: 'pointer',
    display: 'grid',
    placeItems: 'center',
    textDecoration: 'none',
    transitionProperty: 'background-color, color',
    transitionDuration: 'var(--dur-base)',
    backgroundImage: { default: null, ':hover': hover },
  },
  divider: { borderLeftWidth: 'var(--border-w)', borderLeftStyle: 'solid', borderLeftColor: 'var(--border-strong)' },
  on: { color: 'var(--text-inverse)', backgroundImage: 'none' },
  off: { color: 'var(--disabled-text)', cursor: 'not-allowed', backgroundImage: 'none' },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chipsScroll: { flexWrap: 'nowrap', overflowX: 'auto', scrollbarWidth: 'none', padding: 2 },
  chipsTight: { gap: 6 },
  chipFill: { flex: '1 1 0', minWidth: 'max-content', justifyContent: 'center' },
  chipNoShrink: { flex: 'none' },
  chipTight: { paddingInline: 8, gap: 4 },
  chip: {
    appearance: 'none',
    font: 'inherit',
    fontSize: 'var(--fs-small)',
    fontWeight: 'var(--fw-bold)',
    minHeight: 36,
    paddingBlock: 0,
    paddingInline: 12,
    borderRadius: 'var(--radius-pill)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    backgroundColor: 'var(--bg-card)',
    color: 'var(--text-main)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    cursor: 'pointer',
    transitionProperty: 'background-color, color',
    transitionDuration: 'var(--dur-base)',
  },
  chipStatic: { cursor: 'default' },
  chipOn: { backgroundColor: 'var(--bg-inverse)', color: 'var(--text-inverse)' },
  dot: { width: 10, height: 10, borderRadius: 2, display: 'inline-block', flex: 'none' },
  dotColor: (color: string) => ({ backgroundColor: color }),
  field: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-input)',
    minHeight: 'var(--btn-h)',
    paddingBlock: 0,
    paddingInline: 12,
  },
  input: {
    flex: 1,
    minWidth: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    font: 'inherit',
    fontSize: 'var(--fs-body)',
    color: 'var(--text-main)',
    minHeight: 'var(--tap-min)',
    outline: 'none',
    boxShadow: 'none',
    '::placeholder': { color: 'var(--text-sub)' },
  },
});

export interface SegOption<T extends string | number> { value: T; label: ReactNode; disabled?: boolean }
/** 黑色指示塊：切換時從舊選項滑到新選項，一眼看得出換了 */
function SegThumb({ index, count }: { index: number; count: number }) {
  if (index < 0) return null;
  return <span aria-hidden="true" {...stylex.props(s.thumb)}
    style={{ width: `calc(100% / ${count})`, transform: `translateX(${index * 100}%)` }} />;
}
export function Seg<T extends string | number>({ label, options, value, onChange }: {
  label: string; options: SegOption<T>[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} {...stylex.props(s.seg)}>
      <SegThumb index={options.findIndex((o) => o.value === value)} count={options.length} />
      {options.map((o, i) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} disabled={o.disabled}
          onClick={() => onChange(o.value)}
          {...stylex.props(s.item, i > 0 && s.divider, o.value === value && s.on, o.disabled && o.value !== value && s.off)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
export function SegLinks({ label, items }: { label: string; items: { to: string; label: string; current: boolean }[] }) {
  return (
    <nav aria-label={label} {...stylex.props(s.seg)}>
      <SegThumb index={items.findIndex((it) => it.current)} count={items.length} />
      {items.map((it, i) => (
        <Link key={it.to} to={it.to} replace viewTransition aria-current={it.current ? 'page' : undefined}
          {...stylex.props(s.item, i > 0 && s.divider, it.current && s.on)}>{it.label}</Link>
      ))}
    </nav>
  );
}

let lastSwitch = 0;
/** 切換規則時呼叫，讓「因此新出現」的內容也能亮一下 */
export function markSwitch() { lastSwitch = Date.now(); }

/** 依賴規則（或其他設定）的內容：值改變時亮一下，提示「這裡變了」。
 * 頁面第一次顯示不亮；appear：切換規則後才新出現的內容，出現時也亮。 */
export function Changed({ on, children, block = false, appear = false }: { on?: unknown; children: ReactNode; block?: boolean; appear?: boolean }) {
  const prev = useRef(on);
  const [n, setN] = useState(() => (appear && Date.now() - lastSwitch < 500 ? 1 : 0));
  useEffect(() => {
    if (!Object.is(prev.current, on)) { prev.current = on; setN((v) => v + 1); }
  }, [on]);
  const Tag = block ? 'div' : 'span';
  return <Tag {...stylex.props(s.changed, block && s.changedBlock, n > 0 && (n % 2 ? s.flashA : s.flashB))}>{children}</Tag>;
}

/** 畫面下方的短暫提示（約 2 秒），同時給螢幕報讀 */
export function Toast({ children, id }: { children: ReactNode; id: number }) {
  return (
    <span role="status" {...stylex.props(s.toastWrap)}>
      {id > 0 && <span key={id} {...stylex.props(s.toast)}>{children}</span>}
    </span>
  );
}

type ChipsMode = 'fill' | 'scroll' | 'tight';
const ChipsCtx = createContext<ChipsMode | null>(null);
/** fill：一列平均撐滿（預設）；scroll：不換行、橫向捲動；tight：撐滿但間距較小 */
export function Chips({ children, label, mode = 'fill' }: { children: ReactNode; label?: string; mode?: ChipsMode }) {
  return (
    <ChipsCtx.Provider value={mode}>
      <div role={label ? 'group' : undefined} aria-label={label}
        {...stylex.props(s.chips, mode === 'scroll' && s.chipsScroll, mode === 'tight' && s.chipsTight)}>{children}</div>
    </ChipsCtx.Provider>
  );
}
export function Chip({ children, pressed, onClick, dot }: {
  children: ReactNode; pressed?: boolean; onClick?: () => void; dot?: string;
}) {
  const mode = useContext(ChipsCtx);
  const layout = [mode === 'scroll' ? s.chipNoShrink : mode ? s.chipFill : null, mode === 'tight' && s.chipTight];
  const inner = (
    <>
      {pressed && <span aria-hidden="true">✓</span>}
      {dot && <i {...stylex.props(s.dot, s.dotColor(dot))} />}
      {children}
    </>
  );
  if (!onClick) return <span {...stylex.props(s.chip, s.chipStatic, layout)}>{inner}</span>;
  return <button type="button" aria-pressed={!!pressed} onClick={onClick} {...stylex.props(s.chip, layout, pressed && s.chipOn)}>{inner}</button>;
}

export function SearchField({ value, onChange, placeholder, label, icon }: {
  value: string; onChange: (v: string) => void; placeholder: string; label: string; icon: ReactNode;
}) {
  return (
    <label {...stylex.props(s.field)}>
      {icon}
      <input type="search" value={value} placeholder={placeholder} aria-label={label} enterKeyHint="search"
        onChange={(e) => onChange(e.target.value)} {...stylex.props(s.input)} />
    </label>
  );
}

/* ───────── 標籤 ───────── */

const g = stylex.create({
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 'var(--fs-small)',
    fontWeight: 'var(--fw-bold)',
    borderRadius: 'var(--radius-tag)',
    paddingBlock: 2,
    paddingInline: 8,
    lineHeight: 1.5,
    whiteSpace: 'nowrap',
  },
  solid: (bg: string, fg: string) => ({ backgroundColor: bg, color: fg }),
  inline: { gap: 2, paddingBlock: 0, paddingInline: 5, marginInline: 2, fontSize: '0.875em', lineHeight: 1.45, verticalAlign: 'baseline' },
  kurae: {
    backgroundColor: 'var(--cost-kurae-bg)',
    color: 'var(--on-cost-kurae)',
    fontFamily: 'var(--font-ja-serif)',
    fontWeight: 700,
    outlineWidth: 1,
    outlineStyle: 'solid',
    outlineColor: 'var(--border-strong)',
    outlineOffset: -1,
  },
  inverse: { backgroundColor: 'var(--bg-inverse)', color: 'var(--text-inverse)' },
  status: (color: string) => ({
    color,
    backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)`,
  }),
  statusText: { color: 'var(--text-main)' },
  tag: { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' },
  // 隱藏：不加外框，用淡淡的底色區分
  hidden: {
    borderWidth: 0,
    backgroundColor: 'color-mix(in srgb, var(--text-main) 14%, var(--bg-card))',
    color: 'var(--text-main)',
    paddingBlock: 0,
  },
});

export function TypeBadge({ type, icon = false }: { type: PokemonType; icon?: boolean }) {
  return (
    <span {...stylex.props(g.badge, g.solid(`var(--type-${type})`, `var(--on-type-${type})`))}>
      {icon && <TypeIcon type={type} />}{TYPES[type].zh}
    </span>
  );
}
/** inline：放在內文裡的天氣標籤（2026-11-29 Ryan：內文提到天氣直接顯示成標籤） */
export function WeatherBadge({ w, children, inline }: { w: Weather; children?: ReactNode; inline?: boolean }) {
  return (
    <span {...stylex.props(g.badge, inline && g.inline, g.solid(`var(--wx-${w})`, `var(--on-wx-${w})`))}>
      <WeatherIcon w={w} />{children ?? WEATHER_ZH[w]}
    </span>
  );
}
WeatherBadge.norich = true; // 已經有天氣圖示，rich() 不要再加
export function KuraeBadge() {
  return <span lang="ja" {...stylex.props(g.badge, g.kurae)}>くらえ！</span>;
}
export function AnyTurnBadge() {
  return <span {...stylex.props(g.badge, g.solid('var(--anyturn-bg)', 'var(--on-anyturn)'))}>對手回合也能用</span>;
}
export function KindBadge({ kind }: { kind: PlayKind }) {
  return <span {...stylex.props(g.badge, g.inverse)}>{KIND_ZH[kind]}</span>;
}
const STATUS_COLOR: Record<StatusId, string> = {
  confusion: 'var(--st-confusion)', sleep: 'var(--st-sleep)', flinch: 'var(--st-flinch)', burn: 'var(--st-burn)',
  poison: 'var(--st-poison)', paralysis: 'var(--st-paralysis)',
  power: 'var(--type-attack)', guard: 'var(--type-defense)', speed: 'var(--type-balance)',
};
export function StatusBadge({ s: id, children }: { s: StatusId; children: ReactNode }) {
  return (
    <span {...stylex.props(g.badge, g.status(STATUS_COLOR[id]))}>
      <StatusIcon s={id} /><span {...stylex.props(g.statusText)}>{children}</span>
    </span>
  );
}
export function Tag({ children }: { children: ReactNode }) {
  return <span {...stylex.props(g.badge, g.tag)}>{children}</span>;
}
export function HiddenTag({ children = '隱藏' }: { children?: ReactNode }) {
  return <span {...stylex.props(g.badge, g.hidden)}>{children}</span>;
}

/* ───────── 列表項目（B 發牌進場） ───────── */

const l = stylex.create({
  li: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    overflow: 'hidden',
    paddingInline: 12,
    textDecoration: 'none',
    color: 'var(--text-main)',
    boxShadow: { default: 'var(--shadow-hard)', ':active': 'var(--shadow-hard-sm)' },
    transform: { default: null, ':active': 'translate(2px, 2px)' },
    backgroundImage: { default: null, ':hover': hover },
    transitionProperty: 'transform, box-shadow',
    transitionDuration: 'var(--dur-fast)',
  },
  flat: { boxShadow: 'none', transform: 'none' },
  deal: (i: number) => ({
    animationName: kfDeal,
    animationDuration: 'var(--dur-deal)',
    animationTimingFunction: 'var(--ease-out)',
    animationFillMode: 'backwards',
    animationDelay: `calc(${i} * var(--stagger-deal))`,
  }),
  names: { display: 'grid', flex: 1, minWidth: 0, lineHeight: 1.3, paddingBlock: 8 },
  ja: { fontFamily: 'var(--font-ja)', fontWeight: 'var(--fw-bold)' },
  zh: { color: 'var(--text-sub)', fontSize: 'var(--fs-small)' },
  // 固定寬度、靠右：Lv1／Lv2 字寬不同時，左邊的類型標籤才會對齊
  meta: { fontFamily: 'var(--font-display)', fontSize: 'var(--fs-small)', whiteSpace: 'nowrap', minWidth: '2.75em', textAlign: 'end', fontVariantNumeric: 'tabular-nums' },
});

export function ListItem({ to, ja, zh, badge, meta, vtName, dealIndex, art, cardId, onOpen }: {
  art?: ReactNode; to?: string; ja: string; zh: string; badge?: ReactNode; meta?: ReactNode; vtName?: string; dealIndex?: number;
  /** 回到列表時用來找到這一列 */ cardId?: string; onOpen?: (el: HTMLElement) => void;
}) {
  const style: CSSProperties | undefined = vtName ? { viewTransitionName: vtName } : undefined;
  const body = (
    <>
      {art}
      <span {...stylex.props(l.names)}>
        <b lang="ja" {...stylex.props(l.ja)}>{rich(ja)}</b>
        <small {...stylex.props(l.zh)}>{zh}</small>
      </span>
      {badge}
      {meta != null && <span {...stylex.props(l.meta)}>{meta}</span>}
    </>
  );
  const sx = stylex.props(l.li, !to && l.flat, dealIndex != null && l.deal(dealIndex));
  if (!to) return <div className={sx.className} style={{ ...sx.style, ...style }}>{body}</div>;
  return <Link to={to} viewTransition data-card-id={cardId} onClick={onOpen && ((e) => onOpen(e.currentTarget))}
    className={sx.className} style={{ ...sx.style, ...style }}>{body}</Link>;
}

/* ───────── 卡圖 ───────── */

const im = stylex.create({
  img: { objectFit: 'contain', flex: 'none', display: 'block' },
  pixel: { imageRendering: 'pixelated' },
  group: { display: 'flex', flex: 'none' },
  size: (s: number) => ({ width: s, height: s }),
  gap: (g: number) => ({ gap: g }),
});

/** 卡片圖（裝飾用，alt 空白；名稱已有文字） */
export function CardArt({ art, size }: { art: Art; size: number }) {
  return <img src={art.src} alt="" width={size} height={size} loading="lazy" decoding="async"
    {...stylex.props(im.img, im.size(size), art.pixel && im.pixel)} />;
}
/** 一張或兩張（二合一道具卡）並排；沒有圖時不顯示 */
export function ArtGroup({ arts, single, pair, gap = 2 }: { arts: Art[]; single: number; pair: number; gap?: number }) {
  if (arts.length === 0) return null;
  if (arts.length === 1) return <CardArt art={arts[0]} size={single} />;
  return <span {...stylex.props(im.group, im.gap(gap))}>{arts.map((a) => <CardArt key={a.src} art={a} size={pair} />)}</span>;
}

/* ───────── 大木博士的補充說明（對話框） ───────── */

const ok = stylex.create({
  wrap: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  bubble: {
    position: 'relative',
    flex: 1,
    minWidth: 0,
    backgroundColor: 'var(--bg-subtle)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    paddingBlock: 10,
    paddingInline: 12,
    fontSize: '0.9375rem',
    lineHeight: 1.6,
    color: 'var(--text-main)',
    boxShadow: '0 3px 0 var(--border-strong)',
    '::before': {
      content: '""',
      position: 'absolute',
      left: -6,
      top: 16,
      width: 8,
      height: 8,
      backgroundColor: 'var(--bg-subtle)',
      borderLeftWidth: 'var(--border-w)',
      borderLeftStyle: 'solid',
      borderLeftColor: 'var(--border-strong)',
      borderBottomWidth: 'var(--border-w)',
      borderBottomStyle: 'solid',
      borderBottomColor: 'var(--border-strong)',
      transform: 'rotate(45deg)',
    },
  },
});
/** 左邊人物、右邊對話框。補充＝大木博士；小技巧＝坂木（2026-11-29 Ryan 決定兩者同樣式） */
export function Oak({ children, who = 'oak' }: { children: ReactNode; who?: 'oak' | 'giovanni' }) {
  return (
    <div {...stylex.props(ok.wrap)}>
      <CardArt art={who === 'oak' ? OAK : GIOVANNI} size={80} />
      <div {...stylex.props(ok.bubble)}><span className="visually-hidden">{who === 'oak' ? '補充：' : '小技巧：'}</span>{children}</div>
    </div>
  );
}

/* ───────── 內容區塊、提示框 ───────── */

const x = stylex.create({
  block: {
    display: 'grid',
    gap: 4,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
    paddingTop: 12,
  },
  first: { borderTopWidth: 0, paddingTop: 0 },
  blockTitle: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-bold)',
    fontSize: 'var(--fs-h3)',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    lineHeight: 1.4,
  },
  callout: { borderRadius: 'var(--radius-input)', padding: 12, fontSize: '0.9375rem', display: 'grid', gap: 4 },
  // 官方補充：不加底色，只用上方細線和其他段落分開
  official: {
    borderRadius: 0,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
    paddingTop: 12,
    paddingInline: 0,
    paddingBottom: 0,
    color: 'var(--text-sub)',
  },
  // 自訂裁定：和官方補充同樣用上方細線，靠標題文字「自訂裁定」區分
  house: {
    borderRadius: 0,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
    paddingTop: 12,
    paddingInline: 0,
    paddingBottom: 0,
    color: 'var(--text-sub)',
  },
  warn: {
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--accent)',
  },
  label: { fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', color: 'var(--text-sub)' },
  labelOfficial: { color: 'var(--text-main)' },
  labelWarn: { color: 'var(--text-accent)' },
  list: { margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: 4 },
  boxed: {
    borderTopWidth: 0,
    borderRadius: 8,
    gap: 6,
  },
  ability: { backgroundColor: 'var(--callout-official-bg)', padding: 14 },
  move: {
    backgroundColor: 'var(--bg-card)',
    padding: 12,
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
  },
  kicker: {
    justifySelf: 'start',
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-heading)',
    fontSize: 'var(--fs-small)',
    lineHeight: 1.4,
    paddingInline: 8,
    borderRadius: 'var(--radius-tag)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
  },
  kickerAbility: {
    borderColor: 'transparent',
    color: 'var(--text-main)',
    backgroundColor: 'color-mix(in srgb, var(--text-main) 18%, var(--bg-card))',
  },
  kickerMove: { backgroundColor: 'var(--bg-inverse)', color: 'var(--text-inverse)', borderColor: 'var(--bg-inverse)' },
});

export function Block({ title, children, first, sx }: { title?: ReactNode; children: ReactNode; first?: boolean; sx?: StyleXStyles }) {
  return (
    <div {...stylex.props(x.block, first && x.first, sx)}>
      {title && <h3 {...stylex.props(x.blockTitle)}>{title}</h3>}
      {children}
    </div>
  );
}
/** 卡片上的「特性」「招式」區塊：帶小標籤的框 */
export function LabeledBlock({ kind, title, children }: { kind: 'ability' | 'move'; title: ReactNode; children: ReactNode }) {
  return (
    <div {...stylex.props(x.block, x.boxed, x[kind])}>
      <span {...stylex.props(x.kicker, kind === 'ability' ? x.kickerAbility : x.kickerMove)}>{kind === 'ability' ? '特性' : '招式'}</span>
      <h3 {...stylex.props(x.blockTitle)}>{title}</h3>
      {children}
    </div>
  );
}
export function Callout({ kind = 'official', label, children }: { kind?: 'official' | 'house' | 'warn'; label: ReactNode; children: ReactNode }) {
  return (
    <div {...stylex.props(x.callout, x[kind])}>
      <span {...stylex.props(x.label, kind !== 'warn' && x.labelOfficial, kind === 'warn' && x.labelWarn)}>{label}</span>
      <div>{children}</div>
    </div>
  );
}
export function Bullets({ items }: { items: ReactNode[] }) {
  return <ul {...stylex.props(x.list)}>{items.map((it, i) => <li key={i}>{typeof it === 'string' ? rich(it) : it}</li>)}</ul>;
}

/* ───────── 折疊區 ───────── */

const a = stylex.create({
  acc: {
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    overflow: 'hidden',
  },
  summary: {
    appearance: 'none',
    font: 'inherit',
    width: '100%',
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: 'var(--text-main)',
    textAlign: 'left',
    minHeight: 56,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingBlock: 8,
    paddingInline: 16,
    fontWeight: 'var(--fw-bold)',
    cursor: 'pointer',
    backgroundImage: { default: null, ':hover': hover },
  },
  // ＋／－：直線收起來變成減號
  sign: { position: 'relative', width: 16, height: 16, flex: 'none' },
  bar: {
    position: 'absolute',
    left: 0,
    top: 7,
    width: 16,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: 'currentColor',
    transitionProperty: 'transform',
    transitionDuration: 'var(--dur-collapse)',
    transitionTimingFunction: 'var(--ease-out)',
  },
  barV: { transform: 'rotate(90deg)' },
  barVOpen: { transform: 'rotate(90deg) scaleX(0)' },
  body: { paddingTop: 20, paddingInline: 16, paddingBottom: 16, display: 'grid', gap: 12 },
  // 上下展開：grid 列高 0fr ↔ 1fr，內容一直在 DOM 裡（規則搜尋才找得到收合中的文字）
  collapse: {
    display: 'grid',
    gridTemplateRows: '0fr',
    transitionProperty: 'grid-template-rows, visibility',
    transitionDuration: 'var(--dur-collapse)',
    transitionTimingFunction: 'var(--ease-in-out)',
    visibility: 'hidden',
  },
  collapseOpen: { gridTemplateRows: '1fr', visibility: 'visible' },
  clip: { overflow: 'hidden', minHeight: 0 },
  inner: {
    opacity: 0,
    transform: 'translateY(-6px)',
    transitionProperty: 'opacity, transform',
    transitionDuration: 'var(--dur-collapse)',
    transitionTimingFunction: 'var(--ease-out)',
  },
  innerOpen: { opacity: 1, transform: 'none' },
});

function Collapse({ id, open, children, sx }: { id: string; open: boolean; children: ReactNode; sx: StyleXStyles }) {
  return (
    <div id={id} role="region" inert={!open} {...stylex.props(a.collapse, open && a.collapseOpen)}>
      <div {...stylex.props(a.clip)}>
        <div {...stylex.props(a.inner, open && a.innerOpen, sx)}>{children}</div>
      </div>
    </div>
  );
}

/** 一般折疊（規則、攻擊說明）。open 由外部控制時可配合搜尋自動展開。 */
export function Acc({ title, children, open, onToggle, defaultOpen = false }: {
  title: ReactNode; children: ReactNode; open?: boolean; onToggle?: (open: boolean) => void; defaultOpen?: boolean;
}) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;
  const toggle = () => { setInner(!isOpen); onToggle?.(!isOpen); };
  return (
    <section {...stylex.props(a.acc)}>
      <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={toggle} {...stylex.props(a.summary)}>
        <span>{title}</span>
        <span aria-hidden="true" {...stylex.props(a.sign)}>
          <i {...stylex.props(a.bar)} /><i {...stylex.props(a.bar, isOpen ? a.barVOpen : a.barV)} />
        </span>
      </button>
      <Collapse id={id} open={isOpen} sx={a.body}>{children}</Collapse>
    </section>
  );
}

const sa = stylex.create({
  head: {
    appearance: 'none',
    font: 'inherit',
    width: '100%',
    minHeight: 64,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    paddingBlock: 8,
    paddingInline: 16,
    backgroundColor: 'transparent',
    borderWidth: 0,
    color: 'var(--text-main)',
    textAlign: 'left',
    cursor: 'pointer',
    backgroundImage: { default: null, ':hover': hover },
  },
  ttl: {
    flex: 1,
    minWidth: 0,
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-heading)',
    fontSize: 'var(--fs-h3)',
    lineHeight: 1.3,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  stamp: {
    flex: 'none',
    borderWidth: 'var(--border-w-thick)',
    borderStyle: 'solid',
    borderColor: 'var(--accent)',
    color: 'var(--text-accent)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--fs-h3)',
    lineHeight: 1.3,
    paddingBlock: 2,
    paddingInline: 12,
    letterSpacing: '0.08em',
    transform: 'rotate(-6deg)',
    whiteSpace: 'nowrap',
  },
  body: {
    display: 'grid',
    gap: 32,
    paddingTop: 20,
    paddingInline: 16,
    paddingBottom: 16,
  },
});

/** 攻略用「機密檔案」折疊：收合時蓋「解密」，展開後蓋「封存」 */
export function SecretAcc({ title, children, defaultOpen = false, open: openProp, onToggle }: {
  title: ReactNode; children: ReactNode; defaultOpen?: boolean; open?: boolean; onToggle?: (o: boolean) => void;
}) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const toggle = () => { setInner(!open); onToggle?.(!open); };
  return (
    <section {...stylex.props(a.acc)}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle} {...stylex.props(sa.head)}>
        <span {...stylex.props(sa.ttl)}>{title}</span>
        <span aria-hidden="true" {...stylex.props(sa.stamp)}>{open ? '封存' : '解密'}</span>
      </button>
      <Collapse id={id} open={open} sx={sa.body}>{children}</Collapse>
    </section>
  );
}


/* ───────── 攻略：區塊標題（一般／敵方／盟友） ───────── */

const pt = stylex.create({
  part: { display: 'grid', gap: 8 },
  head: {
    justifySelf: 'start',
    paddingBlock: 2,
    paddingInline: 12,
    borderRadius: 'var(--radius-tag)',
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-heading)',
    fontSize: '1rem',
    lineHeight: 1.5,
  },
  info: { backgroundColor: 'var(--bg-inverse)', color: 'var(--text-inverse)' },
  enemy: { backgroundColor: 'var(--type-attack)', color: 'var(--on-type-attack)' },
  ally: { backgroundColor: 'var(--type-balance)', color: 'var(--on-type-balance)' },
});
export function Part({ tone = 'info', title, children }: { tone?: 'info' | 'enemy' | 'ally'; title: string; children: ReactNode }) {
  return (
    <div {...stylex.props(pt.part)}>
      <h3 {...stylex.props(pt.head, pt[tone])}>{title}</h3>
      {children}
    </div>
  );
}

/* ───────── 星等 ───────── */

const st = stylex.create({
  stars: {
    letterSpacing: '0.08em',
    fontWeight: 'var(--fw-heading)',
    whiteSpace: 'nowrap',
    color: 'var(--stars-color)',
    marginLeft: 'auto',
    textAlign: 'end',
  },
});
/** 契合度：只顯示實心星（2026-11-29 Ryan 決定），靠右對齊 */
export function Stars({ n }: { n: number }) {
  return <span aria-label={`契合度 ${n}／3`} {...stylex.props(st.stars)}>{'★'.repeat(n)}</span>;
}

/* ───────── 詳情頁：上一張／下一張 ───────── */

const pn = stylex.create({
  wrap: { display: 'grid', gap: 6 },
  pos: { textAlign: 'center', fontSize: 'var(--fs-small)', color: 'var(--text-sub)', fontVariantNumeric: 'tabular-nums' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 },
  tile: {
    display: 'grid',
    alignContent: 'center',
    gap: 2,
    minHeight: 56,
    minWidth: 0,
    paddingBlock: 8,
    paddingInline: 12,
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    color: 'var(--text-main)',
    textDecoration: 'none',
    boxShadow: { default: 'var(--shadow-hard-sm)', ':active': 'none' },
    transform: { default: null, ':active': 'translate(2px, 2px)' },
    backgroundImage: { default: null, ':hover': hover },
    transitionProperty: 'transform, box-shadow',
    transitionDuration: 'var(--dur-fast)',
  },
  next: { textAlign: 'end' },
  dir: { display: 'flex', alignItems: 'center', gap: 2, fontSize: 'var(--fs-small)', color: 'var(--text-sub)', fontWeight: 'var(--fw-bold)' },
  dirNext: { justifyContent: 'flex-end' },
  name: { fontWeight: 'var(--fw-bold)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
});

type Nb = { to: string; name: string } | null;

/** 一張一張看：用 replace，按瀏覽器的上一頁會直接回列表，不會一張張倒回去 */
export function PrevNext({ prev, next, pos, total }: { prev: Nb; next: Nb; pos: number; total: number }) {
  if (total < 2) return null;
  const tile = (nb: Nb, isNext: boolean) => nb
    ? (
      <Link to={nb.to} replace viewTransition aria-label={`${isNext ? '下一張' : '上一張'}：${nb.name}`}
        {...stylex.props(pn.tile, isNext && pn.next)}>
        <span aria-hidden="true" {...stylex.props(pn.dir, isNext && pn.dirNext)}>
          {isNext ? <>下一張<Chev dir={1} /></> : <><Chev dir={-1} />上一張</>}
        </span>
        <span aria-hidden="true" {...stylex.props(pn.name)}>{nb.name}</span>
      </Link>
    )
    : <span />;
  return (
    <nav aria-label="切換卡片" {...stylex.props(pn.wrap)}>
      <span {...stylex.props(pn.pos)}>{pos} / {total}</span>
      <div {...stylex.props(pn.row)}>{tile(prev, false)}{tile(next, true)}</div>
    </nav>
  );
}
function Chev({ dir }: { dir: 1 | -1 }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir > 0 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
    </svg>
  );
}
