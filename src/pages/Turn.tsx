import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import { usePrefs } from '../lib/prefs';
import { Acc, Button, Changed, Chip, Chips, H3, Note, SectionTitle, Tag } from '../ui/kit';
import { Rich } from '../ui/rich';
import { RuleSeg } from './Cards';

/* 動畫 keyframes（StyleX 需在使用的檔案內定義；時間長度來自 tokens.css） */
const kfFade = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });
const kfGlitch = stylex.keyframes({ '0%': { transform: 'translateX(-2px)', opacity: 0.55 }, '50%': { transform: 'translateX(2px) skewX(-8deg)' }, '100%': { transform: 'none', opacity: 1 } });

const PHASES: { name: string; items: [string, boolean][] }[] = [
  { name: '準備階段', items: [['發動這個階段能用的特性', false]] },
  { name: '抽牌階段', items: [['從牌庫抽 2 張', false], ['有畏縮標記時，這回合少抽 1 張', false]] },
  {
    name: '行動階段', items: [
      ['事件卡、道具：次數不限', false],
      ['攜帶物：每隻寶可夢同時只能帶 1 個，換新的要先丟掉舊的', false],
      ['「くらえ！」：自己回合限 1 張', false],
      ['招式：每個招式每回合 1 次（大舌貝、刺甲貝的連續攻擊例外）', false],
      ['特性：依特性說明', false],
      ['交換寶可夢：每個自己回合 1 次', true],
    ],
  },
  { name: '棄牌階段', items: [['手牌 5 張以上時，自選丟到剩 4 張以下', false]] },
  {
    name: '結束階段', items: [
      ['發動這個階段能用的特性', false],
      ['戰鬥區的寶可夢可升 1 級（最高 Lv3，傷害保留），要在特性發動完之後', true],
      ['宣告回合結束', false],
    ],
  },
];

const classifiedIn = stylex.keyframes({
  '0%': { transform: 'rotate(12deg) scale(1.8)', opacity: 0 },
  '100%': { transform: 'rotate(12deg) scale(1)', opacity: 0.9 },
});

const st = stylex.create({
  phase: {
    position: 'relative',
    overflow: 'hidden',
    display: 'grid',
    gap: 12,
    paddingTop: 24,
    paddingInline: 16,
    paddingBottom: 16,
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    boxShadow: 'var(--shadow-hard)',
  },
  // C：換階段時雜訊閃一下
  glitch: { animationName: kfGlitch, animationDuration: 'var(--dur-glitch)', animationTimingFunction: 'steps(2)' },
  classified: {
    position: 'absolute',
    top: 16,
    right: 12,
    borderWidth: 'var(--border-w-thick)',
    borderStyle: 'solid',
    borderColor: 'var(--accent)',
    color: 'var(--text-accent)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--fs-small)',
    paddingBlock: 2,
    paddingInline: 8,
    letterSpacing: '0.08em',
    transform: 'rotate(12deg)',
    opacity: 0.9,
    animationName: { default: classifiedIn, '@media (prefers-reduced-motion: reduce)': kfFade },
    animationDuration: 'var(--dur-classified)',
    animationTimingFunction: 'var(--ease-bounce)',
  },
  dots: { display: 'flex', gap: 6 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    display: 'block',
  },
  dotOn: { backgroundColor: 'var(--bg-inverse)', borderColor: 'var(--bg-inverse)' },
  progress: { fontWeight: 'var(--fw-bold)' },
  name: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-display)', lineHeight: 'var(--lh-tight)' },
  list: { margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: 6 },
  actions: { display: 'flex', gap: 8 },
  act: { flex: 1, paddingInline: 12 },
  mb4: { marginBottom: 4 },
});

export default function Turn() {
  const { expert } = usePrefs();
  const [phase, setPhase] = useState(0); // 一律從第 1 階段（準備）開始
  const [flips, setFlips] = useState(0);
  const p = PHASES[phase];
  const last = phase === PHASES.length - 1;
  const go = (to: number) => { setPhase(to); setFlips((f) => f + 1); };

  return (
    <Rich>
    <>
      <SectionTitle>回合流程</SectionTitle>
      <RuleSeg />

      <section aria-live="polite" aria-label="目前階段" key={flips} {...stylex.props(st.phase, flips > 0 && st.glitch)}>
        <span aria-hidden="true" {...stylex.props(st.classified)}>機密</span>
        <div aria-hidden="true" {...stylex.props(st.dots)}>
          {PHASES.map((x, i) => <i key={x.name} {...stylex.props(st.dot, i <= phase && st.dotOn)} />)}
        </div>
        <Note sx={st.progress}>第 {phase + 1}／{PHASES.length} 階段</Note>
        <h2 {...stylex.props(st.name)}>{p.name}</h2>
        <ul {...stylex.props(st.list)}>
          {p.items.filter(([, ex]) => expert || !ex).map(([text, ex]) => (
            <li key={text}>{ex ? <Changed appear><Tag>玄人</Tag> {text}</Changed> : text}</li>
          ))}
        </ul>
        <div {...stylex.props(st.actions)}>
          <Button variant="secondary" disabled={phase === 0} onClick={() => go(Math.max(0, phase - 1))} sx={st.act}>上一步</Button>
          <Button onClick={() => go(last ? 0 : phase + 1)} sx={st.act}>{last ? '換下一位' : '下一步'}</Button>
        </div>
      </section>

      <Chips label="隨時要記得的規則">
        <Chip>手牌上限 4 張</Chip>
        <Chip>「くらえ！」每回合 1 張</Chip>
        <Chip>每個招式每回合 1 次</Chip>
      </Chips>

      <Acc title="攻擊怎麼打">
        <div>
          <H3 sx={st.mb4}>有「くらえ！」圖示的招式</H3>
          <p>打出「くらえ！」，宣告招式並選目標（<Changed on={expert}>{expert ? '玄人規則只能選左右兩位' : '基本規則可選任何寶可夢'}</Changed>）。目標的訓練家可以打 1 張「よけて！」閃避，傷害與效果都不發生；沒閃避就放傷害標記並處理效果。</p>
        </div>
        <div>
          <H3 sx={st.mb4}>沒有「くらえ！」圖示的招式</H3>
          <p>打出 1 張與招式旁天氣圖示相同的牌（任何種類都行）就能發動。</p>
        </div>
      </Acc>

      <Acc title="天氣判定">
        <p>翻開牌庫頂 1 張，天氣符合條件就發動效果；翻開的牌丟進棄牌區。</p>
      </Acc>
    </>
    </Rich>
  );
}
