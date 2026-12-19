import json,struct,base64,sys,os
# usage: glb2json.py OUTDIR file.glb ...  -> OUTDIR/name.gltf.json (buffer embedded)
out=sys.argv[1];os.makedirs(out,exist_ok=True)
for f in sys.argv[2:]:
    b=open(f,'rb').read();jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl])
    o=20+jl;bl=struct.unpack('<I',b[o:o+4])[0];bin_=b[o+8:o+8+bl]
    j['buffers']=[{'byteLength':len(bin_),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bin_).decode()}]
    json.dump(j,open(os.path.join(out,os.path.basename(f)[:-4]+'.gltf.json'),'w'),separators=(',',':'))
