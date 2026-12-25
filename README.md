# おまロケ 中文指引（非官方）

寶可夢桌遊《お前、もしかしてロケット団？》（おまロケ）只有日文版。這是一個**繁體中文的遊戲指引網站**，讓看不懂日文的玩家在牌桌上用手機就能查規則、跟著流程玩，還能用鏡頭對準卡片直接看中文效果。

**👉 網站：<https://hd1313169.github.io/teamRocket/>**

> 本站為**非官方**粉絲製作，與株式会社ポケモン、任天堂、Creatures、GAME FREAK 無關，也未獲其授權或認可。詳見下方〈版權說明〉。

<p>
  <img src="docs/screenshots/home.png" width="200" alt="首頁">
  <img src="docs/screenshots/cards.png" width="200" alt="卡片查詢">
  <img src="docs/screenshots/card-detail.png" width="200" alt="寶可夢卡詳情">
  <img src="docs/screenshots/scan-result.png" width="200" alt="掃描辨識結果">
  <img src="docs/screenshots/turn.png" width="200" alt="回合流程">
</p>

## 功能

- **掃描卡片**：手機鏡頭對準卡片，辨識日文卡名後直接顯示中文效果；同名卡會讀卡上的等級（Lv）。辨識全部在手機上完成，不上傳畫面。
- **卡片查詢**：90 張寶可夢卡、28 種玩家卡，可依類型、卡種、天氣篩選，中日文卡名都能搜尋。
- **遊戲設置**：選人數與規則，一步一步完成開局。
- **回合流程**：準備、抽牌、行動、棄牌、結束，一次看一個階段。
- **規則說明**：基本規則與玄人規則、異常狀態、勝利條件，附官方 FAQ 與自訂裁定（兩者分開標示）。
- **攻略**：四種角色的玩法，以及 30 個寶可夢系列的建議玩法與角色契合度。
- **為牌桌設計**：手機優先、單手操作、夜間配色；不需要帳號，也不需要安裝。

## 版權說明

- 本站為**非官方粉絲製作**的遊戲輔助網站，**非商業**：不放廣告、不收費。
- 《お前、もしかしてロケット団？》、寶可夢角色、名稱、圖像及相關商標，權利均屬株式会社ポケモン及各權利人所有。
- 網站中的寶可夢、道具與事件圖片僅使用縮小版，用來幫助玩家對照實體卡；不使用卡面掃描、說明書照片或商品圖。首頁以官方標題 Logo 標示兩款遊戲。
- 規則與卡片效果的中文是玩家自行整理翻譯，**請以官方日文卡面與說明書為準**。官方資訊請見 [官方網站](https://www.pokemon.co.jp/ex/omaroke/)。
- 若權利人認為內容不妥，請透過網站頁尾的聯絡信箱或本 repo 的 Issues 通知，我們會**立即修改或下架**。
- 本 repo 的程式碼為作者自行撰寫；上述官方素材與名稱不在任何授權範圍內，請勿另作他用。

## 隱私說明

- **鏡頭**：只在掃描頁使用，離開就關閉。畫面只在你的手機上辨識卡名（瀏覽器內執行的 [Tesseract.js](https://github.com/naptha/tesseract.js)），**不會上傳、錄影或儲存**。
- **存在手機上的資料**：只有你選的規則（基本／玄人）、ごいた計分紀錄（都存在 localStorage）和辨識用的日文語言檔快取，清除瀏覽器網站資料即可刪除。
- **不蒐集個人資料**：沒有會員、登入、廣告、分析或追蹤工具，也不記錄你查了哪些卡。
- **第三方服務**：網站放在 GitHub Pages，GitHub 可能記錄基本連線資料（例如 IP 位址），請參考 [GitHub 隱私權聲明](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)；字型由 Google Fonts 提供。
- 網站上的完整說明：[隱私說明](https://hd1313169.github.io/teamRocket/#/privacy)

## 技術

- 純前端靜態網站：Vite + React + TypeScript，react-router（HashRouter），樣式用 StyleX，設計 token 在 `design/tokens.css`。
- 掃描：`getUserMedia` 取後鏡頭 → 裁出取景框裡的卡名條 → Tesseract.js（日文）在 Web Worker 辨識 → 與卡名清單模糊比對。辨識引擎與語言檔都由本站提供，不依賴外部 CDN。
- 部署：推到 `main` 後由 GitHub Actions 建置並發布到 GitHub Pages。

## 開發

```bash
npm install
npm run dev      # 本機開發
npm run build    # 產生 dist/
```

- 開發說明（給 Claude Code）：`CLAUDE.md`
- 產品需求：`docs/01-PRD.md`；掃描功能規格：`docs/02-scan-feature-spec.md`；設計系統：`docs/07-design-system.md`
- 卡片資料由 Google 試算表匯出的 TSV 產生，不要直接改 `data/*.json`：
  1. 在試算表修改（連結見 `docs/06-sources.md`）。
  2. 兩個分頁各自「檔案 > 下載 > TSV」，覆蓋 `data/source/pokemon-cards.tsv`、`data/source/play-cards.tsv`。
  3. `python3 tools/build_cards.py`
- 圖片：原圖放 `img/`（不提交），`python tools/resize_images.py` 產生部署用的 `public/img/`。
