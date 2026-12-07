# 疊加層只留主要區塊:每個不透明像素歸給最近的主要區塊(前 N 大),其他混進來的小塊(頭髮、臉頰)清掉。
# 用法:python clean_overlay.py 保留塊數 檔案...  (眨眼:兩眼連在一起填 1、分開填 2)→ 直接覆寫成無損 webp,先自己備份
import sys, numpy as np
from PIL import Image
from scipy import ndimage
k=int(sys.argv[1])
for p in sys.argv[2:]:
    im=np.asarray(Image.open(p).convert('RGBA')).copy(); a=im[...,3]
    lab,n=ndimage.label(a>12)
    if n<=k: print(p,'不用改'); continue
    sizes=ndimage.sum(np.ones_like(a),lab,range(1,n+1)); keep=(np.argsort(sizes)[::-1][:k]+1).tolist()
    _,(iy,ix)=ndimage.distance_transform_edt(lab==0,return_indices=True)
    im[...,3][(a>0)&~np.isin(lab[iy,ix],keep)]=0
    Image.fromarray(im,'RGBA').save(p,'WEBP',lossless=True,quality=100,method=6,exact=True); print(p,'拿掉',n-k,'塊')
