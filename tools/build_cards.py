#!/usr/bin/env python3
"""
把 data/source/ 的原始資料轉成網頁要用的 JSON。

輸入
  data/source/pokemon-cards.tsv    從 Google 試算表「工作表1」匯出（寶可夢卡翻譯）
  data/source/play-cards.tsv       從 Google 試算表「玩家卡翻譯」匯出
  data/source/pokemon-series.json  30 個系列的日文卡名、類型（OCR 比對用）

輸出
  data/pokemon-cards.json  每個等級一張卡（90 張）
  data/play-cards.json     28 種玩家卡
  data/ocr-index.json      日文卡名 → 卡片 id，給掃描功能做模糊比對

用法
  python3 tools/build_cards.py

試算表更新後：重新匯出兩個分頁為 TSV（檔案 > 下載 > TSV），覆蓋 data/source/ 下的檔案，再跑一次本腳本。
注意：試算表的特性欄是合併儲存格，匯出後只有第一列有值，本腳本會往下沿用到同系列後面的等級。
"""
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "source"
OUT = ROOT / "data"

ANY_TURN = "（對手回合也能用）"
WEATHER_WORDS = ["晴時多雲", "多雲", "雷雨", "晴", "雨"]  # 長的先比對；「晴時多雲」是舊寫法，仍可辨識
WEATHER_ID = {"晴": "sunny", "多雲": "partly-cloudy", "晴時多雲": "partly-cloudy", "雨": "rain", "雷雨": "thunderstorm"}

PLAY_CARD_IDS = {
    "くらえ！": "kurae",
    "よけて！": "yokete",
    "プラスパワー／スピーダー": "x-attack-x-speed",
    "ディフェンダー／スピーダー": "x-defense-x-speed",
    "キズぐすり／なんでもなおし": "potion-full-heal",
    "キズぐすり／げんきのかけら": "potion-revive",
    "ふしぎなアメ／きんのたま": "rare-candy-nugget",
    "おんみつマント": "covert-cloak",
    "かえんだま": "flame-orb",
    "たべのこし": "leftovers",
    "でんきだま": "light-ball",
    "どくバリ": "poison-barb",
    "からぶりほけん": "blunder-policy",
    "せんせいのツメ": "quick-claw",
    "ちからのハチマキ": "muscle-band",
    "おうじゃのしるし": "kings-rock",
    "ゴツゴツメット": "rocky-helmet",
    "いのちのたま": "life-orb",
    "ファイヤーからの試練": "moltres-trial",
    "ミュウツーのプレッシャー": "mewtwo-pressure",
    "サンダーのペナルティ": "zapdos-penalty",
    "フリーザーの守り": "articuno-protection",
    "ミュウの祝福": "mew-blessing",
    "カモネギのいたずら": "farfetchd-prank",
    "バリヤードのトリック": "mr-mime-trick",
    "プリンのライブ": "jigglypuff-concert",
    "ライバルからの挑戦": "rival-challenge",
    "きのみ大豊作": "berry-harvest",
}
PLAY_TYPE_ID = {"基本": "basic", "道具": "tool", "攜帶物": "held-item", "事件": "event"}


def read_tsv(path):
    with open(path, encoding="utf-8") as f:
        rows = list(csv.reader(f, delimiter="\t"))
    return rows[0], rows[1:]


def parse_weather_cost(effect):
    """「打出雨或雷雨的牌發動」→ ['rain', 'thunderstorm']"""
    m = re.match(r"打出(.+?)的牌發動", effect)
    if not m:
        return None
    found, rest = [], m.group(1)
    for w in WEATHER_WORDS:
        if w in rest:
            found.append(WEATHER_ID[w])
            rest = rest.replace(w, "")
    return found


