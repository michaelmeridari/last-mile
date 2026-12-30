import math,random
random.seed(7);S=330;X0,X1,Y0,Y1=14.55,19.75,4.35,9.35;PW=(X1-X0)*S;PH=(Y1-Y0)*S;SIDE=560;TOP=120
def T(p):return((p[0]-X0)*S,(Y1-p[1])*S+TOP)
def cat(P,n=14):
    Q=[P[0]]+P+[P[-1]];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return o+[P[-1]]
def path(P):return'M'+' L'.join('%.1f %.1f'%T(p) for p in P)
def off(P,d):
    o=[]
    for i,p in enumerate(P):
        a=P[max(0,i-1)];b=P[min(len(P)-1,i+1)];l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;o.append((p[0]-(b[1]-a[1])/l*d,p[1]+(b[0]-a[0])/l*d))
    return o
river=cat([(14,8.6),(15.1,8.26),(15.95,7.78),(16.6,7.22),(17.2,6.92),(17.85,6.42),(18.45,5.75),(19,5.2),(20.3,3.6)])
beck=cat([(20.6,10.2),(18.95,8.25),(18.55,7.6),(18.42,7.05),(18.3,6.5),(18.12,6.15)])
canal=cat([(15.80,7.86),(15.66,7.6),(15.62,7.2),(15.66,6.7),(15.80,6.15),(15.96,5.75),(16.1,5.48)])
ring=[(17+1.95*math.sin(a/60*math.tau),6.8+1.95*math.cos(a/60*math.tau)) for a in range(61)]
out={'A9':[(17.24,8.735),(17.45,10.2)],'A1':[(18.89,6.33),(21,5.6)],'A2':[(15.06,6.63),(13,6.4)],'A3':[(15.35,7.83),(14.8,7.7),(13,8.65)],'A7':[(18.25,8.29),(19.6,9.6)]}
near=lambda p,P:min(math.hypot(p[0]-q[0],p[1]-q[1]) for q in P)
rs=[p for p in river if 15.35<p[0]<18.6]
main=[ # name, points, width
 ('High Street',[(17.0,7.03),(17.14,7.25),(17.36,7.46),(17.72,7.66),(18.05,7.95),(18.25,8.29)],2),
 ('Academy Street',[(17.36,7.46),(17.22,7.85),(17.28,8.3),(17.24,8.735)],2),
 ('Cathedral Road',[(17.0,7.03),(16.78,6.78),(16.62,6.42),(16.5,6.05),(16.42,5.6),(16.4,4.945)],2),
 ('Fen Road',[(16.78,6.78),(16.4,6.72),(15.95,6.58),(15.45,6.6),(15.06,6.63)],2),
 ('Castle Road',[(17.14,7.25),(17.52,7.0),(17.95,6.68),(18.35,6.5),(18.89,6.33)],2),
 ('Bank Street, up',[p for p in off(rs,.075)][2:-3],1),('Fen Walk',[p for p in off(rs,-.075)][2:-3],1),
 ('Church Street',[(17.36,7.46),(16.95,7.62),(16.55,7.75),(16.1,8.0),(15.78,8.31)],1),
 ('Union Street',[(16.82,7.2),(16.95,7.62),(17.22,7.85)],1),
 ('Hill Street',[(17.72,7.66),(17.66,7.3),(17.52,7.0)],1),
 ('Crown Crescent',[(17.72,7.66),(18.0,7.42),(18.15,7.1),(18.12,6.78),(17.95,6.68)],1),
 ('Station Brae',[(17.28,8.3),(17.7,8.22),(18.05,7.95)],1),
 ('North Walk',[(16.55,7.75),(16.62,8.15),(16.9,8.4),(17.28,8.3)],1),
 ('Bishop\'s Row',[(16.62,6.42),(16.95,6.4),(17.3,6.52),(17.5,6.62)],1),
 ('South Kirk Street',[(16.5,6.05),(16.95,5.98),(17.4,6.05),(17.8,6.2)],1),
 ('Muir Crescent',[(16.42,5.6),(16.9,5.5),(17.4,5.55),(17.85,5.75),(18.1,5.98)],1),
 ('Villa Road',[(16.95,6.4),(16.98,5.98),(16.9,5.5),(17.0,4.85)],1),
 ('Mill Lane',[(17.3,6.52),(17.4,6.05),(17.4,5.55)],1),
 ('Canal Street',[(16.4,6.72),(16.05,7.05),(15.85,7.45),(15.98,7.67)],1),
 ('Lock Lane',[(15.95,6.58),(16.1,6.2),(16.5,6.05)],1),
 ('Basin Road',[(16.42,5.6),(16.3,5.6)],1),
]
ST=[(n,cat(P,10) if len(P)<20 else P,w) for n,P,w in main]
bridges=[('Fen Bridge',(17.0,7.03),1),('Mill Bridge',(15.98,7.77),1),('Dock Bridge',(17.98,6.3),1),('White footbridge',(16.55,7.27),0),('White footbridge',(17.52,6.7),0)]
parks=[((16.33,6.33),.19,.15),((17.72,7.03),.13,.1),((16.62,7.02),.09,.07)]
E=[];A=E.append
def poly(P,c,w,x=''):A(f'<path d="{path(P)}" fill="none" stroke="{c}" stroke-width="{w:.1f}" stroke-linecap="round" stroke-linejoin="round" {x}/>')
A(f'<rect x="0" y="{TOP}" width="{PW}" height="{PH}" fill="#dfe6cf"/>')
A(f'<path d="{path(ring)}Z" fill="#ece6d6"/>')
a,b=T((15.33,7.95));A(f'<ellipse cx="{a}" cy="{b}" rx="{.42*S}" ry="{.24*S}" fill="#b9d3a0"/>')
for (x,y),rx,ry in parks:
    a,b=T((x,y));A(f'<ellipse cx="{a:.0f}" cy="{b:.0f}" rx="{rx*S:.0f}" ry="{ry*S:.0f}" fill="#b4d09a"/>')
