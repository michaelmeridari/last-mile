# how long every radio file is, for the timetable the stations keep (js/audio.js). Run it again after recording anything for the radio.
import json,subprocess,glob,os
os.chdir(os.path.join(os.path.dirname(__file__),'../..'))
d={}
for f in sorted(glob.glob('sounds/radio-*')):
    if not f.endswith(('.mp3','.m4a','.ogg')): continue
    d[os.path.basename(f)]=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f])),2)
open('js/radiolen.js','w').write('/* made by tools/sounds/lengths.py: seconds */\nconst RADIO_LEN='+json.dumps(d,separators=(',',':'))+';\n');print(len(d))
