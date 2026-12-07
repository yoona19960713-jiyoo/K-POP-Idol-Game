# 重生背景處理:1672×941 → 1920×1080 webp q90;偏亮的深夜圖用 L 通道 gamma 壓到目標亮度(保留燈光高光)
import cv2, numpy as np, json, glob, os, sys
from PIL import Image, ImageFilter
MAP=json.load(open('map.json')); files={os.path.basename(f)[:2]:f for f in glob.glob('raw/*.png')}
NIGHT_TARGET={'practice_night':33,'office_night':33,'living_night':33,'backstage_night':34,'styling_night':36}
def meanL(a): return cv2.cvtColor(cv2.resize(a,(640,360)),cv2.COLOR_RGB2LAB)[...,0].mean()*100/255
def grade(a,target):
    lab=cv2.cvtColor(a,cv2.COLOR_RGB2LAB).astype(np.float32); L=lab[...,0]/255
    lo,hi=0.4,2.0
    for _ in range(30):
        g=(lo+hi)/2; m=(np.power(L,g)*255)
        t=lab.copy(); t[...,0]=m; v=meanL(cv2.cvtColor(t.astype(np.uint8),cv2.COLOR_LAB2RGB))
        lo,hi=(g,hi) if v>target else (lo,g)
    lab[...,0]=np.power(L,g)*255
    # 暗部稍微補一點飽和,避免壓暗後發灰
    lab[...,1:]=128+(lab[...,1:]-128)*1.04
    return cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB), g
def process(k,out_dir,only=None):
    name=MAP[k]
    if only and name not in only: return
    a=np.asarray(Image.open(files[k]).convert('RGB')); info=''
    if name in NIGHT_TARGET:
        before=meanL(a); a,g=grade(a,NIGHT_TARGET[name]); info=f'graded L{before:.1f}->{meanL(a):.1f} (gamma {g:.2f})'
    im=Image.fromarray(a).resize((1920,1080),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2,percent=35,threshold=2))
    p=f'{out_dir}/{name}.webp'; im.save(p,'WEBP',quality=90,method=6)
    print(f'{name:20s} {os.path.getsize(p)//1024:4d}KB {info}')
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    only=sys.argv[2].split(',') if len(sys.argv)>2 else None
    for k in sorted(MAP): process(k,out,only)
