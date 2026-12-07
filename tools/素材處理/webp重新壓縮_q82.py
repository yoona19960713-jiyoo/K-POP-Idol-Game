# 背景、地圖、CG 重新存成 webp q82(method 6);新檔比原檔小 5% 以上才換;縮圖 _s 不動。記錄每張大小
import os, io, json, sys
from PIL import Image
from multiprocessing import Pool
A='/home/claude/work/new/www/assets/'
def job(rel):
  p=A+rel; s0=os.path.getsize(p); im=Image.open(p); mode='RGBA' if im.mode in ('RGBA','LA','P') and 'A' in im.getbands() else 'RGB'; im=im.convert(mode); size=im.size
  b=io.BytesIO(); im.save(b,'WEBP',quality=82,method=6); s1=b.tell()
  if s1<s0*.95:
    open(p,'wb').write(b.getvalue()); return (rel,s0,s1,size,mode,1)
  return (rel,s0,s0,size,mode,0)
if __name__=='__main__':
  L=[f'{d}/{f}' for d in ['bg','scene','cg'] for f in sorted(os.listdir(A+d)) if f.endswith('.webp') and not f.endswith('_s.webp')]
  with Pool(4) as P: R=P.map(job,L)
  json.dump(R,open('/home/claude/reenc_log.json','w'),ensure_ascii=False)
  t0=sum(r[1] for r in R); t1=sum(r[2] for r in R); print(len(R),'files', sum(r[5] for r in R),'changed', t0//1048576,'MB ->',t1//1048576,'MB')
