"""立繪與表情處理:去背(rembg isnet-anime)、把各表情的色調校正成跟「平常」一致、用同一個裁切框對齊。
安裝:pip install rembg onnxruntime opencv-python pillow
用法:python process_chara.py 成員英文名 neutral=平常.png smile=笑.png laugh=大笑.png sad=難過.png angry=生氣.png shy=害羞.png
輸出:chara/成員_表情.png,以及 chara/成員.png(=平常)
成員英文名:yeseul taeri hiyori haeun haram"""
import sys, os, numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
def run(member,files):
    sess=new_session("isnet-anime"); outs={}
    for n,f in files.items():
        outs[n]=remove(Image.open(f).convert("RGB"),session=sess,alpha_matting=True,alpha_matting_foreground_threshold=240,alpha_matting_background_threshold=15,alpha_matting_erode_size=6)
    ref=np.array(outs["neutral"]); refm=ref[...,3]>200
    rl=cv2.cvtColor(ref[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32); rm,rs=rl[refm].mean(0),rl[refm].std(0)
    for n,o in list(outs.items()):
        if n=="neutral": continue
        a=np.array(o); m=a[...,3]>200; lab=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32)
        mm,ss=lab[m].mean(0),lab[m].std(0); lab=np.clip((lab-mm)/(ss+1e-6)*rs+rm,0,255).astype(np.uint8)
        a[...,:3]=cv2.cvtColor(lab,cv2.COLOR_LAB2RGB); outs[n]=Image.fromarray(a,"RGBA")
    bb=None
    for o in outs.values():
        b=o.getbbox(); bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
    os.makedirs("chara",exist_ok=True)
    for n,o in outs.items():
        c=o.crop(bb); c.save(f"chara/{member}_{n}.png")
        if n=="neutral": c.save(f"chara/{member}.png")
if __name__=="__main__":
    run(sys.argv[1],dict(a.split("=",1) for a in sys.argv[2:]))
