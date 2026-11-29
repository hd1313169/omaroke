import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button, Card, Note, SectionTitle, Stack, Tag, Typewriter } from '../ui/kit';
import { IconCards, IconChevron, IconFlow, IconRules, IconScan, IconSetup, IconTarget } from '../ui/icons';
import { Viewfinder } from '../ui/scan';

const st = stylex.create({
  hero: {
    // C：首頁背景淡淡的橫向掃描線（靜態）
    backgroundImage: 'repeating-linear-gradient(0deg, color-mix(in srgb, var(--text-main) calc(var(--scanline-opacity) * 100%), transparent) 0 1px, transparent 1px var(--scanline-gap))',
    paddingTop: 8,
    paddingBottom: 4,
    display: 'grid',
    gap: 16,
    justifyItems: 'start',
  },
  title: { display: 'grid', gap: 4, justifyItems: 'start', margin: 0 },
  bar2: { marginLeft: 20 },
  preview: {
    backgroundImage: 'repeating-linear-gradient(135deg, #222 0 12px, #1b1b1b 12px 24px)',
    borderRadius: 'var(--radius-input)',
    overflow: 'hidden',
    display: 'grid',
    justifyItems: 'center',
    gap: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  previewHint: { color: '#fff', fontWeight: 'var(--fw-bold)', fontSize: '0.9375rem', position: 'relative', zIndex: 2 },
  h2: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h2)', lineHeight: 'var(--lh-tight)', textWrap: 'balance' },
  sub: { color: 'var(--text-sub)' },
  list: { display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(min(16rem, 100%), 1fr))' },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    padding: 16,
    backgroundColor: 'var(--bg-card)',
    borderWidth: 'var(--border-w)',
    borderStyle: 'solid',
    borderColor: 'var(--border-strong)',
    borderRadius: 'var(--radius-card)',
    textDecoration: 'none',
    color: 'var(--text-main)',
    boxShadow: { default: 'var(--shadow-hard)', ':active': 'var(--shadow-hard-sm)' },
    transform: { default: null, ':active': 'translate(2px, 2px)' },
    backgroundImage: { default: null, ':hover': 'linear-gradient(var(--state-hover), var(--state-hover))' },
    transitionProperty: 'transform, box-shadow',
    transitionDuration: 'var(--dur-fast)',
  },
  ico: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: 'var(--bg-inverse)',
    color: 'var(--text-inverse)',
    display: 'grid',
    placeItems: 'center',
    flex: 'none',
  },
  txt: { display: 'grid', flex: 1, minWidth: 0 },
  txtB: { fontSize: 'var(--fs-h3)', lineHeight: 1.4 },
  txtS: { color: 'var(--text-sub)', fontSize: '0.9375rem', lineHeight: 1.5 },
});

function NavItem({ to, icon, title, desc }: { to: string; icon: ReactNode; title: string; desc: string }) {
  return (
    <Link to={to} viewTransition {...stylex.props(st.item)}>
      <span {...stylex.props(st.ico)}>{icon}</span>
      <span {...stylex.props(st.txt)}>
        <b {...stylex.props(st.txtB)}>{title}</b>
        <span {...stylex.props(st.txtS)}>{desc}</span>
      </span>
      <IconChevron />
    </Link>
  );
}

export default function Home() {
  return (
    <>
      <section {...stylex.props(st.hero)} aria-labelledby="hero-title">
        <Tag>4～6 人・身分隱藏推理</Tag>
        <h1 id="hero-title" {...stylex.props(st.title)}>
          <SectionTitle as="span" size="display"><Typewriter text="遊戲指引" /></SectionTitle>
          <SectionTitle as="span" size="display" sx={st.bar2}><Typewriter text="掃卡・查規則" delay={320} /></SectionTitle>
        </h1>
      </section>

      <Card aria-labelledby="scan-title">
        <Stack gap={16}>
          <div {...stylex.props(st.preview)} aria-hidden="true">
            <span {...stylex.props(st.previewHint)}>把卡名對準框內</span>
            <Viewfinder text="ギャラドス" still compact />
          </div>
          <h2 id="scan-title" {...stylex.props(st.h2)}>把卡名對準鏡頭，馬上看中文</h2>
          <Stack gap={8}>
            <Button to="/scan" block viewTransition><IconScan />開始掃描</Button>
            <Button to="/cards" variant="secondary" block viewTransition>手動查詢</Button>
          </Stack>
          <Note>鏡頭畫面只在你的手機上處理，不會上傳。</Note>
        </Stack>
      </Card>

      <Stack gap={16} as="section" aria-labelledby="g1">
        <SectionTitle as="h2" size="h2" id="g1">開一局</SectionTitle>
        <div {...stylex.props(st.list)}>
          <NavItem to="/setup" icon={<IconSetup />} title="遊戲設置" desc="選人數與規則，一步步完成設置" />
          <NavItem to="/turn" icon={<IconFlow />} title="回合流程" desc="準備、抽牌、行動、棄牌、結束，一次看一個階段" />
        </div>
      </Stack>

      <Stack gap={16} as="section" aria-labelledby="g2">
        <SectionTitle as="h2" size="h2" id="g2">查東西</SectionTitle>
        <div {...stylex.props(st.list)}>
          <NavItem to="/cards" icon={<IconCards />} title="卡片查詢" desc="中文或日文都能搜，90 張寶可夢卡與 28 種玩家卡" />
          <NavItem to="/rules" icon={<IconRules />} title="規則說明" desc="可搜尋，自訂裁定與官方規則分開標示" />
          <NavItem to="/strategy" icon={<IconTarget />} title="建議玩法" desc="四個角色的攻略與推薦寶可夢類型" />
        </div>
      </Stack>
    </>
  );
}
