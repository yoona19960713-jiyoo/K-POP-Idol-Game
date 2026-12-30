# 出道一週年 g_anniv1(冬天長袖版,2026-12-30)的會動照片:同「動態CG_原圖微動_g_debut.py」的做法,多了燭火搖動;手、相機、派對帽不跟著頭髮飄。
# CG 換圖後要重標下面的座標。用法(在 repo 根目錄):python3 tools/素材處理/動態CG_原圖微動_g_anniv1.py
import cv2,numpy as np,subprocess,math
o=cv2.imread('www/assets/cg/g_anniv1.webp'); W,H=1664,936
im=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA); s=W/2560
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); N=112
# 頭(原圖座標):中心、臉半徑、頭髮半徑、頸點、相位
Q=[((590,335),(125,150),(240,270),(570,470),0.0),((875,440),(125,150),(200,220),(900,590),1.3),((1264,328),(125,150),(220,240),(1290,480),2.5),((1736,376),(130,150),(240,280),(1750,540),3.7),((2152,384),(125,150),(220,240),(2190,560),4.9)]
def g(c,r): return np.exp(-.5*(((xx-c[0]*s)/(r[0]*s))**2+((yy-c[1]*s)/(r[1]*s))**2))
hw=[];rot=[]
for c,f,h,n,p in Q:
    d=np.sqrt(((xx-c[0]*s)/(h[0]*s))**2+((yy-c[1]*s)/(h[1]*s))**2); head=np.clip((1.25-d)/.45,0,1); head=head*head*(3-2*head)
    e=np.sqrt(((xx-c[0]*s)/(f[0]*s))**2+((yy-c[1]*s)/(f[1]*s))**2); hair=head*np.clip((e-1.0)/.7,0,1); rot.append(head); hw.append(hair)
tot=np.maximum(1,sum(rot))
# 不飄的東西(1600 寬座標):相機和手、托腮的手、點奶油的手、五頂帽子
keep=np.zeros((H,W),np.float32)
for P in ([(160,190),(275,175),(285,270),(240,350),(160,340)],[(490,305),(560,300),(600,380),(560,410),(490,350)],[(1120,235),(1170,235),(1260,320),(1230,380),(1160,330)],
  [(235,10),(350,75),(255,135)],[(545,60),(610,150),(530,140)],[(645,0),(740,65),(655,120)],[(1120,45),(1165,55),(1165,155),(1085,105)],[(1385,110),(1460,65),(1500,90),(1455,205)]): cv2.fillPoly(keep,[(np.array(P)*1.6*s).astype(np.int32)],1.)
keep=cv2.GaussianBlur(cv2.dilate(keep,np.ones((9,9))),(0,0),7); hw=[h*(1-keep) for h in hw]
body=np.clip((yy-520*s)/(200*s),0,1)*np.clip((1000*s-yy)/(260*s),0,1)   # 上半身呼吸;疊在一起的手(下方)不動
person=np.clip(sum(g((c[0]+20,c[1]+330),(190,330)) for c,*_ in Q),0,1)
# 燈泡:背景裡亮而暖的點
bg=np.zeros((H,W),np.float32)
for P in ([(1240,0),(2370,0),(2370,300),(2180,130),(1900,170),(1700,150),(1400,220)],[(2380,60),(2470,60),(2470,250),(2380,250)],[(1440,225),(1500,225),(1500,265),(1440,265)]): cv2.fillPoly(bg,[(np.array(P)*s).astype(np.int32)],1.)
bg=cv2.GaussianBlur(bg,(0,0),5)*(1-np.clip(sum(rot),0,1)); L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
b=np.clip((L-150)/70,0,1)*bg; k,lab=cv2.connectedComponents((cv2.GaussianBlur(b,(0,0),3)>.25).astype(np.uint8)); rs=np.random.default_rng(5); ph=rs.uniform(0,6.28,k); cy=rs.integers(1,4,k); print('燈',k-1)
phi=ph[lab]; cyc=cy[lab].astype(np.float32)
glowc=np.dstack([np.full((H,W),v,np.float32) for v in (70,140,215)])
# 燭火:燭芯在 (925,1030),火焰往上
fx,fy=925*s,1032*s; fl=np.exp(-.5*((xx-fx)/(26*s))**2)*np.clip((fy+4*s-yy)/(12*s),0,1)*np.clip((yy-(fy-140*s))/(40*s),0,1); up=np.clip((fy-yy)/(90*s),0,1.2)
halo=np.exp(-.5*(((xx-fx)/(150*s))**2+((yy-(fy-45*s))/(140*s))**2))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','832x468','-r','16','-i','-','-vf','scale=853:480:flags=lanczos,crop=832:480','-c:v','libx264','-crf','20','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','www/assets/cgv/g_anniv1.mp4'],stdin=subprocess.PIPE)
for t in range(N):
    a=2*math.pi*t/N; dx=np.zeros((H,W),np.float32); dy=np.zeros((H,W),np.float32)
    for (c,f,h,n,q),r,w in zip(Q,rot,hw):
        th=math.radians(.75)*math.sin(a*2+q); X=xx-n[0]*s; Y=yy-n[1]*s
        dx+=-Y*th*r/tot; dy+=X*th*r/tot
        tip=np.clip((yy-(c[1]-h[1])*s)/(2*h[1]*s),0,1)*.7+.3      # 髮尾動得多
        dx+=w*tip*(3.4*np.sin(a*3+q-yy/(60*s)*.55+xx/(170*s))+1.6*np.sin(a*5+q*2-yy/(34*s)*.5)); dy+=w*tip*1.3*np.sin(a*3+q+xx/(60*s)*.6)
    br=math.sin(a*2); dy+=1.9*br*body*person*(.6+.4*np.sin(xx/260))
    dx+=fl*up*(5.5*math.sin(a*7)+3.0*math.sin(a*12+1)); dy+=-fl*up*(3.2*math.sin(a*9+.6)+1.8*math.sin(a*16))
    fr=cv2.remap(im,xx-dx,yy-dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    m=np.where(lab>0,np.sin(a*cyc+phi),0).astype(np.float32)*b
    gl=cv2.resize(cv2.GaussianBlur(cv2.resize(m,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),6),(W,H))
    fr=fr*(1+.16*m[...,None])+glowc*(gl*.55*bg)[...,None]+glowc*(halo*(.05*math.sin(a*9+.6)+.035*math.sin(a*13)))[...,None]
    p.stdin.write(cv2.resize(np.clip(fr,0,255).astype(np.uint8),(832,468),interpolation=cv2.INTER_AREA).tobytes())
p.stdin.close();p.wait()
