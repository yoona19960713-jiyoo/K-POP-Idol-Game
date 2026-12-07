"""去除頭髮縫隙殘留的灰藍底色(河嵐、夏恩這種蓬鬆頭髮會有)。
只處理圖片上方 15%(頭頂區域),偏藍(b 明顯高於 r、g)的像素依偏藍程度降低不透明度。
注意:泰梨是灰藍色眼睛,眼睛落在上方 15% 內,不要對泰梨使用。
用法:python despill.py chara/haram_*.png chara/haeun_*.png(直接覆寫)"""
import sys, numpy as np
from PIL import Image
def despill(p, frac=0.15):
    a=np.array(Image.open(p)).astype(np.float32); y=int(a.shape[0]*frac)
    t=a[:y]; bd=t[...,2]-(t[...,0]+t[...,1])/2; t[...,3]*=np.clip((14-bd)/10,0,1); a[:y]=t
    Image.fromarray(a.clip(0,255).astype(np.uint8),"RGBA").save(p)
for p in sys.argv[1:]: despill(p)
