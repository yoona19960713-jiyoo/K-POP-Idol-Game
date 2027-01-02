import glob,os,sys; sys.path.insert(0,'/tmp/b')
from bare import *
import json
D={"A-01":"29b8c757a6da","A-02":"bdf061d145d2","A-03":"90cc6762c114","A-04":"872bf218ca1b","A-05":"403c2d677cf1","A-06":"67522cad6938","A-07":"7479e2e33c68","A-08":"4278944e8807","A-09":"ca620bd47e02","A-10":"2f6538c3130f","A-11":"47334b5ce01a","A-12":"93cff96581b2","A-13":"8dda87cc77ac","A-14":"fd9be1e4c7c1","A-15":"fbe420ddde43","A-16":"19e5ad639140","A-17":"8189539c801e","B-01":"ec8032a06cc9","B-02":"faa8fd08cd2b","B-03":"9d68f9456142"}
json.dump({k+'_m1':f'/bare4/{v}.webp' for k,v in D.items()},open('/tmp/bare4/map.json','w'))
def go(k):
    im=np.array(Image.open(f'/tmp/pl/{D[k]}.webp').convert('RGB')); o,s,p=bare(im); Image.fromarray(o).save(f'/tmp/bare4/{D[k]}.webp',quality=90,method=6); return k,round(float(s),3),p,im.shape,o.shape
from multiprocessing import Pool
if __name__=='__main__':
    with Pool(2) as p: print(p.map(go,D))
