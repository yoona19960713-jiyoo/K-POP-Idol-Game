"""python 輸出六色.py EXR夾:三款 × 六色存進 www/assets/fan/。先用 手燈_3D.py 算 star、moon、rose(高 1400、取樣 320)。
環境:Python 3.11,pip install bpy==5.0.1 openexr numpy opencv-python-headless pillow"""
import sys; from grade import grade
from PIL import Image; import os
C=dict(red='#FF3B5C',coral='#FF8A6B',gold='#FFC75F',mint='#6EE7C2',sky='#6C9BFF',wis='#B98CFF'); t=0
for k,n in (('star','star'),('rose','rose'),('moon','ring')):
    for c,h in C.items():
        im=grade(f'{sys.argv[1]}/{k}.exr',h); im=im.resize((round(im.width*900/im.height),900),Image.LANCZOS); p=f'{os.path.dirname(os.path.abspath(__file__))}/../../www/assets/fan/{n}_{c}.webp'; im.save(p,quality=84,method=6); t+=os.path.getsize(p)
print(im.size,t)
