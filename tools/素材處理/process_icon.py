# 用法:python process_icon.py App圖示_藝瑟.png <遊戲儲存庫根目錄>
# 正方形高清圖 → App 圖示(GitHub Actions 打包時 @capacitor/assets 從 assets/icon-*.png 產生各尺寸)與網頁版圖示
# icon-only:一般圖示(整張);icon-background:自適應圖示的底(同一張,Android 只顯示中間約 2/3,所以臉要在中間 60%);icon-foreground:透明
import sys, os
from PIL import Image, ImageFilter
src, root = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); w, h = im.size; s = min(w, h)
im = im.crop(((w-s)//2, (h-s)//2, (w-s)//2+s, (h-s)//2+s))
big = im.resize((1024,1024), Image.LANCZOS)
if s < 1024: big = big.filter(ImageFilter.UnsharpMask(radius=1.0, percent=30, threshold=2))
big.save(os.path.join(root,'assets','icon-only.png'), optimize=True)
big.save(os.path.join(root,'assets','icon-background.png'), optimize=True)
Image.new('RGBA',(1024,1024),(0,0,0,0)).save(os.path.join(root,'assets','icon-foreground.png'))
for n in (512,192):
    im.resize((n,n), Image.LANCZOS).save(os.path.join(root,'www',f'icon-{n}.png'), optimize=True)
print('App 圖示已更新(來源', s, 'px)')
