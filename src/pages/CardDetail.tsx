import * as stylex from '@stylexjs/stylex';
import { useEffect, useState, type AnimationEvent, type CSSProperties } from 'react';
import { useParams } from 'react-router';
import { MATCHUP_NOTE, ROLE_ORDER, ROLE_ZH, STRATEGY, getPokemon, getSeries } from '../lib/data';
import { prefersReducedMotion, usePrefs } from '../lib/prefs';
import { IconBack } from '../ui/icons';
import { Bullets, Button, Callout, Changed, Note, Oak, Part, PrevNext, SecretAcc, Seg, Stars } from '../ui/kit';
import { pokemonNeighbors } from '../lib/listMemory';
import { Rich } from '../ui/rich';
import { PokemonBody } from '../ui/pokemon';
import { RuleSeg } from './Cards';
import NotFound from './NotFound';

const outL = stylex.keyframes({ from: { transform: 'rotateY(0deg)' }, to: { transform: 'rotateY(-90deg)' } });
const outR = stylex.keyframes({ from: { transform: 'rotateY(0deg)' }, to: { transform: 'rotateY(90deg)' } });
const inL = stylex.keyframes({ from: { transform: 'rotateY(90deg)' }, to: { transform: 'rotateY(0deg)' } });
const inR = stylex.keyframes({ from: { transform: 'rotateY(-90deg)' }, to: { transform: 'rotateY(0deg)' } });

const st = stylex.create({
  tips: { display: 'grid', gap: 6 },
  wrap: { perspective: 'var(--flip-perspective)' },
  pcard: {
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    overflow: 'hidden',
  },
  flip: { animationDuration: 'calc(var(--dur-flip) / 2)', animationFillMode: 'both' },
  outL: { animationName: outL, animationTimingFunction: 'ease-in' },
  outR: { animationName: outR, animationTimingFunction: 'ease-in' },
  inL: { animationName: inL, animationTimingFunction: 'var(--ease-out)' },
  inR: { animationName: inR, animationTimingFunction: 'var(--ease-out)' },
  stripe: (c: string) => ({ height: 6, backgroundColor: c }),
  body: { padding: 16, display: 'grid', gap: 12 },
  back: { alignSelf: 'flex-start' },
  fit: { display: 'grid' },
  fitRow: {
    display: 'grid',
    gap: 2,
    paddingBlock: 8,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
  },
  fitFirst: { borderTopWidth: 0, paddingTop: 0 },
  fitHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontWeight: 'var(--fw-bold)' },
  reason: { fontSize: '0.9375rem' },
});

type Flip = { phase: 'idle' } | { phase: 'out' | 'in'; dir: 1 | -1; target: number };

export default function CardDetail() {
  const { id = '' } = useParams();
  const { expert } = usePrefs();
  const initial = getPokemon(id);
  const series = initial && getSeries(initial.seriesId);
  const [level, setLevel] = useState<number>(initial?.level ?? 3);
  const [flip, setFlip] = useState<Flip>({ phase: 'idle' });

  useEffect(() => { if (initial) setLevel(initial.level); }, [initial]);

  if (!initial || !series) return <NotFound />;

  // 基本規則固定 Lv3
  const shown = expert ? level : 3;
  const card = series.cards.find((c) => c.level === shown) ?? series.cards[series.cards.length - 1];
  const strategy = STRATEGY[series.id];
  const nb = pokemonNeighbors(initial, shown);
  const nbTo = (n: typeof nb.prev) => n && { to: `/omaroke/cards/pokemon/${n.id}`, name: n.name };

  const changeLevel = (to: number) => {
    if (to === level || flip.phase !== 'idle') return;
    if (prefersReducedMotion()) { setLevel(to); return; }
    // 往高等級向左翻，往低等級向右翻
    setFlip({ phase: 'out', dir: to > level ? -1 : 1, target: to });
  };
  const onAnimEnd = (e: AnimationEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return; // 子元素的動畫（例如切換規則的亮黃底）也會冒泡上來
    if (flip.phase === 'out') { setLevel(flip.target); setFlip({ ...flip, phase: 'in' }); }
    else if (flip.phase === 'in') setFlip({ phase: 'idle' });
  };

  return (
    <Rich>
    <>
      <Button variant="ghost" to="/omaroke/cards" sx={st.back} viewTransition><IconBack />卡片查詢</Button>
      <RuleSeg />
      <Seg label="等級" value={shown} onChange={changeLevel}
        options={series.cards.map((c) => ({ value: c.level, label: `Lv${c.level}`, disabled: !expert }))} />
      {!expert && <Changed block appear><Note>基本規則固定使用 Lv3，切到玄人規則可看 Lv1／Lv2。</Note></Changed>}

      <div {...stylex.props(st.wrap)}>
        <article aria-labelledby="card-name" onAnimationEnd={onAnimEnd}
          {...merge(stylex.props(st.pcard,
            flip.phase !== 'idle' && st.flip,
            flip.phase === 'out' && (flip.dir < 0 ? st.outL : st.outR),
            flip.phase === 'in' && (flip.dir < 0 ? st.inL : st.inR)), { viewTransitionName: `card-${id}` })}>
          <div {...stylex.props(st.stripe(`var(--type-${card.type})`))} />
          <div {...stylex.props(st.body)}>
            <PokemonBody card={card} expert={expert} headingId="card-name" />
            {card.notes.map((n) => n.startsWith('自訂裁定：')
              ? <Callout key={n} kind="house" label="自訂裁定">{n.slice(5)}</Callout>
              : <Oak key={n}>{n}</Oak>)}
          </div>
        </article>
      </div>


      {strategy && (
        <SecretAcc key={series.id} title="建議玩法">
          <Part title="適合的角色">
            <p>{strategy.summary}</p>
            <div role="list" aria-label="各角色契合度" {...stylex.props(st.fit)}>
              {ROLE_ORDER.map((r, i) => (
                <div role="listitem" key={r} {...stylex.props(st.fitRow, i === 0 && st.fitFirst)}>
                  <div {...stylex.props(st.fitHead)}><span>{ROLE_ZH[r]}</span><Stars n={strategy.fit[r].stars} /></div>
                  <Note sx={st.reason}>{strategy.fit[r].reason}</Note>
                </div>
              ))}
            </div>
            {/* 多個小技巧合成一個對話框，①②③ 分段；只有一個就不編號 */}
            {strategy.tips.length > 0 && (
              <Oak who="giovanni">
                <div {...stylex.props(st.tips)}>
                  {strategy.tips.map((t, i) => <p key={t}>{strategy.tips.length > 1 && `${'①②③④⑤⑥⑦⑧⑨'[i]} `}{t}</p>)}
                </div>
              </Oak>
            )}
            {expert && strategy.expertNote && <Changed block appear><Callout kind="house" label="玄人規則">{strategy.expertNote}</Callout></Changed>}
          </Part>
          {strategy.vsEnemy.length > 0 && <Part tone="enemy" title="作為敵方時"><Bullets items={strategy.vsEnemy} /></Part>}
          {strategy.withAlly.length > 0 && <Part tone="ally" title="作為盟友時"><Bullets items={strategy.withAlly} /></Part>}
          <Note>{MATCHUP_NOTE}</Note>
        </SecretAcc>
      )}

      <PrevNext prev={nbTo(nb.prev)} next={nbTo(nb.next)} />
    </>
    </Rich>
  );
}

/** stylex.props 回傳 className/style；和額外的 inline style 合併 */
function merge(p: { className?: string; style?: CSSProperties }, extra: CSSProperties) {
  return { className: p.className, style: { ...p.style, ...extra } };
}
