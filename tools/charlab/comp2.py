from PIL import Image,ImageDraw,ImageFont
I=lambda k:Image.open(f'/tmp/kit/chars/ch{k}.png').convert('RGB')
for n,(t,f) in {'B1':(0,2),'B2':(1,6)}.items():
    o=Image.new('RGB',(1600,1147));o.paste(I(t).crop((0,40,1600,740)),(0,0))
    for i in range(4):o.paste(I(f+i).crop((400,0,1200,800)).crop((60,20,740,780)).resize((400,447),Image.LANCZOS),(i*400,700))
    o.save(f'/tmp/kit/chars/{n}.png')
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
def sheet(k0,rows,name):
    o=Image.new('RGB',(2400,620*len(rows)));d=ImageDraw.Draw(o)
    for r,l in enumerate(rows):
        for i in range(4):o.paste(I(k0+r*4+i).crop((420,90,1180,710)).resize((600,489)).resize((600,489)) if False else I(k0+r*4+i).crop((500,90,1100,710)),(i*600,r*620))
        d.rectangle((0,r*620,150,r*620+44),fill=(30,34,42));d.text((12,r*620+7),l,font=F,fill='white')
    o.save(f'/tmp/kit/chars/{name}.png')
sheet(10,['Before','Softer','Smooth'],'cheeks');sheet(22,['Softer','Smooth'],'side')
o=Image.new('RGB',(1600,1400));o.paste(I(30).crop((0,60,1600,760)),(0,0));o.paste(I(31).crop((0,60,1600,760)),(0,700));o.save('/tmp/kit/chars/laps.png')
