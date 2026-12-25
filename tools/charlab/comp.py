from PIL import Image
I=lambda k:Image.open(f'/tmp/kit/chars/ch{k}.png').convert('RGB')
for n,(t,f) in {'A':(0,3),'B':(1,7),'now':(2,11)}.items():
    o=Image.new('RGB',(1600,1240));o.paste(I(t).crop((0,40,1600,740)),(0,0))
    for i in range(4):
        im=I(f+i).crop((400,0,1200,800));im=im.resize((400,400),Image.LANCZOS) if False else im.crop((60,20,740,780)).resize((400,447),Image.LANCZOS).crop((0,0,400,447));o.paste(im,(i*400,700))
    o=o.crop((0,0,1600,1147));o.save(f'/tmp/kit/chars/{n}.png')
o=Image.new('RGB',(2000,1320))
for k,(i,x,y,c) in enumerate([(15,0,0,(0,40,1600,740)),(16,0,1,(0,0,1600,800)),(17,1,0,(0,40,1600,740)),(18,1,1,(0,0,1600,800))]):
    im=I(i).crop((0,60,1600,740)).resize((1600,680));o2=im;globals().setdefault('T',[]).append(im)
o=Image.new('RGB',(1600,2720));[o.paste(t,(0,680*k)) for k,t in enumerate(T)];o.save('/tmp/kit/chars/moves.png')
