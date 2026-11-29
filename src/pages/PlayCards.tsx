import * as stylex from '@stylexjs/stylex';
import { useMemo, useState } from 'react';
import type { PlayKind, Weather } from '../lib/data';
import { KIND_ORDER, KIND_ZH, PLAY, WEATHER_ORDER, WEATHER_ZH, matches } from '../lib/data';
import { IconSearch } from '../ui/icons';
import { playArt } from '../lib/images';
import { ArtGroup, Chip, Chips, GroupLabel, ListItem, Note, SearchField, SectionTitle, Stack } from '../ui/kit';
import { CardKindTabs } from './Cards';

const DEAL_MAX = 8;
const st = stylex.create({ empty: { textAlign: 'center', paddingBlock: 24 } });

export default function PlayCards() {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<PlayKind | 'all'>('all');
  const [wx, setWx] = useState<Weather[]>([]);
  const [deal, setDeal] = useState(true);

  const groups = useMemo(() => KIND_ORDER
    .filter((k) => kind === 'all' || k === kind)
    .map((k) => ({
      k,
      cards: PLAY.filter((c) => c.type === k
        && (wx.length === 0 || wx.some((w) => (c.weather[w] ?? 0) > 0))
        && matches(q, ...c.nameZh, ...c.nameJa)),
    }))
    .filter((g) => g.cards.length > 0), [q, kind, wx]);

  let idx = 0;

  return (
    <>
      <SectionTitle>卡片查詢</SectionTitle>
      <Stack gap={8}>
        <SearchField value={q} onChange={(v) => { setQ(v); setDeal(false); }} placeholder="中文或日文卡名" label="搜尋卡名" icon={<IconSearch />} />
        <CardKindTabs current="play" />
        <Chips label="卡種分類">
          <Chip pressed={kind === 'all'} onClick={() => { setKind('all'); setDeal(true); }}>全部</Chip>
          {KIND_ORDER.map((k) => (
            <Chip key={k} pressed={kind === k} onClick={() => { setKind(kind === k ? 'all' : k); setDeal(true); }}>{KIND_ZH[k]}</Chip>
          ))}
        </Chips>
        <Chips label="天氣" mode="tight">
          <Chip pressed={wx.length === 0} onClick={() => { setWx([]); setDeal(true); }}>全部</Chip>
          {WEATHER_ORDER.map((w) => (
            <Chip key={w} pressed={wx.includes(w)} dot={`var(--wx-${w})`}
              onClick={() => { setWx(wx.includes(w) ? wx.filter((x) => x !== w) : [...wx, w]); setDeal(true); }}>{WEATHER_ZH[w]}</Chip>
          ))}
        </Chips>
      </Stack>

      <Stack gap={20} key={`${kind}-${wx.join()}`}>
        {groups.map(({ k, cards }) => (
          <Stack gap={8} as="section" key={k} aria-labelledby={`g-${k}`}>
            <GroupLabel id={`g-${k}`}>{KIND_ZH[k]}</GroupLabel>
            {cards.map((c) => {
              const i = idx++;
              return (
                <ListItem key={c.id} to={`/cards/play/${c.id}`} vtName={`card-${c.id}`} stripe="var(--text-main)"
                  art={<ArtGroup arts={playArt(c.id)} single={40} pair={28} />}
                  ja={c.nameJa.join('｜')} zh={c.nameZh.join('｜')} meta={`×${c.count}`}
                  dealIndex={deal && i < DEAL_MAX ? i : undefined} />
              );
            })}
          </Stack>
        ))}
        {groups.length === 0 && <Note sx={st.empty}>沒有符合條件的玩家卡。</Note>}
      </Stack>
    </>
  );
}
