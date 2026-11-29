/// <reference types="node" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// 掃描用的 Tesseract.js 檔案（worker、wasm 核心、日文語言檔）由本站提供，不依賴外部 CDN。
// 開發時從 node_modules 直接回應 /tesseract/*；build 時複製進 dist/tesseract/。
const require = createRequire(import.meta.url);
const pkgDir = (name: string) => dirname(require.resolve(`${name}/package.json`));
const TESSERACT_FILES: Record<string, string> = {
  'worker.min.js': join(pkgDir('tesseract.js'), 'dist/worker.min.js'),
  'tesseract-core-lstm.wasm.js': join(pkgDir('tesseract.js-core'), 'tesseract-core-lstm.wasm.js'),
  'tesseract-core-simd-lstm.wasm.js': join(pkgDir('tesseract.js-core'), 'tesseract-core-simd-lstm.wasm.js'),
  'jpn.traineddata.gz': join(pkgDir('@tesseract.js-data/jpn'), '4.0.0_best_int/jpn.traineddata.gz'),
};

function tesseractAssets(): Plugin {
  return {
    name: 'omk-tesseract-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = req.url?.match(/\/tesseract\/([^?]+)/);
        const file = m && TESSERACT_FILES[m[1]];
        if (!file) return next();
        res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      for (const [name, file] of Object.entries(TESSERACT_FILES)) {
        this.emitFile({ type: 'asset', fileName: `tesseract/${name}`, source: readFileSync(file) });
      }
    },
  };
}

// base: './' 讓 build 出來的檔案可以放在 GitHub Pages 子路徑或任何靜態主機
// 圖片：public/img/ 是 tools/resize_images.py 從 img/ 原圖縮出來的網頁版，會一起部署
export default defineConfig({
  base: './',
  plugins: [stylex.vite(), react(), tesseractAssets()],
});
