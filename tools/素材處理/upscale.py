"""Real-ESRGAN (ncnn, CPU) tiled upscaler.
usage: python3 upscale.py MODEL in.png out.png [tile] [pad]
MODEL: anime6b | av3x2 | av3x4
Alpha channel (if any) is upscaled separately with Lanczos and re-attached."""
import sys, time
import numpy as np, ncnn
from PIL import Image

M = {
    'anime6b': ('realesrgan-x4plus-anime', 4),
    'av3x2': ('realesr-animevideov3-x2', 2),
    'av3x4': ('realesr-animevideov3-x4', 4),
}
MD = '/tmp/resr/models/'

def load(model):
    name, sc = M[model]
    net = ncnn.Net()
    net.opt.use_vulkan_compute = False
    net.opt.num_threads = 1
    net.load_param(MD + name + '.param'); net.load_model(MD + name + '.bin')
    return net, sc

def run_tile(net, arr):  # arr HxWx3 float 0..1
    h, w, _ = arr.shape
    buf = np.ascontiguousarray(arr.transpose(2, 0, 1), dtype=np.float32)
    m = ncnn.Mat(buf)
    ex = net.create_extractor()
    ex.input('data', m)
    _, out = ex.extract('output')
    res = np.array(out, copy=True).transpose(1, 2, 0)
    del ex, m, buf
    return res

def upscale(img, model='anime6b', tile=200, pad=12):
    net, sc = load(model)
    rgba = img.mode == 'RGBA'
    rgb = np.asarray(img.convert('RGB')).astype(np.float32) / 255.0
    H, W, _ = rgb.shape
    out = np.zeros((H * sc, W * sc, 3), np.float32)
    for y in range(0, H, tile):
        for x in range(0, W, tile):
            y0, x0 = max(y - pad, 0), max(x - pad, 0)
            y1, x1 = min(y + tile + pad, H), min(x + tile + pad, W)
            o = run_tile(net, rgb[y0:y1, x0:x1])
            ty, tx = (y - y0) * sc, (x - x0) * sc
            th, tw = (min(y + tile, H) - y) * sc, (min(x + tile, W) - x) * sc
            out[y * sc:y * sc + th, x * sc:x * sc + tw] = o[ty:ty + th, tx:tx + tw]
    res = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8))
    if rgba:
        a = img.getchannel('A').resize(res.size, Image.LANCZOS)
        res.putalpha(a)
    return res

if __name__ == '__main__':
    model, src, dst = sys.argv[1:4]
    tile = int(sys.argv[4]) if len(sys.argv) > 4 else 200
    t = time.time()
    im = Image.open(src)
    upscale(im, model, tile).save(dst)
    print(f'{src} -> {dst} {time.time()-t:.1f}s')
