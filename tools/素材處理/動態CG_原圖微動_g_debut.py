# 出道後台 g_debut 的會動照片(2026-12-26):AI 影片會讓人轉頭,所以直接拿 CG 原圖做微動(頭髮飄、呼吸、燈泡閃),表情完全不變。
# 7 秒裡每個動作都跑整數圈,本身就是無縫循環。CG 換圖後要重標下面的頭部座標。
# 用法(在 repo 根目錄):python3 tools/素材處理/動態CG_原圖微動_g_debut.py
import cv2,numpy as np,subprocess,math
o=cv2.imread('www/assets/cg/g_debut.webp'); W,H=1664,936
im=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA); s=W/2560
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); N=112
# 頭(原圖座標):中心、臉半徑、頭髮半徑、頸點、相位
Q=[((480,500),(150,175),(270,300),(560,650),0.0),((840,335),(150,170),(290,420),(890,500),1.3),((1300,265),(125,150),(290,400),(1330,430),2.5),((1735,375),(130,150),(240,270),(1790,520),3.7),((2125,570),(170,185),(300,310),(2130,760),4.9)]
def g(c,r): return np.exp(-.5*(((xx-c[0]*s)/(r[0]*s))**2+((yy-c[1]*s)/(r[1]*s))**2))
hw=[];rot=[]
for c,f,h,n,p in Q:
    d=np.sqrt(((xx-c[0]*s)/(h[0]*s))**2+((yy-c[1]*s)/(h[1]*s))**2); head=np.clip((1.25-d)/.45,0,1); head=head*head*(3-2*head)
    e=np.sqrt(((xx-c[0]*s)/(f[0]*s))**2+((yy-c[1]*s)/(f[1]*s))**2); hair=head*np.clip((e-1.0)/.7,0,1); rot.append(head); hw.append(hair)
tot=np.maximum(1,sum(rot)); 
body=np.clip((yy-330*s)/(260*s),0,1)*np.clip((1080*s-yy)/(300*s),0,1)   # 上半身呼吸;疊在一起的手(下方)不動
person=np.clip(sum(g((c[0]+20,c[1]+330),(190,330)) for c,*_ in Q),0,1)
# 燈泡:背景裡亮而暖的點
bg=np.zeros((H,W),np.float32)
for P in ([(100,0),(1000,0),(960,150),(700,60),(560,250),(330,240),(170,420),(100,420)],[(2130,0),(2330,0),(2310,330),(2190,190)]): cv2.fillPoly(bg,[(np.array(P)*s).astype(np.int32)],1.)
bg=cv2.GaussianBlur(bg,(0,0),5)*(1-np.clip(sum(rot),0,1)); L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
b=np.clip((L-150)/70,0,1)*bg; k,lab=cv2.connectedComponents((cv2.GaussianBlur(b,(0,0),3)>.25).astype(np.uint8)); rs=np.random.default_rng(5); ph=rs.uniform(0,6.28,k); cy=rs.integers(1,4,k); print('燈',k-1)
phi=ph[lab]; cyc=cy[lab].astype(np.float32)
glowc=np.dstack([np.full((H,W),v,np.float32) for v in (70,140,215)])
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','832x468','-r','16','-i','-','-vf','scale=853:480:flags=lanczos,crop=832:480','-c:v','libx264','-crf','20','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','www/assets/cgv/g_debut.mp4'],stdin=subprocess.PIPE)
for t in range(N):
    a=2*math.pi*t/N; dx=np.zeros((H,W),np.float32); dy=np.zeros((H,W),np.float32)
    for (c,f,h,n,q),r,w in zip(Q,rot,hw):
        th=math.radians(.75)*math.sin(a*2+q); X=xx-n[0]*s; Y=yy-n[1]*s
        dx+=-Y*th*r/tot; dy+=X*th*r/tot
        tip=np.clip((yy-(c[1]-h[1])*s)/(2*h[1]*s),0,1)*.7+.3      # 髮尾動得多
        dx+=w*tip*(3.4*np.sin(a*3+q-yy/(60*s)*.55+xx/(170*s))+1.6*np.sin(a*5+q*2-yy/(34*s)*.5)); dy+=w*tip*1.3*np.sin(a*3+q+xx/(60*s)*.6)
    br=math.sin(a*2); dy+=1.9*br*body*person*(.6+.4*np.sin(xx/260))
    fr=cv2.remap(im,xx-dx,yy-dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    m=np.where(lab>0,np.sin(a*cyc+phi),0).astype(np.float32)*b
    gl=cv2.resize(cv2.GaussianBlur(cv2.resize(m,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),6),(W,H))
    fr=fr*(1+.16*m[...,None])+glowc*(gl*.55*bg)[...,None]
    p.stdin.write(cv2.resize(np.clip(fr,0,255).astype(np.uint8),(832,468),interpolation=cv2.INTER_AREA).tobytes())
p.stdin.close();p.wait()
