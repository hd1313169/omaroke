import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

/* 使用者偏好：規則（基本／玄人）。網站只有夜間模式（2026-11-29 Ryan 決定），沒有主題切換。只存偏好，不存任何查詢紀錄（身分隱藏遊戲）。 */

export type Rule = 'basic' | 'expert';

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string | null) {
  try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch { /* 私密模式等情況忽略 */ }
}

interface Prefs {
  rule: Rule;
  setRule: (r: Rule) => void;
  expert: boolean;
}
const Ctx = createContext<Prefs | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [rule, setRuleState] = useState<Rule>(() => (read('omk-rule') === 'expert' ? 'expert' : 'basic'));
  const setRule = useCallback((r: Rule) => { setRuleState(r); write('omk-rule', r); }, []);

  return (
    <Ctx.Provider value={{ rule, setRule, expert: rule === 'expert' }}>
      {children}
    </Ctx.Provider>
  );
}

export function usePrefs(): Prefs {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePrefs must be used inside PrefsProvider');
  return v;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** 震動回饋（支援的裝置才有） */
export function buzz(ms = 10) {
  try { navigator.vibrate?.(ms); } catch { /* ignore */ }
}
