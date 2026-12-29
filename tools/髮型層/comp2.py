import sys; sys.path.insert(0,'/tmp/b')
import numpy as np, cv2, hm
from hs import CROP,ZH,base,look,mp
from PIL import Image
P2=240; TL=None
def headpts(n,y=None): return [(-240,-9),(1300,-9),(1300,y),(-240,y)]
FRONT={'藝瑟1':[(255,-9),(1300,-9),(1300,700),(360,700),(330,420),(275,330)],'日和1':[(-240,-9),(1100,-9),(1100,330),(720,480),(640,560),(640,1000),(560,1000),(520,560),(330,500),(330,1000),(160,1000),(200,520),(-240,330)],'日和2':headpts(0,440)}
hA=dict(yeseul=(8,-12),taeri=(38,18),hiyori=(7,5),haeun=(12,14),haram=(8,12))
N_={}
def basic(n):
    if n not in N_: b=base(n); N_[n]=(b,hm.mask(n,b)[0])
    return N_[n]
def fit(X,h): X=X[:h]; return X if X.shape[0]==h else cv2.copyMakeBorder(X,0,h-X.shape[0],0,0,cv2.BORDER_CONSTANT,value=0)
def compose(n,S,pad,sty):
    N,mo=basic(n); L=np.load(f'/tmp/b/L_{sty}.npz'); h=S.shape[0]; W=CROP[n][0]*2+2*P2
    fr=lambda X,p:cv2.copyMakeBorder(X,0,0,P2-p,W-X.shape[1]-(P2-p),cv2.BORDER_CONSTANT,value=0)
    s=fr(S,pad); b=fr(fit(N,h),0); mo=fr(fit(mo,h),0); R=fit(L['R'],h); H=fit(L['H'],h).copy(); sk=fit(L['skin'],h); R0=R
    # 只留跟頭連在一起的頭髮
    k,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate((H>.25).astype(np.uint8),np.ones((7,7)))); H*=np.where(st[:,4]>4000,1,0)[lb]*(lb>0)
    sa=s[...,3]/255.; yy=np.arange(h)[:,None]; dif=np.abs(s[...,:3].astype(np.int16)-b[...,:3]).sum(2); ba=b[...,3]/255.
    same=np.clip((100-cv2.blur((dif*sa+np.abs(sa-ba)*120).astype(np.float32),(3,3)))/50,0,1)
    Ls,As,Bs=hm.lab(s); d=hm.dark(n,s).clip(0,1); zone=cv2.dilate((mo>.3).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))>0
    old=(mo*same>.1)|((mo>.05)&(d>.5)&(np.abs(Ls-hm.lab(b)[0])<22)&(yy<hm.LOW[n]+60))
    if n=='yeseul': old|=ysold(s,sa,b,mo,same,old)
    old|=(sa<.97)&zone&(sa>0)
    old=cv2.dilate(old.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11) if n=='yeseul' else (5,5)))>0
    shp=(h,W); face=hm.poly(shp,[(x+P2,y) for x,y in hm.SKIN[n]]); inn=hm.poly(shp,[(x+P2,y) for x,y in hm.INNER[n]])
    # 髮飾、帽子:頭髮範圍裡跟底模差很多、又不是頭髮的東西,整塊都在肩膀以上
    acc=(zone|face)&~inn&(same<.25)&((d<.35)|(np.hypot(As-hA[n][0],Bs-hA[n][1])>20))&(sa>.9)&(yy<hm.SH[n]+100)&~old; k,lb,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(acc.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))))
    top=st[:,1]+st[:,3]; good=(st[:,4]>60)&(top<hm.SH[n]-60); good[0]=False; acc=cv2.GaussianBlur(cv2.dilate(good[lb].astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),1.)
    body=s[...,:3].astype(np.float32); al=sa.copy().astype(np.float32); ne=old&~inn; al[ne]=0
    # 被舊頭髮蓋住的衣服:左右都還有衣服的才補
    cl=cv2.morphologyEx((al>.5).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)) if n!='yeseul' else cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(121,121)))>0
    need=ne&cl&(yy>hm.SH[n]-30)&(sk<.5)
    if n=='yeseul':
        lk=hm.poly(shp,[(x+P2,y) for x,y in [(150,470),(420,430),(470,560),(440,960),(330,960),(265,820),(225,700),(140,700),(150,560)]])|hm.poly(shp,[(x+P2,y) for x,y in [(540,430),(800,470),(800,560),(540,560)]])
        need&=lk
    if need.any():
        q=(need|((al<.5)&(cv2.dilate(need.astype(np.uint8),np.ones((9,9)))>0))).astype(np.uint8); y0,y1=np.where(q.any(1))[0][[0,-1]]; y0=max(0,y0-20); y1+=20
        fl=cv2.inpaint(body[y0:y1].astype(np.uint8),q[y0:y1],7,cv2.INPAINT_TELEA); body0=body.copy(); body[y0:y1][need[y0:y1]]=fl[need[y0:y1]]
        if n=='yeseul':
            r=mirror(body0,al,ne|(al<.5),P2+495,h,W)
            if r:
                ys,mm,ok,bst=r; u=need[ys]&ok; u=u.astype(np.uint8)
                # 低頻用旁邊補的顏色,花紋和皺褶用鏡射的
                w=u.astype(np.float32); w=np.maximum(w,cv2.GaussianBlur(w,(0,0),3)*ok*(al[ys]>.95))[...,None]; body[ys]=body[ys]*(1-w)+mm*w
        al[need]=1
    # 皮膚(臉的外圈、耳朵、脖子):原本是皮膚或舊頭髮的地方才換
    sw=sk*np.where(ne|((same>.5)&face),1,0); sw=np.where(ne|(al<.5),sw,np.minimum(sw,cv2.GaussianBlur(sw.astype(np.float32),(0,0),2)))
    body=body*(1-sw[...,None])+R*sw[...,None]; al=np.maximum(al,sw)
    f=np.ones(shp,np.float32)
    if sty in FRONT: f=cv2.GaussianBlur(hm.poly(shp,[(x+P2,y) for x,y in FRONT[sty]]).astype(np.float32),(0,0),2)
    fa=H*f; bk=H*(f<.999); R=(TL(R,H) if TL else R).astype(np.float32); A=bk; C=R*bk[...,None]
    C=C*(1-al[...,None])+body*al[...,None]; A=A*(1-al)+al
    fa=fa*(1-acc); C=C*(1-fa[...,None])+R*fa[...,None]; A=A*(1-fa)+fa
    return s,C,A
