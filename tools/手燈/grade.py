import sys,numpy as np,cv2,OpenEXR
from PIL import Image
def load(p):
    return {(q.name() or '')+'.'+k:v for q in OpenEXR.File(p).parts for k,v in q.channels.items()}
def hexl(h): v=np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); return v**2.2
def grade(p,hexc,glow=1.0,exp=1.0):
    c=load(p); g=lambda n:next(v.pixels for k,v in c.items() if n in k); 
    env=g('Combined_env')[...,:3].astype('f4'); fan=g('Combined_fan')[...,:3].astype('f4').mean(-1); A=np.clip(next(v.pixels for k,v in c.items() if k.endswith('Combined'))[...,3],0,1).astype('f4')
    den=lambda x:cv2.medianBlur(x,3); env=np.where(env>8,den(env),env); 
    col=hexl(hexc); col=col/col.max(); H=fan.shape[0]
    b=sum(w*cv2.GaussianBlur(np.minimum(fan,6),(0,0),H*s) for s,w in ((.004,.35),(.014,.22),(.035,.10)))*glow
    yy,xx=np.mgrid[0:H,0:fan.shape[1]]; ed=np.minimum(np.minimum(xx,fan.shape[1]-1-xx),np.minimum(yy,H-1-yy))/(H*.045); b=b*np.clip(ed,0,1)**2
    L=(fan+b)[...,None]
    hot=np.clip((L-1.1)/3.2,0,1)**.8   # 亮的地方往白走
    lit=(1-np.exp(-L*1.25*exp))*(col*(1-hot)+hot*(.25*col+.75))
    lum=env.max(-1,keepdims=True); e=env/np.maximum(lum,1e-4)*(1-np.exp(-lum*1.15)); e=np.clip(e*(1-.0*lum)+np.clip(lum-1.6,0,2)*.12,0,1); e=e**1.18
    P=np.clip(e+lit*(1-e*.6),0,1)**(1/2.2)
    a=np.clip(np.maximum(A,P.max(-1)),0,1)
    s=np.clip(P/np.maximum(a[...,None],1e-3),0,1)
    return Image.fromarray((np.dstack([s,a])*255+.5).astype('u1'),'RGBA')
if __name__=='__main__':
    d=sys.argv[1]; ims=[]
    for k,h in zip(('star','moon','rose'),sys.argv[2:5]):
        im=grade(f'{d}/{k}.exr',h); bg=Image.new('RGBA',im.size,(20,14,30,255)); bg.alpha_composite(im); ims.append(bg.convert('RGB'))
    W=sum(i.width for i in ims); o=Image.new('RGB',(W,ims[0].height)); x=0
    for i in ims: o.paste(i,(x,0)); x+=i.width
    o.save(sys.argv[5],quality=92)
