# 對拍檢查影片第 2 版(不用看懂韓文):每句開始時「叮」一聲+畫面閃一下;大字是羅馬拼音(照著唸的發音),上面是誰唱(成員色),沒把握的句子標「?」
import sys,json,numpy as np,soundfile as sf,librosa,subprocess
AL,SONG,MP3,OUT=sys.argv[1:5]
A=json.load(open(AL,encoding='utf-8')); S=json.load(open(SONG,encoding='utf-8'))
WHO=json.load(open(sys.argv[5],encoding='utf-8')) if len(sys.argv)>5 else None
L0=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h']
V0=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i']
T0=['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t']
def rom(s):
    out=[]; prev=False
    for c in s:
        o=ord(c)
        if 0xAC00<=o<=0xD7A3:
            x=o-0xAC00; out.append(('' if not prev else '')+L0[x//588]+V0[(x%588)//28]+T0[x%28]+'-'); prev=True
        else:
            if out and out[-1].endswith('-') and not c.isalnum(): out[-1]=out[-1][:-1]
            out.append(c); prev=False
    r=''.join(out).replace('- ',' ').strip('-')
    return r.replace('-,',',').replace('-.','.').replace('-…','…').replace('-?','?').replace('-—','—')
COL={'ys':'&H00D8A0B8','tr':'&H004040E0','hy':'&H005EA3C9','he':'&H006A74E9','hr':'&H002CAF7F'}
NM={'ys':'藝瑟','tr':'泰梨','hy':'日和','he':'夏恩','hr':'河嵐'}
ev=[]
for si,s in enumerate(A['sections']):
    for i,l in enumerate(s['lines']):
        who=S['sections'][si]['lines'][i].get('who') or []
        low=(l.get('anc') is not None and abs(l['t']-l['anc'])>1.0) or (l.get('anc') is None and l['conf']<.8)
        ev.append((l['t'],s['name'],i+1,l['ko'],who,low))
ev.sort()
def ts(t): t=max(0,t); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
H='''[Script Info]
ScriptType: v4.00+
PlayResX: 640
PlayResY: 360
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Rom,DejaVu Sans,26,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,2,0,5,20,20,0,1
Style: Ko,Noto Sans CJK KR,15,&H00B0B0B0,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,1,0,2,20,20,70,1
Style: Who,Noto Sans CJK TC,26,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,2,0,8,20,20,40,1
Style: Info,Noto Sans CJK TC,15,&H0070D0FF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,1,0,8,20,20,14,1
Style: Next,DejaVu Sans,14,&H00808080,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,1,0,2,20,20,30,1
Style: Flash,Noto Sans CJK TC,10,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
E=[]
for k,(t,sec,i,ko,who,low) in enumerate(ev):
    t1=min(ev[k+1][0] if k+1<len(ev) else t+4,t+7)
    nm='、'.join('{\\c'+COL.get(w,'&H00FFFFFF')+'}'+NM.get(w,w) for w in who) if len(who)<5 else '{\\c&H0040D8FF}全員'
    E.append(f"Dialogue: 1,{ts(t)},{ts(t+.18)},Flash,,0,0,0,,{{\\p1\\c&H00FFFFFF\\alpha&H90&}}m 0 0 l 640 0 640 360 0 360{{\\p0}}")
    E.append(f"Dialogue: 0,{ts(t)},{ts(t1)},Who,,0,0,0,,{nm}{'  {\\c&H0000C0FF}?' if low else ''}")
    E.append(f"Dialogue: 0,{ts(t)},{ts(t1)},Rom,,0,0,0,,{rom(ko)}")
    E.append(f"Dialogue: 0,{ts(t)},{ts(t1)},Ko,,0,0,0,,{ko}")
    E.append(f"Dialogue: 0,{ts(t)},{ts(t1)},Info,,0,0,0,,{sec} 第 {i} 句・{int(t//60)}:{t%60:05.2f}")
    if k+1<len(ev): E.append(f"Dialogue: 0,{ts(t)},{ts(t1)},Next,,0,0,0,,next: {rom(ev[k+1][3])}")
open(OUT+'.ass','w',encoding='utf-8').write(H+'\n'.join(E)+'\n')
y,sr=librosa.load(MP3,sr=44100,mono=False); n=y.shape[1]; clk=np.zeros(n,np.float32); tt=np.arange(int(.06*sr))/sr; blip=(np.sin(2*np.pi*1760*tt)*np.exp(-tt*55)).astype(np.float32)
for e in ev:
    a=int(e[0]*sr); b=min(n,a+len(blip)); clk[a:b]+=blip[:b-a]
mix=(y*.8+clk[None]*.55).T; mix=np.clip(mix,-1,1); sf.write(OUT+'.wav',mix,sr)
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=0x1a1024:s=640x360:r=15','-i',OUT+'.wav','-vf','ass='+OUT+'.ass','-shortest','-c:v','libx264','-preset','veryfast','-crf','30','-tune','stillimage','-c:a','aac','-b:a','96k','-movflags','+faststart',OUT+'.mp4'],check=True)
print(OUT, sum(1 for e in ev if e[5]),'low of',len(ev))
