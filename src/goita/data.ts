import json from '../../data/goita/pieces.json';

/* ポケモンごいた的棋子。資料在 data/goita/pieces.json，規則整理在 docs/09-goita-rules.md。 */

export type PieceId = 'mewtwo' | 'mew' | 'charizard' | 'dragonite' | 'raichu' | 'pikachu' | 'ponyta' | 'rattata' | 'pidgey';
export interface Piece {
  id: PieceId;
  kanji: string;
  nameZh: string;
  nameJa: string;
  points: 10 | 20 | 30 | 40 | 50;
  count: number;
  /** 同一種棋子。超夢與夢幻視為同一種（king） */
  rank: string;
  /** public/ 底下的路徑；null 時改用程式畫的棋子 */
  image: string | null;
}

export const PIECES = json.pieces as Piece[];
export const piece = (id: PieceId) => PIECES.find((p) => p.id === id)!;
export const POINT_GROUPS = ([50, 40, 30, 20, 10] as const).map((points) => ({ points, pieces: PIECES.filter((p) => p.points === points) }));

const isKing = (p: Piece) => p.rank === 'king';
/** 超夢／夢幻不能接的棋子 */
const KING_CANNOT = new Set<PieceId>(['rattata', 'pidgey']);

/** hand 能不能接住 attack */
export const canReceive = (hand: Piece, attack: Piece) => hand.rank === attack.rank || (isKing(hand) && !KING_CANNOT.has(attack.id));
/** 對方用 attack 進攻時，能拿來接招的棋子 */
export const receivers = (attack: Piece) => PIECES.filter((p) => canReceive(p, attack));
