import type { RoleId } from './data';

/**
 * 選寶可夢助手的暫存：自己的角色與手上的寶可夢系列。
 * 只放在這支手機的 sessionStorage；離開助手（掃描加入手牌除外）就清掉，避免被旁人看到角色。
 */
export interface PickState { role: RoleId | null; hand: string[] }

const KEY = 'omk-pick';
const EMPTY: PickState = { role: null, hand: [] };

export function loadPick(): PickState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const v = JSON.parse(raw) as Partial<PickState>;
    return { role: v.role ?? null, hand: Array.isArray(v.hand) ? v.hand : [] };
  } catch { return EMPTY; }
}
export function savePick(v: PickState) {
  try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 無痕模式等：只放在畫面上 */ }
}
export function clearPick() {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
}

/** 助手 → 掃描 → 助手 之間不清除，其他離開方式都清除 */
export const PICK_PATH = '/omaroke/setup/pick';
export const PICK_SCAN = '/omaroke/scan?pick=1';
export function stillInPickFlow(): boolean {
  const h = window.location.hash;
  return h.startsWith('#' + PICK_PATH) || h.startsWith('#' + PICK_SCAN);
}
