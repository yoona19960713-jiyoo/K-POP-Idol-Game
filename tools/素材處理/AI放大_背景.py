# AI 放大(Real-ESRGAN 動漫模型,realesrgan-ncnn-vulkan,GitHub xinntao/Real-ESRGAN release v0.2.5.0)後縮成 1920×1080、webp q82
# 先跑:./realesrgan-ncnn-vulkan -i 原圖.png -o 原圖_x2.png -n realesr-animevideov3-x2 -s 2 -m models
# 再跑:python3 AI放大_背景.py 原圖_x2.png 輸出.webp
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB').resize((1920,1080),Image.LANCZOS); im.save(sys.argv[2],'WEBP',quality=82,method=6); print(sys.argv[2])
