# 用法:python process_fairy.py <放 結尾妖精_<名字>.png 的資料夾> <遊戲儲存庫/www>
# 使用者用 ChatGPT 生的「結尾妖精」16:9 圖 → assets/intro/fairy_<成員>.webp(1920×1080,裁成 16:9、LANCZOS、輕微銳化、webp 88)
import sys, os
from PIL import Image, ImageFilter
src, www = sys.argv[1], sys.argv[2]
NAMES = {'藝瑟':'yeseul','泰梨':'taeri','日和':'hiyori','河嵐':'haram','夏恩':'haeun'}
os.makedirs(os.path.join(www,'assets','intro'), exist_ok=True)
for zh, f in NAMES.items():
    p = next((os.path.join(src,x) for x in os.listdir(src) if zh in x and x.lower().endswith(('.png','.jpg','.jpeg','.webp'))), None)
    if not p: print('缺', zh); continue
    im = Image.open(p).convert('RGB'); W, H = im.size; t = 16/9
    if W/H > t: nw = round(H*t); im = im.crop(((W-nw)//2, 0, (W-nw)//2+nw, H))
    elif W/H < t: nh = round(W/t); im = im.crop((0, (H-nh)//2, W, (H-nh)//2+nh))
    im = im.resize((1920,1080), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
    out = os.path.join(www,'assets','intro',f'fairy_{f}.webp'); im.save(out, quality=88, method=6); print(zh, '→', out, os.path.getsize(out)//1024, 'KB')
