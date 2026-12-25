import * as stylex from '@stylexjs/stylex';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import type { RoleId, Series } from '../lib/data';
import { ROLE_ORDER, SERIES, STRATEGY, getSeries, matches, seriesLabel } from '../lib/data';
import { PICK_SCAN, clearPick, loadPick, savePick, stillInPickFlow, type PickState } from '../lib/pickHelper';
import { usePrefs } from '../lib/prefs';
import { IconScan, IconSearch } from '../ui/icons';
import { Button, Card, Chip, Chips, H3, Note, SearchField, SectionTitle, Stack, Stars, Tag, TypeBadge } from '../ui/kit';
import { Rich } from '../ui/rich';
import { RuleSeg } from './Cards';

const SHORT: Record<RoleId, string> = { leader: '館主', trainer: '訓練家', challenger: '挑戰者', rocket: '火箭隊員' };

const st = stylex.create({
  label: { fontWeight: 'var(--fw-bold)' },
  results: { display: 'grid', gap: 8 },
  result: {
    appearance: 'none',
    font: 'inherit',
    color: 'var(--text-main)',
    textAlign: 'left',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minHeight: 'var(--tap-min)',
    paddingBlock: 8,
    paddingInline: 12,
    backgroundColor: 'var(--bg-control)',
    borderWidth: 0,
    borderRadius: 'var(--radius-card)',
    cursor: 'pointer',
  },
  resultName: { fontWeight: 'var(--fw-bold)', flex: 1 },
  ja: { fontFamily: 'var(--font-ja)', color: 'var(--text-sub)', fontSize: 'var(--fs-small)', marginLeft: 6 },
  add: { color: 'var(--c-yellow)', fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)' },
  head: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: { margin: 0, flex: 1, minWidth: 0 },
  fit: { display: 'grid', gap: 2 },
  allFit: { display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 12, rowGap: 2, fontSize: 'var(--fs-small)' },
  sub: { color: 'var(--text-sub)' },
  remove: {
    appearance: 'none',
    font: 'inherit',
    fontSize: 'var(--fs-small)',
    fontWeight: 'var(--fw-bold)',
    color: 'var(--text-main)',
    backgroundColor: 'var(--bg-control)',
    borderWidth: 0,
    borderRadius: 'var(--radius-pill)',
    cursor: 'pointer',
    minHeight: 'var(--tap-min)',
    paddingInline: 16,
  },
  // 外框線只留給「推薦」這一張
  best: { borderWidth: 'var(--border-w)', borderStyle: 'solid', borderColor: 'var(--c-yellow)' },
});

const fitOf = (id: string, role: RoleId) => STRATEGY[id]?.fit[role];

function HandItem({ s, role, best, onRemove }: { s: Series; role: RoleId | null; best: boolean; onRemove: () => void }) {
  const strat = STRATEGY[s.id];
  const fit = role ? fitOf(s.id, role) : undefined;
  return (
    <Card as="article" sx={best && st.best}>
      <Stack gap={8}>
        <div {...stylex.props(st.head)}>
          <H3 sx={st.name}>{seriesLabel(s)}<span {...stylex.props(st.ja)}>{s.cards[0].nameJa}</span></H3>
          {best && <Tag>推薦</Tag>}
          <TypeBadge type={s.type} />
        </div>
        {fit ? (
          <div {...stylex.props(st.fit)}>
            <Stars n={fit.stars} />
            <p>{fit.reason}</p>
          </div>
        ) : (
          <div {...stylex.props(st.allFit)}>
            {ROLE_ORDER.map((r) => (
              <span key={r} style={{ display: 'contents' }}>
                <span {...stylex.props(st.sub)}>{SHORT[r]}</span>
                <Stars n={fitOf(s.id, r)?.stars ?? 0} />
              </span>
            ))}
          </div>
        )}
        {strat && <p {...stylex.props(st.sub)}>{strat.summary}</p>}
        <div><button type="button" onClick={onRemove} {...stylex.props(st.remove)}>從手牌移除</button></div>
      </Stack>
    </Card>
  );
}

