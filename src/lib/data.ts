import pokemonData from '../../data/pokemon-cards.json';
import playData from '../../data/play-cards.json';
import ocrData from '../../data/ocr-index.json';

export type PokemonType = 'attack' | 'defense' | 'balance' | 'disrupt' | 'support';
export type Weather = 'sunny' | 'partly-cloudy' | 'rain' | 'thunderstorm';
export type RoleId = 'leader' | 'trainer' | 'challenger' | 'rocket';
export type PlayKind = 'basic' | 'tool' | 'held-item' | 'event';

export interface Move {
  nameZh: string;
  damage: number | null;
  cost: 'kurae' | 'weather';
  costWeather: Weather[] | null;
  effect: string;
}
export interface PokemonCard {
  id: string;
  seriesId: string;
  level: 1 | 2 | 3;
  type: PokemonType;
  nameZh: string;
  nameJa: string;
  hpBasic: number | null;
  hpExpert: number;
  ability: { nameZh: string; anyTurn: boolean; effect: string };
  moves: Move[];
  notes: string[];
  /** 圖片路徑（相對於網站根目錄），沒有圖為 null */
  image: string | null;
}
export interface Strategy {
  summary: string;
  fit: Record<RoleId, { stars: number; reason: string }>;
  tips: string[];
  expertNote: string | null;
  vsEnemy: string[];
  withAlly: string[];
}
export interface PlayCard {
  id: string;
  type: PlayKind;
  nameZh: string[];
  nameJa: string[];
  count: number;
  weather: Partial<Record<Weather, number>>;
  effect: string;
  parts: { nameZh: string; effect: string }[];
  notes: string;
  /** 圖片路徑；二合一道具卡有兩張 */
  images: string[];
}
export interface OcrEntry {
  text: string;
  kind: 'pokemon' | 'play';
  cardIds: string[];
  needsLevelPick: boolean;
}

export const TYPES = pokemonData.types as Record<PokemonType, { zh: string; ja: string }>;
export const TYPE_ORDER: PokemonType[] = ['attack', 'defense', 'balance', 'disrupt', 'support'];
export const POKEMON = pokemonData.cards as PokemonCard[];
export const STRATEGY = pokemonData.strategy as Record<string, Strategy>;
export const ROLE_GUIDE = pokemonData.roleGuide as Record<RoleId, string>;
export const MATCHUP_NOTE = pokemonData.matchupNote as string;
export const PLAY = playData.cards as PlayCard[];
export const OCR_INDEX = (ocrData as { entries: OcrEntry[] }).entries;

export const WEATHER_ORDER: Weather[] = ['sunny', 'partly-cloudy', 'rain', 'thunderstorm'];
export const WEATHER_ZH: Record<Weather, string> = {
  sunny: '晴',
  'partly-cloudy': '多雲',
  rain: '雨',
  thunderstorm: '雷雨',
};
export const KIND_ORDER: PlayKind[] = ['basic', 'tool', 'held-item', 'event'];
export const KIND_ZH: Record<PlayKind, string> = {
  basic: '基本',
  tool: '道具',
  'held-item': '攜帶物',
  event: '事件',
};
export const ROLE_ORDER: RoleId[] = ['leader', 'trainer', 'challenger', 'rocket'];
export const ROLE_ZH: Record<RoleId, string> = {
  leader: '道館館主',
  trainer: '道館訓練家',
  challenger: '挑戰者',
  rocket: '火箭隊員',
};

const byId = new Map(POKEMON.map((c) => [c.id, c]));
export const getPokemon = (id: string) => byId.get(id);
export const getPlay = (id: string) => PLAY.find((c) => c.id === id);

export interface Series {
  id: string;
  type: PokemonType;
  cards: PokemonCard[]; // Lv1 → Lv3
}
export const SERIES: Series[] = (() => {
  const map = new Map<string, Series>();
  for (const c of POKEMON) {
    let s = map.get(c.seriesId);
    if (!s) map.set(c.seriesId, (s = { id: c.seriesId, type: c.type, cards: [] }));
    s.cards.push(c);
  }
  for (const s of map.values()) s.cards.sort((a, b) => a.level - b.level);
  return [...map.values()];
})();
export const getSeries = (id: string) => SERIES.find((s) => s.id === id);
/** 系列名稱用 Lv1 的中文名，例如「妙蛙種子系列」 */
export const seriesLabel = (s: Series) => `${s.cards[0].nameZh}系列`;
/** 總覽與推薦用 Lv3 名稱 */
export const seriesTop = (s: Series) => s.cards[s.cards.length - 1];

/** 搜尋用：平假名轉片假名、去空白、轉小寫，讓「ぴかちゅう」也找得到「ピカチュウ」 */
export function normalize(text: string): string {
  return text
    .replace(/[ぁ-ゖ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60))
    .replace(/\s+/g, '')
    .toLowerCase();
}
export function matches(query: string, ...fields: string[]): boolean {
  const q = normalize(query);
  if (!q) return true;
  return fields.some((f) => normalize(f).includes(q));
}

export function hpFor(card: PokemonCard, expert: boolean): number | null {
  return expert ? card.hpExpert : card.hpBasic;
}
