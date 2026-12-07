# 戀愛 CG 25 張:Real-CUGAN 保守模式 2 倍 → 存 2560×1440(手機 1920 寬顯示時更銳利,也更適合當桌布)
import sys,glob,os,time; sys.path.insert(0,'/home/claude/tools')
while 'DONE' not in open('/tmp/upc.log').read(): time.sleep(10)
import cugan
from PIL import Image
C='/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/cg/'
for f in sorted(glob.glob(C+'*.webp')):
    if f.endswith('_s.webp'): continue
    dst='/home/claude/up2/cg/'+os.path.basename(f)
    if os.path.exists(dst): continue
    t=time.time(); r=cugan.up2(Image.open(f).convert('RGB'),360).resize((2560,1440),Image.LANCZOS)
    r.save(dst,'WEBP',quality=90,method=6); print(os.path.basename(f),round(time.time()-t,1),'s',os.path.getsize(dst)//1024,'KB',flush=True)
print('DONE',flush=True)
