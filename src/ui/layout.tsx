import * as stylex from '@stylexjs/stylex';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { IconSetup, IconCards, IconFlow, IconRules, IconScan } from './icons';
import { restoreListScroll, setLastPath } from '../lib/listMemory';

// 捲動位置自己管（回列表時捲到剛才看的卡），不讓瀏覽器在上一頁時另外還原
if (typeof history !== 'undefined' && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

/* 動畫 keyframes（StyleX 需在使用的檔案內定義；時間長度來自 tokens.css） */
const kfGlitch = stylex.keyframes({ '0%': { transform: 'translateX(-2px)', opacity: 0.55 }, '50%': { transform: 'translateX(2px) skewX(-8deg)' }, '100%': { transform: 'none', opacity: 1 } });

const CONTACT = 'wsad71155@gmail.com';

const ly = stylex.create({
  page: {
    maxWidth: 'var(--content-max)',
    marginInline: 'auto',
    paddingTop: 16,
    paddingInline: 'var(--gutter)',
    paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    minHeight: '100dvh',
  },
  main: { display: 'flex', flexDirection: 'column', gap: 20, flex: 1, minWidth: 0 },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    paddingBlock: 8,
    paddingRight: 8,
    paddingLeft: 16,
    minHeight: 56,
    position: 'relative',
    overflow: 'hidden',
    viewTransitionName: 'site-header',
  },
  siteName: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 'var(--fw-heading)',
    fontSize: 'var(--fs-h3)',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    textDecoration: 'none',
    color: 'var(--text-main)',
    minHeight: 'var(--tap-min)',
  },
  ja: { fontFamily: 'var(--font-ja)', fontWeight: 'var(--fw-bold)' },
  unofficial: {
    backgroundColor: 'var(--unofficial-bg)',
    color: 'var(--unofficial-text)',
    fontSize: 'var(--fs-small)',
    fontWeight: 'var(--fw-bold)',
    borderRadius: 'var(--radius-tag)',
    paddingBlock: 2,
    paddingInline: 8,
    lineHeight: 1.5,
    whiteSpace: 'nowrap',
  },
  glitch: {
    animationName: kfGlitch,
    animationDuration: 'var(--dur-glitch)',
    animationTimingFunction: 'steps(2)',
  },
  footer: {
    backgroundColor: 'var(--c-black)',
    color: 'var(--c-white)',
    borderRadius: 'var(--radius-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    padding: 16,
    fontSize: 'var(--fs-small)',
    display: 'grid',
    gap: 4,
  },
  footerLink: { color: 'var(--c-yellow)' },
  nav: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    backgroundColor: 'var(--nav-bg)',
    color: 'var(--nav-text)',
    height: 'var(--nav-h)',
    borderRadius: 'var(--radius-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    zIndex: 'var(--z-nav)',
    flex: 'none',
    viewTransitionName: 'site-nav',
  },
  // 導覽列下方的空隙用頁面底色蓋住，捲動時卡片不會從導覽列下面露出來
  sticky: { position: 'sticky', bottom: 'calc(12px + env(safe-area-inset-bottom))', boxShadow: '0 calc(14px + env(safe-area-inset-bottom)) 0 6px var(--bg-page)' },
  navLink: {
    display: 'grid',
    placeItems: 'center',
    alignContent: 'center',
    gap: 2,
    color: 'inherit',
    textDecoration: 'none',
    fontSize: 'var(--fs-small)',
    fontWeight: 'var(--fw-bold)',
    minHeight: 'var(--tap-min)',
    borderRadius: 10,
  },
  navActive: { color: 'var(--nav-active)' },
  // 掃描是主要功能：放中間、黃色圓鈕凸出導覽列
  navPrimary: {
    display: 'grid',
    placeItems: 'center',
    width: 56,
    height: 56,
    marginTop: -26,
    borderRadius: '50%',
    backgroundColor: 'var(--c-yellow)',
    color: 'var(--c-black)',
    borderWidth: 4,
    borderStyle: 'solid',
    borderColor: 'var(--nav-bg)',
    boxShadow: '0 0 0 var(--border-w) var(--border-strong)',
  },
});

let glitchedOnce = false;

export function Header() {
  const [glitch] = useState(() => { const g = !glitchedOnce; glitchedOnce = true; return g; });
  return (
    <header {...stylex.props(ly.header)}>
      <Link to="/" viewTransition aria-label="おまロケ 中文指引（非官方）回首頁" {...stylex.props(ly.siteName)}>
        <span lang="ja" {...stylex.props(ly.ja)}>おまロケ</span>
        <span>中文指引</span>
        <Unofficial glitch={glitch} />
      </Link>
      <RouteWipe />
    </header>
  );
}

