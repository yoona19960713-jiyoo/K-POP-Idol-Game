# madmom(GitHub,內建模型)抓每一小節的第一拍,和段落表用的拍格比對
import sys,json,numpy as np
from madmom.features.downbeats import RNNDownBeatProcessor,DBNDownBeatTrackingProcessor
MP3,BPM,DB,OUT=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
act=RNNDownBeatProcessor()(MP3); B=DBNDownBeatTrackingProcessor(beats_per_bar=[4],fps=100,min_bpm=BPM*.8,max_bpm=BPM*1.2)(act)
dbs=B[B[:,1]==1,0]; bar=4*60/BPM
grid=DB+np.round((dbs-DB)/bar)*bar; err=dbs-grid; ph=np.round((dbs-DB)/bar*4)%4
json.dump({'downbeats':dbs.tolist()},open(OUT,'w'))
print('downbeats',len(dbs),'median offset vs grid (s)',round(float(np.median(err)),3),'|err|<0.06s:',round(float(np.mean(np.abs(err)<.06)),2),'beat-phase counts',{int(k):int((ph==k).sum()) for k in range(4)})
print('local tempo bpm', round(60/np.median(np.diff(B[:,0])),2))
