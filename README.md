# teamRocket — おまロケ 遊戲指引網頁

《お前、もしかしてロケット団？》的繁體中文遊戲指引網頁：遊戲設置、回合流程提示、規則說明、卡片效果查詢，以及用手機鏡頭掃描日文卡片自動顯示中文效果。

- 開發說明（給 Claude Code）：`CLAUDE.md`
- 產品需求：`docs/01-PRD.md`
- 掃描功能規格：`docs/02-scan-feature-spec.md`

## 目錄

```
CLAUDE.md                 Claude Code 專案說明
docs/                     需求、規格、規則、用詞規範、FAQ、來源
data/                     卡片 JSON（由 tools/build_cards.py 產生）
  source/                 試算表匯出的 TSV、系列資料
tools/build_cards.py      TSV → JSON
reference/                說明書與卡片原始照片
```

## 更新卡片資料

1. 在 Google 試算表修改（連結見 `docs/06-sources.md`）。
2. 兩個分頁各自「檔案 > 下載 > TSV」，覆蓋 `data/source/pokemon-cards.tsv`、`data/source/play-cards.tsv`。
3. `python3 tools/build_cards.py`