export default function PickHelper() {
  const { expert } = usePrefs();
  const max = expert ? 5 : 2;
  const keep = expert ? 2 : 1;
  const [state, setState] = useState<PickState>(loadPick);
  const [q, setQ] = useState('');
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const update = (v: PickState) => { setState(v); savePick(v); };

  // 從掃描回來：?add=系列 id
  useEffect(() => {
    const add = params.get('add');
    if (!add) return;
    const cur = loadPick();
    if (getSeries(add) && !cur.hand.includes(add)) update({ ...cur, hand: [...cur.hand, add] });
    setParams({}, { replace: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // 離開助手（去掃描加入手牌除外）就清掉角色與手牌
  useEffect(() => () => { if (!stillInPickFlow()) clearPick(); }, []);

  const hand = state.hand.map(getSeries).filter((s): s is Series => !!s);
  const full = hand.length >= max;
  const sorted = state.role
    ? [...hand].sort((a, b) => (fitOf(b.id, state.role!)?.stars ?? 0) - (fitOf(a.id, state.role!)?.stars ?? 0))
    : hand;
  // 有角色、手牌滿 2 張以上才推薦；基本規則選 1 隻、玄人選 2 隻。同分的一起標
  const cut = state.role && sorted.length > keep ? fitOf(sorted[keep - 1].id, state.role)?.stars ?? 0 : Infinity;
  const isBest = (s: Series) => !!state.role && sorted.length > keep && (fitOf(s.id, state.role)?.stars ?? 0) >= cut
    && (fitOf(s.id, state.role)?.stars ?? 0) > (fitOf(sorted[sorted.length - 1].id, state.role)?.stars ?? 0);

  const found = q.trim()
    ? SERIES.filter((s) => !state.hand.includes(s.id) && s.cards.some((c) => matches(q, c.nameZh, c.nameJa))).slice(0, 6)
    : [];

  const add = (id: string) => { update({ ...state, hand: [...state.hand, id] }); setQ(''); };

  return (
    <Rich>
    <>
      <SectionTitle>選寶可夢助手</SectionTitle>
      <Note>選自己的角色，再加入抽到的寶可夢卡，看哪一隻最適合你。角色只存在這支手機，離開這個畫面就會清除。</Note>

      <Card aria-label="你的角色">
        <Stack gap={8}>
          <span {...stylex.props(st.label)}>你的角色</span>
          <Chips label="你的角色" mode="fill">
            {ROLE_ORDER.map((r) => (
              <Chip key={r} pressed={state.role === r} onClick={() => update({ ...state, role: state.role === r ? null : r })}>{SHORT[r]}</Chip>
            ))}
          </Chips>
          {!state.role && <Note>還沒選角色時，會列出四種角色的契合度。</Note>}
        </Stack>
      </Card>

      <Card aria-label="規則">
        <Stack gap={8}>
          <span {...stylex.props(st.label)}>規則</span>
          <RuleSeg />
          <Note>{expert ? '玄人規則：抽 5 張，選 2 隻（戰鬥區＋備戰區）。' : '基本規則：抽 2 張，選 1 隻上戰鬥區。'}</Note>
        </Stack>
      </Card>

      <Stack gap={12} as="section" aria-labelledby="hand-t">
        <SectionTitle as="h2" size="h2" id="hand-t">手上的寶可夢 {hand.length}／{max}</SectionTitle>
        {!full && (
          <Card aria-label="加入寶可夢">
            <Stack gap={12}>
              <Button to={PICK_SCAN} block viewTransition><IconScan />掃描卡片加入</Button>
              <SearchField value={q} onChange={setQ} placeholder="或輸入中文、日文卡名" label="搜尋寶可夢" icon={<IconSearch />} />
              {found.length > 0 && (
                <div {...stylex.props(st.results)}>
                  {found.map((s) => (
                    <button key={s.id} type="button" onClick={() => add(s.id)} {...stylex.props(st.result)}>
                      <span {...stylex.props(st.resultName)}>{seriesLabel(s)}<span {...stylex.props(st.ja)}>{s.cards[0].nameJa}</span></span>
                      <span {...stylex.props(st.add)}>加入</span>
                    </button>
                  ))}
                </div>
              )}
              {q.trim() && found.length === 0 && <Note>找不到這張寶可夢。</Note>}
            </Stack>
          </Card>
        )}
        {sorted.map((s) => (
          <HandItem key={s.id} s={s} role={state.role} best={isBest(s)}
            onRemove={() => update({ ...state, hand: state.hand.filter((id) => id !== s.id) })} />
        ))}
        {state.role && hand.length > 0 && hand.length <= keep && <Note>再加入其他抽到的卡，就能比較哪一隻比較適合你。</Note>}
        {state.role && sorted.length > keep && !sorted.some(isBest) && <Note>這幾張的契合度一樣，選你比較會用的就好。</Note>}
      </Stack>

      <Button onClick={() => navigate('/omaroke/setup', { viewTransition: true })} block variant="secondary">選好了，回到設置</Button>
      <Note>契合度是本站依卡片效果自行分析的建議，不是官方資料。</Note>
    </>
    </Rich>
  );
}

