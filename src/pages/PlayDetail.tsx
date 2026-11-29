import * as stylex from '@stylexjs/stylex';
import { useParams } from 'react-router';
import { WEATHER_ORDER, getPlay } from '../lib/data';
import { usePrefs } from '../lib/prefs';
import { IconBack } from '../ui/icons';
import { ArtGroup, Block, Button, Callout, Changed, Chips, KindBadge, Oak, PrevNext, Tag, WeatherBadge } from '../ui/kit';
import { playNeighbors } from '../lib/listMemory';
import { Rich } from '../ui/rich';
import { effectParas, noteParas } from '../lib/paras';
import { playArt } from '../lib/images';
import { CardHead } from '../ui/pokemon';
import { RuleSeg } from './Cards';
import NotFound from './NotFound';

const st = stylex.create({
  paras: { display: 'grid', gap: 6 },
  wxCount: { display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 'var(--fw-bold)', fontVariantNumeric: 'tabular-nums' },
  back: { alignSelf: 'flex-start' },
  pcard: {
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    overflow: 'hidden',
  },
  stripe: { height: 6, backgroundColor: 'var(--text-main)' },
  body: { padding: 16, display: 'grid', gap: 12 },
  sub: { color: 'var(--text-sub)' },
  chips: { marginTop: 4 },
});

const EXPERT_ONLY = '只在玄人規則使用';

export default function PlayDetail() {
  const { id = '' } = useParams();
  const { expert } = usePrefs();
  const card = getPlay(id);
  if (!card) return <NotFound />;

  // 二合一卡：只在玄人規則用的那一半（速度強化）在基本規則隱藏
  const parts = card.parts.filter((p) => expert || !p.effect.includes(EXPERT_ONLY));
  const hidden = card.parts.filter((p) => !parts.includes(p));
  // 二選一只限二合一卡（卡上有兩個名稱）；先制之爪這種一張卡分兩段效果的，兩段都生效
  const choose = card.nameZh.length > 1 && parts.length > 1;
  const expertPart = (p: { nameZh: string; effect: string }) => p.effect.includes(EXPERT_ONLY) || p.nameZh.includes('玄人');
  // 補充裡只跟隱藏那一半有關的句子也一起收起來
  // 兩種效果的補充各自一段
  const notes = card.notes
    ? noteParas(card.notes.split(/(?<=。)/).filter((n) => n.trim() && !hidden.some((h) => n.startsWith(`${h.nameZh}：`))), card.parts.map((p) => p.nameZh))
    : [];

  const nb = playNeighbors(card);
  const nbTo = (n: typeof nb.prev) => n && { to: `/cards/play/${n.id}`, name: n.name };

  return (
    <Rich>
    <>
      <Button variant="ghost" to="/cards/play" sx={st.back} viewTransition><IconBack />玩家卡</Button>
      <RuleSeg />
      <article aria-labelledby="pn" style={{ viewTransitionName: `card-${card.id}` }} {...stylex.props(st.pcard)}>
        <div {...stylex.props(st.stripe)} />
        <div {...stylex.props(st.body)}>
          <CardHead id="pn" art={<ArtGroup arts={playArt(card.id)} single={56} pair={40} gap={4} />} ja={card.nameJa.join('｜')} zh={card.nameZh.join('｜')} badge={<KindBadge kind={card.type} />} />
          {parts.length > 0
            ? parts.map((p) => (
              <Changed key={p.nameZh} block appear={p.effect.includes(EXPERT_ONLY)}>
                <Block title={<>{choose ? `二選一：${p.nameZh}` : p.nameZh}{expertPart(p) && <Tag>玄人</Tag>}</>}>
                  {effectParas(p.effect).map((t) => <p key={t}>{t}</p>)}
                </Block>
              </Changed>
            ))
            : <Block title="效果">{effectParas(card.effect).map((t) => <p key={t}>{t}</p>)}</Block>}
          {notes.length > 0 && <Oak><div {...stylex.props(st.paras)}>{notes.map((t) => <p key={t}>{t}</p>)}</div></Oak>}
          <Block title="張數與天氣">
            <p {...stylex.props(st.sub)}>共 {card.count} 張。天氣是這張卡打出時當作哪種天氣。</p>
            <div {...stylex.props(st.chips)}>
              <Chips>
                {WEATHER_ORDER.filter((w) => card.weather[w]).map((w) => (
                  <span key={w} {...stylex.props(st.wxCount)}><WeatherBadge w={w} />×{card.weather[w]}</span>
                ))}
              </Chips>
            </div>
          </Block>
          {!expert && hidden.length > 0 && (
            <Changed block appear><Callout label="基本規則">沒有{hidden.map((h) => h.nameZh).join('、')}，這張卡只能當{parts.map((p) => p.nameZh).join('、')}使用。</Callout></Changed>
          )}
        </div>
      </article>
      <PrevNext prev={nbTo(nb.prev)} next={nbTo(nb.next)} pos={nb.pos} total={nb.total} />
    </>
    </Rich>
  );
}
