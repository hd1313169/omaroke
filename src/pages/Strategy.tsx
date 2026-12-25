import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import { Link } from 'react-router';
import type { RoleId } from '../lib/data';
import { ROLE_GUIDE, ROLE_ORDER, ROLE_ZH, SERIES, STRATEGY, seriesTop } from '../lib/data';
import { Block, HiddenTag, Note, SecretAcc, SectionTitle, Tag, Typewriter } from '../ui/kit';
import { Rich } from '../ui/rich';

const ROLE_INFO: Record<RoleId, { diff: number; diffZh: string; win: string; how: string; pub: boolean }> = {
  leader: { pub: true, diff: 2, diffZh: '中', win: '讓所有挑戰者與火箭隊員退場。', how: '先觀察誰是訓練家。「くらえ！」別拿去攻擊，留著應付火焰鳥的試煉、勁敵的挑戰。確認同伴後聯手清場。' },
  trainer: { pub: false, diff: 2, diffZh: '中', win: '與館主相同。', how: '盡早讓館主察覺你是自己人。傷藥、萬靈藥可以用在別人身上，留著保護館主。' },
  challenger: { pub: false, diff: 1, diffZh: '低', win: '讓館主退場。', how: '一開局就打館主會暴露身分，被大家圍攻。先存傷害牌，時機成熟再一口氣壓倒館主。' },
  rocket: { pub: false, diff: 3, diffZh: '高', win: '先讓館主以外的人全部退場，最後讓館主退場。', how: '最難的角色。先假裝成訓練家取得館主信任，幫忙清掉挑戰者；再清掉真正的訓練家，最後與館主 1 對 1。' },
};
const SHORT: Record<RoleId, string> = { leader: '館主', trainer: '訓練', challenger: '挑戰', rocket: '火箭' };

const st = stylex.create({
  hero: {
    backgroundImage: 'repeating-linear-gradient(0deg, color-mix(in srgb, var(--text-main) calc(var(--scanline-opacity) * 100%), transparent) 0 1px, transparent 1px var(--scanline-gap))',
    paddingBlock: 8,
  },
  diff: { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)', justifySelf: 'start' },
  sq: { width: 10, height: 10, borderWidth: 'var(--border-w)', borderStyle: 'solid', borderColor: 'var(--border-strong)', borderRadius: 2, display: 'inline-block' },
  sqOn: { backgroundColor: 'var(--bg-inverse)', borderColor: 'var(--bg-inverse)' },
  body: { display: 'grid', gap: 12 },
  pick: {
    display: 'grid',
    gap: 2,
    paddingBlock: 8,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
  },
  pickFirst: { borderTopWidth: 0, paddingTop: 0 },
  pickLink: { fontWeight: 'var(--fw-bold)', textDecoration: 'none', minHeight: 'var(--tap-min)', display: 'inline-flex', alignItems: 'center', textDecorationLine: { default: 'none', ':hover': 'underline' } },
  pickJa: { fontFamily: 'var(--font-ja)', fontWeight: 'var(--fw-bold)', color: 'var(--text-sub)', marginLeft: 6, fontSize: 'var(--fs-small)' },
  reason: { fontSize: '0.9375rem' },
  scroll: { overflowX: 'auto', marginInline: -4 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 'var(--fs-small)' },
  th: { paddingBlock: 6, paddingInline: 4, textAlign: 'center', whiteSpace: 'nowrap', color: 'var(--text-sub)', fontWeight: 'var(--fw-bold)' },
  thLeft: { textAlign: 'left' },
  sortBtn: {
    appearance: 'none',
    font: 'inherit',
    fontWeight: 'var(--fw-bold)',
    color: 'inherit',
    backgroundColor: 'transparent',
    borderWidth: 0,
    cursor: 'pointer',
    minHeight: 'var(--tap-min)',
    paddingInline: 4,
    textDecoration: 'underline',
    textDecorationStyle: 'dotted',
  },
  sortOn: { color: 'var(--text-main)', textDecorationStyle: 'solid' },
  td: {
    paddingBlock: 6,
    paddingInline: 4,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
    textAlign: 'center',
    whiteSpace: 'nowrap',
    letterSpacing: '0.04em',
    fontWeight: 'var(--fw-heading)',
  },
  tdName: { textAlign: 'left', whiteSpace: 'normal', letterSpacing: 'normal' },
  tdLink: { fontWeight: 'var(--fw-bold)', textDecoration: 'none' },
});

