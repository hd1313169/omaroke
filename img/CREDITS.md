# img/ 圖片來源與版權說明

> **狀態：暫用圖（placeholder）。** 這個資料夾的圖片都是官方作品。**2026-11-29 Ryan 決定先部署縮小版**：`tools/resize_images.py` 把這裡的圖縮成長邊 240px 以內，輸出到 `public/img/`，那一份會提交、會部署；**這裡的原圖不提交到 repo**（已列入 `.gitignore`）。權利人要求時，刪掉 `public/img/` 重新部署即可，版面會自動退回無圖。之後仍建議換成自製或有授權的圖。

## 1. 權利人

寶可夢角色、插圖、道具圖示與遊戲內圖像的著作權屬：
© Nintendo / Creatures Inc. / GAME FREAK inc.、© Pokémon（株式会社ポケモン）。
「ポケモン」「Pokémon」與寶可夢角色名稱為任天堂的商標。

桌遊《お前、もしかしてロケット団？》的卡面、說明書與商品圖，著作權屬株式会社ポケモン（這些都不在 img/ 裡，原始照片放在 `reference/`，同樣不公開）。

## 2. 各資料夾內容與取得來源

來源是依檔案原名推測的，請補上實際下載網址。

| 資料夾 | 內容 | 張數 | 推測來源 | 原始作品 |
|---|---|---|---|---|
| `goita/` | ごいた的棋子圖（英文名小寫命名），網頁版長邊 480px | 9 | 官網 https://www.pokemon.co.jp/ex/pokemon-goita/assets/img/koma/ （2026-12-25 Ryan 指定） | 官方棋子圖 |
| `pokemon/` | 30 個系列用到的寶可夢 | 61 | Bulbagarden Archives（原檔名格式 `001Bulbasaur.png`） | 官方插圖（杉森建等） |
| `items/` | 道具、攜帶物 | 19 | 神奇寶貝百科 52poke（原檔名 `Dream_○○_Sprite.png`、`Bag_○○_SV_Sprite.png`） | 官方遊戲圖示（Pokémon Dream World、《朱／紫》道具包） |
| `events/` | 事件卡插圖：8 隻寶可夢（胖丁、大蔥鴨、魔牆人偶、急凍鳥、閃電鳥、火焰鳥、超夢、夢幻）、勁敵（青綠）像素圖、樹果像素圖 | 10 | 寶可夢同 `pokemon/`；勁敵、樹果不明 | 官方插圖、官方遊戲像素圖 |
| `misc/` | 大木博士（professor-oak.png）、坂木（giovanni.png，原檔名 `Spr_坂木_FRLG.png`） | 2 | 不明；坂木推測為《火紅／葉綠》角色像素圖 | 官方遊戲像素圖 |

**粉絲百科不是授權來源。** Bulbagarden Archives 自己的說明是：圖庫裡的圖大多是有版權的作品，以美國的「合理使用」為由使用；Bulbapedia 的 CC BY-NC-SA 授權只涵蓋站方自己寫的原創內容，不包含寶可夢圖片。52poke 的情況相同。從這些網站下載的圖，權利仍屬上面第 1 節的權利人，沒有轉授權給我們。

`public/img/misc/omaroke-logo.svg`：おまロケ官方標題 Logo，取自 https://www.pokemon.co.jp/ex/omaroke/assets/img/omaroke.svg （2026-12-25 Ryan 指定，未修改）。
`public/img/misc/goita-logo.png`：ごいた官方 Logo，取自 https://www.pokemon.co.jp/ex/pokemon-goita/assets/img/mv_logo.png （同日指定，只縮到 600px）。

## 3. 命名規則

| 類別 | 規則 | 例子 |
|---|---|---|
| 寶可夢 | `pokemon/<全國圖鑑編號三位數>-<英文名小寫>.png`；♂／♀ 寫成 `-m`／`-f` | `pokemon/032-nidoran-m.png` |
| 道具 | `items/<英文名小寫，以 - 連接>.png`（用英文官方名） | `items/rocky-helmet.png` |
| 事件卡 | `events/<玩家卡 id>.png`（一張卡一張圖，id 同 `play-cards.json`） | `events/moltres-trial.png` |
| 其他 | `misc/<英文描述>.png` | `misc/professor-oak.png` |

卡片和圖片的對應寫在 `data/source/image-map.json`，執行 `python3 tools/build_cards.py` 後會寫進 `pokemon-cards.json` 的 `image`，以及 `play-cards.json` 的 `images`。**替換圖片時只要用同樣的檔名覆蓋，資料不用改。**

## 4. 目前缺的圖

道具圖已齊全（19 張）。打空保險目前是 32×32 的道具包像素圖，風格和其他 Dream World 插圖不同，放大會糊；暫時沿用，替換時一併處理。

事件卡 10 張都有圖。勁敵（64×64）和樹果（40×40）是像素圖，和其他插圖風格不同、放大會糊，暫時沿用。

「くらえ！」「よけて！」目前沒有規劃圖片。

## 5. 上線前檢查清單

- [ ] `pokemon/`、`items/`、`events/`、`misc/` 的每一張都換成自製圖，或換成有明確授權、允許這種用途的圖（記下作者、授權條款與網址，填進第 6 節）。
- [ ] 換圖時覆蓋這裡的同名檔，再跑 `python tools/resize_images.py` 更新 `public/img/`。
- [ ] 確認網站沒有引用 `reference/` 的檔案。
- [ ] 每頁頁尾放免責聲明（見第 7 節）。

## 6. 替換後的圖片授權紀錄

| 檔案 | 作者 | 授權 | 網址 |
|---|---|---|---|
| （替換後填寫） | | | |

## 7. 網站免責聲明（頁尾用）

> 本站為非官方粉絲製作的遊戲輔助網站，與株式会社ポケモン、任天堂、Creatures、GAME FREAK 無關，也未獲其授權或認可。
> 《お前、もしかしてロケット団？》、寶可夢角色、名稱、圖像及相關商標，權利均屬各權利人所有。卡片效果的中文為玩家自行翻譯整理，請以官方日文卡面與說明書為準。
> 本站不以營利為目的，不放廣告、不收費。若權利人認為內容不妥，請來信 ［聯絡信箱］，我們會立即修改或下架。