def ysold(s,sa,b,mo,same,old):
    """藝瑟:長髮下半段每張畫得不一樣,用顏色(深紫黑、紫)找;衣服本身是紫色或深色時,只認底模身體外面、或跟底模頭髮位置一樣的"""
    h,W=sa.shape; yy,xx=np.mgrid[:h,:W]; L,A,B=hm.lab(cv2.GaussianBlur(s[...,:3],(0,0),1)); k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r,r))
    hue=((A>1)&(B<-6)&(L<72)&(B<-.55*A))|((L<32)&(np.abs(A)<14)&(B<4)&(B>-22))
    z1=cv2.dilate((mo>.25).astype(np.uint8),k(17))>0; z2=cv2.dilate((mo>.25).astype(np.uint8),k(91))>0; bodyb=cv2.erode(((b[...,3]>128)&(mo<.25)).astype(np.uint8),k(9))>0
    # 衣服裡(底模身體中間、離頭髮遠)有多少跟頭髮同色
    core=bodyb&~z1&(yy>560)&(yy<1130)&(sa>.9); share=float((hue&core).sum())/max(1,core.sum())
    out=hue&(yy>440)&(yy<1430)&(sa>.03)&((z1&(mo>.03))|(z2&~bodyb))
    if share>.12:   # 衣服和頭髮同色:要求明暗像底模頭髮
        d=np.abs(L-hm.lab(b)[0]); out&=(~(b[...,3]>40))|(mo*(d<16)>.3)
    out=cv2.morphologyEx(out.astype(np.uint8),cv2.MORPH_CLOSE,k(9)); out=cv2.morphologyEx(out,cv2.MORPH_OPEN,k(3))
    kk,lb,st,_=cv2.connectedComponentsWithStats(out); g=st[:,4]>250; g[0]=False; ysold.share=share; return cv2.dilate(g[lb].astype(np.uint8),k(5))>0
