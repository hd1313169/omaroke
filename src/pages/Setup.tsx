import * as stylex from '@stylexjs/stylex';
import { Fragment, useState } from 'react';
import { buzz, usePrefs } from '../lib/prefs';
import { Button, Card, Changed, Chip, H3, HiddenTag, Note, SectionTitle, Seg, Stack, Tag } from '../ui/kit';
import { Rich } from '../ui/rich';
import { RuleSeg } from './Cards';

/* 動畫 keyframes（StyleX 需在使用的檔案內定義；時間長度來自 tokens.css） */
const kfStamp = stylex.keyframes({ from: { transform: 'scale(var(--stamp-scale-from))' }, to: { transform: 'scale(1)' } });

const st = stylex.create({
  label: { fontWeight: 'var(--fw-bold)' },
  mt8: { marginTop: 8 },
  roles: { listStyle: 'none', margin: 0, padding: 0, marginTop: 4 },
  role: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
  },
  roleFirst: { borderTopWidth: 0 },
  roleName: { flex: 1, fontWeight: 'var(--fw-bold)' },
  roleCount: { fontFamily: 'var(--font-display)', fontSize: '1.25rem', minWidth: '3ch', textAlign: 'right' },
  stepsHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  check: {
    appearance: 'none',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    minHeight: 56,
    padding: 12,
    width: '100%',
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    cursor: 'pointer',
    font: 'inherit',
    color: 'var(--text-main)',
    textAlign: 'left',
    backgroundImage: { default: null, ':hover': 'linear-gradient(var(--state-hover), var(--state-hover))' },
  },
  num: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    backgroundColor: 'var(--bg-inverse)',
    color: 'var(--text-inverse)',
    display: 'inline-grid',
    placeItems: 'center',
    fontFamily: 'var(--font-display)',
    flex: 'none',
  },
  numDone: {
    backgroundColor: 'var(--type-balance)',
    color: 'var(--on-type-balance)',
    // B：勾選像蓋章
    animationName: kfStamp,
    animationDuration: 'var(--dur-stamp)',
    animationTimingFunction: 'var(--ease-bounce)',
  },
  body: { display: 'grid', gap: 2, minWidth: 0, flex: 1 },
  title: { fontSize: '1.0625rem', lineHeight: 1.4, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  titleDone: { color: 'var(--text-sub)' },
  detail: { color: 'var(--text-sub)', fontSize: '0.9375rem', lineHeight: 1.55 },
});

type Players = 4 | 5 | 6;

export default function Setup() {
  const { expert } = usePrefs();
  const [players, setPlayers] = useState<Players>(5);
  const [done, setDone] = useState<Record<number, boolean>>({});

  const big = players >= 5;
  const ch = players - 3;
  const roles = [
    { name: '道館館主', pub: true, count: 1 },
    { name: '道館訓練家', pub: false, count: 1 },
    { name: '挑戰者', pub: false, count: ch },
    { name: '火箭隊員', pub: false, count: 1 },
  ];
  const steps = [
    { title: '套上卡套', detail: 'Lv1／Lv2 雙面卡以 Lv2 面朝外放進左口袋，Lv3 卡放進右口袋。平常折起來讓 Lv1 面朝外；升級時像翻書一樣翻到下一級。', expert: false },
    { title: '分配角色卡', detail: `準備館主 1、訓練家 1、挑戰者 ${ch}、火箭隊員 1，洗勻後每人抽 1 張偷看。館主宣告身分並翻開，其他人蓋著放在面前。`, expert: false },
    {
      title: '選寶可夢', expert,
      detail: expert
        ? '寶可夢卡洗勻，從館主開始每人抽 5 張，選 2 張：1 張蓋著放戰鬥區、1 張放備戰區，其餘這局不用。'
        : '寶可夢卡洗勻，從館主開始每人抽 2 張，選 1 張蓋著放在戰鬥區，另 1 張這局不用。',
    },
    {
      title: '設定等級與 HP', expert,
      detail: expert
        ? `玄人規則起始等級 Lv1，HP 看紅色愛心。${big ? '館主戰鬥區的寶可夢從 Lv2 開始，HP +1。' : ''}`
        : `基本規則固定 Lv3，HP 看綠色愛心。${big ? '館主的寶可夢放 2 個愛心標記（HP +2）。' : ''}`,
    },
    { title: '發手牌', detail: '玩家卡洗勻，從館主開始每人抽 4 張；其餘放中央當牌庫。牌庫用完時，把棄牌區洗勻當新牌庫。', expert: false },
    { title: '開始', detail: '全員翻開戰鬥區的寶可夢，館主抽 2 張，開始第一個回合。全程從館主開始、逆時針進行。', expert: false },
  ];
  const count = steps.filter((_, i) => done[i]).length;

  return (
    <Rich>
    <>
      <SectionTitle>遊戲設置</SectionTitle>

      <Card aria-label="人數與規則">
        <Stack gap={12}>
          <Stack gap={4}>
            <Note sx={st.label}>人數</Note>
            <Seg label="人數" value={players} onChange={setPlayers}
              options={[4, 5, 6].map((n) => ({ value: n as Players, label: `${n} 人` }))} />
          </Stack>
          <Stack gap={4}>
            <Note sx={st.label}>規則</Note>
            <RuleSeg />
          </Stack>
        </Stack>
      </Card>

      <Card aria-labelledby="roles-t">
        <H3 id="roles-t" as="h2">角色卡配置</H3>
        <ul {...stylex.props(st.roles)}>
          {roles.map((r, i) => (
            <li key={r.name} {...stylex.props(st.role, i === 0 && st.roleFirst)}>
              <span {...stylex.props(st.roleName)}>{r.name}</span>
              {r.pub ? <Tag>公開</Tag> : <HiddenTag />}
              <span {...stylex.props(st.roleCount)} aria-label={`${r.count} 張`}>×{r.count}</span>
            </li>
          ))}
        </ul>
        <Note sx={st.mt8}>共 {players} 張角色卡，洗勻後每人抽 1 張。</Note>
      </Card>

      <Stack gap={12} as="section" aria-labelledby="steps-t">
        <div {...stylex.props(st.stepsHead)}>
          <SectionTitle as="h2" size="h2" id="steps-t">設置步驟</SectionTitle>
          <Chip>已完成 {count}／{steps.length}</Chip>
        </div>
        {steps.map((s, i) => {
          const d = !!done[i];
          return (
            <Fragment key={s.title}>
            <button type="button" role="checkbox" aria-checked={d}
              onClick={() => { if (!d) buzz(10); setDone({ ...done, [i]: !d }); }}
              {...stylex.props(st.check)}>
              <span aria-hidden="true" {...stylex.props(st.num, d && st.numDone)}>{d ? '✓' : i + 1}</span>
              <span {...stylex.props(st.body)}>
                <b {...stylex.props(st.title, d && st.titleDone)}>{s.title}{s.expert && <Tag>玄人</Tag>}</b>
                <span {...stylex.props(st.detail)}>{s.expert ? <Changed on={expert}>{s.detail}</Changed> : s.detail}</span>
              </span>
            </button>
            {i === 2 && <Button to="/omaroke/setup/pick" variant="secondary" block viewTransition>不知道選哪隻？打開選寶可夢助手</Button>}
            </Fragment>
          );
        })}
      </Stack>

      <Button to="/omaroke/turn" block viewTransition>設置完成，看回合流程</Button>
    </>
    </Rich>
  );
}
