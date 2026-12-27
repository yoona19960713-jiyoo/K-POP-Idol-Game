"""NOXVEIL 手燈三款的 3D 模型。python 手燈_3D.py star|moon|rose 輸出夾 高度 取樣
輸出兩張 EXR:env(材質和環境反光)、fan(燈光,白色);上色用 輸出六色.py,一次算圖就能換任何應援色。"""
import bpy, bmesh, math, sys, random
from math import sin,cos,pi,tau
from mathutils import Vector, Matrix
kind,out,H,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; vl=sc.view_layers[0]
# ---------- 材質 ----------
def mat(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
GOLD=mat('gold',Base_Color=(1,.62,.24,1),Metallic=1,Roughness=.22)
BLACK=mat('lacquer',Base_Color=(.012,.009,.018,1),Roughness=.22,Coat_Weight=1,Coat_Roughness=.04)
SATIN=mat('satin',Base_Color=(.03,.025,.045,1),Roughness=.42,Metallic=.35,Coat_Weight=.5,Coat_Roughness=.12)
def glass(rough=0,ior=1.3):
    m=bpy.data.materials.new('glass'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    o=n.new('ShaderNodeOutputMaterial'); t=n.new('ShaderNodeBsdfTransparent'); g=n.new('ShaderNodeBsdfGlossy'); x=n.new('ShaderNodeMixShader'); f=n.new('ShaderNodeFresnel')
    f.inputs['IOR'].default_value=ior; g.inputs['Roughness'].default_value=rough; ge=n.new('ShaderNodeNewGeometry'); mm=n.new('ShaderNodeMath'); mm.operation='MULTIPLY'; iv=n.new('ShaderNodeMath'); iv.operation='SUBTRACT'; iv.inputs[0].default_value=1; l.new(ge.outputs['Backfacing'],iv.inputs[1]); l.new(f.outputs[0],mm.inputs[0]); l.new(iv.outputs[0],mm.inputs[1]); l.new(mm.outputs[0],x.inputs[0]); l.new(t.outputs[0],x.inputs[1]); l.new(g.outputs[0],x.inputs[2]); l.new(x.outputs[0],o.inputs[0]); return m
CLEAR=glass(.11,1.42)
def lamp(s): return mat('lamp',Base_Color=(0,0,0,1),Emission_Color=(1,1,1,1),Emission_Strength=s,Roughness=.3)
def crystal(e,edge=2.2,rough=.08):   # 會發光的水晶:正面柔、邊緣亮
    m=mat('crystal',Base_Color=(1,1,1,1),Transmission_Weight=.75,Roughness=rough,IOR=1.45,Emission_Color=(1,1,1,1)); n=m.node_tree.nodes; l=m.node_tree.links
    w=n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.35; r=n.new('ShaderNodeMath'); r.operation='MULTIPLY_ADD'; r.inputs[1].default_value=edge; r.inputs[2].default_value=e
    l.new(w.outputs['Facing'],r.inputs[0]); l.new(r.outputs[0],n['Principled BSDF'].inputs['Emission Strength']); return m
# ---------- 造型工具 ----------
def add(o,m,g='env',smooth=True):
    sc.collection.objects.link(o) if o.name not in sc.collection.objects else None
    o.data.materials.append(m); o.lightgroup=g
    if smooth and o.type=='MESH': o.data.shade_smooth()
    return o
def mesh(V,F,name='m'): d=bpy.data.meshes.new(name); d.from_pydata(V,[],F); d.update(); return bpy.data.objects.new(name,d)
def grid(fn,nu,nv,closeu=False):
    V=[fn(i/(nu if closeu else nu-1),j/(nv-1)) for j in range(nv) for i in range(nu)]; F=[]
    for j in range(nv-1):
        for i in range(nu if closeu else nu-1): a=j*nu+i; b=j*nu+(i+1)%nu; F.append((a,b,b+nu,a+nu))
    return mesh(V,F)
def lathe(P,n=128):   # P=[(半徑,高)]
    return grid(lambda u,v:(P[round(v*(len(P)-1))][0]*cos(u*tau),P[round(v*(len(P)-1))][0]*sin(u*tau),P[round(v*(len(P)-1))][1]),n,len(P),True)
def sphere(r,c=(0,0,0)): 
    o=grid(lambda u,v:(c[0]+r*sin(v*pi)*cos(u*tau),c[1]+r*sin(v*pi)*sin(u*tau),c[2]-r*cos(v*pi)),128,65,True); b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free(); return o
def tube(P,r,closed=False,taper=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=closed; s.use_smooth=True
    for i,p in enumerate(P): s.points[i].co=(*p,1); s.points[i].radius=(sin(pi*i/(len(P)-1))**.6+.02 if taper is True else taper(i/(len(P)-1)) if taper else 1)
    return bpy.data.objects.new('t',c)
def ring(r,z,w,m=GOLD,g='env'): return add(tube([(r*cos(a/96*tau),r*sin(a/96*tau),z) for a in range(96)],w,True),m,g)
def sharp(o,w=.02,seg=2):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.35; return o
def star2d(n,R,r,rot=pi/2): return [((R if i%2==0 else r)*cos(rot+i*pi/n),(R if i%2==0 else r)*sin(rot+i*pi/n)) for i in range(2*n)]
def gemstar(R,r,d,c=(0,0,0),n=5):   # 切面星星:前後各一個尖頂
    S=star2d(n,R,r); V=[(c[0]+x,c[1],c[2]+z) for x,z in S]+[(c[0],c[1]-d,c[2]),(c[0],c[1]+d,c[2])]; k=2*n
    return mesh(V,[(i,(i+1)%k,k) for i in range(k)]+[((i+1)%k,i,k+1) for i in range(k)])
def drop(c,h,w): return lathe_at([(0,0),(w*.55,h*.1),(w,h*.3),(w*.62,h*.62),(w*.2,h*.9),(0,h)],c,8)
def lathe_at(P,c,n): o=lathe(P,n); o.data.transform(Matrix.Translation(Vector(c)+Vector((0,0,-P[-1][1])))); return o
# ---------- 握柄(三款共用骨架) ----------
def handle(top,vine=False):
    # 杯座
    add(lathe([(.02,top+.02),(.5,top+.02),(.56,top-.02),(.5,top-.1),(.34,top-.2),(.25,top-.3),(.235,top-.36)]),BLACK); ring(.55,top,.035); ring(.36,top-.19,.018); ring(.262,top-.36,.04)
    add(lathe([(.225,top-.4),(.225,top-.47)]),lamp(5),'fan'); ring(.262,top-.51,.04)
    a,b=top-.51,top-2.35; P=[]
    for i in range(40): t=i/39; P.append((.235-.045*sin(t*pi*.5)+.028*t**6,a+(b-a)*t))
    add(lathe(P),BLACK)
    rad=lambda t:.235-.045*sin(t*pi*.5)+.028*t**6
    if vine:
        add(tube([((rad(t)+.012)*cos(5.2*pi*t+.4),(rad(t)+.012)*sin(5.2*pi*t+.4),a+(b-a)*t) for t in [i/160 for i in range(161)]],.02),GOLD)
        for i in range(13):
            t=.05+i*.073; g=5.2*pi*t+.4; p=Vector(((rad(t)+.01)*cos(g),(rad(t)+.01)*sin(g),a+(b-a)*t)); d=Vector((cos(g),sin(g),.55)).normalized()
            add(tube([p,p+d*.09],.022,False,lambda x:1-x*.96),GOLD)
    else:
        for k in range(3):   # 像薄紗一樣往下繞的細金線
            add(tube([((rad(t)+.004)*cos(1.5*pi*t+k*tau/3-.9),(rad(t)+.004)*sin(1.5*pi*t+k*tau/3-.9),a+(b-a)*t) for t in [i/120 for i in range(121)]],.0075),GOLD)
    # 按鈕
    z=a-.32; o=add(lathe([(0,.06),(.06,.055),(.085,.03),(.09,0)],64),lamp(3.2),'fan'); o.rotation_euler=(pi/2,0,0); o.location=(0,-rad(.18)+.01,z)
    o=ring(.098,0,.016); o.rotation_euler=(pi/2,0,0); o.location=(0,-rad(.18)-.002,z)
    ring(rad(1)+.012,b,.032); add(lathe([(rad(1),b),(.19,b-.1),(.2,b-.14)]),BLACK); ring(.2,b-.15,.022); add(lathe([(.19*cos(i/16*pi/2),b-.16-.17*sin(i/16*pi/2)) for i in range(17)]),GOLD)
random.seed(3)
if kind=='star':     # 星軌:玻璃球裡的切面星星,外面兩道金色星軌
    add(sphere(1.0),CLEAR); FM=mat('facet',Base_Color=(.03,.03,.03,1),Roughness=.06,Coat_Weight=1,Coat_Roughness=.02,Emission_Color=(1,1,1,1)); n=FM.node_tree.nodes; l=FM.node_tree.links; at=n.new('ShaderNodeAttribute'); at.attribute_name='lit'; l.new(at.outputs['Fac'],n['Principled BSDF'].inputs['Emission Strength'])
    o=gemstar(.66,.30,.27); A=o.data.attributes.new('lit','FLOAT','CORNER')
    for f in o.data.polygons:
        for q in f.loop_indices: co=o.data.vertices[o.data.loops[q].vertex_index].co; A.data[q].value=((1.25,.34)[f.index%2]+.12*sin(f.index*2.3))*(1 if math.hypot(co.x,co.z)>.05 else 3.2)
    add(o,FM,'fan',False)
    S=star2d(5,.66,.30); add(tube([(x*1.01,0,z*1.01) for x,z in S],.013,True),GOLD)
    for ax,tilt,r in ((.42,1.22,1.16),(-.5,1.30,1.25)):
        M=Matrix.Rotation(ax,4,'Y')@Matrix.Rotation(tilt-pi/2,4,'X'); C=lambda a:M@Vector((r*cos(a),r*sin(a),0))
        add(tube([C(i/160*tau) for i in range(160)],.02,True),GOLD)
        for a in ((-.75,-2.5) if ax>0 else (-1.2,)): add(gemstar(.13,.055,.05,tuple(C(a)),4),lamp(5),'fan',False)
    for i in range(46):   # 球裡的星塵
        v=Vector([random.gauss(0,1) for _ in range(3)]).normalized()*random.uniform(.6,.93); add(sphere(random.choice([.008,.012,.02]),v),lamp(14),'fan')
    add(lathe([(.42,-.93),(.5,-.88),(.56,-.8)]),GOLD); 
    for i in range(10): a=i/10*tau+.31; add(tube([Vector((1.012*sin(t)*cos(a),1.012*sin(t)*sin(a),-1.012*cos(t))) for t in [.5+.3*j/12 for j in range(13)]],.034,False,lambda x:1-x*.9),GOLD)
    handle(-.92)
if kind=='moon':     # 月紗:弦月托著一顆光,薄紗繞著它
    r0,r1,dx,dz=1.12,.86,.23,.25; d=math.hypot(dx,dz); ph=math.atan2(dz,dx)
    # 兩圓交點
    x=(d*d+r0*r0-r1*r1)/(2*d); al=math.acos(x/r0); be=math.acos((x-d)/r1)
    N=90; outer=[(r0*cos(ph+al+(tau-2*al)*i/N),r0*sin(ph+al+(tau-2*al)*i/N)) for i in range(N+1)]; inner=[(dx+r1*cos(ph+be+(tau-2*be)*i/N),dz+r1*sin(ph+be+(tau-2*be)*i/N)) for i in range(N+1)]
    def body(u,v):   # 截面是一個橢圓墊子
        i=round(v*N); a=Vector((outer[i][0],0,outer[i][1])); b=Vector((inner[i][0],0,inner[i][1])); m=(a+b)/2; h=(a-b)/2; w=h.length; q=.19*min(1,w/.12)
        s=lambda x:math.copysign(abs(x)**.72,x); return tuple(m+h*s(cos(u*tau))+Vector((0,q*s(sin(u*tau)),0)))
    add(grid(body,64,N+1,True),BLACK)
    for y in (-.15,.15): add(tube([((outer[i][0]*.965+inner[i][0]*.035),y*min(1,sin(pi*i/N)*4),(outer[i][1]*.965+inner[i][1]*.035)) for i in range(N+1)],.026,False,lambda x:min(1,sin(pi*x)*5+.15)),GOLD)
    add(tube([(inner[i][0],0,inner[i][1]) for i in range(4,N-3)],.05,False,True),lamp(5.5),'fan')
    for t,s in ((.30,.05),(.40,.085),(.5,.12),(.6,.085),(.7,.05)):   # 月身上的小星
        i=round(t*N); c=((outer[i][0]+inner[i][0])/2,-.185,(outer[i][1]+inner[i][1])/2); add(gemstar(s,s*.36,.035,c,4),GOLD,'env',False)
    c=(dx+.03,0,dz+.03); add(sphere(.56,c),CLEAR); add(sphere(.24,c),lamp(4.2),'fan')
    def veil(k):
        ax=Matrix.Rotation((.55,-.75)[k],3,'Y')@Matrix.Rotation((.42,-.36)[k],3,'X')
        def f(u,v):
            t=u*tau*.93+(2.4,.3)[k]; w=(v-.5)*(.30,.2)[k]*sin(pi*u)**.6; r=(.70,.80)[k]+.02*sin(3*t); q=ax@Vector((r*cos(t),r*sin(t),w+.05*sin(2*t+k))); return tuple(Vector(c)+q)
        return f
    VE=bpy.data.materials.new('veil'); VE.use_nodes=True; n=VE.node_tree.nodes; l=VE.node_tree.links; n.clear(); o=n.new('ShaderNodeOutputMaterial'); T=n.new('ShaderNodeBsdfTransparent'); E=n.new('ShaderNodeEmission'); E.inputs[1].default_value=1.5; M=n.new('ShaderNodeMixShader'); W=n.new('ShaderNodeLayerWeight'); W.inputs[0].default_value=.45; K=n.new('ShaderNodeMath'); K.operation='MULTIPLY_ADD'; K.inputs[1].default_value=.6; K.inputs[2].default_value=.22
    l.new(W.outputs['Facing'],K.inputs[0]); l.new(K.outputs[0],M.inputs[0]); l.new(T.outputs[0],M.inputs[1]); l.new(E.outputs[0],M.inputs[2]); l.new(M.outputs[0],o.inputs[0])
    for k in (0,1): add(grid(veil(k),160,12),VE,'fan')
    handle(-1.02)
if kind=='rose':     # 夜薔薇:一層層透光的花瓣,金色花萼和帶刺的藤
    PET=mat('petal',Base_Color=(.02,.02,.02,1),Roughness=.28,Coat_Weight=.35,Coat_Roughness=.1,Alpha=.93,Emission_Color=(1,1,1,1)); n=PET.node_tree.nodes; l=PET.node_tree.links
    at=n.new('ShaderNodeAttribute'); at.attribute_name='lip'; w=n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.3; e=n.new('ShaderNodeMath'); e.operation='MULTIPLY_ADD'; e.inputs[1].default_value=.16; l.new(w.outputs['Facing'],e.inputs[0]); l.new(at.outputs['Fac'],e.inputs[2]); l.new(e.outputs[0],n['Principled BSDF'].inputs['Emission Strength'])
    objs=[]
    L=[(2,.12,.74,.0,1.9),(3,.23,.80,.02,1.35),(3,.36,.86,.06,1.25),(4,.50,.88,.14,1.02),(5,.65,.84,.24,.88),(5,.80,.72,.34,.80)]   # 片數,半徑,高,外翻,寬
    for q,(m,R,hh,curl,wd) in enumerate(L):
        for k in range(m):
            p0=k/m*tau+q*.9
            def f(u,v,p0=p0,R=R,hh=hh,curl=curl,wd=wd,q=q):
                s=(u-.5)*2; wv=(.25+.75*sin(min(1,v*1.02)*pi*.5)**1.2)*(1-.22*max(0,v-.72)/.28); a=p0+s*wd*wv; top=hh*(1-.17*abs(s)**2.6*(v))   # 上緣圓弧
                rr=R*(sin(min(1,v*1.25)*pi*.5)**.75)+curl*max(0,v-.55)**1.6*2.2-.05*s*R; z=-.42+top*v*1.18-curl*max(0,v-.72)**2*4.2
                return (rr*cos(a),rr*sin(a),z)
            o=grid(f,33,29); A=o.data.attributes.new('lip','FLOAT','POINT')
            for i in range(29*33): vv=(i//33)/28; uu=abs((i%33)/16-1); A.data[i].value=(.012+.42*vv**2.6+1.0*vv**16+.16*uu**7*vv)*(1.3-.09*q)
            s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.016; add(o,PET,'fan'); objs.append(o)
            e=add(tube([f(i/40,1) for i in range(41)],.0085),GOLD); objs.append(e)
    objs.append(add(sphere(.13,(0,0,-.02)),lamp(16),'fan')); objs.append(add(sphere(.1,(0,0,-.36)),lamp(16),'fan'))
    for i in range(6):
        a=i/6*tau+.2
        def sp(u,v,a=a): w=.17*sin(pi*min(1,v*.9+.1))**.8*(u-.5)*2; r=.12+.74*v**.8; z=-.52+.36*v**1.7-.18*max(0,v-.75); return (r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),z+.05*abs(u-.5)*2)
        o=grid(sp,9,20); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02; objs.append(add(o,GOLD))
    X=Matrix.Translation((0,0,-.45))@Matrix.Rotation(math.radians(33),4,'X')@Matrix.Translation((0,0,.45))
    for o in objs: o.matrix_world=X@o.matrix_world
    handle(-.56,True)
# ---------- 燈和相機 ----------
sc.world=w=bpy.data.worlds.new('w'); w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.24,.20,.24,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5; w.lightgroup='env'
def area(p,s,e,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size,d.size_y=s; d.energy=e; d.color=col; o=bpy.data.objects.new('a',d); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector((0,0,-1.2))-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.lightgroup='env'; o.visible_camera=False
area((-4.5,-3.5,2.5),(1.0,6),620); area((4.8,-2.2,.5),(.5,6),420,(.85,.88,1)); area((0,-2,6),(3,1.5),330,(1,.94,.9)); area((2.5,5,1),(2,6),380,(.8,.85,1)); area((-1.2,-7,-1),(1.2,3),120)
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); sc.camera=cam
top,bot={'star':1.38,'moon':1.32,'rose':1.12}[kind],{'star':-3.68,'moon':-3.78,'rose':-3.3}[kind]; zc=(top+bot)/2; span=top-bot
cam.location=(0,-22,zc+1.2); cam.rotation_euler=(Vector((0,0,zc))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=1; cd.sensor_fit='VERTICAL'; cd.sensor_height=24; cd.lens=24*22/span
r=sc.render; r.engine='CYCLES'; r.resolution_y=H; r.resolution_x=round(H*3.1/5.06); r.film_transparent=True; sc.cycles.film_transparent_glass=True; sc.cycles.samples=SPP; sc.cycles.use_denoising=False; sc.cycles.max_bounces=14; sc.cycles.transparent_max_bounces=24; sc.cycles.transmission_bounces=12; sc.cycles.sample_clamp_indirect=6; r.threads_mode='AUTO'
sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.02
for g in ('env','fan'): vl.lightgroups.add(name=g)
r.image_settings.file_format='OPEN_EXR_MULTILAYER' if hasattr(r.image_settings,'media_type') is False else r.image_settings.file_format
try: r.image_settings.media_type='MULTI_LAYER_IMAGE'
except Exception as e: print(e)
r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.filepath=f'{out}/{kind}.exr'; bpy.ops.render.render(write_still=True)
