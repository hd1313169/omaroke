"""把 img/ 的原圖縮成網頁用尺寸，輸出到 public/img/（會提交、會部署）。

原圖（img/）不進 repo；換圖時覆蓋 img/ 裡的同名檔，再跑一次：
    python tools/resize_images.py
長邊超過 MAX 的圖等比例縮小，小圖（道具、像素圖）原樣複製，不放大。
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "img"
OUT = ROOT / "public" / "img"
MAX = 240  # 卡片上最大顯示 80px，240 足夠 3 倍螢幕

def main():
    n = 0
    for f in sorted(SRC.glob("*/*.png")):
        if f.parent.name.startswith("_"):
            continue
        dst = OUT / f.parent.name / f.name
        dst.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(f)
        if max(im.size) > MAX:
            im = im.convert("RGBA")
            im.thumbnail((MAX, MAX), Image.LANCZOS)
        im.save(dst, optimize=True)
        n += 1
    size = sum(p.stat().st_size for p in OUT.rglob("*.png"))
    print(f"{n} 張 → public/img/（共 {size / 1024 / 1024:.1f} MB）")

if __name__ == "__main__":
    main()
