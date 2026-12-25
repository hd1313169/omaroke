import type { PlayCard, PlayKind, PokemonCard, PokemonType, Series, Weather } from './data';
import { KIND_ORDER, PLAY, SERIES, matches, seriesLabel } from './data';

/*
 * 查卡列表的記憶（2026-11-29 Ryan 要求）：
 * - 從詳情回到列表時，篩選條件不重設，畫面捲回剛才看的那張卡。
 * - 詳情頁的「上一張／下一張」照列表目前的篩選與順序走。
 * 只存在記憶體（重新整理就重設），不寫進 localStorage。
 */

export type ListKind = 'pokemon' | 'play';

export const LIST_PATH: Record<ListKind, string> = { pokemon: '/omaroke/cards', play: '/omaroke/cards/play' };
const DETAIL_RE: Record<ListKind, RegExp> = { pokemon: /^\/omaroke\/cards\/pokemon\/([^/]+)$/, play: /^\/omaroke\/cards\/play\/([^/]+)$/ };

const detailId = (kind: ListKind, path: string) => DETAIL_RE[kind].exec(path)?.[1] ?? null;

/* ── 篩選條件 ── */

export interface PokemonFilters { q: string; type: PokemonType | 'all' }
export interface PlayFilters { q: string; kind: PlayKind | 'all'; wx: Weather[] }

const DEFAULTS = {
  pokemon: (): PokemonFilters => ({ q: '', type: 'all' }),
  play: (): PlayFilters => ({ q: '', kind: 'all', wx: [] }),
};
export const filters = { pokemon: DEFAULTS.pokemon(), play: DEFAULTS.play() };

/** 寶可夢列表：依篩選後的系列分組（每個系列只留符合搜尋的等級） */
export function pokemonGroups(f: PokemonFilters) {
  return SERIES
    .filter((s) => f.type === 'all' || s.type === f.type)
    .map((s) => ({ s, cards: s.cards.filter((c) => matches(f.q, c.nameZh, c.nameJa, seriesLabel(s))) }))
    .filter((g) => g.cards.length > 0);
}
/** 玩家卡列表：依卡種分組 */
export function playGroups(f: PlayFilters) {
  return KIND_ORDER
    .filter((k) => f.kind === 'all' || k === f.kind)
    .map((k) => ({
      k,
      cards: PLAY.filter((c) => c.type === k
        && (f.wx.length === 0 || f.wx.some((w) => (c.weather[w] ?? 0) > 0))
        && matches(f.q, ...c.nameZh, ...c.nameJa)),
    }))
    .filter((g) => g.cards.length > 0);
}

/* ── 上一個頁面（PageLayout 換頁時更新） ── */

let lastPath = '';
let anchorTop: Record<ListKind, number | null> = { pokemon: null, play: null };

export function setLastPath(path: string) { lastPath = path; }

/** 列表畫面：是不是從這種卡的詳情頁回來（是的話沿用篩選、不重新發牌） */
export const returningTo = (kind: ListKind) => detailId(kind, lastPath) != null;

/** 列表點進詳情時，記下那一列在畫面上的位置，回來時放回同一個位置 */
export function rememberAnchor(kind: ListKind, el: Element) { anchorTop[kind] = el.getBoundingClientRect().top; }

/**
 * 換頁後由 PageLayout 呼叫：回到列表時捲到最後看的那張卡。
 * 回傳 false 表示不是這種情況，照舊捲回頂端。
 */
export function restoreListScroll(path: string, from: string): boolean {
  const kind = (Object.keys(LIST_PATH) as ListKind[]).find((k) => LIST_PATH[k] === path);
  if (!kind) return false;
  const id = detailId(kind, from);
  if (!id) return false;
  const el = document.querySelector(`[data-card-id="${CSS.escape(id)}"]`);
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  // 沒有記錄（例如從別處進詳情）就放在畫面中間
  const top = anchorTop[kind] ?? (window.innerHeight - rect.height) / 2;
  window.scrollTo(0, Math.max(0, window.scrollY + rect.top - top));
  return true;
}

/** 詳情頁：不是從列表或同種詳情進來的（首頁、掃描…），篩選重設成全部，上下張就是全部卡的順序 */
function syncScope(kind: ListKind) {
  if (lastPath === LIST_PATH[kind] || detailId(kind, lastPath)) return;
  if (kind === 'pokemon') filters.pokemon = DEFAULTS.pokemon();
  else filters.play = DEFAULTS.play();
  anchorTop = { ...anchorTop, [kind]: null };
}

/* ── 上一張／下一張 ── */

export interface Neighbor { id: string; name: string }
export interface Neighbors { prev: Neighbor | null; next: Neighbor | null; pos: number; total: number }

/** 寶可夢：以系列為單位前後移動，盡量保持同一個等級 */
export function pokemonNeighbors(card: PokemonCard, level: number): Neighbors {
  syncScope('pokemon');
  let groups = pokemonGroups(filters.pokemon);
  if (!groups.some((g) => g.s.id === card.seriesId)) groups = pokemonGroups(DEFAULTS.pokemon());
  const i = groups.findIndex((g) => g.s.id === card.seriesId);
  const pick = (g: { s: Series; cards: PokemonCard[] } | undefined): Neighbor | null => {
    if (!g) return null;
    const c = g.cards.find((x) => x.level === level) ?? g.cards[g.cards.length - 1];
    return { id: c.id, name: c.nameZh };
  };
  return { prev: pick(groups[i - 1]), next: pick(groups[i + 1]), pos: i + 1, total: groups.length };
}

/** 玩家卡：照列表順序一張一張走 */
export function playNeighbors(card: PlayCard): Neighbors {
  syncScope('play');
  let list = playGroups(filters.play).flatMap((g) => g.cards);
  if (!list.some((c) => c.id === card.id)) list = playGroups(DEFAULTS.play()).flatMap((g) => g.cards);
  const i = list.findIndex((c) => c.id === card.id);
  const pick = (c: PlayCard | undefined): Neighbor | null => c ? { id: c.id, name: c.nameZh.join('｜') } : null;
  return { prev: pick(list[i - 1]), next: pick(list[i + 1]), pos: i + 1, total: list.length };
}
