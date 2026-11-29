import * as stylex from '@stylexjs/stylex';
import type { Ref } from 'react';

const scanLine = stylex.keyframes({ from: { top: '10%' }, to: { top: '88%' } });

const v = stylex.create({
  vf: {
    position: 'relative',
    width: '80%',
    height: 56,
    boxShadow: '0 0 0 999px rgba(0,0,0,.6)',
    display: 'grid',
    placeItems: 'center',
    zIndex: 1,
  },
  compact: { width: '78%', height: 52 },
  // 掃描頁：外框是整張卡的比例，卡名對準條在卡片中間偏下（實體卡的卡名橫幅約在 52% 高的位置）
  area: { position: 'absolute', insetBlock: '48px 20px', insetInline: 16, display: 'grid', placeItems: 'center', containerType: 'size', zIndex: 1, pointerEvents: 'none' },
  card: {
    position: 'relative',
    width: 'min(100cqw, 100cqh * 63 / 88)',
    aspectRatio: '63 / 88',
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'rgba(255, 241, 0, 0.5)',
    boxShadow: '0 0 0 999px rgba(0,0,0,.6)',
    overflow: 'hidden',
  },
  strip: {
    position: 'absolute',
    left: '3%',
    right: '3%',
    top: '52%',
    height: '15%',
    transform: 'translateY(-50%)',
    width: 'auto',
    boxShadow: '0 0 0 999px rgba(0,0,0,.35)',
  },
  tag: {
    position: 'absolute',
    left: '3%',
    top: 'calc(52% - 7.5% - 1.6rem)',
    backgroundColor: 'var(--c-yellow)',
    color: 'var(--c-black)',
    fontSize: 'var(--fs-small)',
    fontWeight: 'var(--fw-bold)',
    lineHeight: 1,
    paddingBlock: 4,
    paddingInline: 8,
    borderRadius: 6,
    zIndex: 1,
  },
  corner: { position: 'absolute', width: 18, height: 18, borderStyle: 'solid', borderColor: 'var(--c-yellow)', borderWidth: 0 },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  line: {
    position: 'absolute',
    left: 4,
    right: 4,
    height: 2,
    backgroundColor: 'var(--c-yellow)',
    opacity: 0.8,
    top: { default: '10%', '@media (prefers-reduced-motion: reduce)': '50%' },
    // C：辨識空檔時掃描線上下移動；辨識中、出結果時停止
    animationName: { default: scanLine, '@media (prefers-reduced-motion: reduce)': 'none' },
    animationDuration: 'calc(var(--dur-scanline) / 2)',
    animationTimingFunction: 'var(--ease-in-out)',
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
  },
  still: { animationName: 'none', top: '50%' },
  text: { fontFamily: 'var(--font-ja)', fontWeight: 'var(--fw-bold)', fontSize: '1.25rem', color: '#fff', letterSpacing: '0.04em', position: 'relative' },
});

/** 取景框：四角黃色框線＋掃描線。text 用在首頁示意圖；ref 給掃描頁裁切畫面用（只辨識對準條裡的畫面）。
 * card：外面再套一個整張卡比例的外框，讓人一看就知道要把卡片放進來。 */
export function Viewfinder({ text, still, compact, card, ref }: { text?: string; still?: boolean; compact?: boolean; card?: boolean; ref?: Ref<HTMLDivElement> }) {
  if (card) {
    return (
      <div aria-hidden="true" {...stylex.props(v.area)}>
        <div {...stylex.props(v.card)}>
          <span {...stylex.props(v.tag)}>卡名對準這裡</span>
          <Strip ref={ref} still={still} sx={v.strip} />
        </div>
      </div>
    );
  }
  return <Strip ref={ref} still={still} text={text} sx={[v.vf, compact && v.compact]} />;
}

function Strip({ text, still, sx, ref }: { text?: string; still?: boolean; sx: stylex.StyleXStyles; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} {...stylex.props(v.vf, sx)}>
      <i {...stylex.props(v.corner, v.tl)} />
      <i {...stylex.props(v.corner, v.tr)} />
      <i {...stylex.props(v.corner, v.bl)} />
      <i {...stylex.props(v.corner, v.br)} />
      <span {...stylex.props(v.line, still && v.still)} />
      {text && <b lang="ja" {...stylex.props(v.text)}>{text}</b>}
    </div>
  );
}
