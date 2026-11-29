/* 有兩種以上效果或用法的文字，每一種各自一段（2026-11-29 Ryan 決定）。
 * 只改顯示方式，資料文字不變。 */

/** 效果：在「【名稱】」「① ②」「1) 2)」前分段 */
export function effectParas(text: string): string[] {
  return text.split(/\s*(?=【|[①-⑨]|(?<=^|[\s：。])\d\)\s)/).map((s) => s.trim()).filter(Boolean);
}

/** 補充：以句為單位；句子以某一半的名稱（例「速度強化：」「萬靈藥」）或「2)」開頭時另起一段 */
export function noteParas(sentences: string[], names: readonly string[]): string[] {
  const out: string[] = [];
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    const starts = names.some((n) => s.startsWith(n)) || /^([①-⑨]|\d\))/.test(s);
    if (starts || !out.length) out.push(s);
    else out[out.length - 1] += s;
  }
  return out;
}