A(f'<path d="{path([(18.8,4.35),(20,4),(20.6,4.6),(19.8,5.6),(19,5.4),(18.75,5.0)])}Z" fill="#cfc9bd"/>')
# houses
taken=[]
def house(x,y,a,w,d,c):
    if math.hypot(x-17,y-6.8)>1.86 or near((x,y),river)<.075 or near((x,y),beck)<.05 or near((x,y),canal)<.05:return
    for (px,py),rx,ry in parks:
        if ((x-px)/(rx+.03))**2+((y-py)/(ry+.03))**2<1:return
    if any(math.hypot(x-q[0],y-q[1])<.047 for q in taken) or any(near((x,y),P)<.030+(.006 if wd>1 else 0) for _,P,wd in ST):return
    taken.append((x,y));X,Y=T((x,y));A(f'<rect x="{-w/2:.1f}" y="{-d/2:.1f}" width="{w:.1f}" height="{d:.1f}" fill="{c}" stroke="#8d7a68" stroke-width=".7" transform="translate({X:.1f} {Y:.1f}) rotate({a:.1f})"/>')
for n,P,w in ST:
    for s in(1,-1):
        for deep in((.048,) if w==1 else (.053,.105)):
            Q=off(P,s*deep);acc=0
            for i in range(1,len(Q)):
                l=math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);acc+=l
                while acc>.052:
                    acc-=.052;t=1-acc/l if l else 0;x=Q[i-1][0]+(Q[i][0]-Q[i-1][0])*t;y=Q[i-1][1]+(Q[i][1]-Q[i-1][1])*t
                    house(x,y,-math.degrees(math.atan2(Q[i][1]-Q[i-1][1],Q[i][0]-Q[i-1][0])),16,13+random.random()*3,random.choice(['#c9a183','#c2957a','#d3b093','#b98f78','#cbb09c']))
