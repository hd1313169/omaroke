import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';
import { piece } from '../goita/data';
import { Koma, WoodBoard } from '../goita/ui';
import { pokemonArt } from '../lib/images';
import { IconChevron } from '../ui/icons';
import { CardArt } from '../ui/kit';

/* 選遊戲。兩張卡各用自己那款的配色：ごいた那張帶 data-game，token 就會換成木色。 */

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
    borderWidth: 'var(--border-w-thick)', borderStyle: 'solid', borderColor: '#000', outlineWidth: 2, outlineStyle: 'solid', outlineColor: 'var(--c-gray-700)',
    backgroundColor: 'var(--c-yellow)', color: 'var(--c-black)',
  },
  art: { height: 168, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  stripes: { backgroundImage: 'repeating-linear-gradient(135deg, #fff100 0 18px, #ffe000 18px 36px)' },
  card: (deg: number, y: number) => ({ transform: `rotate(${deg}deg) translateY(${y}px)` }),
  mini: { width: 84, height: 116, marginInline: -6, borderRadius: 10, backgroundColor: '#fff', borderWidth: 3, borderStyle: 'solid', borderColor: '#000', display: 'grid', placeItems: 'center' },
  back: { backgroundColor: 'var(--c-red)', color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: '3rem' },
  komas: { display: 'flex', alignItems: 'flex-end' },
  body: { backgroundColor: '#000', color: '#fff', padding: 16, display: 'flex', alignItems: 'center', gap: 12 },
  woodBody: { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' },
  txt: { display: 'grid', gap: 2, flex: 1, minWidth: 0 },
  ja: { fontFamily: 'var(--font-ja)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h1)', lineHeight: 1.3 },
  desc: { fontWeight: 'var(--fw-bold)' },
  meta: { color: 'var(--c-gray-300)', fontSize: 'var(--fs-small)' },
  metaWood: { color: 'var(--text-sub)' },
  metaOmk: { color: 'var(--c-yellow)' },
});

export default function Games() {
  const meowth = pokemonArt('meowth-lv1');
  const koffing = pokemonArt('koffing-lv1');
  return (
    <>
      <h1 {...stylex.props(st.h1)}>要玩哪一款？</h1>
      <div {...stylex.props(st.list)}>
        <Link to="/omaroke" viewTransition {...stylex.props(st.link)}>
          <article {...stylex.props(st.omk)}>
            <div aria-hidden="true" {...stylex.props(st.art, st.stripes)}>
              <span {...stylex.props(st.mini, st.card(-9, 5))}>{meowth && <CardArt art={meowth} size={68} />}</span>
              <span {...stylex.props(st.mini, st.back, st.card(0, -4))}>？</span>
              <span {...stylex.props(st.mini, st.card(9, 5))}>{koffing && <CardArt art={koffing} size={68} />}</span>
            </div>
            <div {...stylex.props(st.body)}>
              <div {...stylex.props(st.txt)}>
                <h2 lang="ja" {...stylex.props(st.ja)}>おまロケ</h2>
                <span {...stylex.props(st.desc)}>隱藏身分，找出誰是火箭隊</span>
                <span {...stylex.props(st.meta, st.metaOmk)}>4～6 人・30 分鐘以上・10 歲以上</span>
              </div>
              <IconChevron />
            </div>
          </article>
        </Link>

        <Link to="/goita" viewTransition {...stylex.props(st.link)}>
          <article data-game="goita">
            <WoodBoard>
              <div aria-hidden="true" {...stylex.props(st.art)}>
                <span {...stylex.props(st.komas)}>
                  <span {...stylex.props(st.card(-9, 5))}><Koma p={piece('pikachu')} size={76} /></span>
                  <span {...stylex.props(st.card(0, 0))}><Koma p={piece('mewtwo')} size={84} /></span>
                  <span {...stylex.props(st.card(9, 5))}><Koma p={piece('charizard')} size={76} /></span>
                </span>
              </div>
              <div {...stylex.props(st.body, st.woodBody)}>
                <div {...stylex.props(st.txt)}>
                  <h2 lang="ja" {...stylex.props(st.ja)}>ポケモンごいた</h2>
                  <span {...stylex.props(st.desc)}>2 對 2，搶先出完 8 枚棋子</span>
                  <span {...stylex.props(st.meta, st.metaWood)}>4 人・20 分鐘以上・7 歲以上</span>
                </div>
                <IconChevron />
              </div>
            </WoodBoard>
          </article>
        </Link>
      </div>
    </>
  );
}
