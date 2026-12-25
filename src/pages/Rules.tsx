import * as stylex from '@stylexjs/stylex';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { normalize } from '../lib/data';
import { usePrefs } from '../lib/prefs';
import { IconSearch, type StatusId } from '../ui/icons';
import { Acc, Block, Button, Callout, Changed, H3, HiddenTag, Note, SearchField, SectionTitle, StatusBadge, Tag } from '../ui/kit';
import { Rich } from '../ui/rich';
import { RuleSeg } from './Cards';

const st = stylex.create({
  rows: { display: 'grid', gap: 12 },
  srow: {
    display: 'grid',
    gridTemplateColumns: '7rem 1fr',
    gap: 12,
    alignItems: 'start',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
  },
  first: { borderTopWidth: 0, paddingTop: 0 },
  badgeCell: { justifySelf: 'start' },
  cmp: {
    display: 'grid',
    gap: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border-subtle)',
  },
  cmpLine: { display: 'flex', gap: 8, alignItems: 'flex-start' },
  empty: { textAlign: 'center', paddingBlock: 24 },
});

function StatusRow({ s, name, children, first }: { s: StatusId; name: string; children: ReactNode; first?: boolean }) {
  // 文字由頁面外層的 <Rich> 處理（children 是字串），這裡不用再包一次，否則圖示會重複
  return (
    <div {...stylex.props(st.srow, first && st.first)}>
      <span {...stylex.props(st.badgeCell)}><StatusBadge s={s}>{name}</StatusBadge></span>
      <p>{children}</p>
    </div>
  );
}

function Cmp({ title, basic, expert: ex, first }: { title: string; basic: string; expert: string; first?: boolean }) {
  const { expert } = usePrefs();
  return (
    <Rich>
    <div {...stylex.props(st.cmp, first && st.first)}>
      <H3>{title}</H3>
      <p {...stylex.props(st.cmpLine)}>
        <Changed on={expert}>
          {expert ? ex : basic}
        </Changed>
      </p>
    </div>
    </Rich>
  );
}

