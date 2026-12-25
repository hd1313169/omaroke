import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import { Acc, Block, Button, Note } from '../ui/kit';
import { piece, type PieceId } from './data';
import { HexTitle, Koma, List, WoodBoard } from './ui';

/* 一局的流程。棋盤示範沿用同一位訓練家的 8 枚棋子，一步一步放上去。 */

interface Slot { id?: PieceId; down?: boolean; /** 這一步才放上去的，依序落下 */ order?: number }
interface Step { name: string; who: string; recv: Slot[]; atk: Slot[]; call?: string; body: string[]; score?: string }

const STEPS: Step[] = [
  {
    name: '莊家先出', who: '莊家的棋盤',
    recv: [{ down: true, order: 0 }], atk: [{ id: 'pikachu', order: 1 }],
    body: ['在「接招」蓋 1 枚棋子，不給別人看。這是莊家的優勢。', '在「進攻」翻開 1 枚喜歡的棋子。', '換右手邊的人，之後都照逆時針輪流。'],
  },
  {
    name: '接招', who: '右手邊的人',
    recv: [{ id: 'pikachu', order: 0 }], atk: [],
    body: ['拿出和對方「進攻」相同的棋子，翻開放在「接招」。', '超夢、夢幻可以接小拉達、波波以外的所有棋子。'],
  },
  {
    name: '進攻', who: '右手邊的人',
    recv: [{ id: 'pikachu' }], atk: [{ id: 'rattata', order: 0 }],
    body: ['接完馬上在「進攻」翻開 1 枚喜歡的棋子。', '換下一個人來接你這枚。'],
  },
  {
    name: '不接就喊 PASS', who: '沒有出棋子的人',
    recv: [], atk: [], call: 'PASS',
    body: ['沒有相同的棋子，或是有但不想出，就說「不打」或「PASS」，換下一個人。', '隊友的進攻也可以接，但放過隊友，他就有機會多出 1 枚。'],
  },
  {
    name: '繞一圈都沒人接', who: '剛才進攻的人',
    recv: [{ id: 'pikachu' }, { down: true, order: 0 }], atk: [{ id: 'rattata' }, { id: 'charizard', order: 1 }],
    body: ['其他三個人都 PASS，又輪回你：在「接招」蓋 1 枚任意棋子。', '接著在「進攻」翻開 1 枚，繼續輪流。'],
  },
  {
    name: '出完 8 枚就結束', who: '最先出完的人',
    recv: [{ id: 'pikachu' }, { down: true }, { id: 'pikachu' }, { id: 'rattata', order: 0 }],
    atk: [{ id: 'rattata' }, { id: 'charizard' }, { id: 'pidgey' }, { id: 'rattata', order: 1 }],
    score: '20 分 × 2 ＝ 40 分',
    body: ['最先出完 8 枚的人結束這一局，隊伍得到最後 1 枚棋子的分數。', '第 3 枚進攻沒人接，最後蓋下的和最後進攻的又是同一種，分數變 2 倍。', '結束的人當下一局莊家。先累計到 150 分的隊伍獲勝。'],
  },
];

const kfPass = stylex.keyframes({ from: { opacity: 0, transform: 'translateX(-24px)' }, to: { opacity: 1, transform: 'none' } });
const kfIn = stylex.keyframes({ from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } });

const st = stylex.create({
  board: { padding: 14, display: 'grid', gap: 10 },
  who: { justifySelf: 'start', backgroundColor: '#fff', color: 'var(--gt-red)', borderWidth: 2, borderStyle: 'solid', borderColor: 'var(--gt-red)', borderRadius: 6, fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', lineHeight: 1.4, paddingInline: 8, paddingBlock: 2 },
  row: { display: 'grid', gridTemplateColumns: '2.5rem repeat(4, 1fr)', alignItems: 'center', gap: 6, justifyItems: 'center' },
  rowLabel: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: '0.9375rem', justifySelf: 'start', lineHeight: 1.2 },
  slot: { position: 'relative', width: 54, height: 89, display: 'grid', placeItems: 'center' },
  empty: { position: 'absolute', inset: 0, width: '100%', height: '100%' },
  num: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'rgba(60, 34, 6, 0.55)', fontFamily: 'var(--font-display)', fontSize: '1rem' },
  over: { position: 'relative', zIndex: 1 },
  banner: {
    position: 'absolute', insetInline: -14, top: '50%', marginTop: -28, height: 56, zIndex: 2,
    display: 'grid', placeItems: 'center', backgroundColor: '#fff', color: 'var(--gt-red)',
    borderBlockWidth: 4, borderBlockStyle: 'solid', borderBlockColor: 'var(--gt-red)', borderInlineWidth: 0,
    fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h1)',
    animationName: kfPass, animationDuration: 'var(--dur-place)', animationTimingFunction: 'var(--ease-out)',
  },
  rows: { position: 'relative', display: 'grid', gap: 10 },
  score: {
    justifySelf: 'center', backgroundColor: 'var(--gt-red)', color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', borderRadius: 'var(--radius-pill)', paddingInline: 20, paddingBlock: 6,
    animationName: kfIn, animationDuration: 'var(--dur-place)', animationDelay: 'calc(2.4 * var(--place-gap))', animationFillMode: 'backwards', animationTimingFunction: 'var(--ease-out)',
  },
  panel: { display: 'grid', gap: 12, backgroundColor: 'var(--bg-card)', borderWidth: 'var(--border-w)', borderStyle: 'solid', borderColor: 'var(--border-strong)', borderRadius: 'var(--radius-card)', padding: 16 },
  text: { display: 'grid', gap: 10, minHeight: '13.5rem', alignContent: 'start', animationName: kfIn, animationDuration: 'var(--dur-page-in)', animationTimingFunction: 'var(--ease-out)' },
  prog: { display: 'flex', gap: 4 },
  bar: { height: 6, flex: 1, borderRadius: 3, backgroundColor: 'var(--border-strong)', transitionProperty: 'background-color', transitionDuration: 'var(--dur-switch)' },
  barOn: { backgroundColor: 'var(--gt-wood)' },
  name: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h1)', lineHeight: 'var(--lh-tight)' },
  actions: { display: 'flex', gap: 8 },
  act: { flex: 1, paddingInline: 12 },
});

