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

/** 取景框：四角黃色框線＋掃描線。text 用在首頁示意圖；ref 給掃描頁裁切畫面用。 */
export function Viewfinder({ text, still, compact, ref }: { text?: string; still?: boolean; compact?: boolean; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} {...stylex.props(v.vf, compact && v.compact)}>
      <i {...stylex.props(v.corner, v.tl)} />
      <i {...stylex.props(v.corner, v.tr)} />
      <i {...stylex.props(v.corner, v.bl)} />
      <i {...stylex.props(v.corner, v.br)} />
      <span {...stylex.props(v.line, still && v.still)} />
      {text && <b lang="ja" {...stylex.props(v.text)}>{text}</b>}
    </div>
  );
}
