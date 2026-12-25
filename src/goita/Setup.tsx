import * as stylex from '@stylexjs/stylex';
import { useState, type ReactNode } from 'react';
import { Button, Note } from '../ui/kit';
import { piece } from './data';
import { HexTitle, Koma, List, WoodBoard } from './ui';

const kfStamp = stylex.keyframes({ from: { transform: 'scale(var(--stamp-scale-from))', opacity: 0 }, to: { transform: 'none', opacity: 1 } });

const st = stylex.create({
  step: { backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-hard)', overflow: 'hidden' },
  head: {
    appearance: 'none', font: 'inherit', width: '100%', borderWidth: 0, backgroundColor: 'transparent', color: 'var(--text-main)',
    textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12, padding: 16, minHeight: 64, cursor: 'pointer',
    backgroundImage: { default: null, ':hover': 'linear-gradient(var(--state-hover), var(--state-hover))' },
  },
  num: { width: 36, height: 36, flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', backgroundColor: 'var(--bg-subtle)', fontFamily: 'var(--font-display)' },
  numDone: { backgroundColor: 'var(--gt-red)', color: '#fff', animationName: kfStamp, animationDuration: 'var(--dur-stamp)', animationTimingFunction: 'var(--ease-bounce)' },
  title: { fontSize: 'var(--fs-h3)', fontWeight: 'var(--fw-heading)', lineHeight: 1.4 },
  done: { color: 'var(--text-sub)' },
  body: { display: 'grid', gap: 12, paddingInline: 16, paddingBottom: 16 },
  draw: { display: 'flex', justifyContent: 'center', gap: 28, padding: 16 },
  team: { display: 'grid', justifyItems: 'center', gap: 8, fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)' },
  pair: { display: 'flex', gap: 6 },
  actions: { display: 'grid', gap: 10 },
});

const STEPS: { title: string; items: string[]; art?: ReactNode }[] = [
  {
    title: '抽棋分隊',
    items: ['拿超夢、夢幻、2 枚波波，蓋著洗勻。', '每人抽 1 枚。抽到超夢、夢幻的兩人一隊，抽到波波的兩人一隊。', '和隊友面對面坐。'],
    art: (
      <WoodBoard pattern={false} sx={st.draw}>
        <span {...stylex.props(st.team)}><span {...stylex.props(st.pair)}><Koma p={piece('mewtwo')} size={52} /><Koma p={piece('mew')} size={52} /></span>同一隊</span>
        <span {...stylex.props(st.team)}><span {...stylex.props(st.pair)}><Koma p={piece('pidgey')} size={52} /><Koma p={piece('pidgey')} size={52} /></span>同一隊</span>
      </WoodBoard>
    ),
  },
  { title: '決定莊家', items: ['抽到超夢、夢幻的隊伍討論誰當莊家。', '下一局起，由上一局最先出完的人當莊家。'] },
  { title: '洗棋排圓', items: ['32 枚棋子全部蓋著洗勻。', '排成一個圓。'] },
  { title: '選起始棋子', items: ['莊家抬頭不看，右手邊的人指一枚，說「這枚！」。', '莊家可以接受，或說「下一枚」「上兩枚」等，換一枚當起點。'] },
  { title: '每人拿 8 枚', items: ['從選定的那一枚開始，逆時針每人輪流拿 1 枚。', '拿滿 8 枚，自己看，不給別人看。'] },
  { title: '數波波', items: ['手上的波波有 5 枚以上時，先處理特殊棋型，再開始。'] },
];

export default function GoitaSetup() {
  const [done, setDone] = useState<Record<number, boolean>>({});
  const count = STEPS.filter((_, i) => done[i]).length;
  return (
    <>
      <HexTitle>遊戲設置</HexTitle>
      <Note>做完一步就點一下。已完成 {count}／{STEPS.length}</Note>
      {STEPS.map((s, i) => (
        <section key={s.title} {...stylex.props(st.step)}>
          <button type="button" role="checkbox" aria-checked={!!done[i]} onClick={() => setDone({ ...done, [i]: !done[i] })} {...stylex.props(st.head)}>
            <span aria-hidden="true" {...stylex.props(st.num, done[i] && st.numDone)}>{done[i] ? '✓' : i + 1}</span>
            <b {...stylex.props(st.title, done[i] && st.done)}>{s.title}</b>
          </button>
          <div {...stylex.props(st.body)}>{s.art}<List items={s.items} /></div>
        </section>
      ))}
      <div {...stylex.props(st.actions)}>
        <Button to="/goita/rules" variant="secondary" block viewTransition>看特殊棋型</Button>
        <Button to="/goita/turn" block viewTransition>設置完成，看回合流程</Button>
      </div>
    </>
  );
}
