# 產生遊戲內嵌字型子集:Big5 常用字 5401 + 遊戲檔案用到的所有字 + 標點/假名/拉丁
import glob, os, sys, time
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
W='/home/claude/w'; G=W+'/工具程式/K-POP-Idol-Game/www'; OUT=sys.argv[1]
os.makedirs(OUT,exist_ok=True)
cs=set()
for b1 in range(0xA4,0xC7):           # Big5 常用字 A440–C67E
    for b2 in list(range(0x40,0x7F))+list(range(0xA1,0xFF)):
        if (b1,b2)>(0xC6,0x7E): break
        try: cs.add(bytes([b1,b2]).decode('big5'))
        except: pass
for b1 in range(0xA1,0xA4):           # Big5 符號區
    for b2 in list(range(0x40,0x7F))+list(range(0xA1,0xFF)):
        try: cs.add(bytes([b1,b2]).decode('big5'))
        except: pass
files=glob.glob(G+'/*.js')+glob.glob(G+'/assets/*.js')+[G+'/index.html']+glob.glob(W+'/*.md')+[W+'/原型網頁/claude-studio.html']
for f in files: cs|=set(open(f,encoding='utf-8').read())
for a,b in [(0x20,0x7E),(0xA0,0xFF),(0x2000,0x206F),(0x2100,0x214F),(0x2190,0x21FF),(0x2460,0x24FF),(0x2500,0x257F),(0x25A0,0x25FF),(0x2600,0x26FF),(0x2700,0x27BF),(0x3000,0x303F),(0x3040,0x30FF),(0xFF00,0xFFEF)]:
    cs|=set(chr(c) for c in range(a,b+1))
cs={c for c in cs if ord(c)>=0x20}
uni=sorted(ord(c) for c in cs)
print('codepoints',len(uni))
def build(src,name,weights,latin=False,extra_axes=None):
    t=time.time(); f=TTFont(src)
    o=subset.Options(); o.layout_features=['*']; o.name_IDs=['*']; o.notdef_outline=True; o.hinting=False
    s=subset.Subsetter(o)
    s.populate(unicodes=[u for u in uni if (u<0x2100 if latin else True)]); s.subset(f)
    for w in weights:
        loc={'wght':w}; loc.update(extra_axes or {})
        g=instancer.instantiateVariableFont(TTFont(reader=None) if False else f, loc, inplace=False)
        g.flavor='woff2'; p=f'{OUT}/{name}-{w}.woff2'; g.save(p)
        print(p, os.path.getsize(p)//1024,'KB', round(time.time()-t,1),'s')
build('/home/claude/fonts/Archivo[wdth,wght].ttf','archivo',[600,800],latin=True,extra_axes={'wdth':100})
build('/home/claude/fonts/NotoSerifTC[wght].ttf','serif',[600,700])
build('/home/claude/fonts/NotoSansTC[wght].ttf','sans',[400,500,700])
