# isnet-anime(rembg 同款)去背遮罩:輸出灰階 alpha(lossless webp)
import sys, os, glob, time, numpy as np, onnxruntime as ort
from PIL import Image
so=ort.SessionOptions(); so.intra_op_num_threads=1
S=ort.InferenceSession('/home/claude/models/isnet-anime.onnx',so,providers=['CPUExecutionProvider'])
def mask(path):
    im=Image.open(path).convert('RGB'); W,H=im.size
    a=np.asarray(im.resize((1024,1024),Image.LANCZOS)).astype(np.float32); a=a/max(a.max(),1e-6)
    x=np.stack([(a[...,c]-m) for c,m in enumerate((0.485,0.456,0.406))])[None].astype(np.float32)
    p=S.run(None,{S.get_inputs()[0].name:x})[0][0,0]; p=(p-p.min())/(p.max()-p.min()+1e-8)
    return Image.fromarray((p*255).astype(np.uint8)).resize((W,H),Image.LANCZOS)
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    for f in sys.argv[2:]:
        t=time.time(); m=mask(f); n=os.path.splitext(os.path.basename(f))[0]
        m.save(f'{out}/{n}.webp','WEBP',lossless=True,quality=100,method=6); print(n,round(time.time()-t,1),'s',os.path.getsize(f'{out}/{n}.webp')//1024,'KB',flush=True)
