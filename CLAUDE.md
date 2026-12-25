# CLAUDE.md — おまロケ 遊戲指引網頁

給 Claude Code 的專案說明。開始任何工作前先讀這份，再依需要讀 `docs/`。

## 專案是什麼

寶可夢官方桌遊《お前、もしかしてロケット団？》（簡稱おまロケ）只有日文版。這個專案要做一個**繁體中文的遊戲指引網頁**，讓看不懂日文的玩家能在牌桌上用手機查規則、看流程提示，以及**用鏡頭對準卡片自動辨識並顯示中文效果**。

- 使用者：在牌桌上用手機查詢的玩家，多數**沒有 Claude 帳號**，不能依賴任何需要登入的 AI 服務。
- 部署：自己架站（靜態網站，HTTPS，例如 GitHub Pages / Vercel）。
- 語言：介面與內容一律繁體中文（台灣用語），卡名保留日文對照。

## 文件地圖

| 檔案 | 內容 |
|---|---|
| `docs/01-PRD.md` | 產品需求：頁面、功能、使用流程、驗收條件、開發階段 |
| `docs/02-scan-feature-spec.md` | 鏡頭掃描認卡的技術設計（Tesseract.js OCR + 模糊比對） |
| `docs/03-game-rules.md` | 完整中文規則（基本規則、玄人規則、異常狀態、勝利條件） |
| `docs/04-glossary.md` | 用詞規範。**寫任何介面文字或卡片說明前必讀** |
| `docs/05-faq-and-house-rules.md` | 官方 FAQ 裁定、我們的自訂裁定、尚未確認的事項 |
| `docs/06-sources.md` | 資料來源（官網、FAQ PDF、試算表、參考照片） |
| `docs/08-pokemon-strategy.md` | 30 個寶可夢系列的建議玩法與四種角色契合度（由 JSON 自動產生） |
| `docs/07-design-system.md` | 設計系統：參考官網風格的配色、字體、元件；可用／不可用素材清單 |
| `design/tokens.css` | 設計 token（CSS 變數，含夜間模式） |
| `data/README.md` | 卡片 JSON 的資料結構 |
| `reference/` | 說明書、手邊指南、卡片的原始照片（日文） |

## 資料流

```
Google 試算表（唯一資料來源，使用者自己維護）
  └─ 匯出 TSV → data/source/*.tsv
       + data/source/pokemon-series.json（日文卡名、類型）
       + data/source/pokemon-strategy.json（建議玩法、角色契合度）
       └─ python3 tools/build_cards.py
            → data/pokemon-cards.json   （90 張，每個等級一張）
            → data/play-cards.json      （28 種玩家卡）
            → data/ocr-index.json       （日文卡名 → 卡片 id）
            → docs/08-pokemon-strategy.md（建議玩法，方便審稿）
```

- **不要直接手改 `data/*.json`**。要改卡片文字，改試算表或 `data/source/` 再重新 build。
- 試算表連結見 `docs/06-sources.md`。特性欄在試算表是合併儲存格，build 腳本會把特性往下沿用到同系列後面的等級。

## 寫作規範（重要）

1. 用詞照 `docs/04-glossary.md`。例如：訓練家（不是玩家／對手）、戰鬥區／備戰區、「くらえ！」「よけて！」保留日文、天氣說「晴、多雲、雨、雷雨」。
2. 效果說明要讓人一看就懂：照實際操作順序寫，不要逐字直翻日文。
3. 不寫「同上」「同 Lv1」「同○○」這類參照，每個地方都寫出完整內容。
4. 備註欄（FAQ／補充）不要再加「FAQ：」前綴；我們自己判斷的規則要標「自訂裁定：」。
5. 官方說明書、FAQ 都沒寫的事情不要自己編，列進 `docs/05-faq-and-house-rules.md` 的「待確認」。

## 版權原則（已決定，網站會公開）

- **官方圖片只用設計稿提供的那一批**（2026-11-29 Ryan 決定）：寶可夢立繪、道具與事件卡圖、大木博士。對應表是 `data/source/image-map.json`，由 `tools/build_cards.py` 寫進卡片資料的 `image`／`images` 欄位，`src/lib/images.ts` 只負責讀欄位。不另外加卡圖、說明書照片、商品圖、寶可夢商標與 Logo。卡片仍以文字為主，附日文卡名讓玩家對照實體卡。
- `reference/` 只供開發參考，**不可提交到公開 repo、不可部署**（已列入 `.gitignore`）。
- **圖片部署方式（2026-11-29 Ryan 決定先部署）：** 原圖放在根目錄 `img/pokemon/`、`img/items/`、`img/events/`、`img/misc/`，**原圖不提交**（已列入 `.gitignore`）。部署用的是 `python tools/resize_images.py` 縮出來的 `public/img/`（長邊 ≤240px），這份會提交、會部署；換圖後要重跑這個指令。權利人要求時，刪掉 `public/img/` 重新部署，版面會自動退回無圖。來源與命名規則見 `img/CREDITS.md`。
- 程式一律透過資料裡的 `image`／`images` 欄位取圖，不要寫死檔名；值為 `null` 時顯示文字或類型色塊。
- 例外：選遊戲首頁的兩張卡片使用官方標題 Logo（`public/img/misc/omaroke-logo.svg`、`goita-logo.png`，2026-12-25 Ryan 決定）。
- 非商業：不放廣告、不收費。
- 每頁頁尾放免責聲明：非官方粉絲製作、版權屬株式會社ポケモン、附聯絡方式、接到通知立即下架。
- 規則用自己的話整理，不逐字翻譯說明書。
- 鏡頭畫面只在本機處理，不上傳、不儲存。

## 技術方向（已決定）

- 純前端靜態網站，不需要後端。
- 鏡頭即時辨識：`getUserMedia` 取後鏡頭 + Tesseract.js（日文）在 Web Worker 中辨識卡名 → 與 `ocr-index.json` 模糊比對。
- 一定要有**手動查卡**作為備案（篩選、搜尋）。
- 手機優先（直式畫面、單手操作），iOS Safari 與 Android Chrome 都要能用。
- 前端：Vite + React + TypeScript，路由用 react-router 的 HashRouter（2026-11-29 決定）。
- 樣式：StyleX（`@stylexjs/unplugin`）寫元件樣式；顏色、字級、動態等一律引用 `design/tokens.css` 的 CSS 變數（tokens.css 仍是唯一 token 來源，不用 defineVars）。
- 開發：`npm install` → `npm run dev`；`npm run build` 產生 `dist/`。原始碼在 `src/`（`ui/` 共用元件、`pages/` 各頁、`lib/` 資料與偏好）。
- 掃描辨識（2026-11-29 接上）：`src/lib/ocr.ts`（裁切取景框、二值化、Tesseract.js）、`src/lib/ocrMatch.ts`（正規化與模糊比對，純函式）、`src/lib/scanTargets.ts`（比對目標）。Tesseract 的 worker、wasm 與日文語言檔由 `vite.config.ts` 從 node_modules 提供／複製到 `dist/tesseract/`，不依賴外部 CDN。預覽狀態用 `#/scan?demo=result` 或 `?demo=fail`。

## 尚未完成的資料（TODO）

- OCR 只用 `reference/cards/` 的照片做過模擬測試（見 `docs/02-scan-feature-spec.md` §4.1），還要在手機上實拍驗證。