def build_pokemon():
    meta = json.loads((SRC / "pokemon-series.json").read_text(encoding="utf-8"))
    lookup = {}
    for s in meta["series"]:
        for i, name in enumerate(s["nameZh"]):
            lookup[(name, i + 1)] = s

    header, rows = read_tsv(SRC / "pokemon-cards.tsv")
    col = {h.strip(): i for i, h in enumerate(header)}
    # 依欄位名稱讀取，試算表增減或調整欄位順序也不會讀錯
    def get(r, *names):
        for n in names:
            if n in col and col[n] < len(r):
                return r[col[n]].strip()
        return ""

    def to_int(v):
        return int(v) if v.isdigit() else None

    cards, current_ability, last = [], {}, None
    for r in rows:
        name, lv = get(r, "寶可夢"), get(r, "Lv")
        hp_basic, hp_expert = get(r, "HP-基本"), get(r, "HP-玄人", "HP-專家")
        ab_name, ab_effect = get(r, "特性名稱"), get(r, "特性效果")
        mv_name, dmg, mv_effect = get(r, "招式名稱"), get(r, "傷害"), get(r, "招式效果")
        note = get(r, "備註（FAQ／補充）")

        if name:
            lv = int(lv)
            s = lookup[(name, lv)]
            if ab_name:
                any_turn = ab_name.endswith(ANY_TURN)
                clean = ab_name.replace(ANY_TURN, "")
                prev = current_ability.get(s["id"])
                effect = ab_effect or (prev["effect"] if prev and prev["nameZh"] == clean else "")
                current_ability[s["id"]] = {"nameZh": clean, "anyTurn": any_turn, "effect": effect}
            last = {
                "id": f'{s["id"]}-lv{lv}',
                "seriesId": s["id"],
                "level": lv,
                "type": s["type"],
                "nameZh": name,
                "nameJa": s["nameJa"][lv - 1],
                "hpBasic": to_int(hp_basic),    # 綠色愛心；只有 Lv3 卡有（基本規則只用 Lv3）
                "hpExpert": to_int(hp_expert),  # 紅色愛心（玄人規則）
                "ability": dict(current_ability[s["id"]]),
                "moves": [],
                "notes": [],
            }
            cards.append(last)

        weather = parse_weather_cost(mv_effect)
        last["moves"].append({
            "nameZh": mv_name,
            "damage": None if dmg in ("", "-") else int(dmg),
            "cost": "weather" if weather else "kurae",
            "costWeather": weather,
            "effect": "" if mv_effect == "-" else mv_effect,
        })
        if note and note not in last["notes"]:
            last["notes"].append(note)

    return {"types": meta["types"], "cards": cards}


def build_play():
    _, rows = read_tsv(SRC / "play-cards.tsv")
    cards = []
    for r in rows:
        r += [""] * (7 - len(r))
        typ, zh, ja, count, weather, effect, note = [c.strip() for c in r]
        dist = {}
        for part in weather.split("、"):
            w, n = part.rsplit(" ", 1)
            dist[WEATHER_ID[w]] = int(n)
        zh_names, ja_names = zh.split("／"), ja.split("／")
        parts = [
            {"nameZh": m.group(1), "effect": m.group(2).strip()}
            for m in re.finditer(r"【(.+?)】(.*?)(?=【|$)", effect)
        ]
        cards.append({
            "id": PLAY_CARD_IDS[ja],
            "type": PLAY_TYPE_ID[typ],
            "nameZh": zh_names,
            "nameJa": ja_names,
            "count": int(count),
            "weather": dist,
            "effect": effect,
            "parts": parts,  # 二合一卡片拆開的效果；單一效果的卡為空陣列
            "notes": note,
        })
    assert sum(c["count"] for c in cards) == 108, "玩家卡總數應為 108"
    return {"cards": cards}


ROLE_ZH = {"leader": "館主", "trainer": "道館訓練家", "challenger": "挑戰者", "rocket": "火箭隊員"}