def mirror(body,al,need,x0,h,W,yr=(440,1130)):
    """用另一邊的衣服鏡射補:找最像的中線,接縫用泊松混合"""
    y0,y1=yr; ys=np.arange(y0,min(y1,h)); sub=body[ys]; m=(al[ys]>.95)&~need[ys]; ring=(cv2.dilate(need[ys].astype(np.uint8),np.ones((61,61)))>0)&m; best=None
    if ring.sum()<500: return None
    q=np.argwhere(ring)[::23]
    for c in range(x0-70,x0+71,6):
        for sl in (-.12,-.06,0,.06,.12):
            X=(2*(c+sl*(q[:,0]-200))-q[:,1]).round().astype(int); ok=(X>=0)&(X<W); X=X.clip(0,W-1); g=ok&m[q[:,0],X]
            if g.sum()<len(q)*.35: continue
            e=np.minimum(np.abs(sub[q[g,0],X[g]]-sub[q[g,0],q[g,1]]).sum(1),160).mean()+90*(1-g.mean())
            if best is None or e<best[0]: best=(e,c,sl)
    if best is None: return None
    _,c,sl=best; yy,xx=np.mgrid[:len(ys),:W]; X=(2*(c+sl*(yy-200))-xx).round().astype(int); ok=(X>=0)&(X<W); X=X.clip(0,W-1); return ys,sub[yy,X],ok&m[yy,X],best
STN=dict(yeseul='藝瑟',taeri='泰梨',hiyori='日和',haeun='夏恩',haram='河嵐')
def job(a):
    cv2.setNumThreads(1); n,k,st=a; S,pad=look(n,k); s,C,A=compose(n,S,pad,st) if st else (0,0,0); bg=np.array([233,229,222.]); return (C+0*bg if False else C+bg*(1-A[...,None])).clip(0,255).astype(np.uint8), (s[...,:3]*(s[...,3:]/255.)+bg*(1-s[...,3:]/255.)).astype(np.uint8)
def sheet(rows,out,crop=1250,w=1040,sc=.42):
    from multiprocessing import Pool
    J=[(n,k,STN[n]+v) for n,k in rows for v in '12']
    with Pool(4) as p: r=p.map(job,J)
    T=[]
    for i,(n,k) in enumerate(rows):
        x0=P2+hm.FACE[n][0]*2-w//2; x0=max(0,x0); T.append(np.hstack([r[2*i][1][:crop,x0:x0+w],r[2*i][0][:crop,x0:x0+w],r[2*i+1][0][:crop,x0:x0+w]]))
    im=[Image.fromarray(t).resize((int(t.shape[1]*sc),int(crop*sc)),Image.LANCZOS) for t in T]; o=Image.new('RGB',(im[0].width*2+10,(im[0].height+6)*((len(im)+1)//2)))
    for i,t in enumerate(im): o.paste(t,((i%2)*(t.width+10),(i//2)*(t.height+6)))
    o.save(out,quality=90); return r
if __name__=='__main__':
    R=[('hiyori','LOOK-B261227A-07@m3'),('hiyori','LOOK-B261227B-09@m3'),('taeri','LOOK-B261227B-04@m2'),('taeri','LOOK-B261023B-08-R2@m2'),('haeun','LOOK-B261227B-11@m4'),('haeun','LOOK-B261030-12@m4'),('haram','LOOK-B261227B-15@m5'),('haram','LOOK-B261227A-15@m5')]
    if len(sys.argv)>1 and sys.argv[1]=='all': R=[(n,k) for n in ('taeri','hiyori','haeun','haram') for k in mp if k.endswith('m'+{'taeri':'2','hiyori':'3','haeun':'4','haram':'5'}[n])][int(sys.argv[2])::int(sys.argv[3])]; r=sheet(R,'/tmp/b/all%s.jpg'%sys.argv[2],720,700,.42); sys.exit()
    if len(sys.argv)>1: R=[('yeseul',k) for k in ['LOOK-B261227A-01@m1','LOOK-B261227B-01@m1','LOOK-B261023-07-R2@m1','LOOK-B261227A-16@m1','LOOK-B261227A-03@m1','LOOK-B261227B-18@m1']]
    sheet(R,'/tmp/b/c2%s.jpg'%('y' if len(sys.argv)>1 else ''))
