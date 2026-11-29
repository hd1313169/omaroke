/* OCR 讀到的文字 → 卡名清單（ocr-index）模糊比對。純函式，不碰 DOM，方便測試。
 * 規格見 docs/02-scan-feature-spec.md §3.5。 */

/** 比對目標：一張卡（或同名的一組卡）與它印在卡上的名稱。二合一玩家卡有兩個名稱。 */
export interface MatchTarget { names: string[] }

/** 正規化：全形半形統一、平假名轉片假名、長音統一、去掉空白與符號 */
export function normalizeJa(s: string): string {
  return s
    .normalize('NFKC')
    .replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[一ー‐‑–—―−\-ｰ_~〜]/g, 'ー')
    .replace(/[^゠-ヿ一-鿿A-Za-z0-9]/g, '');
}

// OCR 常見的形近字：替換成本較低
const NEAR: string[][] = [
  ['ッ', 'ツ'], ['ャ', 'ヤ'], ['ュ', 'ユ'], ['ョ', 'ヨ'], ['ァ', 'ア'], ['ィ', 'イ'], ['ゥ', 'ウ'], ['ェ', 'エ'], ['ォ', 'オ'],
  ['ニ', '二'], ['カ', '力'], ['ロ', '口'], ['ト', '卜'], ['エ', '工'], ['タ', '夕'], ['ハ', '八'], ['ー', '一'],
  ['ソ', 'ン'], ['シ', 'ツ'], ['ク', 'ケ'], ['ワ', 'ウ'], ['ヘ', 'ペ'], ['ヘ', 'ベ'], ['ハ', 'バ'], ['ハ', 'パ'],
  ['ヒ', 'ビ'], ['ヒ', 'ピ'], ['フ', 'ブ'], ['フ', 'プ'], ['ホ', 'ボ'], ['ホ', 'ポ'], ['カ', 'ガ'], ['キ', 'ギ'],
  ['ク', 'グ'], ['ケ', 'ゲ'], ['コ', 'ゴ'], ['サ', 'ザ'], ['シ', 'ジ'], ['ス', 'ズ'], ['セ', 'ゼ'], ['ソ', 'ゾ'],
  ['タ', 'ダ'], ['チ', 'ヂ'], ['ツ', 'ヅ'], ['テ', 'デ'], ['ト', 'ド'], ['ウ', 'ヴ'],
];
const nearSet = new Set(NEAR.flatMap(([a, b]) => [a + b, b + a]));
const subCost = (a: string, b: string) => (a === b ? 0 : nearSet.has(a + b) ? 0.35 : 1);

/**
 * 卡名 name 和 OCR 文字 ocr 中「最像的一段」之間的編輯距離（semi-global：OCR 前後多出的字不扣分）。
 * 取景框裡常會多讀到 HP、Lv.3 或旁邊的雜訊，所以不要求整串相符。
 */
function bestSubstringDistance(name: string, ocr: string): number {
  const n = name.length, m = ocr.length;
  let prev = new Array<number>(m + 1).fill(0); // 第 0 列全為 0：可從 OCR 任一位置開始
  for (let i = 1; i <= n; i++) {
    const cur = new Array<number>(m + 1);
    cur[0] = i;
    for (let j = 1; j <= m; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + subCost(name[i - 1], ocr[j - 1]));
    }
    prev = cur;
  }
  return Math.min(...prev); // 可在 OCR 任一位置結束
}

export interface Scored<T> { target: T; score: number }

/** 單一名稱的分數（0～1，1 = OCR 文字中有完全相同的一段） */
export function nameScore(name: string, raw: string): number {
  const n = normalizeJa(name), o = normalizeJa(raw);
  if (n.length === 0 || o.length < 2) return 0;
  return Math.max(0, 1 - bestSubstringDistance(n, o) / n.length);
}

/**
 * 依分數排序的候選。目標分數 = 最像的名稱分數，二合一卡另一個名稱也讀到（≥ MIN_SCORE）時再加分，
 * 這樣「プラスパワー｜スピーダー」和「ディフェンダー｜スピーダー」靠另一半名稱分得開。
 * 同分時名稱較長者優先（サンドパン 勝過 サンド）。
 */
export function rankMatches<T extends MatchTarget>(raw: string, targets: readonly T[]): Scored<T>[] {
  return targets
    .map((target) => {
      const scores = target.names.map((n) => nameScore(n, raw)).sort((a, b) => b - a);
      const bonus = scores.slice(1).filter((x) => x >= MIN_SCORE).reduce((a, x) => a + x * 0.2, 0);
      return { target, score: scores[0] + bonus, len: Math.max(...target.names.map((n) => normalizeJa(n).length)) };
    })
    .sort((a, b) => b.score - a.score || b.len - a.len)
    .map(({ target, score }) => ({ target, score }));
}

export const MIN_SCORE = 0.6;
export const MIN_MARGIN = 0.15;

/** 只有第一名夠高、而且明顯贏過第二名時才回傳；否則 null（繼續掃描）。 */
export function bestMatch<T extends MatchTarget>(raw: string, targets: readonly T[]): Scored<T> | null {
  return pickBest(rankMatches(raw, targets));
}

/** 同一張畫面用不同前處理讀了好幾次時：每個目標取最高分，再重新排序 */
export function mergeRanks<T extends MatchTarget>(ranks: Scored<T>[][]): Scored<T>[] {
  const best = new Map<T, number>();
  for (const r of ranks) for (const { target, score } of r) best.set(target, Math.max(best.get(target) ?? 0, score));
  return [...best].map(([target, score]) => ({ target, score }))
    .sort((a, b) => b.score - a.score || longest(b.target) - longest(a.target));
}

/** 已排序的候選 → 確定的第一名或 null */
export function pickBest<T extends MatchTarget>(ranked: Scored<T>[]): Scored<T> | null {
  const [a, b] = ranked;
  if (!a || a.score < MIN_SCORE) return null;
  if (b && a.score - b.score < MIN_MARGIN) {
    // 例外：兩者都完全相符、但第一名較長（OCR 讀到「サンドパン」時，「サンド」也會完全相符）
    const bothExact = a.score >= 0.999 && b.score >= 0.999;
    if (!(bothExact && longest(a.target) > longest(b.target))) return null;
  }
  return a;
}
const longest = (t: MatchTarget) => Math.max(...t.names.map((n) => normalizeJa(n).length));

/** Tesseract 字元白名單：所有卡名用到的字（含平假名原形與正規化後的片假名） */
export function charWhitelist(names: readonly string[]): string {
  const set = new Set<string>();
  for (const n of names) for (const c of n.normalize('NFKC') + normalizeJa(n)) set.add(c);
  return [...set].join('');
}
