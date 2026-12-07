# 還是 1600×900 的背景與場景(個人房、漢江、主地圖、剖面、季節版等):Real-CUGAN 保守模式 2 倍 → 1920×1080
import sys,os,time; sys.path.insert(0,'/home/claude/tools')
import cugan
from PIL import Image
A='/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/'
for f in open('/tmp/small_bg.txt').read().split():
    dst='/home/claude/up2/bg/'+f.replace('/','__')
    if os.path.exists(dst): continue
    t=time.time(); im=Image.open(A+f).convert('RGB'); r=cugan.up2(im,360)
    W,H=im.size; size=(1920,1080) if W/H>1.5 else (1440,2160)
    r=r.resize(size,Image.LANCZOS); r.save(dst,'WEBP',quality=90,method=6)
    print(f,size,round(time.time()-t,1),'s',os.path.getsize(dst)//1024,'KB',flush=True)
print('DONE',flush=True)
