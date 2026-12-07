# 表情組 36 張 + 眨眼疊加層 5 張:Real-CUGAN 保守模式 2 倍
import sys,glob,os,time; sys.path.insert(0,'/home/claude/tools')
import cugan
from PIL import Image
O='/home/claude/w/素材原檔/表情組原圖/'; C='/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/chara/'
jobs=[(O+os.path.basename(f)[:-5]+'.png','/home/claude/up2/chara/'+os.path.basename(f)) for f in sorted(glob.glob(C+'*.webp'))]
jobs+=[(f,'/home/claude/up2/blink/'+os.path.basename(f)) for f in sorted(glob.glob(C+'blink/*.webp'))]
for src,dst in jobs:
    if os.path.exists(dst): continue
    t=time.time(); im=Image.open(src).convert('RGBA'); r=cugan.up2(im,360)
    r.save(dst,'WEBP',quality=92,alpha_quality=100,method=6); print(os.path.basename(dst),r.size,round(time.time()-t,1),'s',os.path.getsize(dst)//1024,'KB',flush=True)
print('DONE',flush=True)
