import { Acc, Block, Button } from '../ui/kit';
import { HexTitle, List } from './ui';

export default function GoitaRules() {
  return (
    <>
      <HexTitle>規則說明</HexTitle>
      <Acc title="目標" defaultOpen>
        <List items={['4 人分成 2 隊，隊友面對面坐。', '最先出完手上 8 枚棋子的人，替隊伍得分。', '先累計到 150 分的隊伍獲勝。', '不能和隊友討論手上的棋子。']} />
      </Acc>
      <Acc title="接招與進攻">
        <List numbered items={['莊家先在「接招」蓋 1 枚，在「進攻」翻開 1 枚。', '照逆時針輪流。用和前一個進攻相同的棋子接招，接完再翻開 1 枚進攻。', '沒有或不想接，就說「不打」或「PASS」。', '繞一圈沒人接：進攻的人在「接招」蓋 1 枚，再翻開 1 枚進攻。']} />
      </Acc>
      <Acc title="超夢、夢幻">
        <Block title="接招" first><p>小拉達、波波以外的棋子都能接。</p></Block>
        <Block title="進攻"><p>符合其中一項才可以：</p><List items={['超夢、夢幻都在你手上', '已經有人打出其中 1 枚', '這是你的最後 1 枚棋子']} /></Block>
      </Acc>
      <Acc title="計分">
        <Block title="一般" first><p>最先出完的人，隊伍得到最後 1 枚進攻棋子的分數。超夢、夢幻 50 分；噴火龍、快龍 40 分；雷丘、皮卡丘 30 分；小火馬、小拉達 20 分；波波 10 分。</p></Block>
        <Block title="2 倍"><p>兩個條件都要符合：</p><List items={['第 3 枚進攻繞一圈都沒人接', '最後蓋在「接招」的棋子，和最後進攻的棋子相同']} /></Block>
      </Acc>
      <Acc title="特殊棋型（起手波波 5 枚以上）">
        <Block title="5 枚" first><List items={['宣告並只亮出 5 枚波波，只和隊友討論要不要直接開始，不能提其他棋子。', '隊友說開始：收回波波，照常進行。', '隊友說重開：重新發棋子，莊家不換。']} /></Block>
        <Block title="6 枚"><p>另外 2 枚中分數較高的那枚，就是隊伍得分；2 枚相同則得 2 倍。接著開下一局。</p></Block>
        <Block title="7 枚"><p>得到另外那 1 枚分數的 2 倍，接著開下一局。</p></Block>
        <Block title="8 枚"><p>得 100 分，接著開下一局。</p></Block>
        <Block title="兩隊各有 1 人拿到 5 枚"><p>兩隊都同意就重新發棋子。</p></Block>
        <Block title="同隊 2 人都拿到 5 枚"><p>兩人都宣告後，該隊得 150 分，直接獲勝。</p></Block>
      </Acc>
      <Button to="/goita/score" block viewTransition>打開計分器</Button>
    </>
  );
}