const stars = (n: number) => '★'.repeat(n); // 只顯示實心星

function Difficulty({ n, zh }: { n: number; zh: string }) {
  return (
    <Rich>
    <div {...stylex.props(st.diff)} aria-label={`難度：${zh}`}>
      難度：{zh}
      {[1, 2, 3].map((i) => <i key={i} aria-hidden="true" {...stylex.props(st.sq, i <= n && st.sqOn)} />)}
    </div>
    </Rich>
  );
}

function RoleFile({ role }: { role: RoleId }) {
  const info = ROLE_INFO[role];
  const picks = SERIES.filter((s) => STRATEGY[s.id]?.fit[role].stars === 3);
  return (
    <Rich>
    <SecretAcc title={<>{ROLE_ZH[role]} {info.pub ? <Tag>公開</Tag> : <HiddenTag />}</>}>
      <div {...stylex.props(st.body)}>
        <Difficulty n={info.diff} zh={info.diffZh} />
        <Block first title="勝利條件"><p>{info.win}</p></Block>
        <Block title="怎麼玩"><p>{info.how}</p></Block>
        <Block title="選寶可夢的思路"><p>{ROLE_GUIDE[role]}</p></Block>
        <Block title={`★★★ 推薦寶可夢（${picks.length} 個系列）`}>
          <div>
            {picks.map((s, i) => {
              const top = seriesTop(s);
              return (
                <div key={s.id} {...stylex.props(st.pick, i === 0 && st.pickFirst)}>
                  <Link to={`/omaroke/cards/pokemon/${top.id}`} viewTransition {...stylex.props(st.pickLink)}>
                    {top.nameZh}<small lang="ja" {...stylex.props(st.pickJa)}>{top.nameJa}</small>
                  </Link>
                  <Note sx={st.reason}>{STRATEGY[s.id].fit[role].reason}</Note>
                </div>
              );
            })}
          </div>
        </Block>
      </div>
    </SecretAcc>
    </Rich>
  );
}

export default function Strategy() {
  const [sortBy, setSortBy] = useState<RoleId | null>(null);
  const rows = SERIES.filter((s) => STRATEGY[s.id]);
  const sorted = sortBy ? [...rows].sort((a, b) => STRATEGY[b.id].fit[sortBy].stars - STRATEGY[a.id].fit[sortBy].stars) : rows;

  return (
    <Rich>
    <>
      <div {...stylex.props(st.hero)}>
        <SectionTitle size="display"><Typewriter text="建議玩法" /></SectionTitle>
      </div>
      <Note>以下是各角色的攻略檔案，內容會透露玩法，想看的再點開。</Note>

      {ROLE_ORDER.map((r) => <RoleFile key={r} role={r} />)}

      <SecretAcc title="30 系列契合度總覽">
        <div {...stylex.props(st.body)}>
          <Note>★ 越多越適合。系列以 Lv3 名稱表示；星等是依卡片效果與 HP 自行分析的建議，不是官方資料。點欄位名稱可依該角色排序。</Note>
          <div {...stylex.props(st.scroll)}>
            <table {...stylex.props(st.table)}>
              <thead>
                <tr>
                  <th scope="col" {...stylex.props(st.th, st.thLeft)}>系列</th>
                  {ROLE_ORDER.map((r) => (
                    <th key={r} scope="col" aria-sort={sortBy === r ? 'descending' : 'none'} {...stylex.props(st.th)}>
                      <button type="button" onClick={() => setSortBy(sortBy === r ? null : r)} aria-label={`依${ROLE_ZH[r]}排序`}
                        {...stylex.props(st.sortBtn, sortBy === r && st.sortOn)}>{SHORT[r]}{sortBy === r ? ' ▼' : ''}</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => {
                  const top = seriesTop(s);
                  return (
                    <tr key={s.id}>
                      <td {...stylex.props(st.td, st.tdName)}><Link to={`/omaroke/cards/pokemon/${top.id}`} viewTransition {...stylex.props(st.tdLink)}>{top.nameZh}</Link></td>
                      {ROLE_ORDER.map((r) => {
                        const n = STRATEGY[s.id].fit[r].stars;
                        return <td key={r} aria-label={`${n}／3`} {...stylex.props(st.td)}>{stars(n)}</td>;
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </SecretAcc>
    </>
    </Rich>
  );
}
