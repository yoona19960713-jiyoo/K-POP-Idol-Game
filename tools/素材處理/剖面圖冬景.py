#!/usr/bin/env python3
"""宿舍、公司、企劃中心剖面圖的冬天版(2026-12-23):只把窗外和屋頂的樹改成積雪,房間裡完全不動。
用法(在儲存庫根目錄):python3 tools/素材處理/剖面圖冬景.py      需要:numpy、opencv-python-headless、Pillow
IN = 看得到戶外的範圍(1920×1080 座標),OUT = 範圍裡的室內盆栽;樹的位置從白天那張找,四個時段共用。
"""
import cv2
import numpy as np
from PIL import Image

D = "www/assets/scene/"
box = lambda a, b, c, d: [(a, b), (c, b), (c, d), (a, d)]
IN = {
    "dorm": [box(0, 125, 47, 1012), box(1870, 125, 1920, 1060), box(1826, 690, 1870, 880), box(275, 262, 355, 346), box(607, 262, 690, 346), box(922, 262, 1023, 346), box(1270, 262, 1352, 346),
             box(1570, 262, 1655, 346), box(440, 600, 760, 730), box(100, 600, 128, 800), box(1784, 600, 1816, 885)],
    "company": [box(0, 380, 64, 1040), box(1856, 440, 1920, 1000), box(64, 830, 105, 960), box(105, 0, 1815, 47), [(122, 215), (440, 215), (440, 300), (122, 320)], box(550, 225, 705, 300),
                [(122, 465), (282, 465), (282, 585), (122, 602)], [(122, 700), (385, 700), (385, 780), (122, 805)], box(500, 700, 850, 752), box(122, 862, 262, 970)],
    "center": [box(0, 330, 64, 960), box(1856, 330, 1920, 925), box(64, 740, 98, 930), box(105, 0, 1815, 49), [(122, 165), (365, 165), (365, 262), (122, 290)], [(972, 205), (1040, 205), (1040, 305), (972, 322)],
               [(122, 490), (315, 490), (315, 605), (122, 620)], [(972, 470), (1040, 470), (1040, 600), (972, 600)], box(122, 725, 285, 850), [(972, 725), (1036, 725), (1036, 850), (972, 850)]],
}
OUT = {
    "dorm": [box(328, 318, 368, 366), box(998, 332, 1030, 366), box(1016, 300, 1066, 366), box(905, 312, 948, 366), box(1552, 312, 1596, 366), box(1642, 312, 1692, 366), box(98, 660, 190, 850), box(512, 715, 566, 830)],
    "company": [box(118, 482, 198, 602), box(340, 708, 412, 805), box(412, 640, 502, 752), box(535, 715, 760, 752), box(780, 732, 870, 752), box(250, 268, 440, 320), box(118, 848, 206, 1010)],
    "center": [box(118, 218, 188, 345), box(196, 222, 236, 335), box(236, 230, 366, 335), box(338, 186, 396, 270), box(118, 492, 228, 640), box(294, 474, 346, 560), box(972, 528, 1002, 640),
               box(118, 820, 162, 930), box(144, 778, 192, 850), box(286, 760, 380, 850), box(984, 780, 1050, 880)],
}
# 積雪的陰影色、受光色(照冬天地圖的四個時段抓)
SNOW = {"day": ((132, 146, 178), (250, 252, 255)), "dawn": ((84, 88, 128), (206, 204, 232)), "evening": ((112, 74, 84), (255, 214, 184)), "night": ((26, 38, 78), (138, 156, 204))}


def tree_mask(name):
    a = np.asarray(Image.open(f"{D}{name}_day.webp").convert("RGB"))
    z = np.zeros(a.shape[:2], np.uint8)
    for p in IN[name]:
        cv2.fillPoly(z, [np.int32(p)], 255)
    for p in OUT[name]:
        cv2.fillPoly(z, [np.int32(p)], 0)
    r, g, b = [cv2.GaussianBlur(a[..., i].astype(np.float32), (0, 0), 1.2) for i in range(3)]
    leaf = ((g - b > 6) & (g - r > -26)) | ((g - r > 10) & (g - b > -14))       # 黃綠到深綠;天空、樓房、窗框不算
    m = (leaf & (z > 0)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)) & z
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return cv2.GaussianBlur(m, (0, 0), 1.1).astype(np.float32) / 255


if __name__ == "__main__":
    for n in IN:
        m = tree_mask(n)
        for light, (lo, hi) in SNOW.items():
            a = np.asarray(Image.open(f"{D}{n}_{light}.webp").convert("RGB")).astype(np.float32)
            y = a @ np.float32([.3, .59, .11])
            p, q = np.percentile(y[m > .6], (3, 94))
            t = np.clip((y - p) / (q - p), 0, 1)[..., None] ** .8
            snow = np.float32(lo) * (1 - t) + np.float32(hi) * t
            o = a * (1 - m[..., None]) + snow * m[..., None]
            Image.fromarray(np.clip(o + .5, 0, 255).astype(np.uint8)).save(f"{D}{n}_{light}_winter.webp", quality=84, method=5)
        print(n, f"樹佔 {m.mean():.1%}")
