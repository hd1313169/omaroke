import * as stylex from '@stylexjs/stylex';
import { useEffect, useState } from 'react';
import { Button, Note, Seg } from '../ui/kit';
import { piece, type PieceId } from './data';
import { HexTitle, Koma, WoodBoard } from './ui';

/* 150 分計分器。紀錄只存在這支手機（localStorage），重新整理不會不見。 */

type Team = 0 | 1;
interface Entry { team: Team; pts: number; label: string }
const KEY = 'omk-goita-score';
const GOAL = 150;
const TEAMS = ['超夢・夢幻隊', '波波隊'];
const LAST: PieceId[] = ['mewtwo', 'charizard', 'pikachu', 'ponyta', 'pidgey'];
const LAST_LABEL = ['超夢・夢幻', '噴火龍・快龍', '雷丘・皮卡丘', '小火馬・小拉達', '波波'];

function load(): Entry[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((e) => (e?.team === 0 || e?.team === 1) && typeof e.pts === 'number') : [];
  } catch { return []; }
}

const kfPop = stylex.keyframes({ from: { opacity: 0, transform: 'translateY(8px) scale(1.15)' }, to: { opacity: 1, transform: 'none' } });

const st = stylex.create({
  teams: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  team: { display: 'grid', justifyItems: 'center', gap: 6, padding: 14, backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-hard)' },
  name: { fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)' },
  score: { fontFamily: 'var(--font-display)', fontSize: '2.75rem', lineHeight: 1.2, display: 'inline-block', animationName: kfPop, animationDuration: 'var(--dur-place)', animationTimingFunction: 'var(--ease-out)' },
  track: { width: '100%', height: 8, borderRadius: 4, backgroundColor: 'var(--bg-subtle)', overflow: 'hidden' },
  fill: (w: string) => ({ display: 'block', height: '100%', width: w, backgroundColor: 'var(--gt-red)', transitionProperty: 'width', transitionDuration: 'var(--dur-slow)', transitionTimingFunction: 'var(--ease-out)' }),
  win: { textAlign: 'center', backgroundColor: 'var(--gt-red)', color: '#fff', borderRadius: 'var(--radius-card)', padding: 16, fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h2)', animationName: kfPop, animationDuration: 'var(--dur-place)' },
  group: { display: 'grid', gap: 8 },
  panel: { display: 'grid', gap: 28, backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-hard)', padding: 14 },
  label: { fontWeight: 'var(--fw-bold)' },
  komas: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: 8, gap: 2 },
  koma: {
    appearance: 'none', font: 'inherit', borderWidth: 0, backgroundColor: 'transparent', color: 'var(--gt-ink)', padding: 2, cursor: 'pointer',
    display: 'grid', justifyItems: 'center', gap: 4, fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-small)', borderRadius: 8,
    transform: { default: null, ':active': 'scale(0.94)' }, transitionProperty: 'transform', transitionDuration: 'var(--dur-fast)',
    opacity: { default: null, ':disabled': 0.45 },
  },
  actions: { display: 'flex', gap: 8 },
  act: { flex: 1, paddingInline: 12 },
  log: { display: 'grid', gap: 4, margin: 0, padding: 0, listStyle: 'none', fontSize: '0.9375rem' },
  row: { display: 'flex', justifyContent: 'space-between', gap: 8, paddingBlock: 6, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: 'var(--border-subtle)' },
});

export default function GoitaScore() {
  const [log, setLog] = useState<Entry[]>(load);
  const [team, setTeam] = useState<Team>(0);
  const [times, setTimes] = useState<1 | 2>(1);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch { /* 無痕模式等情況存不了就算了 */ } }, [log]);

  const total = ([0, 1] as Team[]).map((t) => log.reduce((n, e) => n + (e.team === t ? e.pts : 0), 0));
  const winner = total.findIndex((n) => n >= GOAL);
  const add = (pts: number, label: string) => { setLog([...log, { team, pts, label }]); setTimes(1); };

  return (
    <>
      <HexTitle>計分器</HexTitle>
      <div aria-live="polite" {...stylex.props(st.teams)}>
        {TEAMS.map((name, t) => (
          <div key={name} {...stylex.props(st.team)}>
            <span {...stylex.props(st.name)}>{name}</span>
            <span key={total[t]} {...stylex.props(st.score)}>{total[t]}</span>
            <span aria-hidden="true" {...stylex.props(st.track)}><i {...stylex.props(st.fill(`${Math.min(100, (total[t] / GOAL) * 100)}%`))} /></span>
          </div>
        ))}
      </div>
      {winner >= 0 && <div role="status" {...stylex.props(st.win)}>{TEAMS[winner]}獲勝！</div>}

      <div {...stylex.props(st.panel)}>
        <div {...stylex.props(st.group)}>
          <span {...stylex.props(st.label)}>誰最先出完？</span>
          <Seg label="得分的隊伍" value={team} onChange={setTeam} options={TEAMS.map((label, i) => ({ value: i as Team, label }))} />
        </div>
        <div {...stylex.props(st.group)}>
          <span {...stylex.props(st.label)}>有沒有 2 倍？</span>
          <Seg label="倍數" value={times} onChange={setTimes} options={[{ value: 1, label: '一般' }, { value: 2, label: '2 倍' }]} />
        </div>
        <div {...stylex.props(st.group)}>
          <span {...stylex.props(st.label)}>點最後 1 枚進攻棋子，直接加分</span>
          <WoodBoard pattern={false} sx={st.komas}>
            {LAST.map((id, i) => {
              const p = piece(id);
              return (
                <button key={id} type="button" disabled={winner >= 0} aria-label={`${LAST_LABEL[i]}，加 ${p.points * times} 分給${TEAMS[team]}`}
                  onClick={() => add(p.points * times, `${LAST_LABEL[i]}${times === 2 ? ' ×2' : ''}`)} {...stylex.props(st.koma)}>
                  <Koma p={p} size={48} />+{p.points * times}
                </button>
              );
            })}
          </WoodBoard>
          <div {...stylex.props(st.actions)}>
            <Button variant="secondary" sx={st.act} disabled={winner >= 0} onClick={() => add(100, '波波 8 枚')}>波波 8 枚 +100</Button>
            <Button variant="secondary" sx={st.act} disabled={winner >= 0} onClick={() => add(GOAL, '同隊各 5 枚波波')}>兩人各 5 枚 獲勝</Button>
          </div>
        </div>
      </div>

      {log.length > 0 && (
        <div {...stylex.props(st.panel)}>
          <span {...stylex.props(st.label)}>紀錄</span>
          <ol {...stylex.props(st.log)}>
            {log.map((e, i) => <li key={i} {...stylex.props(st.row)}><span>第 {i + 1} 局　{TEAMS[e.team]}　{e.label}</span><b>+{e.pts}</b></li>)}
          </ol>
          <div {...stylex.props(st.actions)}>
            <Button variant="secondary" sx={st.act} onClick={() => setLog(log.slice(0, -1))}>復原上一筆</Button>
            <Button variant="secondary" sx={st.act} onClick={() => setLog([])}>重新開始</Button>
          </div>
        </div>
      )}
      <Note>分數只存在這支手機上。</Note>
    </>
  );
}
