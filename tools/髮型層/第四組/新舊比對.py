import glob,numpy as np
from PIL import Image
from multiprocessing import Pool
def f(a):
    o=Image.open(a).convert('RGBA'); n=Image.open(a[:-7]+'_n.webp').convert('RGBA'); i=a.split('/')[-1][:-7]
    bg=lambda x:np.array(Image.alpha_composite(Image.new('RGBA',x.size,(233,229,222,255)),x).convert('RGB')).astype(int)
    if o.size!=n.size: return 10**6,i,o.size,n.size
    d=np.abs(bg(o)-bg(n)).sum(2)>90; return int(d.sum()),i
with Pool(4) as p: R=sorted(p.map(f,glob.glob('/tmp/b/cmp/*_o.webp')),reverse=True)
import json; json.dump([r[1] for r in R],open('/tmp/b/cmp/rank.json','w')); print(len(R)); print([(r[1],r[0]) for r in R[:70]])
