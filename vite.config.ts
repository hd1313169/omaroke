import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';

// base: './' 讓 build 出來的檔案可以放在 GitHub Pages 子路徑或任何靜態主機
// 圖片：public/img/ 是 tools/resize_images.py 從 img/ 原圖縮出來的網頁版，會一起部署
export default defineConfig({
  base: './',
  plugins: [stylex.vite(), react()],
});