function Row({ label, slots }: { label: string; slots: Slot[] }) {
  return (
    <div {...stylex.props(st.row)}>
      <span {...stylex.props(st.rowLabel)}>{label}</span>
      {[0, 1, 2, 3].map((i) => {
        const s = slots[i];
        return (
          <span key={i} {...stylex.props(st.slot)}>
            <svg viewBox="0 0 54 89" aria-hidden="true" {...stylex.props(st.empty)}><path d="M27 1.5 50 10.5 53 87.5H1L4 10.5z" fill="rgba(255,248,234,.22)" stroke="#fff8ea" strokeWidth="1.5" /></svg>
            <span aria-hidden="true" {...stylex.props(st.num)}>{i + 1}</span>
            {s && <span {...stylex.props(st.over)}><Koma p={s.id && piece(s.id)} down={s.down} size={54} place={s.order} label={`${label}第 ${i + 1} 格：${s.down ? '蓋著的棋子' : piece(s.id!).nameZh}`} /></span>}
          </span>
        );
      })}
    </div>
  );
}

export default function GoitaTurn() {
  const [n, setN] = useState(0);
  const s = STEPS[n];
  const last = n === STEPS.length - 1;
  return (
    <>
      <HexTitle>回合流程</HexTitle>
      <WoodBoard sx={st.board}>
        <span {...stylex.props(st.who)}>{s.who}</span>
        {/* key：換步驟時重播這一步放棋子的動態 */}
        <div key={n} {...stylex.props(st.rows)}>
          <Row label="接招" slots={s.recv} />
          <Row label="進攻" slots={s.atk} />
          {s.call && <span {...stylex.props(st.banner)}>「{s.call}」</span>}
          {s.score && <span {...stylex.props(st.score)}>{s.score}</span>}
        </div>
      </WoodBoard>

      <section aria-live="polite" aria-label="目前步驟" {...stylex.props(st.panel)}>
        <div aria-hidden="true" {...stylex.props(st.prog)}>{STEPS.map((x, i) => <i key={x.name} {...stylex.props(st.bar, i <= n && st.barOn)} />)}</div>
        <div key={n} {...stylex.props(st.text)}>
          <Note>第 {n + 1}／{STEPS.length} 步</Note>
          <h2 {...stylex.props(st.name)}>{s.name}</h2>
          <List items={s.body} />
        </div>
        <div {...stylex.props(st.actions)}>
          <Button variant="secondary" disabled={n === 0} onClick={() => setN(n - 1)} sx={st.act}>上一步</Button>
          <Button onClick={() => setN(last ? 0 : n + 1)} sx={st.act}>{last ? '從頭再看' : '下一步'}</Button>
        </div>
      </section>

      <Acc title="超夢、夢幻什麼時候能進攻？">
        <List items={['超夢、夢幻都在你手上', '已經有人打出其中 1 枚', '這是你的最後 1 枚棋子']} />
        <p>符合其中一項就可以。</p>
        <Button to="/goita/pieces" variant="secondary" block viewTransition>看棋子一覽</Button>
      </Acc>
      <Acc title="分數怎麼算？">
        <Block title="一般" first><p>最後 1 枚進攻棋子的分數，就是隊伍這局的得分。用超夢或夢幻結束可以拿 50 分。</p></Block>
        <Block title="2 倍">
          <p>兩個條件都要符合：</p>
          <List items={['第 3 枚進攻繞一圈都沒人接', '最後蓋在「接招」的棋子，和最後進攻的棋子相同']} />
        </Block>
      </Acc>
    </>
  );
}
