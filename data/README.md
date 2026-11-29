# data/ 資料結構

由 `tools/build_cards.py` 從 `data/source/` 產生，**不要手改 JSON**。

## pokemon-cards.json

```jsonc
{
  "types": { "attack": { "zh": "攻擊型", "ja": "アタック型" }, ... },
  "cards": [
    {
      "id": "psyduck-lv3",          // {seriesId}-lv{level}
      "seriesId": "psyduck",
      "level": 3,
      "type": "disrupt",            // attack | defense | balance | disrupt | support
      "nameZh": "哥達鴨",
      "nameJa": "ゴルダック",        // 卡面印的日文名（OCR 比對用）
      "hpBasic": 8,                 // 綠色愛心（基本規則）；只有 Lv3 卡有，Lv1/Lv2 為 null
      "hpExpert": 4,                // 紅色愛心（玄人規則）
      "ability": {
        "nameZh": "悠游自如",
        "anyTurn": false,           // true = 對手回合也能用
        "effect": "…"
      },
      "moves": [
        {
          "nameZh": "定身法",
          "damage": null,           // 沒有傷害的招式為 null
          "cost": "weather",        // kurae = 打「くらえ！」；weather = 打天氣牌
          "costWeather": ["thunderstorm", "rain"],
          "effect": "…"
        }
      ],
      "notes": ["…"]                // 備註（FAQ 裁定／補充／自訂裁定）
    }
  ]
}
```

- `cost` 是從效果文字推出來的：效果以「打出○○的牌發動」開頭的視為天氣招式，其餘視為「くらえ！」招式。
- 天氣 id：`sunny`（晴）、`partly-cloudy`（多雲）、`rain`（雨）、`thunderstorm`（雷雨）。

另外有兩個系列層級的欄位（來源 `data/source/pokemon-strategy.json`）：

```jsonc
{
  "roleGuide": { "leader": "…", "trainer": "…", "challenger": "…", "rocket": "…" },
  "strategy": {
    "psyduck": {
      "summary": "控制干擾型。…",
      "fit": { "leader": { "stars": 2, "reason": "…" }, "trainer": {…}, "challenger": {…}, "rocket": {…} },
      "tips": ["…"],
      "expertNote": "Lv2 就有定身法…",  // 可為 null
      "vsEnemy": ["…"],                // 敵方有這隻時怎麼應對
      "withAlly": ["…"]                // 盟友有這隻時怎麼配合
    }
  }
}
```

## play-cards.json

```jsonc
{
  "cards": [
    {
      "id": "potion-full-heal",
      "type": "tool",               // basic | tool | held-item | event
      "nameZh": ["傷藥", "萬靈藥"],  // 二合一卡有 2 個名稱
      "nameJa": ["キズぐすり", "なんでもなおし"],
      "count": 8,
      "weather": { "sunny": 2, "partly-cloudy": 6 },
      "effect": "…",                // 完整效果文字
      "parts": [                    // 二合一卡拆開的效果；單一效果為 []
        { "nameZh": "傷藥", "effect": "…" },
        { "nameZh": "萬靈藥", "effect": "…" }
      ],
      "notes": "…"
    }
  ]
}
```

## ocr-index.json

```jsonc
{
  "entries": [
    { "text": "ピカチュウ", "kind": "pokemon", "cardIds": ["pikachu-lv1", "pikachu-lv2"], "needsLevelPick": true },
    { "text": "なんでもなおし", "kind": "play", "cardIds": ["potion-full-heal"], "needsLevelPick": false }
  ]
}
```

## source/

| 檔案 | 說明 |
|---|---|
| `pokemon-cards.tsv` | 試算表「工作表1」匯出。依欄位名稱讀取（寶可夢、Lv、HP-基本、HP-專家／HP-玄人、特性名稱…），欄位順序可調整。合併儲存格匯出後只有第一列有值 |
| `pokemon-strategy.json` | 建議玩法與角色契合度（手動維護） |
| `play-cards.tsv` | 試算表「玩家卡翻譯」匯出 |
| `pokemon-series.json` | 30 系列的日文卡名與類型（手動維護） |

## 圖片（暫用）

`data/source/image-map.json` 記錄卡片和圖檔的對應，建置後：
- `pokemon-cards.json` 每張卡多一個 `image`（例：`"img/pokemon/026-raichu.png"`）。
- `play-cards.json` 每張卡多一個 `images` 陣列，二合一卡有 2 個；事件卡有 1 張（`img/events/<id>.png`）；沒有圖的為 `null`；「くらえ！」「よけて！」為空陣列。

圖是暫用的官方圖，不可部署，見 `img/CREDITS.md`。
