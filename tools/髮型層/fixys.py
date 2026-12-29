# 藝瑟高馬尾:原本被白 T 袖子擋住的頭髮往裡面補一段(窄肩的衣服才不會露出空隙)
import numpy as np,cv2
p='/tmp/b/L_藝瑟1.npz'; L=dict(np.load(p)); H=L['H']; R=L['R'].copy(); h,w=H.shape
H[640:1100,500:760]=0; yy,xx=np.mgrid[:h,:w]
solid=(H>.9).astype(np.uint8); left=np.array([np.where(solid[y,150:560])[0].min()+150 if solid[y,150:560].any() else 560 for y in range(h)])[:,None]
lim=np.where(yy<860,560,560-(yy-860)*.9); reg=(yy>470)&(yy<1010)&(xx>left+30)&(xx<lim)
hole=cv2.morphologyEx(((H<.9)&reg).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9))); m=(cv2.dilate(hole,np.ones((25,25)))>0)&reg
f=cv2.inpaint(R[440:1040,100:620],(m|((H<.5)&(yy>440)))[440:1040,100:620].astype(np.uint8),5,cv2.INPAINT_TELEA)
g=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(600,520)).astype(np.float32),(0,0),1.2); g=cv2.GaussianBlur(g,(1,61),0); f=(f+(g/g.std()*7)[...,None]).clip(0,255)
R[440:1040,100:620]=np.where(m[440:1040,100:620,None],f*.92,R[440:1040,100:620]); a=cv2.GaussianBlur((m*np.clip((1010-yy)/90,0,1)).astype(np.float32),(0,0),1.5); L['H']=np.maximum(H*(~m),np.where(m,np.maximum(a,H),0)); L['R']=R; np.savez(p,**L)
