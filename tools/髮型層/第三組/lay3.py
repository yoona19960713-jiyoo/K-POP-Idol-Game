import sys; sys.path.insert(0,'/tmp/b')
from layer import *
D='/mnt/project-files/髮型髮色/第三組_每人再加3種/'; import glob
LO={'藝瑟2':1120,'河嵐2':610,'藝瑟3':1400,'藝瑟4':640,'藝瑟5':1400,'泰梨3':960,'泰梨4':830,'泰梨5':1200,'日和3':520,'日和4':600,'日和5':960,'夏恩3':800,'夏恩4':1120,'夏恩5':760,'河嵐3':700,'河嵐4':520,'河嵐5':700}
N={v:k for k,v in ZH.items()}
S3={k:(N[k[:2]],glob.glob(f'{D}{k[:2]}_{k[2]}_*.webp')[0],lo) for k,lo in LO.items()}
def one3(k):
    cv2.setNumThreads(1); n,p,low=S3[k]; r=build(n,p,low); np.savez('/tmp/b/L_'+k+'.npz',**r); bg=np.array([120,200,120.]); al=r['H']; im=r['R']*al[...,None]+bg*(1-al[...,None])
    sk=r['skin'][...,None]; im2=r['R']*sk+bg*(1-sk); o=np.full((1420,al.shape[1],3),bg); h=min(1420,al.shape[0]); o[:h]=im[:h]; o2=np.full((1420,al.shape[1],3),bg); o2[:h]=im2[:h]; return k,o.astype(np.uint8)
if __name__=='__main__':
    from multiprocessing import Pool
    ks=sys.argv[1:] or list(S3)
    with Pool(4) as p: T=dict(p.map(one3,ks))
    for j in range(0,len(ks),6):
        q=ks[j:j+6]; o=Image.new('RGB',(3*640,640*((len(q)+2)//3)))
        for i,k in enumerate(q): t=Image.fromarray(T[k]); t.thumbnail((640,640)); o.paste(t,((i%3)*640,(i//3)*640))
        o.save(f'/tmp/b/N{j//6}.jpg',quality=88)
