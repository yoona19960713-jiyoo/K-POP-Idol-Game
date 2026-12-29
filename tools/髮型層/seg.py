import onnxruntime as o,numpy as np,cv2,glob
s=o.InferenceSession('/tmp/p/isnet.onnx')
print([ (i.name,i.shape) for i in s.get_inputs()])
for f in glob.glob('/tmp/p/LOOK*.png'):
    if f.endswith('_a.png'): continue
    im=cv2.imread(f)[:,:,::-1].astype(np.float32)/255; h,w=im.shape[:2]; k=1024/max(h,w); r=cv2.resize(im,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA); p=np.zeros((1024,1024,3),np.float32); y=(1024-r.shape[0])//2;x=(1024-r.shape[1])//2; p[y:y+r.shape[0],x:x+r.shape[1]]=r
    m=s.run(None,{s.get_inputs()[0].name:p.transpose(2,0,1)[None]})[0][0,0]; m=cv2.resize(m[y:y+r.shape[0],x:x+r.shape[1]],(w,h),interpolation=cv2.INTER_CUBIC); cv2.imwrite(f[:-4]+'_a.png',(m.clip(0,1)*255).astype(np.uint8))
