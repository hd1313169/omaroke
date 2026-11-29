/* 卡片圖片。路徑來自資料檔：寶可夢卡的 image、玩家卡的 images，
 * 由 tools/build_cards.py 依 data/source/image-map.json 產生（例如 "img/pokemon/001-bulbasaur.png"）。
 * 實際提供的是 public/img/：tools/resize_images.py 從根目錄 img/ 原圖縮出來的網頁版，會提交、會部署。
 * 原圖 img/ 不進 repo（見 img/CREDITS.md）。權利人要求時，刪掉 public/img/ 即可，版面會自動退回無圖。 */
import { getPlay, getPokemon } from './data';

export interface Art { src: string; pixel: boolean }

const base = import.meta.env.BASE_URL;

// 小尺寸的遊戲圖示／像素圖要用 pixelated 放大；插圖（寶可夢、金珠、事件插圖）用一般縮放
const SMOOTH = new Set(['img/items/nugget.png']);
export const isPixel = (p: string) =>
  !SMOOTH.has(p) && (p.startsWith('img/items/') || p.startsWith('img/misc/') ||
    p === 'img/events/rival-challenge.png' || p === 'img/events/berry-harvest.png');

const toArt = (p: string): Art => ({ src: base + p, pixel: isPixel(p) });

export function pokemonArt(cardId: string): Art | undefined {
  const p = getPokemon(cardId)?.image;
  return p ? toArt(p) : undefined;
}

export function playArt(cardId: string): Art[] {
  return (getPlay(cardId)?.images ?? []).map(toArt);
}

export const OAK: Art = toArt('img/misc/professor-oak.png');
export const GIOVANNI: Art = toArt('img/misc/giovanni.png'); // 小技巧的對話框（2026-11-29 Ryan 指定）
