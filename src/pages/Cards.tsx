import * as stylex from '@stylexjs/stylex';
import { useMemo, useState } from 'react';
import type { PokemonType } from '../lib/data';
import { SERIES, TYPE_ORDER, TYPES, matches, seriesLabel } from '../lib/data';
import { usePrefs } from '../lib/prefs';
import { pokemonArt } from '../lib/images';
import { IconSearch } from '../ui/icons';
import { ArtGroup, Chip, Chips, ListItem, Note, SearchField, SectionTitle, Seg, SegLinks, Stack, Toast, TypeBadge, markSwitch } from '../ui/kit';

const DEAL_MAX = 8; // tokens.css --deal-max：只對前 8 張做發牌

export function CardKindTabs({ current }: { current: 'pokemon' | 'play' }) {
  return <SegLinks label="卡種" items={[
    { to: '/cards', label: '寶可夢', current: current === 'pokemon' },
    { to: '/cards/play', label: '玩家卡', current: current === 'play' },
  ]} />;
}

/** 規則切換（各頁共用）：指示塊滑動＋下方提示「已切換為○○規則」 */
export function RuleSeg() {
  const { rule, setRule } = usePrefs();
  const [toast, setToast] = useState(0);
  const change = (r: typeof rule) => { if (r !== rule) { markSwitch(); setRule(r); setToast((n) => n + 1); } };
  return (
    <>
      <Seg label="規則" value={rule} onChange={change}
        options={[{ value: 'basic', label: '基本規則' }, { value: 'expert', label: '玄人規則' }]} />
      <Toast id={toast}>已切換為{rule === 'expert' ? '玄人' : '基本'}規則</Toast>
    </>
  );
}

const st = stylex.create({ empty: { textAlign: 'center', paddingBlock: 24 } });

export default function Cards() {
  const [q, setQ] = useState('');
  const [type, setType] = useState<PokemonType | 'all'>('all');
  const [deal, setDeal] = useState(true);

  const groups = useMemo(() => SERIES
    .filter((s) => type === 'all' || s.type === type)
    .map((s) => ({ s, cards: s.cards.filter((c) => matches(q, c.nameZh, c.nameJa, seriesLabel(s))) }))
    .filter((g) => g.cards.length > 0), [q, type]);

  let idx = 0;

  return (
    <>
      <SectionTitle>卡片查詢</SectionTitle>
      <Stack gap={8}>
        <SearchField value={q} onChange={(v) => { setQ(v); setDeal(false); }} placeholder="中文或日文卡名" label="搜尋卡名" icon={<IconSearch />} />
        <CardKindTabs current="pokemon" />
        <Chips label="類型" mode="scroll">
          <Chip pressed={type === 'all'} onClick={() => { setType('all'); setDeal(true); }}>全部</Chip>
          {TYPE_ORDER.map((t) => (
            <Chip key={t} pressed={type === t} dot={`var(--type-${t})`} onClick={() => { setType(type === t ? 'all' : t); setDeal(true); }}>{TYPES[t].zh}</Chip>
          ))}
        </Chips>
      </Stack>

      {/* key 改變時重新發牌；打字搜尋不發牌（§9.4）。系列不再顯示標題，但保留分組給螢幕報讀 */}
      <Stack gap={8} key={`${type}`}>
        {groups.map(({ s, cards }) => (
          <section key={s.id} aria-label={seriesLabel(s)} style={{ display: 'contents' }}>
            {cards.map((c) => {
              const i = idx++;
              return (
                <ListItem key={c.id} to={`/cards/pokemon/${c.id}`} vtName={`card-${c.id}`}
                  art={<ArtGroup arts={[pokemonArt(c.id)].filter((a) => a != null)} single={44} pair={44} />}
                  stripe={`var(--type-${c.type})`} ja={c.nameJa} zh={c.nameZh}
                  badge={<TypeBadge type={c.type} />}
                  meta={`Lv${c.level}`}
                  dealIndex={deal && i < DEAL_MAX ? i : undefined} />
              );
            })}
          </section>
        ))}
        {groups.length === 0 && <Note sx={st.empty}>找不到「{q}」。試試中文名、日文名或平假名。</Note>}
      </Stack>
    </>
  );
}
