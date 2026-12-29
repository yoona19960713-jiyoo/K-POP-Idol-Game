# 藝瑟高馬尾:被手臂擋住的那段,改用「馬尾放在手臂前面」的完整圖
import sys; sys.path.insert(0,'/tmp/b')
import numpy as np,cv2
from PIL import Image
import bare as bb
rd=lambda p:np.array(Image.open(p).convert('RGB'))
A=bb.bare(rd('/tmp/t/PT1.webp'))[0].astype(np.float32); B=bb.bare(rd('/tmp/pl/BASE.webp'))[0].astype(np.float32)
fa,aa,fb,ab=A[...,:3],A[...,3]/255,B[...,:3],B[...,3]/255
bg=np.array([255,255,255.]); ca=fa*aa[...,None]+bg*(1-aa[...,None]); cb=fb*ab[...,None]+bg*(1-ab[...,None])
d=np.abs(ca-cb).max(2); L=cv2.cvtColor(ca.astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32); hairy=(L[...,0]<175)&(L[...,2]<128)
core=((d>60)&hairy).astype(np.float32); bl=lambda x,k=9:cv2.blur(x,(k,k)); F=bl(ca*core[...,None])/np.maximum(bl(core),1e-3)[...,None]; v=F-cb
p=np.clip(((ca-cb)*v).sum(2)/np.maximum((v*v).sum(2),1),0,1); p[bl(core)<.02]=0; p[(cv2.morphologyEx(core.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)))>0)&(d>28)&(ca.min(2)<215)]=1; p=np.clip((p-.08)/.87,0,1)
col=np.where(((p>.97)&(ca.min(2)<196))[...,None],ca,F)
up=lambda x:cv2.resize(x.astype(np.float32),(x.shape[1]*2,x.shape[0]*2),interpolation=cv2.INTER_CUBIC)
R1=up(col).clip(0,255); q=cv2.GaussianBlur(R1,(0,0),1.4); R1=(R1+(R1-q)*.7).clip(0,255); p1=up(p).clip(0,1)
from layer import build,P2
O=build('yeseul','/tmp/t/PT1.webp',1500,lambda m:m.__setitem__((slice(1110,None),slice(P2+190,P2+790)),0)); H=O['H'].copy(); h,w=H.shape; print(h,w); R=O['R'].astype(np.float32); p1=np.pad(p1,((0,max(0,h-p1.shape[0])),(0,0)))[:h]; R1=np.pad(R1,((0,max(0,h-R1.shape[0])),(0,0),(0,0)))[:h]
yy,xx=np.mgrid[:h,:w]; reg=(xx<622).astype(np.float32); t=np.clip((yy-440)/24,0,1)*reg
n,lb,st,_=cv2.connectedComponentsWithStats(((p1>.2)&(xx<622)&(yy>300)).astype(np.uint8)); k=1+st[1:,4].argmax(); p1*=cv2.dilate((lb==k).astype(np.uint8),np.ones((5,5)))
H2=np.where((yy>300)&(xx<622),np.minimum(H,np.maximum(p1,1-np.clip((yy-300)/60,0,1))),H); H2=H2*(1-t)+p1*t; R2=np.where((t>.5)[...,None],R1,R); below=(yy>640)&(xx>=622); H2[below]=0; H2[(yy>590)&(xx>512)]=0
O['H']=H2.astype(np.float32); O['R']=R2.clip(0,255).astype(np.uint8); np.savez('/tmp/b/L_藝瑟1.npz',**O)
src=open('/tmp/b/assets.py').read().split('for n in CROP:')[0].replace("in STY.items():","in [(k,v) for k,v in STY.items() if k=='藝瑟1']:"); exec(src); print(META)
a=Image.open(O_:='/home/user/k-pop-idol-game/www/assets/hair/yeseul_1.webp').convert('RGBA'); print(a.size); S=Image.new('RGB',(a.width*2,a.height),(230,225,215)); S.paste(a,(0,0),a); S.paste((255,120,120),(a.width,0,a.width*2,a.height)); S.paste(a,(a.width,0),a); S.save('/tmp/t/pt.png')
