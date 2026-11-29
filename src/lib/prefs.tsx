import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

/* 使用者偏好：規則（基本／玄人）與主題。只存偏好，不存任何查詢紀錄（身分隱藏遊戲）。 */

export type Rule = 'basic' | 'expert';
export type Theme = 'light' | 'dark';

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
  theme: Theme;
  toggleTheme: () => void;
}
const Ctx = createContext<Prefs | null>(null);

function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [rule, setRuleState] = useState<Rule>(() => (read('omk-rule') === 'expert' ? 'expert' : 'basic'));
  const [manual, setManual] = useState<Theme | null>(() => {
    const t = read('omk-theme');
    return t === 'light' || t === 'dark' ? t : null;
  });
  const [sys, setSys] = useState<Theme>(systemTheme);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const on = () => setSys(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // 預設跟系統；手動切換後在 <html> 設 data-theme 覆蓋（tokens.css 的規則）
  useEffect(() => {
    if (manual) document.documentElement.dataset.theme = manual;
    else delete document.documentElement.dataset.theme;
    write('omk-theme', manual);
  }, [manual]);

  const theme = manual ?? sys;
  const setRule = useCallback((r: Rule) => { setRuleState(r); write('omk-rule', r); }, []);
  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    // 切回和系統相同時就清掉手動設定，之後繼續跟系統
    setManual(next === sys ? null : next);
  }, [theme, sys]);

  return (
    <Ctx.Provider value={{ rule, setRule, expert: rule === 'expert', theme, toggleTheme }}>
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
