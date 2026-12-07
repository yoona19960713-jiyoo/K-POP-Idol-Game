# 會動的 CG:鎖臉(2026-10-30)
# Wan 2.2 的影片越往後,臉會慢慢跑掉(群體照每張臉只有約 70 px,更明顯)。這支把每一格的臉換回 CG 原圖的臉:
#   ① 用 lbpcascade_animeface(免費,github.com/nagadomi/lbpcascade_animeface)在原圖找臉(找不到的可以用 FACES 手動給)
#   ② 原圖 → 第 1 格:ORB 特徵+RANSAC 算對齊
#   ③ 每張臉逐格跟著影片動:相鄰兩格的 DIS 光流,在臉的範圍內擬合相似變換(平移、縮放、旋轉),一格一格累積(鏡頭推近、身體晃動都跟得上)
#   ④ 把原圖的臉照那個變換貼回去,橢圓羽化遮罩;只保留原圖的細節(五官),大範圍的明暗與顏色用影片的(燈光閃、彩帶反光照樣有)
#   ⑤ 正放+倒放接成無縫循環,H.264
# 用法:python3 動態CG_鎖臉.py 原圖.webp 影片.mp4 輸出.mp4 [比較圖.jpg]
import sys, subprocess, tempfile, os, glob, cv2, numpy as np
from PIL import Image
CASCADE = '/home/claude/tools/animeface.xml'
def load_frames(mp4):
    d = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vsync', '0', f'{d}/f_%04d.png'], check=True)
    return [cv2.imread(f) for f in sorted(glob.glob(f'{d}/f_*.png'))], d
def detect(orig):
    c = cv2.CascadeClassifier(CASCADE); g = cv2.equalizeHist(cv2.cvtColor(orig, cv2.COLOR_BGR2GRAY))
    m = min(orig.shape[:2]) // 12
    return [tuple(int(v) for v in f) for f in c.detectMultiScale(g, scaleFactor=1.05, minNeighbors=4, minSize=(m, m))]
def align(src, dst):
    o = cv2.ORB_create(6000); k1, d1 = o.detectAndCompute(cv2.cvtColor(src, cv2.COLOR_BGR2GRAY), None); k2, d2 = o.detectAndCompute(cv2.cvtColor(dst, cv2.COLOR_BGR2GRAY), None)
    mt = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d1, d2), key=lambda m: m.distance)[:800]
    p1 = np.float32([k1[m.queryIdx].pt for m in mt]); p2 = np.float32([k2[m.trainIdx].pt for m in mt])
    A, inl = cv2.estimateAffine2D(p1, p2, method=cv2.RANSAC, ransacReprojThreshold=2.5); return A, int(inl.sum())
def comp(A, B):   # 先 B 再 A
    return (np.vstack([A, [0, 0, 1]]) @ np.vstack([B, [0, 0, 1]]))[:2]
