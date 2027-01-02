# 用法(在 repo 最上層):python3 tools/素材處理/拍照場景小圖.py
# 相機「場景」頁的小圖:照 www/photo.js 的 SCENE 順序(不含色紙)排成一排 6 格的一張圖 www/assets/ui/phbg.webp。
# 加場景或換背景圖以後重跑一次;不這樣做的話,開場景頁要把三十幾張 1920 的原圖全部解開。
import re
from PIL import Image
s=open('www/photo.js',encoding='utf-8').read(); a=s.index('const SCENE='); b=s.index('const PAPER=')
S=re.findall(r'\["([a-z_]+)","[^"]+"(?:,(\[[^\]]*\]|null))?',s[a:b]); W,H=240,136
o=Image.new('RGB',(6*W,-(-len(S)//6)*H))
for i,(k,t) in enumerate(S):
    f=k if t=='[]' else f"{k}_{'evening' if k in ('river','roof') else 'night' if t=='[\"night\"]' else 'day'}"
    o.paste(Image.open(f'www/assets/bg/{f}.webp').convert('RGB').resize((W,H),Image.LANCZOS),(i%6*W,i//6*H))
o.save('www/assets/ui/phbg.webp',quality=78,method=6); print(len(S),'個場景',o.size)
