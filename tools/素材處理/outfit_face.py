"""換臉層:每套衣服只生一張圖,六種表情從已處理好的表情組借臉疊上去。
前提:衣帽間工坊生造型圖時,底圖用的是該成員的「定案平常立繪」(臉、髮型、姿勢、構圖不變,只換衣服)。
用法:python outfit_face.py 成員英文名 造型代號 造型圖.png
需要:chara/成員_neutral|smile|laugh|sad|angry|shy.png(表情組,已去背裁切)
輸出:chara/成員_造型代號_表情.png ×6,裁切框跟表情組完全相同,可直接替換立繪。
步驟:SIFT 對準臉部 → 依臉部遮罩(羽化橢圓,眉毛到下巴)疊上表情 → 膚色對齊 → 造型圖只去背一次,六張共用同一個透明度。
注意:帽子、口罩、墨鏡、壓到眉毛的瀏海配件會擋到遮罩範圍,這類造型不適用。"""
import sys, numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
# 臉部橢圓中心(表情組裁切座標)。夏恩已實測;其他人是目測值,第一次使用時請看輸出圖確認
FACE={"yeseul":(258,133),"taeri":(208,158),"hiyori":(216,140),"haeun":(235,151),"haram":(200,168)}
AX=(56,50); FEATHER=9
EX=["neutral","smile","laugh","sad","angry","shy"]
def rgb(p):
    a=np.array(Image.open(p).convert("RGBA")); bg=np.full(a.shape[:2]+(3,),(169,174,192),np.float32)  # 灰底近似色
    al=a[...,3:4]/255.; return cv2.cvtColor((a[...,:3]*al+bg*(1-al)).astype(np.uint8),cv2.COLOR_RGB2BGR)
def run(member,code,outfit):
    O=cv2.cvtColor(np.array(Image.open(outfit).convert("RGB")),cv2.COLOR_RGB2BGR); H,W=O.shape[:2]
    N=rgb(f"chara/{member}_neutral.png"); h,w=N.shape[:2]; cx,cy=FACE[member]
    s=cv2.SIFT_create(); m1=np.zeros((h,w),np.uint8); cv2.ellipse(m1,(cx,cy),(AX[0]+50,AX[1]+60),0,0,360,255,-1)
    k1,d1=s.detectAndCompute(cv2.cvtColor(N,cv2.COLOR_BGR2GRAY),m1); k2,d2=s.detectAndCompute(cv2.cvtColor(O,cv2.COLOR_BGR2GRAY),None)
    g=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.75*b.distance]
    A,inl=cv2.estimateAffinePartial2D(np.float32([k1[a.queryIdx].pt for a in g]),np.float32([k2[a.trainIdx].pt for a in g]),method=cv2.RANSAC,ransacReprojThreshold=2.5)
    sc=np.hypot(A[0,0],A[1,0]); print(f"對準:{int(inl.sum())} 個特徵點,縮放 {sc:.3f},位移 {A[0,2]:.1f},{A[1,2]:.1f}")
    if inl.sum()<30 or abs(sc-1)>.05: print("警告:臉對不太準,這張造型圖可能沒用定案立繪當底圖")
    mask=np.zeros((h,w),np.float32); cv2.ellipse(mask,(cx,cy),AX,0,0,360,1,-1)
    mask=cv2.GaussianBlur(cv2.warpAffine(mask,A,(W,H)),(0,0),FEATHER)[...,None]
    comps={}
    for e in EX:
        Ew=cv2.warpAffine(rgb(f"chara/{member}_{e}.png"),A,(W,H),flags=cv2.INTER_CUBIC)
        la=cv2.cvtColor(Ew,cv2.COLOR_BGR2LAB).astype(np.float32); lb=cv2.cvtColor(O,cv2.COLOR_BGR2LAB).astype(np.float32)
        sk=(mask[...,0]>.6)&(la[...,0]>140)&(lb[...,0]>140)
        if sk.sum()>50: la=la-la[sk].mean(0)+lb[sk].mean(0)
        Ew=cv2.cvtColor(np.clip(la,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
        comps[e]=cv2.cvtColor((Ew*mask+O*(1-mask)).astype(np.uint8),cv2.COLOR_BGR2RGB)
    alpha=np.array(remove(Image.fromarray(comps["neutral"]),session=new_session("isnet-anime"),alpha_matting=True,
        alpha_matting_foreground_threshold=240,alpha_matting_background_threshold=15,alpha_matting_erode_size=6))[...,3]
    x,y=int(round(A[0,2])),int(round(A[1,2]))  # 表情組裁切框在造型圖上的位置
    for e,c in comps.items():
        a=np.dstack([c,alpha]); pad=np.zeros((H+2*h,W+2*w,4),np.uint8); pad[h:h+H,w:w+W]=a
        Image.fromarray(pad[h+y:h+y+h,w+x:w+x+w],"RGBA").save(f"chara/{member}_{code}_{e}.png")
    ys,xs=np.where(alpha>10)
    if xs.min()<x or ys.min()<y or xs.max()>x+w or ys.max()>y+h: print("提醒:造型有部分超出原本的裁切框(例如大包包、高跟鞋),邊緣被切掉了")
    print("完成",member,code)
if __name__=="__main__": run(*sys.argv[1:4])
