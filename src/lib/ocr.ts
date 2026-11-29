/* 鏡頭畫面 → 卡名辨識。全部在瀏覽器本機執行（Tesseract.js 跑在 Web Worker），畫面不上傳、不儲存。
 * Tesseract 的 worker、wasm 核心與日文語言檔都由本站提供（vite.config.ts 的 tesseractAssets），不依賴外部 CDN。
 * 規格：docs/02-scan-feature-spec.md §3。
 *
 * 每次辨識讀兩種版本，合併比對結果：
 *  A. 找出取景框裡的「卡名橫幅」那幾列（寶可夢卡是深色橫幅白字），只裁那一條、反相成黑字白底，用單行模式讀。
 *  B. 整個取景框的灰階圖（拉高對比），用零散文字模式讀。玩家卡（淺底黑字）或橫幅沒對準時靠這個。
 * 之前用整框 Otsu 二值化：框裡同時有淺色卡面與特性文字時，深色橫幅上的白字會整個被抹掉。 */
import type { Worker } from 'tesseract.js';
import { charWhitelist, mergeRanks, pickBest, rankMatches, MIN_SCORE, type Scored } from './ocrMatch';
import { SCAN_NAMES, SCAN_TARGETS, type ScanTarget } from './scanTargets';

const asset = (p: string) => new URL(`${import.meta.env.BASE_URL}tesseract/${p}`, location.href).href;

let PSM_LINE = '7', PSM_SPARSE = '11';
const NAME_CHARS = charWhitelist(SCAN_NAMES);
const LEVEL_CHARS = 'LlIv.123';

export async function createOcr(): Promise<Worker> {
  const { createWorker, PSM } = await import('tesseract.js');
  PSM_LINE = PSM.SINGLE_LINE; PSM_SPARSE = PSM.SPARSE_TEXT;
  const worker = await createWorker('jpn', 1, {
    workerPath: asset('worker.min.js'),
    corePath: asset(''),
    langPath: asset(''),
    gzip: true,
  });
  await worker.setParameters({ tessedit_char_whitelist: NAME_CHARS });
  return worker;
}

const OUT_H = 120; // 取景框放大到約這個高度（Tesseract 對太小的字很差）
const BAND_H = 64; // 橫幅單行圖的高度

/** 從 <video>（object-fit: cover）擷取取景框範圍，畫成灰階並拉高對比。回傳灰階陣列與尺寸。 */
function grabGray(video: HTMLVideoElement, frame: HTMLElement, canvas: HTMLCanvasElement) {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return null;
  const vr = video.getBoundingClientRect(), fr = frame.getBoundingClientRect();
  const scale = Math.max(vr.width / vw, vr.height / vh);
  const ox = (vr.width - vw * scale) / 2, oy = (vr.height - vh * scale) / 2;
  const padY = fr.height * 0.05;
  const sx = Math.max(0, (fr.left - vr.left - ox) / scale);
  const sy = Math.max(0, (fr.top - padY - vr.top - oy) / scale);
  const sw = Math.min(vw - sx, fr.width / scale);
  const sh = Math.min(vh - sy, (fr.height + padY * 2) / scale);
  if (sw < 8 || sh < 8) return null;

  const h = OUT_H, w = Math.round((sw / sh) * h);
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  const g = new Uint8ClampedArray(w * h);
  for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000;
  stretch(g);
  return { g, w, h, ctx };
}

/** 對比拉伸：最暗 2% → 0、最亮 2% → 255 */
function stretch(g: Uint8ClampedArray) {
  const hist = new Array<number>(256).fill(0);
  for (const v of g) hist[v]++;
  const cut = g.length * 0.02;
  let lo = 0, hi = 255, acc = 0;
  for (; lo < 255; lo++) { acc += hist[lo]; if (acc > cut) break; }
  acc = 0;
  for (; hi > 0; hi--) { acc += hist[hi]; if (acc > cut) break; }
  if (hi - lo < 16) return;
  for (let i = 0; i < g.length; i++) g[i] = ((g[i] - lo) * 255) / (hi - lo);
}

function otsu(g: Uint8ClampedArray): number {
  const hist = new Array<number>(256).fill(0);
  for (const v of g) hist[v]++;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sumB = 0, wB = 0, best = 0, thr = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue;
    const wF = g.length - wB; if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB, mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) ** 2;
    if (between > best) { best = between; thr = t; }
  }
  return thr;
}

/** 找出最長的一段「深色列」（卡名橫幅），沒有明顯的深色帶就回傳 null */
function findBand(g: Uint8ClampedArray, w: number, h: number): [number, number] | null {
  const rows = new Array<number>(h);
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let x = 0; x < w; x++) s += g[y * w + x];
    rows[y] = s / w;
  }
  const sorted = [...rows].sort((a, b) => a - b);
  const min = sorted[0], med = sorted[h >> 1];
  if (med - min < 40) return null; // 整框差不多亮或差不多暗：沒有橫幅
  const lim = (min + med) / 2;
  let best: [number, number] | null = null, start = -1;
  for (let y = 0; y <= h; y++) {
    const dark = y < h && rows[y] < lim;
    if (dark && start < 0) start = y;
    if (!dark && start >= 0) {
      if (!best || y - start > best[1] - best[0]) best = [start, y];
      start = -1;
    }
  }
  if (!best || best[1] - best[0] < h * 0.15) return null;
  return best;
}

