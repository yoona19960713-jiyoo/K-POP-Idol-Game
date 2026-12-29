from PIL import Image,ImageDraw
import numpy as np,cv2,json
R='/home/user/k-pop-idol-game/www/assets/'; C={'hiyori':(433,1461),'haeun':(466,1486),'yeseul':(480,1472)}; OFF={'hiyori':(294,25),'haeun':(278,9),'yeseul':(266,15)}
P=['heart','drink','phone','mic','bag','wave','point','peace','clasp','hipone']; H=620; PAD=120
out={}
for n in C:
  cw,ch=C[n]; ox,oy=OFF[n]
  for p in P:
    im=np.array(Image.open(f'{R}pose/{n}_{p}.webp').convert('RGB')); mk=np.array(Image.open(f'{R}pose/cut/{n}_{p}.webp').convert('RGBA')); mk=mk[...,3] if mk[...,3].min()<250 else mk[...,0]
    x0=ox-PAD; w=cw+2*PAD; c=im[oy:oy+H,x0:x0+w]; m=mk[oy:oy+H,x0:x0+w]>128
    lab=cv2.cvtColor(c.astype(np.float32)/255,cv2.COLOR_RGB2LAB); L,a,b=lab[...,0],lab[...,1],lab[...,2]
    s=((L>55)&(a>5)&(b>1.5)&m); s[:215]=0
    s=cv2.morphologyEx(s.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)));s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((3,3)))
    k,lb,st,ce=cv2.connectedComponentsWithStats(s); s=np.isin(lb,[i for i in range(1,k) if st[i,4]>150])
    out[(n,p)]=s; v=c.copy(); v[s]=(v[s]*.4+np.array([255,0,0])*.6).astype(np.uint8); out[(n,p,'v')]=v
