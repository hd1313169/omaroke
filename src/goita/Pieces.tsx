import * as stylex from '@stylexjs/stylex';
import { useId, useState } from 'react';
import { Block, Card, Collapse, Note, Stack, Sub } from '../ui/kit';
import { POINT_GROUPS, piece, receivers, type Piece, type PieceId } from './data';
import { HexTitle, Koma, List, PointDot, WoodBoard } from './ui';

const st = stylex.create({
  group: { display: 'grid', gridTemplateColumns: '64px minmax(0, 1fr)', alignItems: 'center', gap: 8, padding: 12 },
  pair: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 },
  btn: {
    appearance: 'none',
    font: 'inherit',
    color: 'var(--gt-ink)',
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 10,
    paddingBlock: 6,
    paddingInline: 2,
    cursor: 'pointer',
    display: 'grid',
    justifyItems: 'center',
    gap: 6,
    transitionProperty: 'background-color, transform',
    transitionDuration: 'var(--dur-base)',
    transform: { default: null, ':active': 'scale(0.97)' },
  },
  btnOn: { backgroundColor: 'rgba(255, 248, 234, 0.6)' },
  cap: {
    clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0 50%)',
    backgroundColor: '#000',
    color: '#fff',
    fontWeight: 'var(--fw-bold)',
    fontSize: 'var(--fs-small)',
    lineHeight: 1.5,
    paddingBlock: 3,
    paddingInline: 14,
    whiteSpace: 'nowrap',
  },
  detail: { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', padding: 16, display: 'grid', gap: 12, borderTopWidth: 'var(--border-w-thick)', borderTopStyle: 'solid', borderTopColor: '#000' },
  name: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h2)', lineHeight: 1.3 },
  ja: { fontFamily: 'var(--font-ja)', color: 'var(--text-sub)', fontSize: 'var(--fs-body)', fontWeight: 'var(--fw-bold)', marginLeft: 8 },
  recv: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  recvItem: { display: 'grid', justifyItems: 'center', gap: 4, fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)' },
});

const NOTES: Partial<Record<PieceId, string[]>> = {
  charizard: ['全場只有 2 枚。打出 1 枚時，只有另 1 枚和超夢、夢幻接得住。'],
  dragonite: ['全場只有 2 枚。打出 1 枚時，只有另 1 枚和超夢、夢幻接得住。'],
  rattata: ['超夢、夢幻接不住小拉達，只有小拉達能接。'],
  pidgey: ['超夢、夢幻接不住波波，只有波波能接。', '拿到 5 枚以上會觸發特殊棋型，發完棋子先數一下。'],
};
const KING_ATTACK = ['超夢、夢幻都在你手上', '已經有人打出其中 1 枚', '這是你的最後 1 枚棋子'];

function Detail({ p }: { p: Piece }) {
  const king = p.rank === 'king';
  // 自己打出超夢時，全場只剩夢幻能接（反過來也是）
  const recv = receivers(p).filter((r) => !(king && r.id === p.id));
  return (
    <>
      <h3 {...stylex.props(st.name)}>{p.nameZh}<span lang="ja" {...stylex.props(st.ja)}>{p.nameJa}（{p.kanji}）</span></h3>
      <Block title="誰能接這枚？" first>
        <div {...stylex.props(st.recv)}>
          {recv.map((r) => <span key={r.id} {...stylex.props(st.recvItem)}><Koma p={r} size={44} />{r.nameZh}</span>)}
        </div>
      </Block>
      {king && (
        <>
          <Block title="拿來接招"><p>小拉達、波波以外的棋子都能接。</p></Block>
          <Block title="拿來進攻"><p>平常不能進攻，符合其中一項才可以：</p><List items={KING_ATTACK} /></Block>
        </>
      )}
      {NOTES[p.id] && <Block title="記住這點"><List items={NOTES[p.id]!} /></Block>}
    </>
  );
}

function Group({ points, pieces, open, onPick }: { points: number; pieces: Piece[]; open: PieceId | null; onPick: (id: PieceId) => void }) {
  const id = useId();
  const current = pieces.find((p) => p.id === open);
  // 收合動畫進行時仍要有內容，所以記住這一組最後打開的那枚
  const [last, setLast] = useState<PieceId>(pieces[0].id);
  if (current && current.id !== last) setLast(current.id);
  return (
    <WoodBoard pattern={false}>
      <div {...stylex.props(st.group)}>
        <PointDot n={points} />
        <div {...stylex.props(st.pair)}>
          {pieces.map((p) => (
            <button key={p.id} type="button" aria-expanded={open === p.id} aria-controls={id} onClick={() => onPick(p.id)}
              aria-label={`${p.nameZh}，${p.points} 分，共 ${p.count} 枚`} {...stylex.props(st.btn, open === p.id && st.btnOn)}>
              <Koma p={p} size={84} />
              <span {...stylex.props(st.cap)}>{p.nameZh}　{p.count} 枚</span>
            </button>
          ))}
        </div>
      </div>
      <Collapse id={id} open={!!current}><div {...stylex.props(st.detail)}><Detail p={piece(last)} /></div></Collapse>
    </WoodBoard>
  );
}

export default function GoitaPieces() {
  const [open, setOpen] = useState<PieceId | null>('mewtwo');
  return (
    <>
      <HexTitle>棋子一覽</HexTitle>
      <Sub>一局用 32 枚棋子。點一枚，看誰接得住它。</Sub>
      <Stack gap={12}>
        {POINT_GROUPS.map((g) => <Group key={g.points} {...g} open={open} onPick={(id) => setOpen(open === id ? null : id)} />)}
      </Stack>
      <Card>
        <Note>盒內共 34 枚，多出來的 2 枚是備用棋子，用來在棋盤上記分。超夢和夢幻算同一種棋子。</Note>
      </Card>
    </>
  );
}
