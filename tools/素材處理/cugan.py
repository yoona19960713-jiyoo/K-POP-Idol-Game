# Real-CUGAN 保守模式 2x(ncnn,CPU)分塊放大;透明度另外用 Lanczos 放大
# 模型:github.com/nihui/realcugan-ncnn-vulkan 的 releases 20220728(ubuntu 包裡的 models-se),解壓到 /tmp/cugan/;pip install ncnn
import sys, time, numpy as np, ncnn
from PIL import Image
MD='/tmp/cugan/realcugan-ncnn-vulkan-20220728-ubuntu/models-se/up2x-conservative'
PAD=18
def load():
    n=ncnn.Net(); n.opt.use_vulkan_compute=False; n.opt.num_threads=1
    n.load_param(MD+'.param'); n.load_model(MD+'.bin'); return n
def run(net,arr):
    buf=np.ascontiguousarray(arr.transpose(2,0,1),dtype=np.float32); m=ncnn.Mat(buf)
    ex=net.create_extractor(); ex.input('in0',m); _,o=ex.extract('out0'); r=np.array(o,copy=True).transpose(1,2,0); del ex,m,buf; return r
def up2(img,tile=320):
    # 2026-10-30:寬度是奇數時,最後一塊的寬也是奇數,模型會輸出一整塊雜訊(duo_hy_hr、duo_tr_hr 右邊壞掉就是這個原因)。
    # 所以先把寬、高補成偶數(複製最後一行),放大完再切回 2W×2H;tile 也一定要是偶數
    net=load(); rgba=img.mode=='RGBA'; tile=tile//2*2
    a0=np.asarray(img.convert('RGB')).astype(np.float32)/255; H0,W0,_=a0.shape
    a=np.pad(a0,((0,H0%2),(0,W0%2),(0,0)),mode='edge'); H,W,_=a.shape
    P=np.pad(a,((PAD,PAD),(PAD,PAD),(0,0)),mode='reflect')
    out=np.zeros((H*2,W*2,3),np.float32)
    for y in range(0,H,tile):
        for x in range(0,W,tile):
            th,tw=min(tile,H-y),min(tile,W-x)
            t=P[y:y+th+2*PAD, x:x+tw+2*PAD]
            o=run(net,t)
            oh,ow=o.shape[:2]; cy=(oh-th*2)//2; cx=(ow-tw*2)//2
            out[y*2:(y+th)*2, x*2:(x+tw)*2]=o[cy:cy+th*2, cx:cx+tw*2]
    res=Image.fromarray((np.clip(out[:H0*2,:W0*2],0,1)*255+.5).astype(np.uint8))
    if rgba: res.putalpha(img.getchannel('A').resize(res.size,Image.LANCZOS))
    return res
if __name__=='__main__':
    t=time.time(); im=Image.open(sys.argv[1]); r=up2(im, int(sys.argv[3]) if len(sys.argv)>3 else 320); r.save(sys.argv[2]); print(sys.argv[1],'->',r.size,round(time.time()-t,1),'s')