for n in C:
  W=C[n][0]+2*PAD; S=Image.new('RGB',(W*4,H*3))
  for i,p in enumerate(P):
    I=Image.fromarray(out[(n,p,'v')]); d=ImageDraw.Draw(I)
    for g in range(0,H,50): d.line((0,g,W,g),fill=(0,0,255)); d.text((2,g),str(g),fill=(0,0,0))
    for g in range(-100,W-PAD,50): d.line((g+PAD,0,g+PAD,H),fill=(0,140,0)); d.text((g+PAD,2),str(g),fill=(0,0,0))
    S.paste(I,(i%4*W,i//4*H))
  S.save(f'/tmp/{n}.png')
A={'hiyori':{
 'heart':([[(0,440),(50,415),(108,378),(150,300),(215,275),(215,385),(100,470),(0,490)],[(215,275),(285,285),(330,360),(385,410),(440,440),(440,490),(390,480),(300,420),(215,385)]],[]),
 'drink':([[(45,455),(100,445),(165,440),(175,370),(270,370),(300,430),(370,465),(375,525),(300,500),(180,495),(45,505)]],[[(198,372),(268,372),(268,395),(256,490),(207,490)]]),
 'phone':([[(40,460),(95,450),(115,400),(135,385),(195,385),(195,420),(190,480),(90,525),(40,525)]],[[(133,389),(190,392),(182,440),(135,430)]]),
 'mic':([[(40,430),(90,385),(120,320),(130,260),(192,262),(192,330),(140,370),(95,460),(60,505),(40,505)]],[[(158,235),(175,218),(198,225),(200,250),(185,262),(160,335),(150,378),(130,372),(135,345),(150,290)]]),
 'bag':([[(105,380),(105,300),(165,300),(165,350),(140,400),(60,510),(20,510),(30,440),(80,400)]],[]),
 'wave':([[(-60,230),(60,230),(75,330),(95,420),(110,500),(50,500),(40,330)]],[]),
 'point':([[(-90,215),(20,215),(90,230),(105,240),(105,310),(20,340),(-90,330)]],[]),
 'peace':([[(-60,430),(40,430),(40,480),(85,455),(130,470),(130,540),(-60,540)]],[])},
 'yeseul':{
 'heart':([[(0,420),(60,400),(150,350),(200,290),(240,275),(270,280),(270,375),(200,370),(80,470),(0,480)],[(270,280),(310,275),(360,340),(440,400),(490,440),(490,480),(430,465),(340,370),(270,375)]],[]),
 'drink':([[(85,470),(140,455),(230,410),(235,370),(310,370),(320,470),(250,470),(170,500),(85,525)]],[[(237,335),(305,335),(305,360),(295,450),(250,450),(240,380)]]),
 'phone':([[(85,475),(140,465),(240,420),(290,420),(300,480),(240,490),(180,510),(85,530)]],[]),
 'mic':([[(80,440),(110,410),(150,350),(165,285),(215,285),(215,360),(170,400),(130,470),(100,515),(80,515)]],[[(190,262),(205,253),(222,262),(222,285),(205,300),(185,395),(180,403),(163,398),(170,340),(192,300)]]),
 'bag':([[(95,470),(140,455),(230,420),(290,380),(340,375),(340,425),(240,470),(170,505),(95,520)]],[]),
 'wave':([[(85,310),(125,310),(170,360),(180,400),(170,440),(135,470),(120,440),(95,380)],[(110,460),(170,455),(230,485),(370,480),(400,520),(180,535),(130,520)],[(90,440),(170,430),(140,470),(110,520),(90,500)]],[]),
 'point':([[(-20,190),(60,200),(130,240),(140,270),(140,315),(20,320),(-20,290)]],[]),
 'peace':([[(-5,440),(60,430),(100,460),(190,450),(195,510),(140,525),(100,510),(0,460)]],[]),
 'clasp':([[(95,480),(140,470),(240,550),(300,570),(300,600),(240,600),(95,530)]],[]),
 'hipone':([[(-30,420),(20,415),(100,490),(180,480),(225,500),(225,560),(110,570),(-10,450)]],[])},
 'haeun':{'heart':([[(-60,350),(50,310),(150,290),(190,262),(330,262),(375,285),(430,320),(540,350),(540,420),(420,400),(330,350),(250,365),(160,350),(20,420),(-60,420)]],[]),
 'point':([[(80,265),(165,265),(170,350),(80,355)]],[])}}
X0,X1,Y0,Y1=-100,540,200,600
for n in A:
  ps=list(A[n]); at=Image.new('L',((X1-X0)*len(ps),Y1-Y0)); prev=[]
  for i,p in enumerate(ps):
    s=out[(n,p)]; hh,ww=s.shape; g=lambda pts:cv2.fillPoly(np.zeros((hh,ww),np.uint8),[np.array([(x+PAD,y) for x,y in pts],np.int32)],1)
    lo=np.zeros((hh,ww),np.uint8)
    for q in A[n][p][0]: lo|=g(q)
    a=(s&(lo>0)).astype(np.uint8); a=cv2.morphologyEx(np.pad(a,30),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))[30:-30,30:-30]&lo
    if p=='heart': # 愛心中間是空的
      c=cv2.morphologyEx((s&(lo>0)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); z=g([(195,280),(290,280),(290,350),(195,350)] if n!='yeseul' else [(220,300),(310,300),(310,365),(220,365)]); a=np.where(z>0,c,a)
    k,lb,st,_=cv2.connectedComponentsWithStats(a); a=np.isin(lb,[j for j in range(1,k) if st[j,4]>200]).astype(np.uint8)
    ob=np.zeros_like(a)
    for q in A[n][p][1]: ob|=g(q)
    m=np.where(ob>0,128,a*255).astype(np.uint8)
    cell=np.zeros((Y1-Y0,X1-X0),np.uint8); src=m[Y0:Y1,X0+PAD:min(ww,X1+PAD)]; cell[:,:src.shape[1]]=src
    at.paste(Image.fromarray(cell),(i*(X1-X0),0))
    im=np.array(Image.open(f'{R}pose/{n}_{p}.webp').convert('RGB')); ox,oy=OFF[n]; c=im[oy+Y0:oy+Y1,ox+X0:ox+X1].copy(); c[cell==255]=c[cell==255]*.5+np.array([127,0,0]); c[cell==128]=c[cell==128]*.5+np.array([0,0,127]); prev.append(c.astype(np.uint8))
  at.save(f'/home/user/k-pop-idol-game/www/assets/hair/{n}_a.webp',lossless=True); print(n,ps)
  while len(prev)%4: prev.append(np.zeros_like(prev[0]))
  Image.fromarray(np.vstack([np.hstack(prev[j:j+4]) for j in range(0,len(prev),4)])).save(f'/tmp/m_{n}.png')