export function Unofficial({ glitch = false }: { glitch?: boolean }) {
  return <span {...stylex.props(ly.unofficial, glitch && ly.glitch)}>非官方</span>;
}

export function Footer() {
  return (
    <footer {...stylex.props(ly.footer)}>
      <b>本站為非官方粉絲製作的遊戲輔助網站，與株式会社ポケモン、任天堂、Creatures、GAME FREAK 無關，也未獲其授權或認可。</b>
      <span>《お前、もしかしてロケット団？》、寶可夢角色、名稱、圖像及相關商標，權利均屬各權利人所有。卡片效果的中文為玩家自行翻譯整理，請以官方日文卡面與說明書為準。官方資訊請見 <a href="https://www.pokemon.co.jp/ex/omaroke/" target="_blank" rel="noopener noreferrer" {...stylex.props(ly.footerLink)}>官方網站</a>。</span>
      <span>本站不以營利為目的，不放廣告、不收費。若權利人認為內容不妥，請來信 <a href={`mailto:${CONTACT}`} {...stylex.props(ly.footerLink)}>{CONTACT}</a>，我們會立即修改或下架。</span>
      <span>鏡頭畫面只在你的手機上辨識，不上傳、不儲存。<Link to="/privacy" {...stylex.props(ly.footerLink)}>隱私說明</Link></span>
    </footer>
  );
}

const NAV = [
  { to: '/setup', label: '設置', icon: <IconSetup /> },
  { to: '/cards', label: '查卡', icon: <IconCards /> },
  { to: '/scan', label: '掃描', icon: <IconScan size={26} />, primary: true },
  { to: '/turn', label: '流程', icon: <IconFlow /> },
  { to: '/rules', label: '規則', icon: <IconRules /> },
];

export function BottomNav({ sticky = true }: { sticky?: boolean }) {
  return (
    <nav aria-label="主要導覽" {...stylex.props(ly.nav, sticky && ly.sticky)}>
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} viewTransition
          className={({ isActive }) => stylex.props(ly.navLink, isActive && ly.navActive).className ?? ''}>
          {n.primary ? <span aria-hidden="true" {...stylex.props(ly.navPrimary)}>{n.icon}</span> : n.icon}{n.label}
        </NavLink>
      ))}
    </nav>
  );
}

/** 一般頁面框架：頁首、內容、頁尾、底部導覽 */
export function PageLayout() {
  const { pathname } = useLocation();
  const from = useRef('');
  // 換頁：從詳情回列表時捲回剛才那張卡，其他情況回到頂端。
  // 用 layout effect，在換頁動畫拍新畫面之前就捲好，卡片才會縮回正確的那一列。
  useLayoutEffect(() => {
    if (!restoreListScroll(pathname, from.current)) window.scrollTo(0, 0);
    from.current = pathname;
    setLastPath(pathname);
  }, [pathname]);
  useEffect(() => () => setLastPath(''), []); // 離開這個框架（例如進掃描頁）就不算「從詳情回來」
  return (
    <div {...stylex.props(ly.page)}>
      <Header />
      <main {...stylex.props(ly.main)}>
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}

/* ───────── C 火箭隊潛入：分頁切換時，頁首下緣一條細黃線由左掃到右 ─────────
 * 只是提示「換到別的分頁了」，不蓋住內容、不閃整片顏色。 */

const sweep = stylex.keyframes({
  from: { transform: 'scaleX(0)', opacity: 1 },
  '70%': { transform: 'scaleX(1)', opacity: 1 },
  to: { transform: 'scaleX(1)', opacity: 0 },
});
const wp = stylex.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 'var(--wipe-h)',
    backgroundColor: 'var(--wipe-color)',
    transformOrigin: 'left center',
    opacity: 0,
    pointerEvents: 'none',
    animationName: sweep,
    animationDuration: 'var(--dur-wipe)',
    animationTimingFunction: 'var(--ease-out)',
  },
});

const section = (path: string) => path.split('/')[1] ?? '';

/** 只在「分頁」改變時掃過（掃描／查卡／流程／規則／設置／攻略／首頁）；查卡列表 ↔ 詳情屬於 B，不觸發 */
function RouteWipe() {
  const { pathname } = useLocation();
  const prev = useRef(section(pathname));
  const [n, setN] = useState(0);
  useEffect(() => {
    const s = section(pathname);
    if (s !== prev.current) { prev.current = s; setN((v) => v + 1); }
  }, [pathname]);
  if (n === 0) return null;
  return <span key={n} aria-hidden="true" {...stylex.props(wp.bar)} />;
}

export function RootLayout({ children }: { children?: ReactNode }) {
  return (
    <>
      {children ?? <Outlet />}
    </>
  );
}
