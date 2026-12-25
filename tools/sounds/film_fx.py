"""Two film voices aren't of this world: the monster in the cone is lowered and echoes, the flea is tiny.
Run after recording: python3 tools/sounds/film_fx.py   (each clip once: what's done is kept in film_fx.json)"""
import json,os,subprocess
R=os.path.dirname(os.path.abspath(__file__));S=os.path.join(R,'..','..','sounds');J=os.path.join(R,'film_fx.json')
FX={'MONSTER':'rubberband=pitch=0.86:tempo=0.96:formant=shifted,lowpass=f=5200,aecho=0.8:0.7:60:0.16,volume=1.2','FLEA':'rubberband=pitch=1.18:tempo=1.0:formant=shifted,highpass=f=160,volume=1.1'}
w=json.load(open(os.path.join(R,'waiting-films.json')));done=json.load(open(J)) if os.path.exists(J) else {}
for k,v in w.items():
    f=os.path.join(S,k+'-1.mp3')
    if v['who'] not in FX or not os.path.exists(f) or done.get(k)==os.path.getsize(f): continue
    t=f+'.tmp.mp3';subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-af',FX[v['who']],'-b:a','128k',t],check=True);os.replace(t,f);done[k]=os.path.getsize(f);print(k)
json.dump(done,open(J,'w'),indent=1)
