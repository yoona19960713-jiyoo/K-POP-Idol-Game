#!/usr/bin/env python3
"""修日和 12 張內建立繪(2026-12-22 健檢):放大圖片時最右邊一塊(x≥720)壞掉,手臂變成橫條紋、鞋子外緣變成雜點。
做法:五個人用同一個身體底稿,把泰梨同一隻手臂對齊日和原本的外形補回去,臉和其他地方不動(只是重新存檔)。
用法(在儲存庫根目錄,只對壞掉的原圖跑一次):python3 tools/素材處理/修日和右側手臂.py
需要:opencv-python-headless、numpy、Pillow
"""
import glob
import cv2
import numpy as np
from PIL import Image

D = "www/assets/chara/"
X, X0, Y0, Y1 = 716, 600, 480, 1720          # 從 X 往右換掉;對齊時看 X0 以右、Y0~Y1
load = lambda n: np.asarray(Image.open(D + n).convert("RGBA")).astype(np.float32)
pre = lambda a: np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]])
smooth = lambda v, s: cv2.GaussianBlur(np.float32(v).reshape(-1, 1), (1, int(s * 6) | 1), s).ravel()

H, T = load("hiyori_neutral.webp"), load("taeri_neutral.webp")
h, w = H.shape[:2]
ph, W0, n = pre(H)[Y0:Y1, X0:], w - X0, Y1 - Y0
A = np.float32([[1, 0, X0 + T.shape[1] - w], [0, 1, Y0 + 20]])
_, A = cv2.findTransformECC(ph[..., 3] / 255, T[..., 3] / 255, A, cv2.MOTION_AFFINE, (3, 120, 1e-5), None, 15)


def warp(sx, sy):
    """目的地座標先扣掉每一列的位移,再走整體對齊"""
    yy, xx = np.mgrid[0:n, 0:W0].astype(np.float32)
    x, y = xx - sx[:, None], yy - sy[:, None]
    return cv2.remap(pre(T), A[0, 0] * x + A[0, 1] * y + A[0, 2], A[1, 0] * x + A[1, 1] * y + A[1, 2], cv2.INTER_CUBIC, borderValue=0)


def edge(a):                                  # 每一列最右邊的外形邊緣
    m = a[..., 3] > 128
    return np.where(m.any(1), W0 - 1 - np.argmax(m[:, ::-1], 1), -1).astype(np.float32)


rows = np.arange(n, dtype=np.float32)
corner = lambda e: 60 + int(np.argmin(np.diff(e, prepend=e[0])[60:400]))   # 袖口:外形突然往內縮的那一列
flat = warp(rows * 0, rows * 0)
dy = corner(edge(ph)) - corner(edge(flat))
hem = corner(edge(ph))
sy = np.interp(rows, [0, 40, hem, hem + 20, 520, n], [0, 0, dy, dy, 0, 0]).astype(np.float32)
d = warp(rows * 0, sy)
sx = np.clip(edge(ph) - edge(d), -25, 25)
sx[(edge(ph) < X - X0) | (edge(d) < X - X0)] = 0
wrist = 880
sx = smooth(np.where(rows < wrist, sx, np.median(sx[wrist - 40:wrist])), 5) * np.interp(rows, [0, 30, n], [0, 1, 1])
d = warp(sx.astype(np.float32), sy)

# 接縫的顏色差:兩邊都是實心的列才算,往右慢慢淡掉
c = X - X0
both = (ph[:, c - 8:c, 3].min(1) > 250) & (d[:, c - 8:c, 3].min(1) > 250)
diff = (ph[:, c - 8:c, :3] - d[:, c - 8:c, :3]).mean(1)
both &= np.abs(diff).max(1) < 40
wt = smooth(both, 9) + 1e-3
off = np.stack([smooth(diff[:, k] * both, 9) / wt for k in range(3)], 1) * np.minimum(1, wt * 2)[:, None]
fade = np.interp(np.arange(W0), [c, c + 70], [1, .45])
d[..., :3] += off[:, None] * fade[None, :, None] * (d[..., 3:] / 255)
d[..., 3] = np.clip(d[..., 3], 0, 255)
d[..., :3] = np.clip(d[..., :3], 0, d[..., 3:])
k = np.clip((np.arange(W0) - (c - 14)) / 14, 0, 1)[None, :, None]      # 接縫 14 像素漸變
patch = ph * (1 - k) + d * k

# 鞋子外緣:一樣從泰梨的鞋子對齊補過來
S0, SX = 2560, 560
ps = pre(H)[S0:, SX:]
B = np.float32([[1, 0, SX + T.shape[1] - w], [0, 1, S0 + T.shape[0] - h]])
gm = lambda a: cv2.cvtColor(np.float32(a[..., :3]), cv2.COLOR_RGB2GRAY) / 255
_, B = cv2.findTransformECC(gm(ps)[:, :X - SX], gm(pre(T)), B, cv2.MOTION_AFFINE, (3, 200, 1e-6), None, 5)   # 只看沒壞的部分
s = np.clip(cv2.warpAffine(pre(T), B, (w - SX, h - S0), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP), 0, 255)
k = np.clip((np.arange(w - SX) - (X - SX - 10)) / 10, 0, 1)[None, :, None]
shoe = ps * (1 - k) + s * k


def put(a, p, y0, x0):                        # 把補好的一塊(已乘透明度)放回圖上
    al = p[..., 3:]
    a[y0:y0 + p.shape[0], X - 14:] = np.dstack([np.where(al > 0, p[..., :3] * 255 / np.maximum(al, 1), 0), al])[:, X - 14 - x0:]


for f in sorted(glob.glob(D + "hiyori_*.webp")):
    a = load(f[len(D):])
    if np.abs(pre(a)[Y0:Y1, X0:X] - ph[:, :c]).mean() > 8:
        print("身體和平常臉不同,跳過", f); continue
    put(a, patch, Y0, X0); put(a, shoe, S0, SX)
    Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8)).save(f, quality=90, method=5)
    print("修好", f)
