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

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [rule, setRuleState] = useState<Rule>(() => (read('omk-rule') === 'expert' ? 'expert' : 'basic'));
  // 預設夜間（2026-11-29 Ryan 決定）；手動切換後記在 localStorage
  const [theme, setTheme] = useState<Theme>(() => (read('omk-theme') === 'light' ? 'light' : 'dark'));

  // 在 <html> 設 data-theme（tokens.css 的規則）；index.html 也會在載入前先設好，避免閃爍
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    write('omk-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#000000' : '#fff100');
  }, [theme]);

  const setRule = useCallback((r: Rule) => { setRuleState(r); write('omk-rule', r); }, []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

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
