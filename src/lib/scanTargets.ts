import { OCR_INDEX, type OcrEntry } from './data';
import type { MatchTarget } from './ocrMatch';

/* 掃描用的比對目標：寶可夢卡一個卡名一個目標（同名多等級交給結果抽屜選）；
 * 玩家卡一張卡一個目標，二合一卡帶兩個名稱。 */
export interface ScanTarget extends MatchTarget { entry: OcrEntry }

export const SCAN_TARGETS: ScanTarget[] = (() => {
  const out: ScanTarget[] = [];
  const play = new Map<string, string[]>();
  for (const e of OCR_INDEX) {
    if (e.kind === 'pokemon') out.push({ names: [e.text], entry: e });
    else for (const id of e.cardIds) play.set(id, [...(play.get(id) ?? []), e.text]);
  }
  for (const [id, names] of play) {
    out.push({ names, entry: { text: names.join('｜'), kind: 'play', cardIds: [id], needsLevelPick: false } });
  }
  return out;
})();

export const SCAN_NAMES = OCR_INDEX.map((e) => e.text);
