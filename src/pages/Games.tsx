import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';
import { WoodBoard } from '../goita/ui';

/* 選遊戲。兩張卡只放官方 Logo（2026-12-25 Ryan 指定），底色各用自己那款的。 */

const st = stylex.create({
  h1: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-display)', lineHeight: 'var(--lh-tight)' },
  list: { display: 'grid', gap: 20, gridTemplateColumns: 'minmax(0, 1fr)' },
  link: {
    display: 'block', textDecoration: 'none', color: 'inherit', borderRadius: 'var(--radius-card)',
    transform: { default: null, ':active': 'scale(0.985)' },
    transitionProperty: 'transform', transitionDuration: 'var(--dur-base)', transitionTimingFunction: 'var(--ease-out)',
  },
  omk: {
    position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-card)',
    backgroundColor: 'var(--c-yellow)',
  },
  logoArea: { height: 200, padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logo: { height: '100%', maxWidth: '100%', display: 'block' },
});

export default function Games() {
  return (
    <>
      <h1 {...stylex.props(st.h1)}>要玩哪一款？</h1>
      <div {...stylex.props(st.list)}>
        <Link to="/omaroke" viewTransition {...stylex.props(st.link)}>
          <article {...stylex.props(st.omk)}>
            <h2 {...stylex.props(st.logoArea)}><img src={`${import.meta.env.BASE_URL}img/misc/omaroke-logo.svg`} alt="お前、もしかしてロケット団？" {...stylex.props(st.logo)} /></h2>
          </article>
        </Link>

        <Link to="/goita" viewTransition {...stylex.props(st.link)}>
          <article data-game="goita">
            <WoodBoard>
              <h2 {...stylex.props(st.logoArea)}><img src={`${import.meta.env.BASE_URL}img/misc/goita-logo.png`} alt="ポケモンごいた" {...stylex.props(st.logo)} /></h2>
            </WoodBoard>
          </article>
        </Link>
      </div>
    </>
  );
}