/** 橫幅那幾列 → 反相成黑字白底的二值圖，畫到 out */
function drawBand(g: Uint8ClampedArray, w: number, [y0, y1]: [number, number], out: HTMLCanvasElement): boolean {
  const bh = y1 - y0;
  const band = new Uint8ClampedArray(w * bh);
  for (let i = 0; i < band.length; i++) band[i] = 255 - g[y0 * w + i];
  stretch(band);
  const thr = otsu(band);
  const src = document.createElement('canvas');
  src.width = w; src.height = bh;
  const sctx = src.getContext('2d');
  if (!sctx) return false;
  const img = sctx.createImageData(w, bh);
  for (let i = 0; i < band.length; i++) {
    const v = band[i] > thr ? 255 : 0;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  sctx.putImageData(img, 0, 0);
  const ow = Math.round((w / bh) * BAND_H) + 16;
  out.width = ow; out.height = BAND_H + 16;
  const octx = out.getContext('2d');
  if (!octx) return false;
  octx.fillStyle = '#fff';
  octx.fillRect(0, 0, ow, out.height);
  octx.drawImage(src, 8, 8, ow - 16, BAND_H);
  return true;
}

const debug = (() => { try { return localStorage.getItem('omk-scan-debug') === '1'; } catch { return false; } })();

export interface ScanResult {
  /** 夠確定的結果；不夠確定時為 null */
  best: ScanTarget | null;
  /** 分數夠高的前幾名，不確定時讓使用者自己點 */
  candidates: ScanTarget[];
  /** 卡名橫幅右側讀到的等級（1～3）；讀不到為 null */
  level: number | null;
}

/** 卡名橫幅右邊約 1/3 是「Lv.2」：只裁那一段、只允許 Lv 與數字，單行讀 */
async function readLevel(worker: Worker, bandCanvas: HTMLCanvasElement, out: HTMLCanvasElement): Promise<number | null> {
  const w = bandCanvas.width, h = bandCanvas.height;
  const x0 = Math.round(w * 0.62);
  out.width = w - x0 + 16; out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, out.width, h);
  ctx.drawImage(bandCanvas, x0, 0, w - x0, h, 0, 0, w - x0, h);
  await worker.setParameters({ tessedit_pageseg_mode: PSM_LINE as never, tessedit_char_whitelist: LEVEL_CHARS });
  try {
    const { data } = await worker.recognize(out);
    const t = data.text.replace(/\s+/g, '');
    if (debug) console.info('[scan] Lv text', t);
    // 「Lv.」後面的數字；1 常被讀成 l 或 I
    const m = t.match(/[LI]v?\.?([123lI])\.?$/) ?? t.match(/([123])\D*$/);
    return m ? Number(m[1].replace(/[lI]/, '1')) : null;
  } finally {
    await worker.setParameters({ tessedit_char_whitelist: NAME_CHARS });
  }
}


/** 擷取一張畫面並辨識。canvases 由呼叫端重複使用，避免每次都建新的。 */
export async function scanFrame(
  worker: Worker,
  video: HTMLVideoElement,
  frame: HTMLElement,
  canvases: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement],
): Promise<ScanResult | null> {
  const [full, bandCanvas, levelCanvas] = canvases;
  const grab = grabGray(video, frame, full);
  if (!grab) return null;
  const { g, w, h, ctx } = grab;

  const ranks: Scored<ScanTarget>[][] = [];
  const texts: string[] = [];

  // A. 橫幅單行
  const band = findBand(g, w, h);
  const hasBand = !!band && drawBand(g, w, band, bandCanvas);
  if (hasBand) {
    await worker.setParameters({ tessedit_pageseg_mode: PSM_LINE as never });
    const { data } = await worker.recognize(bandCanvas);
    texts.push(data.text);
    ranks.push(rankMatches(data.text, SCAN_TARGETS));
  }

  // 已經有完全相符的結果就不用讀第二次
  if ((ranks[0]?.[0]?.score ?? 0) < 1) {
    // B. 整框灰階、零散文字
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < g.length; i++) {
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = g[i];
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    await worker.setParameters({ tessedit_pageseg_mode: PSM_SPARSE as never });
    const { data } = await worker.recognize(full);
    texts.push(data.text);
    ranks.push(rankMatches(data.text, SCAN_TARGETS));
  }

  const merged = mergeRanks(ranks);
  const best = pickBest(merged)?.target ?? null;
  const candidates = merged.filter((s) => s.score >= MIN_SCORE).slice(0, 3).map((s) => s.target);
  // 同名卡有好幾個等級時才讀等級（玩家卡、只有一個等級的寶可夢不用）
  const level = best?.entry.needsLevelPick && hasBand ? await readLevel(worker, bandCanvas, levelCanvas).catch(() => null) : null;
  if (debug) console.info('[scan]', texts.map((t) => t.replace(/\s+/g, ' ')), merged.slice(0, 3).map((s) => `${s.target.names[0]} ${s.score.toFixed(2)}`), 'Lv', level);
  return { best, candidates, level };
}
