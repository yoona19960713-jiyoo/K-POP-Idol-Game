# 用法:python build_index.py 遊戲儲存庫/www/index.html
# 把這個資料夾裡的樣式表與 body.html 組回 index.html(index.html 的 <style> 與 <body> 內容都由這裡產生)
import sys, os
here=os.path.dirname(os.path.abspath(__file__)); p=sys.argv[1]
ORDER=['base2.css','extra.css','world.css','fac.css','song.css','maker.css','tv.css','title.css','tex.css','phone.css','growth.css','ornament.css','member.css','polish.css','hud.css','concert.css','feel.css','dance.css','life.css','meet.css','ovh.css','cine.css','mv.css','intro.css','refine.css','tv2.css','promo.css','gpick.css','tease.css','promoday.css','rooms.css','quality.css','three.css','dorm.css','fresh.css','works.css','photo.css','stay.css','variety.css','today.css','tape.css','hookstage.css']
css=''.join(open(os.path.join(here,f),encoding='utf-8').read() for f in ORDER)
body=open(os.path.join(here,'body.html'),encoding='utf-8').read()
s=open(p,encoding='utf-8').read()
a=s.index('<style>')+7; b=s.index('</style>')
# 有人直接改過 index.html 的樣式、沒寫進這個資料夾:重建會把它弄丟,列出來(1.0.276 就這樣丟過舞台影片和衣櫃搜尋框的樣式)
have=set(css.split('\n')); gone=[l for l in s[a:b].split('\n') if l.strip() and l not in have]
if gone: print(f'注意:這 {len(gone)} 行樣式只在 index.html 裡,重建後會不見。不是你刪的就要補進 src:'); print('\n'.join('  '+l[:110] for l in gone))
s=s[:a]+css+s[b:]
a=s.index('<body>')+6; b=s.index('<script src="version.js">'); s=s[:a]+'\n'+body+'\n'+s[b:]
open(p,'w',encoding='utf-8').write(s); print('index.html 已重建')