def attach_strategy(pokemon):
    """把建議玩法併進 pokemon-cards.json 的 strategy（以系列為單位），並產生 docs/08。"""
    data = json.loads((SRC / "pokemon-strategy.json").read_text(encoding="utf-8"))
    meta = json.loads((SRC / "pokemon-series.json").read_text(encoding="utf-8"))
    names = {s["id"]: s for s in meta["series"]}
    by_id = {s["id"]: s for s in data["series"]}
    assert set(by_id) == set(names), "pokemon-strategy.json 的系列要和 pokemon-series.json 一致"
    pokemon["roleGuide"] = data["roleGuide"]
    pokemon["matchupNote"] = data.get("matchupNote")
    pokemon["strategy"] = {
        sid: {
            "summary": s["summary"],
            "fit": {role: {"stars": v[0], "reason": v[1]} for role, v in s["fit"].items()},
            "tips": s.get("tips", []),
            "expertNote": s.get("expertNote"),
            "vsEnemy": s.get("vsEnemy", []),
            "withAlly": s.get("withAlly", []),
        }
        for sid, s in by_id.items()
    }

    lines = [
        "# 08 寶可夢建議玩法與角色契合度",
        "",
        "> 由 `data/source/pokemon-strategy.json` 自動產生，請改 JSON 後重新執行 `python3 tools/build_cards.py`，不要直接改這份。",
        "> 非官方，依卡片效果與 HP 自行分析。星等 ★1～3。HP 欄為「基本規則（Lv3）／玄人規則 Lv1→Lv2→Lv3」。",
        "",
        "## 各角色選寶可夢的思路",
        "",
    ]
    for role, text in data["roleGuide"].items():
        lines.append(f"- **{ROLE_ZH[role]}：** {text}")
    if data.get("matchupNote"):
        lines += ["", f'> {data["matchupNote"]}']
    lines += ["", "## 契合度總覽", "", "| 系列（Lv1→Lv3） | 類型 | HP 基本／玄人 | 館主 | 訓練家 | 挑戰者 | 火箭隊 |", "| --- | --- | --- | --- | --- | --- | --- |"]
    hp_of = {}
    for c in pokemon["cards"]:
        hp_of.setdefault(c["seriesId"], {})[c["level"]] = c
    def hp_text(sid):
        lv = hp_of[sid]
        return f'{lv[3]["hpBasic"]}／{"→".join(str(lv[i]["hpExpert"]) for i in (1, 2, 3))}'

    stars = lambda n: "★" * n
    for s in meta["series"]:
        st = by_id[s["id"]]
        chain = "→".join(dict.fromkeys(s["nameZh"]))
        lines.append(f'| {chain} | {meta["types"][s["type"]]["zh"]} | {hp_text(s["id"])} | ' + " | ".join(stars(st["fit"][r][0]) for r in ROLE_ZH) + " |")
    lines += ["", "## 各系列說明", ""]
    for s in meta["series"]:
        st = by_id[s["id"]]
        chain = "→".join(dict.fromkeys(s["nameZh"]))
        lines += [f'### {chain}（{meta["types"][s["type"]]["zh"]}，HP {hp_text(s["id"])}）', "", st["summary"], ""]
        lines += ["| 角色 | 契合度 | 理由 |", "| --- | --- | --- |"]
        for r in ROLE_ZH:
            n, why = st["fit"][r]
            lines.append(f"| {ROLE_ZH[r]} | {stars(n)} | {why} |")
        lines.append("")
        for tip in st.get("tips", []):
            lines.append(f"- {tip}")
        if st.get("expertNote"):
            lines.append(f'- **玄人規則：** {st["expertNote"]}')
        lines.append("")
        for label, key in (("敵方有牠時", "vsEnemy"), ("盟友有牠時", "withAlly")):
            if st.get(key):
                lines += [f"**{label}**", ""] + [f"- {t}" for t in st[key]] + [""]
    (ROOT / "docs" / "08-pokemon-strategy.md").write_text("\n".join(lines), encoding="utf-8")


def build_ocr_index(pokemon, play):
    index = {}
    for c in pokemon["cards"]:
        index.setdefault(c["nameJa"], {"kind": "pokemon", "cardIds": []})["cardIds"].append(c["id"])
    for c in play["cards"]:
        for n in c["nameJa"]:
            index.setdefault(n, {"kind": "play", "cardIds": []})["cardIds"].append(c["id"])
    entries = [{"text": k, **v, "needsLevelPick": len(v["cardIds"]) > 1} for k, v in index.items()]
    return {"_comment": "OCR 讀到的文字與 text 做模糊比對；needsLevelPick=true 代表同名卡有多個等級，要讓使用者選等級。", "entries": entries}


def attach_images(pokemon, play):
    """依 image-map.json 加上圖片路徑（暫用圖，見 img/CREDITS.md）。沒有圖的為 null。"""
    m = json.loads((SRC / "image-map.json").read_text(encoding="utf-8"))
    for c in pokemon["cards"]:
        c["image"] = m["pokemon"][c["seriesId"]][c["level"] - 1]
    for c in play["cards"]:
        if c["id"] in m.get("events", {}):
            c["images"] = [m["events"][c["id"]]]
        else:
            c["images"] = [m["items"][k]["image"] for k in m["playCards"].get(c["id"], [])]
    missing = sorted({m["items"][k]["nameZh"] for ks in m["playCards"].values() for k in ks if not m["items"][k]["image"]})
    if missing:
        print("缺道具圖：" + "、".join(missing))


def main():
    pokemon = build_pokemon()
    attach_strategy(pokemon)
    play = build_play()
    attach_images(pokemon, play)
    ocr = build_ocr_index(pokemon, play)
    for name, data in [("pokemon-cards.json", pokemon), ("play-cards.json", play), ("ocr-index.json", ocr)]:
        (OUT / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f'pokemon cards: {len(pokemon["cards"])}, play cards: {len(play["cards"])}, ocr entries: {len(ocr["entries"])}')


if __name__ == "__main__":
    main()