W='#86b7cf';poly(river,'#6fa3bd',.115*S);poly(river,W,.10*S);poly(beck,W,.045*S);poly(canal,'#5f93ad',.045*S);poly(canal,'#9cc9dc',.034*S)
a,b=T((16.12,5.42));A(f'<rect x="{a-34}" y="{b-22}" width="68" height="44" rx="8" fill="#9cc9dc" stroke="#5f93ad" stroke-width="4"/>')
for t in(.38,.43,.48,.53):
    p=canal[int(t*len(canal))];q=canal[int(t*len(canal))+1];X,Y=T(p);an=-math.degrees(math.atan2(q[1]-p[1],q[0]-p[0]));A(f'<rect x="-3" y="-11" width="6" height="22" fill="#3d3a44" transform="translate({X:.1f} {Y:.1f}) rotate({an:.1f})"/>')
for k,P in out.items():poly(P,'#8a8792',17);poly(P,'#f4d98a',12)
poly(ring,'#8a8792',19);poly(ring,'#f0a94a',14)
for _,P,w in ST:poly(P,'#a19c98',12 if w==2 else 8.5)
for _,P,w in ST:poly(P,'#fff' if w==2 else '#faf7f0',9 if w==2 else 6)
# bridges
for n,p,road in bridges:
    i=min(range(1,len(river)-1),key=lambda k:math.hypot(river[k][0]-p[0],river[k][1]-p[1]));q=river[i];dx,dy=river[i+1][0]-river[i-1][0],river[i+1][1]-river[i-1][1];l=math.hypot(dx,dy);nx,ny=-dy/l,dx/l;k=.085
    P=[(q[0]-nx*k,q[1]-ny*k),(q[0]+nx*k,q[1]+ny*k)];poly(P,'#5d5866',15 if road else 7);poly(P,'#fff',10 if road else 4)
def lab(p,t,sz=17,c='#4a4552',rot=0,w=600,an='middle',hal=1):
    X,Y=T(p);A(f'<text x="0" y="0" transform="translate({X:.0f} {Y:.0f}) rotate({rot})" font-size="{sz}" font-weight="{w}" fill="{c}" text-anchor="{an}" '+('paint-order="stroke" stroke="#f7f3e8" stroke-width="5" stroke-linejoin="round"' if hal else '')+f'>{t}</text>')
lab((16.05,7.60),'River Fen',21,'#2f6a86',36);lab((18.42,5.62),'River Fen',19,'#2f6a86',48);lab((15.60,6.22),'Fen Canal',18,'#2f6a86',72);lab((15.87,7.05),'the lock stairs',14,'#4a4552');lab((18.50,7.95),'Larch Beck',15,'#2f6a86',-50)
lab((15.25,7.98),'Fen Park',17,'#4b7038');lab((19.25,4.75),'Riverside Docks',18)
for k,p in{'A9':(17.38,9.1),'A1':(19.4,6.28),'A2':(14.8,6.75),'A3':(14.78,7.86),'A7':(18.72,8.82)}.items():
    X,Y=T(p);A(f'<rect x="{X-25:.0f}" y="{Y-17:.0f}" width="50" height="26" rx="5" fill="#1f6b46"/><text x="{X:.0f}" y="{Y+3:.0f}" font-size="18" font-weight="700" fill="#fff" text-anchor="middle">{k}</text>')
