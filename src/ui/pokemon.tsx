import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import type { Move, PokemonCard } from '../lib/data';
import { hpFor } from '../lib/data';
import { Heart } from './icons';
import { pokemonArt } from '../lib/images';
import { rich } from './rich';
import { AnyTurnBadge, CardArt, Changed, KuraeBadge, LabeledBlock, TypeBadge, WeatherBadge } from './kit';

const p = stylex.create({
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  ja: { fontFamily: 'var(--font-ja)', fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-ja-name)', lineHeight: 'var(--lh-tight)', margin: 0 },
  zh: { color: 'var(--text-sub)' },
  title: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 },
  hp: { display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-display)', fontSize: 'var(--fs-display)', lineHeight: 1 },
  dmg: { fontFamily: 'var(--font-display)', fontSize: 'var(--fs-display)', lineHeight: 1, marginLeft: 'auto' },
  hpNone: { fontFamily: 'var(--font-body)', fontSize: 'var(--fs-small)', color: 'var(--text-sub)' },
});

export function CardHead({ ja, zh, badge, id, art, as: Tag = 'h1' }: { ja: string; zh: ReactNode; badge?: ReactNode; id?: string; art?: ReactNode; as?: 'h1' | 'h2' | 'div' }) {
  return (
    <div {...stylex.props(p.head)}>
      <div {...stylex.props(p.title)}>
        {art}
        <div>
          <Tag id={id} lang="ja" {...stylex.props(p.ja)}>{ja}</Tag>
          <div {...stylex.props(p.zh)}>{zh}</div>
        </div>
      </div>
      {badge}
    </div>
  );
}

export function Hp({ card, expert }: { card: PokemonCard; expert: boolean }) {
  const hp = hpFor(card, expert);
  return (
    <Changed on={expert}><span {...stylex.props(p.hp)} aria-label={hp == null ? '基本規則不使用這張卡' : `HP ${hp}`}>
      <Heart size={28} fill={expert ? 'var(--hp-expert)' : 'var(--hp-basic)'} />
      {hp ?? '—'}
      {hp == null && <span {...stylex.props(p.hpNone)}>基本規則只用 Lv3</span>}
    </span></Changed>
  );
}

/** 試算表儲存格裡換行的文字，每行一段 */
const lines = (t: string) => t.split('\n').map((x) => x.trim()).filter(Boolean);

export function MoveBlock({ m }: { m: Move }) {
  return (
    <LabeledBlock kind="move" title={<>
      {m.nameZh}
      {m.cost === 'kurae' ? <KuraeBadge /> : (m.costWeather ?? []).map((w) => <WeatherBadge key={w} w={w} />)}
      {m.damage != null && <span {...stylex.props(p.dmg)} aria-label={`傷害 ${m.damage}`}>{m.damage}</span>}
    </>}>
      {lines(m.effect).map((t) => <p key={t}>{rich(t)}</p>)}
    </LabeledBlock>
  );
}

/** 卡片主體（詳情頁與掃描結果共用） */
export function PokemonBody({ card, expert, headingAs = 'h1', headingId }: {
  card: PokemonCard; expert: boolean; headingAs?: 'h1' | 'h2' | 'div'; headingId?: string;
}) {
  const art = pokemonArt(card.id);
  return (
    <>
      <CardHead as={headingAs} id={headingId} art={art && <CardArt art={art} size={72} />} ja={card.nameJa} zh={`${card.nameZh}・Lv${card.level}`} badge={<TypeBadge type={card.type} icon />} />
      <div><Hp card={card} expert={expert} /></div>
      <LabeledBlock kind="ability" title={<>{card.ability.nameZh}{card.ability.anyTurn && <AnyTurnBadge />}</>}>
        {lines(card.ability.effect).map((t) => <p key={t}>{rich(t)}</p>)}
      </LabeledBlock>
      {card.moves.map((m) => <MoveBlock key={m.nameZh} m={m} />)}
    </>
  );
}
