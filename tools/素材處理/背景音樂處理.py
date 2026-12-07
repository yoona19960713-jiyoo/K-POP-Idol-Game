import librosa,numpy as np,subprocess,json,re
def cut(f):
  y,sr=librosa.load(f'/mnt/user-data/uploads/{f}.mp3',sr=22050)
  r=librosa.feature.rms(y=y,hop_length=441)[0]; db=20*np.log10(r+1e-9); thr=np.median(db)-20
  s=np.argmax(db>thr-10)*441/sr; e=(len(db)-np.argmax(db[::-1]>thr))*441/sr
  return max(0,s-0.05), min(len(y)/sr,e+0.8)
for f in ['dawn_1','title_1']:
  s,e=cut(f); src=f'/mnt/user-data/uploads/{f}.mp3'
  flt=f'atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={e-s-0.6:.3f}:d=0.6'
  o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',src,'-af',flt+',loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
  j=json.loads(o[o.rfind('{'):o.rfind('}')+1])
  ln=f"loudnorm=I=-18:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
  out=f'/home/claude/work/new/www/assets/bgm/{f}.m4a'
  subprocess.run(['ffmpeg','-hide_banner','-nostats','-y','-i',src,'-af',flt+','+ln,'-vn','-map','0:a','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',out],capture_output=True)
  v=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',out,'-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr
  k=json.loads(v[v.rfind('{'):v.rfind('}')+1])
  d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out],capture_output=True,text=True).stdout.strip()
  import os; print(f,'trim',round(s,2),round(e,2),'->',d,'s',os.path.getsize(out)//1024,'KB','I',k['input_i'],'TP',k['input_tp'])
json.dump({"title":["title_1.m4a"],"dawn":["dawn_1.m4a"]},open('/home/claude/work/new/www/assets/bgm/list.json','w'),ensure_ascii=False)