export default function Rules() {
  const { expert } = usePrefs();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<string[] | null>(null);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});

  const sections: { id: string; title: string; defaultOpen?: boolean; body: ReactNode }[] = [
    {
      id: 'roles', title: '角色與勝利條件', body: <>
        <Block first title={<>道館館主<Tag>公開</Tag></>}><p>勝利條件：讓所有挑戰者與火箭隊員退場。難度：中。</p></Block>
        <Block title={<>道館訓練家<HiddenTag /></>}><p>勝利條件：與館主相同。難度：中。</p></Block>
        <Block title={<>挑戰者<HiddenTag /></>}><p>勝利條件：讓館主退場。難度：低。</p></Block>
        <Block title={<>火箭隊員<HiddenTag /></>}><p>勝利條件：先讓館主以外的人全部退場，最後讓館主退場。難度：高。</p></Block>
      </>,
    },
    {
      id: 'turn', title: '回合流程與攻擊', body: <>
        <p>每個回合依序是準備、抽牌、行動、棄牌、結束五個階段。行動階段可以使用玩家卡、特性與招式，順序和內容自由，但有次數限制。</p>
        <Button to="/omaroke/turn" variant="secondary" viewTransition>看回合流程</Button>
      </>,
    },
    {
      id: 'faint', title: '瀕死、退場、遊戲結束', body: <>
        <Block first title="瀕死">
          <p>寶可夢 HP 歸零時，從該玩家自己開始逆時針，依序詢問有沒有人要用「傷藥」救，任何人都能救。傷藥的救援是「受到會瀕死的傷害時回復 2 HP」，超過 HP 的傷害照算。沒救回來就瀕死，造成這次傷害的訓練家從牌庫抽 1 張（事件卡造成的傷害不抽）。</p>
        </Block>
        <Block title="退場">
          <p><Changed on={expert}>{expert
            ? '兩隻寶可夢（戰鬥區與備戰區）都瀕死的訓練家退場：手牌全丟，翻開角色卡。'
            : '寶可夢瀕死的訓練家退場（基本規則每人只有 1 隻寶可夢）：手牌全丟，翻開角色卡。'}</Changed></p>
        </Block>
        <Block title="遊戲結束">
          <p>館主退場且場上只剩火箭隊員：火箭隊員獲勝。</p>
          <p>館主退場且場上還有其他人：挑戰者獲勝（含已退場的挑戰者）。</p>
          <p>所有挑戰者與火箭隊員退場：館主與道館訓練家獲勝（含已退場的訓練家）。</p>
        </Block>
      </>,
    },
    {
      id: 'status', title: '異常狀態與強化標記', defaultOpen: true, body: <>
        <Callout label="通則">同時只能有 1 種異常狀態，不會被覆蓋；寶可夢在備戰區時不計算。</Callout>
        <div {...stylex.props(st.rows)}>
          <StatusRow first s="confusion" name="混亂">下個自己回合開始時移除並受 1 點傷害，這回合不能出招。</StatusRow>
          <StatusRow s="sleep" name="睡眠">下個自己回合開始時移除，這回合不能出招<Changed on={expert}>{expert && '；玄人規則中也不能交換'}</Changed>。</StatusRow>
          <StatusRow s="flinch" name="畏縮">下個自己回合開始時移除，這回合抽牌少 1 張。</StatusRow>
          <StatusRow s="burn" name="灼傷">標記存在時，招式傷害一律為 1（加傷也無效）。</StatusRow>
          <StatusRow s="poison" name="中毒">標記存在時，每個自己回合開始時受 1 點傷害。</StatusRow>
          <StatusRow s="paralysis" name="麻痺">力量強化、防禦強化無效；只能用晴、多雲的「くらえ！」<Changed on={expert}>{expert && '；玄人規則中速度強化也無效'}</Changed>。</StatusRow>
          <StatusRow s="power" name="力量強化">使用有傷害的招式時移除，傷害 +1（被閃避也會消耗；多段攻擊每段 +1）。</StatusRow>
          <StatusRow s="guard" name="防禦強化">受到傷害時移除，這次傷害變成 1（混亂、中毒的傷害不觸發）。</StatusRow>
          {expert && <Changed block appear><StatusRow s="speed" name="速度強化">只在玄人規則使用；可選不在左右的訓練家或寶可夢為目標；用完不移除。</StatusRow></Changed>}
        </div>
      </>,
    },
    {
      id: 'mode', title: expert ? '玄人規則的設定' : '基本規則的設定', defaultOpen: true, body: <>
        <div {...stylex.props(st.rows)}>
          <Cmp first title="每人發的寶可夢卡" basic="2 張" expert="5 張" />
          <Cmp title="使用的寶可夢" basic="1 隻（戰鬥區）" expert="2 隻（戰鬥區＋備戰區）" />
          <Cmp title="交換" basic="不行" expert="每個自己回合 1 次" />
          <Cmp title="起始等級" basic="Lv3" expert="Lv1（5 人以上館主戰鬥區從 Lv2）" />
          <Cmp title="HP" basic="看綠色愛心（5 人以上館主 +2）" expert="看紅色愛心（5 人以上館主 +1）" />
          <Cmp title="招式目標" basic="任何寶可夢" expert="只能選左右兩位的寶可夢（卡上寫「任選」或有速度強化時除外）" />
        </div>
        {expert && <Changed block appear><Callout label="備戰區與升級">只有戰鬥區的寶可夢戰鬥；備戰區寶可夢的攜帶物無效。交換時，換下的寶可夢保留攜帶物、傷害與異常狀態，力量、防禦、速度強化被移除。升級在結束階段、特性發動完之後，戰鬥區寶可夢可升 1 級（最高 Lv3），傷害保留。</Callout></Changed>}
      </>,
    },
    {
      id: 'faq', title: 'FAQ 與自訂裁定', defaultOpen: true, body: <>
        <Callout label="官方補充：「よけて！」">同一次「くらえ！」只能打 1 張「よけて！」，連續攻擊也不能疊多張擋。</Callout>
        <Callout label="官方補充：「くらえ！」與替代出招">打過「くらえ！」的回合，不能再用葉綠素、悠游自如這類「不用『くらえ！』出招」的特性。</Callout>
        <Callout label="官方補充：「受到傷害時」的效果">只有被其他訓練家的寶可夢打到才發動；事件卡造成的傷害不算；寶可夢瀕死且沒被救回時不能發動。</Callout>
        <Callout label="官方補充：傷藥">自己回合可對任何寶可夢用；別人的回合只能用來救受到瀕死傷害的寶可夢。</Callout>
        <Callout label="官方補充：萬靈藥">只能在自己的行動階段用。</Callout>
        <Callout label="官方補充：擊倒獎勵的例外">火焰鳥的試煉、閃電鳥的懲罰、超夢的壓迫感造成的瀕死，不抽獎勵牌（傷害不是寶可夢造成的）。</Callout>
        <Callout label="官方補充：灼傷與力量強化">有力量強化的寶可夢陷入灼傷後出招，力量強化照樣移除，但傷害固定為 1。</Callout>
        <Callout label="官方補充：麻痺與力量強化">麻痺先處理：力量強化無效、不移除，傷害也不會增加。</Callout>
        <Callout label="官方補充：睡眠與萬靈藥">睡眠在自己回合開始時就已生效，回合中途用萬靈藥也不能讓這回合恢復出招。</Callout>
        <Callout label="官方補充：急凍鳥的守護">可以抵銷另一張急凍鳥的守護。只能在陷入異常狀態的當下使用，不能解除早就存在的狀態。</Callout>
        <Callout label="官方補充：夢幻的祝福">只影響戰鬥區。Lv3 且 HP 滿：無效果；Lv2 且 HP 滿：必須升級；Lv3 且 HP 未滿：必須回復。</Callout>
        <Callout label="其他官方補充">和特定寶可夢、玩家卡有關的 60 多條裁定，寫在各張卡片的備註裡，查卡時就看得到。</Callout>
        <Callout kind="house" label="自訂裁定：備戰區寶可夢的特性">不生效。例如備戰區的吉利蛋不能發動治癒之心。說明書的原則是只有戰鬥區的寶可夢參與戰鬥。</Callout>
        <Callout kind="house" label="自訂裁定：吉利蛋「治癒之心」的救援對象">可以是任何訓練家戰鬥區的寶可夢，包括自己。卡面寫「戰鬥區的寶可夢」，沒限定是自己的。</Callout>
        <Callout kind="house" label="自訂裁定：天氣牌發動的招式">不佔「くらえ！」每回合 1 張的次數。</Callout>
      </>,
    },
  ];

  // 搜尋：比對各區塊實際顯示的文字（含收合中的內容），符合的自動展開
  useLayoutEffect(() => {
    const nq = normalize(q);
    if (!nq) { setHits(null); return; }
    setHits(Object.entries(refs.current)
      .filter(([, el]) => el && normalize(el.textContent ?? '').includes(nq))
      .map(([id]) => id));
  }, [q, expert]);

  return (
    <Rich>
    <>
      <SectionTitle>規則說明</SectionTitle>
      <RuleSeg />
      <SearchField value={q} onChange={setQ} placeholder="搜尋規則，例：瀕死" label="搜尋規則" icon={<IconSearch />} />
      {sections.map((s) => (
        <div key={s.id} ref={(el) => { refs.current[s.id] = el; }} hidden={hits != null && !hits.includes(s.id)}>
          <Acc title={s.title} defaultOpen={s.defaultOpen} open={hits?.includes(s.id) ? true : undefined}>{s.body}</Acc>
        </div>
      ))}
      {hits?.length === 0 && <Note sx={st.empty}>找不到「{q}」。換個關鍵字試試，例如「麻痺」「傷藥」。</Note>}
    </>
    </Rich>
  );
}
