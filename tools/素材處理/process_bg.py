"""背景處理:把同一地點的四張(白天、清晨、晚上、深夜)裁成 16:9、縮成 1600x900、轉 webp、依規則命名。
用法:python process_bg.py 地點代號 白天.png 清晨.png 晚上.png 深夜.png
輸出:bg/地點代號_day|dawn|evening|night.webp
若圖中有真實品牌標誌,先用 OpenCV inpaint 抹除(見 remove_logo)。"""
import sys, os
from PIL import Image
def to_169(im):
    w,h=im.size; tw=round(h*16/9)
    if tw<=w: l=(w-tw)//2; return im.crop((l,0,l+tw,h))
    th=round(w*9/16); t=(h-th)//2; return im.crop((0,t,w,t+th))
def remove_logo(path,cx,cy,rx,ry,out):
    import cv2, numpy as np
    a=cv2.imread(path); m=np.zeros(a.shape[:2],np.uint8); cv2.ellipse(m,(cx,cy),(rx,ry),0,0,360,255,-1)
    cv2.imwrite(out,cv2.inpaint(a,m,6,cv2.INPAINT_TELEA))
if __name__=="__main__":
    loc,files=sys.argv[1],sys.argv[2:6]; os.makedirs("bg",exist_ok=True)
    for k,f in zip(["day","dawn","evening","night"],files):
        to_169(Image.open(f).convert("RGB")).resize((1600,900),Image.LANCZOS).save(f"bg/{loc}_{k}.webp","WEBP",quality=86,method=6)
