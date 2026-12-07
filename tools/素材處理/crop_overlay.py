# 疊加層(眨眼、嘴型,之後的視線)裁成小塊:整張立繪大小的透明圖 → 只留不透明那一塊(外圍留 2px、邊界對齊 4 的倍數、無損 webp),
# 並印出 game.js 的 OVL 設定。檔名:成員.webp(部位用第一個參數)或 成員_部位.webp。
# 用法:python crop_overlay.py blink 整張圖資料夾/*.webp  → 輸出到 out/ 同檔名
import sys, os, json
from PIL import Image
part0=sys.argv[1]; meta={}; os.makedirs('out',exist_ok=True)
for p in sys.argv[2:]:
    im=Image.open(p).convert('RGBA'); W,H=im.size; x0,y0,x1,y1=im.getchannel('A').getbbox(); A=4
    x0,y0=max(0,(x0-2)//A*A),max(0,(y0-2)//A*A); x1,y1=min(W,-(-(x1+2)//A)*A),min(H,-(-(y1+2)//A)*A)
    stem=os.path.basename(p)[:-5]; mem,part=stem.split('_',1) if '_' in stem else (stem,part0)
    im.crop((x0,y0,x1,y1)).save('out/'+os.path.basename(p),'WEBP',lossless=True,quality=100,method=6,exact=True)
    meta.setdefault(mem,{'W':W,'H':H})[part]=[x0,y0,x1-x0,y1-y0]
print(json.dumps(meta,ensure_ascii=False,separators=(',',':')))
print('貼進 game.js 的 OVL(同一位成員合併部位);W、H 必須跟表情組(2 倍)一樣')
