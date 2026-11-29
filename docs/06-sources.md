# 06 資料來源

## 我們自己的資料

| 資料 | 位置 | 說明 |
|---|---|---|
| 卡片文字翻譯（唯一資料來源） | https://docs.google.com/spreadsheets/d/1CCxd6KEWIvUwJMa4gDEVY_TIztPdVyHx2CsVR_BBL4Q/edit | 分頁「工作表1」＝寶可夢卡；「玩家卡翻譯」＝玩家卡。修改後匯出 TSV 到 `data/source/` 並重新 build |
| 中文規則書 | https://claude.ai/artifact/GF6q7emhnXBb7tUV6N1rw7 | Claude 文件，內容已整理進 `docs/03-game-rules.md` |
| 說明書與手邊指南照片 | `reference/rulebook/` | 01～02 基本規則、03～04 玄人規則、05～06 手邊指南、07～10 簡易指南（含卡片一覽、角色攻略） |
| 卡片照片 | `reference/cards/` | 事件卡、攜帶物、道具全種類；寶可夢卡僅火爆猴 Lv3、吉利蛋 Lv1 |

## 官方與外部資料

- 官網：https://www.pokemon.co.jp/ex/omaroke/
- 官方 FAQ（PDF）：https://www.pokemon.co.jp/ex/omaroke/assets/pdf/faq.pdf
- 寶可夢中心線上商店：https://www.pokemoncenter-online.com/4521329464619.html
- 官方玩法影片：https://www.youtube.com/watch?v=KcMu879xtBw
- 試玩報導：Famitsu https://www.famitsu.com/article/202610/89944 、4Gamer https://www.4gamer.net/games/024/G102471/20261007003/ 、inside-games https://www.inside-games.jp/article/2026/10/15/189281.html
- 官方繁中譯名查詢：神奇寶貝百科 道具列表 https://wiki.52poke.com/zh-hant/%E9%81%93%E5%85%B7%E5%88%97%E8%A1%A8

## 版權注意

卡圖、說明書、卡片文字的著作權屬株式會社ポケモン。網站會公開，因此：
- 不放任何官方圖片與商標；`reference/` 只供開發參考，不提交到公開 repo、不部署。
- `img/` 目前是設計用的暫用圖（官方插圖、道具圖示，取自 Bulbagarden Archives、52poke 等粉絲百科）。粉絲百科本身也是以「合理使用」為由使用這些圖，沒有轉授權。2026-11-29 Ryan 決定先部署縮小版（`public/img/`），原圖不提交，日後建議替換。細節見 `img/CREDITS.md`。
- 卡片效果的中文翻譯屬衍生作品，粉絲翻譯通常被容忍但沒有法律保證；網站維持非商業、附免責聲明、接到通知立即下架。
