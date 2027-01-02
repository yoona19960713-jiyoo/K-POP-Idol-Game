# 泰梨「雙丸子」(tr17):兩側外圈髮絲和頭髮中間被切成方形的洞補起來;脖子旁邊一小片沒染到的暗紅色從皮膚層移到頭髮層。在 run4 之後、put4 之前跑
import numpy as np,cv2
P='/tmp/b/M_tr17.npz'; L=dict(np.load(P)); R=L['R'].copy(); H=L['H'].copy(); S=L['skin'].copy(); yy,xx=np.mgrid[:H.shape[0],:H.shape[1]]
r,g,b=[R[...,i].astype(int) for i in range(3)]; red=(S>.3)&(r-g>45)&(r<185)&(yy>400)&(yy<500)&(((xx>755)&(xx<800))|(xx<660)); H=np.where(red,np.maximum(H,S),H); S=np.where(red,0,S)
A=(H>.35).astype(np.uint8); C=cv2.morphologyEx(A,cv2.MORPH_CLOSE,np.ones((29,29),np.uint8)); hole=(C>0)&(A==0)&(S<.3)&(yy>335)&(yy<478)&((xx<560)|(xx>840)); hole=cv2.morphologyEx(hole.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
n,l,st,_=cv2.connectedComponentsWithStats(hole.astype(np.uint8)); hole=np.isin(l,[i for i in range(1,n) if st[i][4]>60]); print(hole.sum(),red.sum())
m=(cv2.dilate(hole.astype(np.uint8),np.ones((5,5)))>0)&((H<.9)|hole); I=cv2.inpaint(R,m.astype(np.uint8)*255,4,cv2.INPAINT_TELEA); R[m]=I[m]; H[m]=np.maximum(H[m],cv2.GaussianBlur(hole.astype(np.float32),(0,0),1)[m]); H[hole]=1
np.savez_compressed(P,**{**L,'R':R,'H':H,'skin':S})
