"""補做單張或少數表情:去背後,對齊到「已處理好的平常表情」的裁切框,並把色調校正成跟它一致。
用在只重做部分表情、手上已沒有原始平常圖的情況(例如泰梨重做 sad/angry/shy)。
用法:python align_expr.py 成員英文名 sad=難過.png angry=生氣.png ...
需要:chara/成員_neutral.png 已存在。輸出:chara/成員_表情.png
原理:用平常表情的下半身(腿、鞋,不會隨表情改變)在新圖裡做模板比對,找出裁切位置。"""
import sys, numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
def run(member, files):
    ref=np.array(Image.open(f"chara/{member}_neutral.png")); H,W=ref.shape[:2]; refm=ref[...,3]>200
    rl=cv2.cvtColor(np.ascontiguousarray(ref[...,:3]),cv2.COLOR_RGB2LAB).astype(np.float32); rm,rs=rl[refm].mean(0),rl[refm].std(0)
    y0=int(H*0.55); tpl=ref[y0:,:,:3].astype(np.float32); msk=(ref[y0:,:,3]>200).astype(np.float32)
    sess=new_session("isnet-anime")
    for n,f in files.items():
        src=Image.open(f).convert("RGB"); sw,sh=src.size
        o=np.array(remove(src,session=sess,alpha_matting=True,alpha_matting_foreground_threshold=240,alpha_matting_background_threshold=15,alpha_matting_erode_size=6))
        r=cv2.matchTemplate(np.array(src).astype(np.float32),tpl,cv2.TM_SQDIFF,mask=np.dstack([msk]*3))
        x,y=cv2.minMaxLoc(r)[2]; y-=y0
        pad=np.zeros((sh+2*H,sw+2*W,4),np.uint8); pad[H:H+sh,W:W+sw]=o
        c=pad[H+y:H+y+H,W+x:W+x+W].copy()
        m=c[...,3]>200; lab=cv2.cvtColor(np.ascontiguousarray(c[...,:3]),cv2.COLOR_RGB2LAB).astype(np.float32)
        mm,ss=lab[m].mean(0),lab[m].std(0); lab=np.clip((lab-mm)/(ss+1e-6)*rs+rm,0,255).astype(np.uint8)
        c[...,:3]=cv2.cvtColor(lab,cv2.COLOR_LAB2RGB); Image.fromarray(c,"RGBA").save(f"chara/{member}_{n}.png"); print(n,"對齊位置",x,y)
if __name__=="__main__":
    run(sys.argv[1],dict(a.split("=",1) for a in sys.argv[2:]))
