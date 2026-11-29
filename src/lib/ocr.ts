/* 鏡頭畫面 → 卡名辨識。全部在瀏覽器本機執行（Tesseract.js 跑在 Web Worker），畫面不上傳、不儲存。
 * Tesseract 的 worker、wasm 核心與日文語言檔都由本站提供（vite.config.ts 的 tesseractAssets），不依賴外部 CDN。
 * 規格：docs/02-scan-feature-spec.md §3。 */
import type { Worker } from 'tesseract.js';
import { bestMatch, charWhitelist } from './ocrMatch';
import { SCAN_NAMES, SCAN_TARGETS, type ScanTarget } from './scanTargets';

const asset = (p: string) => new URL(`${import.meta.env.BASE_URL}tesseract/${p}`, location.href).href;

export async function createOcr(): Promise<Worker> {
  const { createWorker, PSM } = await import('tesseract.js');
  const worker = await createWorker('jpn', 1, {
    workerPath: asset('worker.min.js'),
    corePath: asset(''),
    langPath: asset(''),
    gzip: true,
  });
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.SINGLE_LINE,
    tessedit_char_whitelist: charWhitelist(SCAN_NAMES),
  });
  return worker;
}

const OUT_H = 96; // Tesseract 對太小的字很差，裁切後放大到約 96px 高

/**
 * 從 <video>（object-fit: cover）擷取取景框範圍，轉成黑字白底的二值圖。
 * 卡名有兩種：寶可夢卡是深色橫幅白字，玩家卡是淺灰底黑字，所以用 Otsu 二值化後把多數色（背景）統一成白色。
 */
export function captureFrame(video: HTMLVideoElement, frame: HTMLElement, canvas: HTMLCanvasElement): boolean {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return false;
  const vr = video.getBoundingClientRect(), fr = frame.getBoundingClientRect();
  const scale = Math.max(vr.width / vw, vr.height / vh);
  const ox = (vr.width - vw * scale) / 2, oy = (vr.height - vh * scale) / 2;
  const padY = fr.height * 0.15; // 上下多留一點，卡名沒完全對準也讀得到
  const sx = Math.max(0, (fr.left - vr.left - ox) / scale);
  const sy = Math.max(0, (fr.top - padY - vr.top - oy) / scale);
  const sw = Math.min(vw - sx, fr.width / scale);
  const sh = Math.min(vh - sy, (fr.height + padY * 2) / scale);
  if (sw < 8 || sh < 8) return false;

  const h = OUT_H, w = Math.round((sw / sh) * h);
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  binarize(img.data);
  ctx.putImageData(img, 0, 0);
  return true;
}

function binarize(d: Uint8ClampedArray) {
  const n = d.length / 4;
  const g = new Uint8Array(n);
  const hist = new Array<number>(256).fill(0);
  for (let i = 0; i < n; i++) {
    const v = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000;
    g[i] = v; hist[g[i]]++;
  }
  // Otsu 門檻
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sumB = 0, wB = 0, best = 0, thr = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue;
    const wF = n - wB; if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB, mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) ** 2;
    if (between > best) { best = between; thr = t; }
  }
  let light = 0;
  for (let i = 0; i < n; i++) if (g[i] > thr) light++;
  const invert = light < n / 2; // 亮的是少數 → 亮的是字（深色橫幅白字），反相成黑字白底
  for (let i = 0; i < n; i++) {
    const on = g[i] > thr !== invert ? 255 : 0;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = on;
    d[i * 4 + 3] = 255;
  }
}

/** 辨識一張已處理的畫面；比對不到或不夠確定時回傳 null */
export async function recognize(worker: Worker, canvas: HTMLCanvasElement): Promise<ScanTarget | null> {
  const { data } = await worker.recognize(canvas);
  return bestMatch(data.text, SCAN_TARGETS)?.target ?? null;
}
