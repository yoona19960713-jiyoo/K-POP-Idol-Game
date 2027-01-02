import sys; sys.path.insert(0,'/tmp/b')
from run4 import *
S=src()
def f(k):
    n,p=S[k]; cv2.setNumThreads(1); c,_,s=hairlayer(n,p); return k,cv2.resize(c[:720].clip(0,255).astype(np.uint8),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
if __name__=='__main__':
    K=['ys12','ys16','ys19','tr14','tr16','tr18','tr19','hy15','hy16','hy17','hy18','hy19','he13','he18','he19','hr14','hr15','hr16','hr18','hr19']
    with Pool(4) as P: np.savez('/tmp/b/ORIG.npz',**dict(P.map(f,K)))
