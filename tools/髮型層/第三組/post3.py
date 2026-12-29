# 第三組髮型:補亮面的小洞、去掉黑短褲、收進絲帶和髮夾
import sys; sys.path.insert(0,'/tmp/b')
from lay3 import *
def fix(k):
    cv2.setNumThreads(1); n=S3[k][0]; L=dict(np.load(f'/tmp/b/L_{k}.npz')); R,H=L['R'],L['H'].copy(); h,w=H.shape; yy,xx=np.mgrid[:h,:w]; Ls,A,B=hm.lab(R); ch=R.max(2).astype(int)-R.min(2); SH=hm.SH[n]
    if k in ('藝瑟3','藝瑟5'):
        H[(yy>1085)&(xx>P2+200)&(xx<P2+800)&(B>-9)]=0; H[(yy>1120)&(xx>P2+290)&(xx<P2+710)]=0
    if k=='藝瑟5': H[(yy>560)&((xx<P2+240)|(xx>P2+790))]=0   # 手臂外側的灰色細條
    sk=L['skin'].copy(); mxc=R.max(2).astype(int); q=(sk>.05)&((ch/np.maximum(mxc,1)>.6)|(Ls<(45 if n!='yeseul' else 34))); q=cv2.morphologyEx(q.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0; H[q]=np.maximum(H[q],np.minimum(1,sk[q]*1.5)); sk[q]=0; L['skin']=sk   # 混在皮膚那層的頭髮,染色時才會一起變
    # 頭髮裡圍起來的亮面
    hole=((H<.5)&(yy>SH-70)&(yy<S3[k][2])).astype(np.uint8); m,lb,st,_=cv2.connectedComponentsWithStats(hole,connectivity=4)
    for i in range(1,m):
        if 3<st[i,4]<2600:
            q=lb==i
            if (np.median(ch[q])>(26 if n!='yeseul' else 16)) : H[q]=1
    # 半開的亮面:緊貼頭髮、顏色偏暖的
    near=cv2.blur((H>.6).astype(np.float32),(25,25))>.45; warm=near&(ch>(34 if n!='yeseul' else 26))&(yy>SH-70)&(yy<S3[k][2])&(H<.6)
    if n!='taeri': 
        ink=hm.poly((h,w),[(x+P2,y) for x,y in hm.NECK[n]])|hm.poly((h,w),[(x+P2,y) for x,y in hm.INNER[n]]); warm&=~ink; H[warm]=np.maximum(H[warm],.95)
    O=np.zeros((h,w),np.float32); al2=L['A'].astype(np.float32)/255
    if k=='日和5':
        q=hm.poly((h,w),[(600+x,250+y) for x,y in [(146,128),(190,108),(205,100),(280,72),(294,130),(314,215),(290,228),(240,168),(218,136),(178,188),(146,184)]]); O=(q&(Ls>52)&(al2>.35)).astype(np.float32); O=cv2.morphologyEx(O,cv2.MORPH_CLOSE,np.ones((7,7))); O=O*al2; H=np.maximum(H,O)
    if k=='藝瑟5':
        q=np.zeros((h,w),bool); q[212:256,490:560]=1; O=(q&(Ls>60)&(al2>.6)).astype(np.float32); H=np.maximum(H,O)
    if n in('haeun','haram','taeri'):   # 頭髮邊邊夾著的灰紫色底色
        bgc=np.median(R[(al2<.05)&(R.sum(2)>90)],0) if ((al2<.05)&(R.sum(2)>90)).sum()>500 else np.array([172,173,188.]); 
        g=(B<4)&(ch<26)&(Ls>50)&(yy>60)&(yy<S3[k][2]); g=cv2.dilate(cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))),np.ones((5,5))).astype(np.float32); H=H*(1-np.clip(cv2.GaussianBlur(g,(0,0),1.6)*1.6-.3,0,1))
    if k=='夏恩4':
        for x0,x1,ys in ((872,946,518),(440,500,516)):   # 肩膀後面那一層:補滿,再往下多留 40(在衣服後面)
            z=np.zeros((h,w),bool); z[430:ys,x0:x1]=1; H[z&(ch>30)&(al2>.3)]=1
            col=(H[ys-6:ys-2,x0:x1].mean(0)>.5); src=R[ys-44:ys-2,x0:x1][::-1].copy(); R[ys-2:ys+40,x0:x1]=np.where(col[None,:,None]&(H[ys-2:ys+40,x0:x1,None]<.5),src,R[ys-2:ys+40,x0:x1]); H[ys-2:ys+40,x0:x1]=np.maximum(H[ys-2:ys+40,x0:x1],col[None]*1.)
        L['R']=R
        side=((xx<P2+330)|(xx>P2+610))&(yy>120)&(yy<560); sm=cv2.GaussianBlur(cv2.medianBlur((H>.5).astype(np.uint8)*255,15).astype(np.float32)/255,(0,0),1.2); H=np.where(side&(sm<.98),np.minimum(1,sm),H)   # 外側的鋸齒磨順
    if n=='taeri':
        q=(H>.5)&(A<14)&(Ls>62); q=cv2.dilate(q.astype(np.uint8),np.ones((5,5))); R=cv2.inpaint(R,q*(H>.3).astype(np.uint8),4,cv2.INPAINT_TELEA); L['R']=R
    if k in('日和5','夏恩4','泰梨5','泰梨4','藝瑟2','夏恩3','河嵐2'):   # 袖子、衣服的線,離頭髮遠的細線都拿掉
        op=cv2.morphologyEx((H>.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((6,6))); m,lb,st,_=cv2.connectedComponentsWithStats(op); op=(np.where(st[:,4]>2500,1,0)[lb]*(lb>0)).astype(np.uint8); core=cv2.dilate(op,np.ones((13,13) if k in('日和5','夏恩4','泰梨5') else (31,31))); H[(core==0)&(yy>SH+20)]=0
        if k=='泰梨5': H[(yy>1000)]=0; H[(yy>880)&((xx<P2+330)|(xx>P2+640))]=0
    L['O']=cv2.GaussianBlur(O,(0,0),.7).astype(np.float32)
    m,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate((H>.25).astype(np.uint8),np.ones((7,7)))); H*=np.where(st[:,4]>4000,1,0)[lb]*(lb>0)
    H=np.maximum(cv2.GaussianBlur(H,(0,0),.7),0); L['H']=H.astype(np.float32); np.savez(f'/tmp/b/M_{k}.npz',**L)
    bg=np.array([120,200,120.]); al=H[...,None]; return k,(R*al+bg*(1-al)).astype(np.uint8)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(4) as p: T=dict(p.map(fix,sys.argv[1:] or list(S3)))
    ks=['藝瑟2','泰梨4','夏恩3','河嵐2','日和5','夏恩4']; box={'日和5':(300,500),'藝瑟5':(0,100)}
    o=Image.new('RGB',(2100,1500))
    for i,k in enumerate([k for k in ks if k in T]): t=Image.fromarray(T[k][200:950 if k!='藝瑟3' else 1400]); t=t.resize((700,int(t.height*700/t.width))); o.paste(t.crop((0,0,700,750)),((i%3)*700,(i//3)*750))
    o.save('/tmp/b/N3.jpg',quality=90)
    a=Image.fromarray(np.load('/tmp/b/L_日和5.npz')['R']).crop((600,250,1100,650)); b=Image.fromarray(np.load('/tmp/b/L_藝瑟5.npz')['R']).crop((400,100,900,500)); q=Image.new('RGB',(1000,400)); q.paste(a,(0,0)); q.paste(b,(500,0)); q.save('/tmp/b/N4.png')
