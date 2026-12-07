# 內嵌字型(2026-10-24 使用者選定):標題=霞鶩文楷 TC(LXGW WenKai TC),內文=芫荽(Iansui)
# 基本檔:Big5 常用字 5401+符號區+遊戲與文件用字+標點/假名/拉丁;延伸檔 x:Big5 次常用字(用到才載入)
import glob, os, sys, time
from fontTools import subset
from fontTools.ttLib import TTFont
W='/home/claude/w'; G=W+'/工具程式/K-POP-Idol-Game/www'; C='/home/claude/fonts/cand/'; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
def big5(lo,hi):
    s=set()
    for b1 in range(lo[0],hi[0]+1):
        for b2 in list(range(0x40,0x7F))+list(range(0xA1,0xFF)):
            if lo<=(b1,b2)<=hi:
                try: s.add(bytes([b1,b2]).decode('big5'))
                except: pass
    return s
base=big5((0xA4,0x40),(0xC6,0x7E))|big5((0xA1,0x40),(0xA3,0xFE))
for f in glob.glob(G+'/*.js')+glob.glob(G+'/assets/*.js')+[G+'/index.html']+glob.glob(W+'/*.md')+[W+'/原型網頁/claude-studio.html']:
    base|=set(open(f,encoding='utf-8').read())
for a,b in [(0x20,0x7E),(0xA0,0xFF),(0x2000,0x206F),(0x2100,0x214F),(0x2190,0x21FF),(0x2460,0x24FF),(0x2500,0x257F),(0x25A0,0x25FF),(0x2600,0x26FF),(0x2700,0x27BF),(0x3000,0x303F),(0x3040,0x30FF),(0xFF00,0xFFEF)]:
    base|=set(chr(c) for c in range(a,b+1))
base={ord(c) for c in base if ord(c)>=0x20}
ext={ord(c) for c in big5((0xC9,0x40),(0xF9,0xD5))}-base
print('base',len(base),'ext',len(ext))
def sub(src,uni,out):
    t=time.time(); f=TTFont(src); o=subset.Options(); o.layout_features=['*']; o.name_IDs=['*']; o.notdef_outline=True; o.hinting=False; o.flavor='woff2'
    s=subset.Subsetter(o); s.populate(unicodes=uni); s.subset(f); f.flavor='woff2'; f.save(out)
    print(os.path.basename(out),os.path.getsize(out)//1024,'KB',round(time.time()-t,1),'s')
sub(C+'Iansui-Regular.ttf',base,OUT+'/iansui-400.woff2')
for w,fn in [(400,'LXGWWenKaiTC-Regular.ttf'),(700,'LXGWWenKaiTC-Bold.ttf')]:
    sub(C+fn,base,f'{OUT}/wenkai-{w}.woff2'); sub(C+fn,ext,f'{OUT}/wenkai-{w}x.woff2')