def lock(orig_path, mp4, out, sheet=None, faces=None):
    orig = cv2.cvtColor(np.asarray(Image.open(orig_path).convert('RGB')), cv2.COLOR_RGB2BGR)
    F, tmp = load_frames(mp4); H, W = F[0].shape[:2]
    faces = faces or detect(orig)
    s = W / orig.shape[1]; small = cv2.resize(orig, (W, round(orig.shape[0] * s)), interpolation=cv2.INTER_AREA)   # 原圖縮到影片的大小(臉的清晰度跟影片一致)
    A0, n = align(small, F[0]); print('原圖 → 第 1 格對齊,特徵點', n, '臉', len(faces))
    fc = [((x + w / 2) * s, (y + h * .56) * s, w * s * .36, h * s * .42) for x, y, w, h in faces]   # 橢圓:中心、半寬、半高(小圖座標)
    T = [A0.copy() for _ in fc]; dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); out_frames = []
    yy, xx = np.mgrid[0:small.shape[0], 0:small.shape[1]].astype(np.float32)
    masks = []
    for cx, cy, ax, ay in fc:
        m = (((xx - cx) / ax) ** 2 + ((yy - cy) / ay) ** 2 <= 1).astype(np.float32)
        masks.append(cv2.GaussianBlur(m, (0, 0), ax * .28))
    prev = cv2.cvtColor(F[0], cv2.COLOR_BGR2GRAY); TT = []
    for t, fr in enumerate(F):   # 第一輪:每一格每張臉的變換
        if t:
            cur = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY); flow = dis.calc(prev, cur, None); prev = cur
            for i, (cx, cy, ax, ay) in enumerate(fc):
                g = np.mgrid[-1:1.01:.2, -1:1.01:.2].reshape(2, -1).T; g = g[(g ** 2).sum(1) <= 1]
                P = np.float32(np.c_[cx + g[:, 1] * ax, cy + g[:, 0] * ay])           # 臉上的點(小圖座標)
                Q = cv2.transform(P[None], T[i])[0]                                    # 上一格的位置
                qi = np.clip(Q.round().astype(int), 0, [W - 1, H - 1]); D = Q + flow[qi[:, 1], qi[:, 0]]
                S, _ = cv2.estimateAffinePartial2D(Q, D, method=cv2.RANSAC, ransacReprojThreshold=1.5)
                if S is not None: T[i] = comp(S, T[i])
        TT.append([x.copy() for x in T])
    # 時間上輕微平滑(去掉逐格估計的抖動;鏡頭推近、身體晃動是慢的,不受影響)
    arr = np.array(TT)                                  # 格 × 臉 × 2 × 3
    k = np.exp(-.5 * (np.arange(-3, 4) / 1.2) ** 2); k /= k.sum()
    pad = np.concatenate([arr[:1].repeat(3, 0), arr, arr[-1:].repeat(3, 0)])
    arr = sum(k[j] * pad[j:j + len(TT)] for j in range(7))
    for t, fr in enumerate(F):   # 第二輪:貼臉
        T = arr[t]; f = fr.astype(np.float32); o = f.copy()
        for i, (cx, cy, ax, ay) in enumerate(fc):
            wp = cv2.warpAffine(small, T[i], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
            wm = cv2.warpAffine(masks[i], T[i], (W, H), flags=cv2.INTER_LINEAR)[..., None]
            sig = ax * .55; low = cv2.GaussianBlur(f - wp, (0, 0), sig)              # 大範圍的明暗、顏色差(燈光)用影片的
            o = o * (1 - wm) + (wp + low) * wm
        out_frames.append(np.clip(o, 0, 255).astype(np.uint8))
    d = tempfile.mkdtemp(); seq = out_frames + out_frames[-2:0:-1]                     # 正放+倒放(不重複頭尾)
    for k, im in enumerate(seq): cv2.imwrite(f'{d}/o_{k:04d}.png', im)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '16', '-i', f'{d}/o_%04d.png', '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
    if sheet:
        cs = []
        for i, (cx, cy, ax, ay) in enumerate(fc):
            row = []
            for im in (small, F[-1], out_frames[-1]):
                M = T[i] if im is not small else np.float32([[1, 0, 0], [0, 1, 0]])
                c = cv2.transform(np.float32([[[cx, cy]]]), M)[0][0]; r = int(ax * 1.9 * (M[0, 0] ** 2 + M[1, 0] ** 2) ** .5)
                x0, y0 = int(c[0] - r), int(c[1] - r); crop = cv2.copyMakeBorder(im, r, r, r, r, cv2.BORDER_REFLECT)[y0 + r:y0 + 3 * r, x0 + r:x0 + 3 * r]
                row.append(cv2.resize(crop, (240, 240), interpolation=cv2.INTER_CUBIC))
            cs.append(np.hstack(row))
        cv2.imwrite(sheet, np.vstack(cs), [cv2.IMWRITE_JPEG_QUALITY, 90])
    return out_frames, F
if __name__ == '__main__':
    lock(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