lab((17.0,4.70),'Ring road, as it is',17)
for n,p,r in[('High Street',(17.62,7.70),-27),('Academy Street',(17.165,8.13),-90),('Church Street',(16.5,7.83),25),('Bank Street',(16.32,7.60),43),('Fen Walk',(17.62,6.42),40),('Cathedral Road',(16.36,5.98),75),('Castle Road',(18.35,6.57),16),('Crown Crescent',(18.24,7.12),84),('Muir Crescent',(17.35,5.46),-3)]:lab(p,n,14,'#6a5a4a',r,600)
PL=[((17.13,7.10),'The statue','Claude and the team, in the square at the end of the bridge, with the plaque'),((17.25,7.33),'Town Hall','red sandstone, stepped gables, a clock tower, at the top of the square'),((17.5,7.47),'Aldmoor Bank',''),((17.44,7.62),'Aldgate Shopping Centre','the concrete one from your photo, with the round corner. Bikes, pizza, games and the café stay inside'),((17.03,7.55),'Blott &amp; Nibley, the stationer',''),((17.30,7.98),'Norvale Embassy',''),((17.72,7.05),'The castle','new: on its hill over the river, with a view'),((16.42,6.45),'The cathedral','new: two square towers, on a green of its own'),((16.95,6.80),'The river front','new: hotels with turrets and gables, like the Palace and the Columba'),((16.62,5.86),'Aldbury Hospital',''),((16.12,6.75),'Aldbury Garage',''),((16.27,5.60),'The Velvet Gasket','the club, in a warehouse at the canal basin'),((18.08,7.28),'Skylark House','homes and the car park underneath'),((15.42,6.72),'West filling station',''),((18.5,6.36),'East filling station',''),((19.3,5.1),'Aldbury Central Depot','stays where it is')]
for i,(p,n,d) in enumerate(PL):
    X,Y=T(p);c='#c0392b' if i==0 else '#7a3fa0' if 'new:' in d else '#2b2350';A(f'<circle cx="{X:.0f}" cy="{Y:.0f}" r="{17 if i==0 else 15}" fill="{c}" stroke="#fff" stroke-width="3"/><text x="{X:.0f}" y="{Y+6:.0f}" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">{i+1}</text>')
H=PH+TOP;x=PW+34;y=TOP+24;L=[]
import textwrap
for i,(p,n,d) in enumerate(PL):
    c='#c0392b' if i==0 else '#7a3fa0' if 'new:' in d else '#2b2350';L.append(f'<circle cx="{x+16}" cy="{y}" r="16" fill="{c}"/><text x="{x+16}" y="{y+6}" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">{i+1}</text><text x="{x+46}" y="{y+7}" font-size="21" font-weight="700" fill="#2b2350">{n}</text>');y+=28
    for l in textwrap.wrap(d.replace('new: ','New: ').replace('&amp;','&'),50):L.append(f'<text x="{x+46}" y="{y+5}" font-size="18" fill="#5a5566">{(l[0].upper()+l[1:]) if l==textwrap.wrap(d.replace("new: ","New. ").replace("&amp;","&"),50)[0] else l}</text>');y+=23
    y+=22
y+=4
for l in['Purple: new. Dark blue: moved from today\'s grid.','Solid white bridges carry cars, thin ones are for walking.']:L.append(f'<text x="{x}" y="{y}" font-size="17" fill="#5a5566">{l}</text>');y+=24
X,Y=T((14.72,4.52));bar=f'<path d="M{X} {Y}h{.5*S}" stroke="#2b2350" stroke-width="5"/><text x="{X}" y="{Y-12}" font-size="17" font-weight="600" fill="#2b2350">500 metres</text>'
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {PW+SIDE:.0f} {H:.0f}" font-family="Rubik,Liberation Sans,Arial,sans-serif"><rect width="100%" height="100%" fill="#fbf8f0"/><clipPath id="c"><rect x="0" y="{TOP}" width="{PW}" height="{PH}"/></clipPath><g clip-path="url(#c)">{"".join(E)}{bar}</g><text x="34" y="58" font-size="44" font-weight="800" fill="#2b2350">Aldbury, with a river in it</text><text x="34" y="96" font-size="22" fill="#5a5566">A first idea. Nothing\'s built yet, so everything on here can still move.</text>{"".join(L)}</svg>'
open('/home/claude/aldbury/map.svg','w').write(svg);open('/home/claude/aldbury/m.html','w').write('<body style="margin:0">'+svg.replace('<svg ','<svg width="%d" '%(PW+SIDE)))
print(PW+SIDE,H,y,len(taken))
