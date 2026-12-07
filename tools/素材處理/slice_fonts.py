# 用法:python slice_fonts.py <www 資料夾> <原始字型資料夾> <rank_tw.json>
# 把大的中文字型切成幾片(unicode-range):核心片 = 遊戲程式裡出現的字 + 最常用的 3000 字 + 所有非漢字;其餘依常用程度分片。
# 瀏覽器只會下載、解碼畫面上真的用到的那幾片 → 開遊戲時要解碼的字型從約 5.5 MB 降到核心片。
# 輸出:<www>/assets/fonts/slices/*.woff2 與 <www>/../fontfaces.css(貼進建置來源 base2.css 的 @font-face 區)
import sys, os, glob, json
from fontTools.ttLib import TTFont
from fontTools import subset
www, src, rankf = sys.argv[1], sys.argv[2], sys.argv[3]
rank = json.load(open(rankf, encoding='utf-8'))
txt = ''
for f in glob.glob(os.path.join(www,'*.js'))+glob.glob(os.path.join(www,'*.html'))+glob.glob(os.path.join(www,'assets','*.js'))+glob.glob(os.path.join(www,'assets','**','*.json'),recursive=True):
    txt += open(f, encoding='utf-8', errors='ignore').read()
GAME = set(ord(c) for c in txt)
TOP = [ord(c) for c in rank]
TOPN = int(os.environ.get('TOPN','2500'))   # 核心片收最常用的幾個字
pos = {cp:i for i,cp in enumerate(TOP)}
isCJK = lambda cp: 0x3400<=cp<=0x9FFF or 0xF900<=cp<=0xFAFF or cp>=0x20000
out = os.path.join(www,'assets','fonts','slices'); os.makedirs(out, exist_ok=True)
for f in glob.glob(os.path.join(out,'*.woff2')): os.remove(f)
def ranges(cps):
    cps = sorted(cps); r=[]; s=p=cps[0]
    for c in cps[1:]:
        if c==p+1: p=c; continue
        r.append((s,p)); s=p=c
    r.append((s,p))
    return ','.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in r)
def cut(fontfile, name, cps):
    opt = subset.Options(); opt.flavor='woff2'; opt.layout_features=['*']; opt.name_IDs=['*']; opt.notdef_outline=True; opt.hinting=False; opt.desubroutinize=True
    font = TTFont(fontfile); sub = subset.Subsetter(opt); sub.populate(unicodes=cps); sub.subset(font)
    p = os.path.join(out, name+'.woff2'); font.flavor='woff2'; font.save(p); return os.path.getsize(p)
# 字型:(檔名, family, 字重範圍, 分幾片, 是否有核心片)
SPECS = [('wenkai-400','PGG Serif','1 550'),('wenkai-700','PGG Serif','551 1000'),('iansui-400','PGG Sans','1 550'),
         ('wenkai-400x','PGG Kai X','1 550'),('wenkai-700x','PGG Kai X','551 1000')]
css = []; report = []
for base, fam, wt in SPECS:
    cm = TTFont(os.path.join(src, base+'.woff2')).getBestCmap(); have = set(cm)
    x = base.endswith('x')
    BASIC = lambda cp: cp<=0x24F or 0x2000<=cp<=0x206F or 0x3000<=cp<=0x30FF or 0xFF00<=cp<=0xFFEF
    if not x:
        core = {cp for cp in have if (not isCJK(cp) and (BASIC(cp) or cp in GAME)) or (isCJK(cp) and (cp in GAME or pos.get(cp,10**9) < TOPN))}
        misc = {cp for cp in have if not isCJK(cp)} - core
        rest = sorted({cp for cp in have if isCJK(cp)}-core, key=lambda cp:(pos.get(cp,10**9), cp))
        n = 1; groups = [('core', core)] + [(f'r{i+1}', set(rest[i*len(rest)//n:(i+1)*len(rest)//n])) for i in range(n)] + [('misc', misc)]
    else:
        rest = sorted(have); n = 4   # 罕用字:依字碼切連續的幾段(unicode-range 很短)
        groups = [(f'r{i+1}', set(rest[i*len(rest)//n:(i+1)*len(rest)//n])) for i in range(n)]
    for tag, cps in groups:
        if not cps: continue
        nm = f'{base}-{tag}'; sz = cut(os.path.join(src, base+'.woff2'), nm, cps)
        report.append(f'{nm}: {len(cps)} 字 {sz//1024} KB')
        rg = ranges(cps) if not x else f'U+{min(cps):X}-{max(cps):X}'
        css.append(f'@font-face{{font-family:"{fam}";src:url(assets/fonts/slices/{nm}.woff2) format("woff2");font-weight:{wt};font-display:swap;unicode-range:{rg}}}')
    # PGG Sans 的粗體沿用文楷 700 的切片(跟以前一樣)
    if base=='wenkai-700':
        for tag, cps in groups:
            css.append(f'@font-face{{font-family:"PGG Sans";src:url(assets/fonts/slices/{base}-{tag}.woff2) format("woff2");font-weight:551 1000;font-display:swap;unicode-range:{ranges(cps)}}}')
open(os.path.join(www,'..','fontfaces.css'),'w',encoding='utf-8').write('\n'.join(css)+'\n')
print('\n'.join(report))
