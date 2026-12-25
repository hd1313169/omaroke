import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';
import { Stack, Sub } from '../ui/kit';
import { IconChevron } from '../ui/icons';
import { piece } from './data';
import { HexTitle, Koma, WoodBoard } from './ui';

const st = stylex.create({
  hero: { display: 'grid', justifyItems: 'center', gap: 20, paddingTop: 28, paddingBottom: 24, paddingInline: 16 },
  fan: { display: 'flex', justifyContent: 'center', alignItems: 'flex-end' },
  tilt: (deg: number, y: number) => ({ transform: `rotate(${deg}deg) translateY(${y}px)`, marginInline: -4 }),
  h1: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h1)', lineHeight: 1.35, textAlign: 'center', textWrap: 'balance' },
  item: {
    display: 'flex', alignItems: 'center', gap: 12, minHeight: 72, padding: 16,
    backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', textDecoration: 'none',
    borderRadius: 'var(--radius-card)',
    boxShadow: { default: 'var(--shadow-hard)', ':active': 'var(--shadow-hard-sm)' },
    transform: { default: null, ':active': 'translateY(2px)' },
    backgroundImage: { default: null, ':hover': 'linear-gradient(var(--state-hover), var(--state-hover))' },
    transitionProperty: 'transform, box-shadow', transitionDuration: 'var(--dur-fast)',
  },
  txt: { display: 'grid', flex: 1, minWidth: 0 },
  b: { fontSize: 'var(--fs-h3)', lineHeight: 1.4 },
  s: { color: 'var(--text-sub)', fontSize: '0.9375rem', lineHeight: 1.5 },
});

function Item({ to, title, desc }: { to: string; title: string; desc: string }) {
  return (
    <Link to={to} viewTransition {...stylex.props(st.item)}>
      <span {...stylex.props(st.txt)}><b {...stylex.props(st.b)}>{title}</b><span {...stylex.props(st.s)}>{desc}</span></span>
      <IconChevron />
    </Link>
  );
}

export default function GoitaHome() {
  return (
    <>
      <WoodBoard sx={st.hero}>
        <div {...stylex.props(st.fan)}>
          <span {...stylex.props(st.tilt(-10, 6))}><Koma p={piece('pikachu')} size={78} place={0} /></span>
          <span {...stylex.props(st.tilt(0, 0))}><Koma p={piece('mewtwo')} size={92} place={1} /></span>
          <span {...stylex.props(st.tilt(10, 6))}><Koma p={piece('charizard')} size={78} place={2} /></span>
        </div>
        <h1 {...stylex.props(st.h1)}>2 對 2，最先出完 8 枚棋子</h1>
      </WoodBoard>
      <Sub>和隊友面對面坐，不能討論手上的棋子。先累計到 150 分的隊伍獲勝。</Sub>
      <Stack gap={14} as="section" aria-labelledby="gt1">
        <HexTitle as="h2" id="gt1">怎麼玩</HexTitle>
        <Item to="/goita/setup" title="遊戲設置" desc="分隊、發棋子" />
        <Item to="/goita/turn" title="回合流程" desc="接招、進攻，一步一步看" />
        <Item to="/goita/pieces" title="棋子一覽" desc="分數、枚數、誰接得住" />
        <Item to="/goita/score" title="計分器" desc="先到 150 分獲勝" />
        <Item to="/goita/rules" title="規則說明" desc="計分與特殊棋型" />
      </Stack>
    </>
  );
}
