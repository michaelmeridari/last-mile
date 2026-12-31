# Builds maps/aldmoor.json: the planning map of the Kingdom of Aldmoor.
# Units are kilometres, x east, y north, origin at the south-west corner.
# The game will build its world from this same file, so keep it the single source.
import json, math
def circle(cx,cy,r,n=28,rx=None,ry=None):
    rx=rx or r; ry=ry or r
    return [[round(cx+rx*math.cos(2*math.pi*i/n),3),round(cy+ry*math.sin(2*math.pi*i/n),3)] for i in range(n)]
M={'name':'Kingdom of Aldmoor','version':'0.2','units':'km','bounds':[0,-3,30,33],
   'terrain':[],'water':[],'areas':[],'places':[],'roads':[],'junctions':[],'pois':[],'ferries':[],'borders':[]}
T=M['terrain'];Wt=M['water'];A=M['areas'];P=M['places'];R=M['roads'];J=M['junctions'];POI=M['pois']
# --- land and water ---
# Selkie Isle: a lumpy oval off Kestrel Bay, with a cape to the south for the lighthouse
ISLE=[]
for i in range(36):
    a=2*math.pi*i/36;k=1+.07*math.sin(3*a+.6)+.05*math.sin(5*a+2)
    ISLE.append([round(25.9+1.38*k*math.cos(a),3),round(-.32+.98*k*math.sin(a)-(.16 if abs(a-1.5*math.pi)<.2 else 0),3)])
Wt.append({'type':'sea','name':'The Narrow Sea','poly':[[12,0],[13.2,.8],[14.5,1.4],[16.5,2.2],[19,2.6],[20.3,3.5],[21.2,2.9],[22.5,3.2],[24,3.5],[25.4,2.9],[26.8,3.4],[28.2,5.0],[29,6.6],[30,7.2],[42,9],[42,-16],[9,-16],[10.5,-3]]})
Wt.append({'type':'isle','name':'Selkie Isle','poly':ISLE})
# ---- Aldbury, laid out round its river (the plan: docs/aldbury-map.py) ----
def cat(P,n=8):                                   # a smooth line through some points
    Q=[P[0]]+P+[P[-1]];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append([round(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3),4) for j in(0,1)])
    return o+[list(P[-1])]
def beside(P,d):
    o=[]
    for i,p in enumerate(P):
        a=P[max(0,i-1)];b=P[min(len(P)-1,i+1)];l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;o.append([round(p[0]-(b[1]-a[1])/l*d,4),round(p[1]+(b[0]-a[0])/l*d,4)])
    return o
FEN_CITY=cat([[15.2,8.055],[15.6,7.97],[15.98,7.76],[16.55,7.27],[17.0,7.03],[17.5,6.71],[17.98,6.27],[18.3,5.9],[18.55,5.65]])[1:-1]
BECK_CITY=cat([[18.8,8.2],[18.57,7.6],[18.43,7.05],[18.3,6.5],[18.10,6.14]])[1:]
CANAL=cat([[15.80,7.86],[15.68,7.6],[15.62,7.2],[15.66,6.7],[15.80,6.15],[15.96,5.75],[16.1,5.48]])
Wt.append({'type':'river','name':'River Fen','w':.09,'line':[[6.5,20],[7.8,17.5],[9.2,15],[10.2,12.6],[11.8,10.2],[14,8.6]]+[[15.2,8.055]]+FEN_CITY+[[18.55,5.65],[19,5.2],[20.3,3.6]]})
Wt.append({'type':'river','name':'Larch Beck','w':.05,'line':[[24.5,18],[22.5,13.8],[20.6,10.2],[18.8,8.2]]+BECK_CITY})
# the Fen Canal: from the river up a stair of locks to a basin by the ring road (js/am/aldcity.js). Kept out of the rivers' list: it has steps in it
Wt.append({'type':'canal','name':'Fen Canal','w':.014,'line':CANAL,'basin':[16.12,5.438,.07,.042]})
Wt.append({'type':'lake','name':'Moor Tarn','poly':circle(3.8,17.6,.6,20,.9,.5)})
T.append({'type':'moor','name':'High Moor','poly':[[0,13],[3,13.6],[6.5,14.6],[9.5,16],[11.5,18],[12,20],[0,20]]})
T.append({'type':'forest','name':'Larchwood','poly':[[18.5,13.4],[20.5,13],[23,13.8],[25.6,14.6],[26.2,16.6],[24.5,17.8],[21.5,17.6],[19,16.4]]})
T.append({'type':'forest','name':'Brannock Woods','poly':circle(3.2,8,1.1,18,1.4,.8)})
T.append({'type':'moor','name':'Selkie Down','poly':circle(26.05,-.5,.5,14,.55,.24)})
T.append({'type':'hills','name':'Hollin Edge','poly':circle(14,12.3,1,22,1.9,1.05)})
# --- places ---
def place(name,kind,x,y,r,**k):P.append({'name':name,'type':kind,'at':[x,y],'r':r,**k})
place('Aldbury','city',17,6.8,2.4,note='Capital. Ring road, cathedral quarter, docks.')
place('Brannock','town',6,6.2,1.1,note='Market town with a bypass to the south.')
place('Fenmoor','town',10.4,12.2,1.0,note='River town with an old stone bridge.')
place('Kestrel Bay','town',25.2,4.4,1.0,note='Seaside town: promenade and harbour.')
place('Larch Cross','village',22.6,14.6,.45)
place('Hollin','village',13.2,15.8,.4)
place('Moorgate','village',4.2,15.2,.4)
place('Saltby','village',28.5,9.0,.4,note='Room to grow east.')
place('Selkie','village',25.9,-.05,.36,note='Fishing village on Selkie Isle. The ferry comes in just north of it.')
place('Wethercote','village',2.5,3.5,.35)
# built-up areas (drawn under the roads)
for p in P:A.append({'type':'urban' if p['type']!='village' else 'village','name':p['name'],'poly':circle(p['at'][0],p['at'][1],p['r'],26)})
A.append({'type':'pedestrian','name':'Market Square & Aldgate','poly':[[17.0443,7.0822],[17.228,6.9735],[17.231,7.0],[17.231,7.2477],[17.1726,7.2687],[17.1022,7.1712]]})
A.append({'type':'pedestrian','name':'Brannock Market Place','poly':circle(6,6.2,.22,12)})
A.append({'type':'pedestrian','name':'Fenmoor Riverside','poly':circle(10.35,12.35,.2,12)})
A.append({'type':'park','name':'Cathedral Green','poly':circle(16.33,6.33,.19,16,.17,.13)})
A.append({'type':'park','name':'Castle Hill','poly':circle(17.72,7.03,.1,14,.12,.10)})
A.append({'type':'park','name':'Fen Gardens','poly':circle(16.63,7.03,.07,12,.075,.05)})
A.append({'type':'park','name':'Fen Park','poly':circle(15.3,7.95,.35,14,.5,.25)})
A.append({'type':'park','name':'Kestrel Gardens','poly':circle(24.7,4.9,.22,12)})
A.append({'type':'industrial','name':'Riverside Docks','poly':[[18.8,4.6],[20,4.0],[20.6,4.6],[19.8,5.6],[19,5.4]]})
A.append({'type':'industrial','name':'Fenmoor Mill Estate','poly':circle(11.3,11.4,.3,10)})
A.append({'type':'retail','name':'Fen Retail Park','poly':circle(13.9,8.3,.35,10)})
A.append({'type':'beach','name':'Kestrel Sands','poly':[[23.6,3.55],[25.4,2.95],[26.8,3.45],[26.6,3.75],[25.3,3.35],[23.8,3.85]]})
# --- roads ---
# where a road meets the Aldbury ring road (angle in degrees, 0 = east, 90 = north)
def ring(deg):a=math.radians(deg);return [round(17+1.95*math.cos(a),3),round(6.8+1.95*math.sin(a),3)]
def road(name,cls,pts,**k):R.append({'name':name,'class':cls,'line':pts,**k})
road('A8','motorway',[[0,9.4],[3,9.5],[5.5,9.9],[8,10.4],[10.8,10.9],[12.6,11.55]])
road('A8 Hollin Edge Tunnel','motorway',[[12.6,11.55],[13.6,11.9],[15.4,12.0]],tunnel=True)
road('A8','motorway',[[15.4,12.0],[17.5,11.6],[20,11.8],[22.5,12.6],[25,13.2],[28,13.6],[30,13.8]])
road('A9 Aldbury Spur','a',[[17.5,11.6],[17.45,10.2],ring(83)])
road('Aldbury Ring Road','ring',circle(17,6.8,1.95,30)+[circle(17,6.8,1.95,30)[0]])
road('A1 Coast Road','a',[ring(-14),[21,5.6],[22.6,5.0],[24.2,4.6],[25.2,4.4]])
road('A2','dual',[ring(185),[12.5,6.4],[10,6.0],[8.2,5.6]])
road('A2 Brannock Bypass','a',[[8.2,5.6],[7.2,4.85],[6,4.65],[4.8,5.0],[3.8,5.7],[2,6.2],[0,6.4]],bypass=True)
road('Brannock High Street','b',[[8.2,5.6],[7,6.1],[6,6.2],[5,6.3],[3.8,5.7]])
road('A3 Fen Valley Road','a',[[10.4,12.2],[10.8,10.9],[11.4,10.2],[13,8.65],[14.8,7.7],ring(148)])
road('A4 Moor Road','a',[[6,6.2],[5.7,8],[5.5,9.9],[5,12],[4.2,15.2]])
road('A5','a',[[22.5,12.6],[22.6,14.6],[23,17],[23.5,20]])
road('A6','a',[[28,13.6],[28.5,11],[28.5,9],[27.6,6.6],[26.2,5.1],[25.2,4.4]])
road('A7 Larch Road','a',[ring(50),[20.4,10.1],[22.5,12.6]])
road('A11 High Moor Road','b',[[4.2,15.2],[7,16.2],[10,16.5],[13.2,15.8]])
road('A12 Hollin Road','b',[[13.2,15.8],[11.8,14],[10.4,12.2]])
road('A13 Old Edge Road','b',[[11.1,12.5],[11.284,12.579],[11.75,12.62],[12.2,12.6],[13.4,13.45],[14.8,13.5],[16,12.9],[17.45,10.2]],note='Steep old road over Hollin Edge: the way round when the tunnel is shut.')
road('A14 Sea Lane','b',[[25.2,4.4],[26,4.44],[27,4.5],[28.2,5.5],[29,7],[28.5,9]])
road('Wethercote Lane','lane',[[2.5,3.5],[3.4,4.1],[4.8,5.0]])
# Wethercote Park: a small racing circuit south-east of the village, with its own lane and car park
TC=(3.3,3.25)
LANE_JOIN=[2.99,3.84]
road('Wethercote Park Circuit','track',[[round(TC[0]+u/1000,4),round(TC[1]-v/1000,4)] for u,v in
  [(-120,-85),(-60,-85),(0,-85),(60,-85),(120,-85),(163,-68),(182,-25),(172,25),(135,62),(90,60),(58,28),(18,14),(-14,36),(-28,82),(-62,118),(-112,122),(-155,92),(-176,42),(-182,-18),(-164,-66)]])
road('Wethercote Park Road','lane',[LANE_JOIN,[3.13,3.68],[3.27,3.5],[3.3,3.415]])
road('Wethercote Park Car Park','pad',[[3.23,3.415],[3.37,3.415]])
road('Fen Lane','lane',[[10.4,12.2],[8.6,9.2],[7.2,7.4],[6,6.2]])
road('Larchwood Lane','lane',[[13.2,15.8],[16.8,16.6],[19.8,15.6],[22.6,14.6]])
road('Saltby Lane','lane',[[28.5,9],[29.6,10.2],[30,10.4]])
road('Kestrel Promenade','promenade',[[23.9,4.0],[24.9,3.7],[26.3,3.9]])
road('Harbour Road','b',[[26,4.44],[25.97,3.95],[25.95,3.5],[25.95,3.1]])
road('Selkie Harbour Road','b',[[25.95,.62],[25.95,.3],[25.9,-.05]])
road('Selkie Loop','lane',[[25.9,-.05],[26.45,.12],[26.9,-.2],[26.75,-.72],[26.2,-.98],[25.62,-.95],[25.05,-.68],[24.9,-.22],[25.35,.08],[25.9,-.05]])
road('Lighthouse Lane','lane',[[25.62,-.95],[25.72,-1.12],[25.86,-1.25]])
# the ferry: road ends (at) and quay ends (end) on each side; both quays lie on one line
M['ferries'].append({'name':'Selkie Ferry','a':{'name':'Kestrel Bay','at':[25.95,3.1],'end':[25.95,2.95]},'b':{'name':'Selkie Isle','at':[25.95,.62],'end':[25.95,.77]}})
# where roads leave the kingdom
for road_,x,y,to in [('A8',0,9.4,'Tortanya'),('A2',0,6.4,'Tortanya'),('A5',23.5,20,'Norvale'),('A8',30,13.8,'Dalmalio'),('Saltby Lane',30,10.4,'Dalmalio')]:
    M['borders'].append({'road':road_,'at':[x,y],'to':to})
# Aldbury's streets, each with a name. An end that comes near another street, or the ring road, is taken on to the middle of it
_B=beside(FEN_CITY,.058);_W=beside(FEN_CITY,-.058)
_in=lambda P,a,b:[p for p in P if a<=p[0]<=b]
AST=[
 ('High Street',[(17.0,7.03),(17.09,7.17),(17.17,7.28),(17.36,7.46),(17.72,7.66),(18.05,7.95),(18.25,8.29)]),
 ('Cathedral Road',[(17.0,7.03),(16.91,6.89),(16.78,6.75),(16.64,6.45),(16.55,6.05),(16.42,5.6),(16.4,4.945)]),
 ('Academy Street',[(17.36,7.46),(17.22,7.85),(17.28,8.3),(17.24,8.735)]),
 ('Fen Road',[(16.78,6.75),(16.4,6.70),(15.95,6.58),(15.45,6.6),(15.06,6.63)]),
 ('Castle Road',[(17.17,7.28),(17.32,7.21),(17.55,7.0),(17.95,6.72),(18.35,6.52),(18.89,6.33)]),
 ('Church Street',[(17.36,7.46),(16.95,7.62),(16.55,7.75),(16.1,8.0),(15.78,8.31)]),
 ('Mill Bridge',[(16.13,7.975),(16.0,7.80),(15.93,7.62)]),
 ('Bank Street',[(16.055,7.875)]+_in(_B,16.16,17.86)+[(17.985,6.42)]),
 ('Dock Street',[(17.95,6.72),(18.0,6.45),(17.95,6.22),(17.80,6.08)]),
 ('Fen Walk',[(15.95,7.70)]+_in(_W,16.04,17.84)+[(17.93,6.19)]),
 ('Union Street',[(16.80,7.21),(16.95,7.62),(17.22,7.85)]),
 ('Hill Street',[(17.72,7.66),(17.60,7.32),(17.55,7.0)]),
 ('Crown Crescent',[(17.72,7.66),(18.0,7.42),(18.15,7.1),(18.10,6.85),(17.95,6.72)]),
 ('Castle Wynd',[(17.62,6.95),(17.645,7.02),(17.70,7.055)]),
 ('Station Brae',[(17.28,8.3),(17.7,8.22),(18.05,7.95)]),
 ('North Walk',[(16.55,7.75),(16.62,8.15),(16.9,8.4),(17.28,8.3)]),
 ("Bishop's Row",[(16.64,6.45),(16.95,6.40),(17.3,6.52),(17.47,6.67)]),
 ('South Kirk Street',[(16.55,6.05),(16.95,5.98),(17.4,6.05),(17.80,6.08)]),
 ('Muir Crescent',[(16.42,5.6),(16.9,5.5),(17.4,5.55),(17.72,5.75),(17.80,6.08)]),
 ('Harbour Row',[(17.70,5.72),(17.95,5.62),(18.12,5.47),(18.305,5.351)]),
 ('Villa Road',[(16.95,6.40),(16.98,5.98),(16.9,5.5),(17.0,4.85)]),
 ('Mill Lane',[(17.3,6.52),(17.4,6.05),(17.4,5.55)]),
 ('Canal Street',[(16.4,6.70),(16.05,6.90),(15.79,7.14),(15.79,7.42),(15.93,7.62)]),
 ('Lock Lane',[(15.95,6.58),(16.02,6.27),(16.22,6.12),(16.55,6.05)]),
 ('Lockside',[(15.79,7.27),(15.73,7.28),(15.665,7.28)]),
 ('Basin Road',[(16.42,5.6),(16.32,5.60),(16.27,5.52)]),
]
_L=[[n,P if n in('Bank Street','Fen Walk') else cat(P,9)] for n,P in AST]
def _near(p,P):
    b=None
    for a,c in zip(P,P[1:]):
        dx,dy=c[0]-a[0],c[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/((dx*dx+dy*dy) or 1)));q=(a[0]+dx*t,a[1]+dy*t);d=math.hypot(q[0]-p[0],q[1]-p[1])
        if b is None or d<b[0]:b=(d,q)
    return b
_ring=[ring(a) for a in range(0,361,2)]
for i,(n,P) in enumerate(_L):
    for e in(0,-1):
        c=[_near(P[e],Q) for k,(m,Q) in enumerate(_L) if k!=i]+[_near(P[e],_ring)];d,q=min(c)
        if .0003<d<.045:
            # the last few points lean over to it, so there's no kink
            v=(q[0]-P[e][0],q[1]-P[e][1]);m=min(5,len(P)-1);ix=range(m) if e==0 else range(-1,-1-m,-1)
            for z,k in enumerate(ix):w=1-z/m;P[k]=[P[k][0]+v[0]*w,P[k][1]+v[1]*w]
for n,P in _L:road(n,'street',[[round(p[0],4),round(p[1],4)] for p in P],town='Aldbury')
road('Fenmoor Bridge Street','street',[[9.6,12.0],[10.4,12.2],[11.1,12.5]])
road('Kestrel Bay Front Street','street',[[24.4,4.3],[25.2,4.4]])
# --- motorway junctions (each gets slip roads and a pair of roundabouts) ---
def junc(n,name,x,y,to):J.append({'n':n,'name':name,'at':[x,y],'to':to})
junc(1,'Brannock',5.5,9.9,'A4')
junc(2,'Fenmoor',10.8,10.9,'A3')
junc(3,'Aldbury North',17.5,11.6,'A9')
junc(4,'Larch Cross',22.5,12.6,'A5 / A7')
junc(5,'Saltby',28,13.6,'A6')
# --- points of interest ---
def poi(kind,name,x,y,**k):POI.append({'type':kind,'name':name,'at':[x,y],**k})
poi('services','Moorgate Services',8.1,10.1,note='Both carriageways. Pumps and café.')
poi('services','Hollin Services',16.3,12.1,note='Just east of the tunnel.')
poi('services','Larch Cross Services',24.3,13.3)
poi('depot','Aldbury Central Depot',19.3,5.1)
poi('depot','Brannock Depot',6.6,5.7)
poi('depot','Fenmoor Depot',11.0,12.0)
poi('depot','Kestrel Bay Depot',25.8,4.7)
poi('depot','Larch Cross Depot',22.9,14.3)
poi('depot','Selkie Isle Depot',25.93,.1)
poi('harbour','Selkie Quay',25.95,.7)
poi('viewpoint','Selkie Light',25.86,-1.25,note='The lighthouse.')
poi('shopping','Aldgate Shopping Centre',17.44,7.62)
poi('shopping','Fen Retail Park',13.9,8.3)
poi('racetrack','Wethercote Park',3.3,3.25,note='Racing cars all day: grandstand, café and a betting desk. The circuit can be hired.')
poi('social','Market Square',17.19,7.115,note='Pedestrian heart of the city: cafés, buskers, the Pixel Pit.')
poi('social','Cathedral Green',16.33,6.33)
poi('social','Brannock Market Place',6,6.2)
poi('social','Fenmoor Riverside',10.35,12.35)
poi('social','Kestrel Promenade',24.9,3.75,note='Seafront walk, arcade and chip shop.')
poi('social','Larch Cross Green',22.6,14.75)
poi('harbour','Kestrel Harbour',25.95,3.05)
poi('industrial','Riverside Docks',19.6,4.8)
poi('viewpoint','Hollin Edge Top',14.3,13.5)
# ---------- Norvale: the second country, over the northern border ----------
# Kept apart from Aldmoor's lists, so that nothing in Aldmoor moves when Norvale changes (js/am/norvale.js adds it to the world).
# valleys: the lie of the land. Each is a line of [x, y, height of the valley floor in m, half width of the floor in m];
# mountains stand wherever there's no valley. A steep stretch is a mountainside that a road can climb in hairpins.
N={'name':'Norvale','bounds':[13,20,30,33],'places':[],'roads':[],'valleys':[],'lakes':[],'pois':[],'areas':[]}
M['norvale']=N
NV=N['valleys']
NV.append([[23.55,19.6,38,900],[23.68,21.1,30,430],[23.95,21.9,36,280],[24.15,22.5,44,250],[23.75,23.2,54,250],[22.8,23.8,64,280],[22.0,24.45,74,380],[21.3,25.05,79,640],[20.0,25.3,77,520],[18.9,24.9,104,240],[18.2,24.7,126,220],[17.5,24.95,126,300],[16.65,25.9,122,560],[16.8,27.0,153,380],[17.05,27.7,198,240],[17.15,28.7,268,230]])
F1,L1=(22.88,26.36),(23.98,27.42)          # the serpentine: foot and top
F2,L2=(18.72,29.93),(19.72,30.58)         # the western climb to the pass
NV.append([[21.6,25.3,80,500],[F1[0],F1[1],112,400],[L1[0],L1[1],588,420],[24.9,28.4,612,430]])
NV.append([[24.9,28.4,612,430],[23.95,29.5,690,110],[22.6,30.35,748,100],[21.05,30.9,780,270],[L2[0],L2[1],742,330],[F2[0],F2[1],408,330],[17.15,28.7,268,230]])
NV.append([[17.15,28.7,268,230],[16.4,29.2,300,130],[15.7,29.85,350,120],[14.9,30.55,415,250],[14.3,31.2,500,90]])
NV.append([[25.0,28.55,620,260],[26.15,29.9,965,165]])
# a ridge of rock across a valley, for a road to tunnel through: line, height in m, half width in m. A gorge is the same, downwards
N['ridges']=[{'line':[[18.45,23.7],[18.72,25.5]],'h':95,'w':150},{'line':[[22.1,29.9],[22.32,31.4]],'h':85,'w':120},{'line':[[22.95,29.6],[23.8,30.5]],'h':-46,'w':62},
  # low wooded rises that shut the Stillwater off from Klarsee and the N3
  {'line':[[16.42,26.905],[17.0,26.90]],'h':11,'w':70},{'line':[[16.905,26.93],[16.87,27.40]],'h':9,'w':75}]
def lake(name,x,y,rx,ry,lev,tilt=0,k=.12):
    o=[];t=math.radians(tilt)
    for i in range(40):
        a=2*math.pi*i/40;q=1+k*math.sin(2*a+x)+k*.6*math.sin(3*a+y)
        u,v=rx*q*math.cos(a),ry*q*math.sin(a);o.append([round(x+u*math.cos(t)-v*math.sin(t),3),round(y+u*math.sin(t)+v*math.cos(t),3)])
    N['lakes'].append({'name':name,'level':lev,'poly':o})
lake('Varnsee',20.05,25.42,.72,.33,74,-6)
lake('Klarsee',16.52,25.95,.40,.80,118,8)
# a tarn in its own hollow above the head of the lake, for Stillwater Cabin (js/nvhomes.js)
_st=[(16.50,27.262),(16.58,27.270),(16.655,27.245),(16.70,27.19),(16.722,27.13),(16.712,27.08),(16.684,27.036),(16.63,26.998),(16.56,26.985),(16.49,26.998),(16.436,27.04),(16.402,27.105),(16.41,27.18),(16.444,27.232)]
N['lakes'].append({'name':'Stillwater','level':150,'poly':[[round(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3),3) for k in(0,1)] for i in range(len(_st)) for a,b,c,d in [(_st[i-1],_st[i],_st[(i+1)%len(_st)],_st[(i+2)%len(_st)])] for t in(0,1/3,2/3)]})
lake('Murmelsee',20.545,30.515,.066,.043,762.6,6)     # the little one the walk from Tindal goes round (js/trails.js)
def nplace(name,kind,x,y,r,**k):N['places'].append({'name':name,'type':kind,'at':[x,y],'r':r,'land':'norvale',**k})
nplace('Varnholt','town',21.3,25.05,.66,note='Valley capital, on the Varnsee.')
nplace('Edelfirn','village',24.85,28.35,.46,note='Ski resort in its own high bowl.')
nplace('Klarsee','village',17.2,25.9,.36,note='Lake village.')
nplace('Tindal','village',21.05,30.88,.34,note='On the pass.')
nplace('Grubenau','village',14.92,30.52,.34,note='Old mining village.')
def nroad(name,cls,pts,**k):N['roads'].append({'name':name,'class':cls,'line':[[round(a,4),round(b,4)] for a,b in pts],**k})
# hairpins up a slope from F to L. ends: how far each leg runs to the right (+) or left (-) of the straight line up
def serpentine(F,L,ends,R=.0195):
    D=math.hypot(L[0]-F[0],L[1]-F[1]);ux,uy=(L[0]-F[0])/D,(L[1]-F[1])/D;rx,ry=uy,-ux
    xs=[0]+ends+[0]
    def lay(th):
        out=[];u=0;v=0
        for k in range(1,len(xs)):
            s=1 if xs[k]>v else -1;L_=abs(xs[k]-v);n=max(2,round(L_/.09))
            for i in range(n+1):
                if i==0 and k>1:continue
                t=i/n;out.append((v+s*L_*t,u+L_*t*math.tan(th)))
            v=xs[k];u+=L_*math.tan(th)
            if k<len(xs)-1:                                  # the bend: from (s cos, sin) round to (-s cos, sin)
                cx,cu=v-s*R*math.sin(th),u+R*math.cos(th);a0=-math.pi/2+th;sw=math.pi-2*th
                for i in range(1,8):
                    a=a0+sw*i/7;out.append((cx+s*R*math.cos(a),cu+R*math.sin(a)))
                v,u=out[-1]
        return out,u
    lo,hi=0.0,1.2
    for _ in range(60):
        m=(lo+hi)/2
        if lay(m)[1]>D:hi=m
        else:lo=m
    P=lay(lo)[0]
    # the legs follow the lie of the slope a little rather than running dead straight
    return [(F[0]+ux*(u+.016*math.sin(v*7+1))+rx*v,F[1]+uy*(u+.016*math.sin(v*7+1))+ry*v) for v,u in P]
C=(21.3,25.05)
D1=serpentine(F1,L1,[.30,-.26,.27,-.33,.22,-.24,.31,-.27,.25,-.31,.20])
# The N2's climb to Edelfirn as it is now: seven wide bends in place of the eleven above, 33 m round or wider, never steeper than 8.3 percent, each
# leg following the lie of the slope. (east, north, height), every 20 m. The road is still laid along D1 first (js/am/norvale.js), so that
# everything beyond the climb stays where it was, and then this takes the climb's place. Its two ends are points on that road
CLIMB=[
  (22.8619,26.3626,109.91),(22.8812,26.3672,110.44),(22.9009,26.3649,111.07),(22.9192,26.357,111.88),(22.9362,26.3465,112.9),(22.9524,26.335,114.15),(22.9685,26.3232,115.58),(22.9846,26.3115,117.13),
  (23.001,26.3001,118.74),(23.0176,26.289,120.38),(23.0343,26.2782,122.01),(23.051,26.2672,123.65),(23.0671,26.2555,125.29),(23.0827,26.2431,126.93),(23.0978,26.2301,128.55),(23.1129,26.217,130.14),
  (23.1288,26.205,131.69),(23.1468,26.1966,133.16),(23.1665,26.196,134.56),(23.1834,26.2061,135.91),(23.1916,26.2238,137.26),(23.1891,26.2434,138.66),(23.1796,26.2609,140.14),(23.1681,26.2772,141.68),
  (23.1562,26.2932,143.27),(23.1438,26.3088,144.89),(23.131,26.324,146.53),(23.1181,26.3392,148.17),(23.1056,26.3548,149.81),(23.094,26.371,151.45),(23.0831,26.3877,153.09),(23.0725,26.4046,154.73),
  (23.062,26.4215,156.37),(23.0515,26.4385,158.01),(23.0411,26.4555,159.65),(23.0306,26.4725,161.29),(23.0202,26.4895,162.93),(23.0097,26.5065,164.57),(22.9992,26.5234,166.21),(22.9886,26.5403,167.85),
  (22.9779,26.5571,169.49),(22.9672,26.5739,171.13),(22.9563,26.5906,172.77),(22.9453,26.6073,174.41),(22.9343,26.6239,176.05),(22.9231,26.6404,177.69),(22.9118,26.6568,179.33),(22.9004,26.6732,180.97),
  (22.8886,26.6893,182.61),(22.8759,26.7046,184.25),(22.8623,26.7192,185.89),(22.8485,26.7336,187.53),(22.8351,26.7484,189.17),(22.8225,26.7638,190.79),(22.8107,26.7799,192.38),(22.7993,26.7963,193.92),
  (22.7896,26.8136,195.4),(22.7869,26.8332,196.79),(22.7953,26.8509,198.14),(22.8121,26.8612,199.48),(22.8317,26.8605,200.87),(22.8493,26.8513,202.32),(22.8654,26.8395,203.84),(22.8812,26.8274,205.43),
  (22.8966,26.8147,207.04),(22.9115,26.8015,208.68),(22.9262,26.788,210.31),(22.9411,26.7747,211.95),(22.9565,26.7621,213.59),(22.9726,26.7502,215.23),(22.9889,26.7389,216.88),(23.0054,26.7276,218.52),
  (23.0219,26.7164,220.16),(23.0385,26.7054,221.8),(23.0552,26.6944,223.44),(23.0719,26.6835,225.08),(23.0887,26.6728,226.72),(23.1055,26.6621,228.36),(23.1224,26.6515,230.0),(23.1393,26.641,231.64),
  (23.1563,26.6305,233.28),(23.1734,26.6202,234.92),(23.1904,26.6098,236.56),(23.2075,26.5996,238.2),(23.2246,26.5893,239.84),(23.2417,26.5791,241.48),(23.2588,26.5688,243.12),(23.2759,26.5585,244.76),
  (23.2929,26.548,246.4),(23.3098,26.5375,248.04),(23.3267,26.5269,249.68),(23.3434,26.5161,251.32),(23.3601,26.5052,252.96),(23.3767,26.494,254.6),(23.3929,26.4824,256.24),(23.4083,26.4698,257.88),
  (23.423,26.4563,259.52),(23.4375,26.4426,261.16),(23.4521,26.4291,262.79),(23.4673,26.4162,264.42),(23.4831,26.404,266.01),(23.4991,26.3921,267.55),(23.5165,26.3826,269.02),(23.5361,26.3811,270.42),
  (23.5533,26.3907,271.78),(23.5624,26.4081,273.13),(23.5604,26.4277,274.53),(23.551,26.4452,276.0),(23.5398,26.4617,277.54),(23.5285,26.4782,279.14),(23.5169,26.4944,280.76),(23.5052,26.5105,282.4),
  (23.4936,26.5268,284.03),(23.4825,26.5433,285.67),(23.4719,26.5602,287.31),(23.4618,26.5774,288.95),(23.4519,26.5947,290.59),(23.4421,26.6121,292.23),(23.4324,26.6295,293.88),(23.4227,26.6469,295.52),
  (23.413,26.6643,297.16),(23.4033,26.6817,298.8),(23.3935,26.6992,300.44),(23.3838,26.7166,302.08),(23.374,26.7339,303.72),(23.3643,26.7513,305.36),(23.3546,26.7687,307.0),(23.3449,26.7862,308.64),
  (23.3352,26.8036,310.28),(23.3256,26.8211,311.92),(23.3161,26.8386,313.56),(23.3065,26.8561,315.2),(23.2971,26.8737,316.84),(23.2876,26.8912,318.48),(23.2781,26.9088,320.12),(23.2686,26.9263,321.76),
  (23.2591,26.9438,323.4),(23.2494,26.9612,325.04),(23.2396,26.9786,326.68),(23.2296,26.9958,328.32),(23.2194,27.013,329.96),(23.209,27.03,331.6),(23.1977,27.0464,333.24),(23.1856,27.0622,334.88),
  (23.173,27.0777,336.52),(23.1604,27.0932,338.15),(23.1482,27.1089,339.78),(23.1365,27.1251,341.37),(23.1251,27.1415,342.91),(23.1158,27.159,344.38),(23.1142,27.1786,345.78),(23.1236,27.1959,347.14),
  (23.1409,27.2052,348.49),(23.1605,27.2034,349.89),(23.1778,27.1937,351.36),(23.1939,27.1819,352.9),(23.2097,27.1698,354.5),(23.2253,27.1573,356.12),(23.2405,27.1444,357.75),(23.2557,27.1315,359.39),
  (23.2712,27.119,361.03),(23.2872,27.1071,362.67),(23.3038,27.096,364.31),(23.3205,27.0851,365.95),(23.3373,27.0744,367.59),(23.3541,27.0637,369.23),(23.371,27.0531,370.87),(23.3879,27.0425,372.51),
  (23.4048,27.0319,374.15),(23.4217,27.0214,375.79),(23.4387,27.0109,377.43),(23.4557,27.0004,379.07),(23.4726,26.9899,380.71),(23.4896,26.9795,382.35),(23.5067,26.9691,383.99),(23.5237,26.9588,385.63),
  (23.5408,26.9485,387.27),(23.5578,26.9382,388.91),(23.5749,26.9278,390.55),(23.592,26.9175,392.19),(23.609,26.9071,393.84),(23.626,26.8967,395.48),(23.6429,26.8862,397.12),(23.6599,26.8756,398.76),
  (23.6767,26.865,400.4),(23.6933,26.8539,402.04),(23.7094,26.8422,403.68),(23.7251,26.8298,405.32),(23.7404,26.8171,406.95),(23.7557,26.8043,408.59),(23.7713,26.7919,410.2),(23.7872,26.7798,411.79),
  (23.8033,26.768,413.31),(23.8209,26.759,414.77),(23.8406,26.7587,416.14),(23.8571,26.7693,417.48),(23.8651,26.7873,418.83),(23.8622,26.8067,420.23),(23.8523,26.824,421.7),(23.8408,26.8403,423.24),
  (23.8289,26.8563,424.84),(23.8162,26.8717,426.46),(23.8028,26.8864,428.09),(23.7892,26.901,429.73),(23.7759,26.9159,431.37),(23.7636,26.9316,433.01),(23.7523,26.948,434.65),(23.7413,26.9647,436.29),
  (23.7305,26.9814,437.93),(23.72,26.9984,439.57),(23.7097,27.0154,441.21),(23.6996,27.0326,442.85),(23.6898,27.05,444.49),(23.6801,27.0674,446.13),(23.6707,27.085,447.77),(23.6614,27.1026,449.41),
  (23.6522,27.1204,451.05),(23.6432,27.1381,452.69),(23.6342,27.1559,454.33),(23.6252,27.1737,455.97),(23.6161,27.1915,457.61),(23.6071,27.2092,459.25),(23.5979,27.2269,460.89),(23.5887,27.2446,462.53),
  (23.5793,27.2622,464.17),(23.5698,27.2797,465.81),(23.5601,27.2972,467.46),(23.5503,27.3146,469.1),(23.5403,27.3318,470.74),(23.5302,27.349,472.38),(23.5197,27.366,474.02),(23.5085,27.3824,475.66),
  (23.4964,27.3983,477.3),(23.4837,27.4136,478.94),(23.4709,27.429,480.57),(23.4586,27.4446,482.2),(23.4468,27.4607,483.8),(23.4354,27.4771,485.36),(23.4252,27.4942,486.85),(23.4213,27.5135,488.27),
  (23.4283,27.5319,489.63),(23.4442,27.5434,490.98),(23.4639,27.5442,492.37),(23.4818,27.5356,493.82),(23.4979,27.5239,495.35),(23.5139,27.512,496.93),(23.5296,27.4997,498.55),(23.5451,27.4872,500.18),
  (23.5606,27.4746,501.82),(23.5764,27.4624,503.46),(23.5925,27.4507,505.1),(23.6091,27.4396,506.74),(23.6258,27.4288,508.38),(23.6426,27.4181,510.02),(23.6595,27.4073,511.66),(23.6763,27.3966,513.3),
  (23.6931,27.3859,514.94),(23.7099,27.3752,516.58),(23.7267,27.3644,518.22),(23.7434,27.3535,519.86),(23.7601,27.3426,521.5),(23.7768,27.3317,523.14),(23.7934,27.3207,524.78),(23.81,27.3096,526.42),
  (23.8266,27.2986,528.06),(23.8432,27.2875,529.7),(23.8597,27.2764,531.34),(23.8763,27.2653,532.98),(23.8929,27.2543,534.62),(23.9095,27.2432,536.26),(23.9262,27.2323,537.9),(23.9428,27.2213,539.54),
  (23.9594,27.2103,541.18),(23.976,27.1992,542.82),(23.9923,27.1876,544.46),(24.0081,27.1755,546.1),(24.0235,27.1628,547.74),(24.0388,27.1501,549.38),(24.0543,27.1375,551.01),(24.0701,27.1253,552.61),
  (24.086,27.1134,554.17),(24.1025,27.1022,555.66),(24.1213,27.0961,557.07),(24.1404,27.1006,558.42),(24.1539,27.1149,559.76),(24.1573,27.1342,561.13),(24.1505,27.1529,562.56),(24.1396,27.1695,564.07),
  (24.128,27.1858,565.64),(24.116,27.2017,567.25),(24.1035,27.2172,568.88),(24.0907,27.2325,570.52),(24.0783,27.2481,572.15),(24.0673,27.2647,573.79),(24.0584,27.2825,575.43),(24.0504,27.3008,577.05),
  (24.0422,27.319,578.63),(24.0339,27.3371,580.11),(24.0262,27.3555,581.46),(24.0187,27.374,582.65),(24.0107,27.3923,583.67),(24.001,27.4096,584.57),(23.9894,27.4255,585.38)]
D2=serpentine(F2,L2,[-.24,.26,-.30,.22,-.27,.25,-.22,.24])
J=(17.15,28.7)
def along(a,b,t):return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
A5E=(23.6808,21.0850)
T1=[(23.72,22.2),(23.52,22.66),(23.3,23.12)]           # through the Rotwand spur
# the A5 north of the motorway is a dual carriageway round the east of Larch Cross; the old road through the village keeps its
# place and turns off to meet it. Laid by js/am/norvale.js after the rest of Aldmoor, so nothing beside the old road moves
N['a5']={'road':[[22.8,13.05],[23.13,13.7],[23.31,14.5],[23.22,15.2],[23.08,15.9],[23.1,16.72],[23.17,17.6],[23.26,18.5],[23.5,20],list(A5E)],
  'cut':[22.9,16.3],'join':[[22.955,16.55],[23.03,16.69],[23.1,16.72]]}
nroad('N1','dual',[A5E,(23.79,21.65),T1[0]],lim=100)
nroad('N1 Rotwand Tunnel','dual',T1,tunnel=True,lim=80)
nroad('N1','dual',[T1[-1],(23.12,23.42),(22.75,23.74),(22.2,24.2),(21.88,24.53)],lim=100)
nroad('N1','a',[(21.88,24.53),(21.72,24.7),C],lim=80)
N2A,N2Z=[C,(21.72,25.36),(22.2,25.78)],[(24.35,27.72),(24.62,28.02),(24.82,28.33)]
nroad('N2','b',N2A+[p[:2] for p in CLIMB]+N2Z,lim=80,climb=CLIMB,laid=[[round(a,4),round(b,4)] for a,b in N2A+D1+N2Z])
nroad('N2','b',[(24.82,28.33),(24.88,28.72),(24.62,29.05),(24.22,29.28),(23.86,29.72),(23.35,30.05),(22.95,30.38),(22.5,30.6),(21.9,30.78),(21.45,30.93),(21.05,30.88)],lim=80)
nroad('N2','b',[(21.05,30.88),(20.6,30.92),(20.15,30.78)]+D2[::-1]+[(18.25,29.68),(17.85,29.38),(17.5,28.98),J],lim=80,serp=[D2[0],D2[-1]])
nroad('N3','b',[C,(20.95,24.86),(20.5,24.82),(20.0,24.86),(19.45,24.92),(18.95,24.78),(18.4,24.62),(17.9,24.72),(17.5,24.98),(17.25,25.4),(17.17,25.9),(17.1,26.45),(17.12,26.95),(17.02,27.5),(17.22,28.1),J],lim=80)
nroad('N4','b',[J,(16.72,28.92),(16.33,29.38),(15.85,29.72),(15.4,30.2),(14.92,30.52),(14.76,30.70)],lim=80)
# town and village streets
def grid(cx,cy,ang,us,vs):
    c,s=math.cos(ang),math.sin(ang);f=lambda u,v:(cx+u*c-v*s,cy+u*s+v*c);w=lambda u:[(round(q[0],4),round(q[1],4)) for q in u]
    for v,a,b in us:nroad('Varnholt street','street',w([f(a,v),f(b,v)]),town='Varnholt')
    for u,a,b in vs:nroad('Varnholt street','street',w([f(u,a),f(u,b)]),town='Varnholt')
grid(C[0],C[1],math.radians(40),[(.16,-.30,.38),(.31,-.18,.30),(-.17,-.10,.34)],[(-.15,-.02,.31),(.13,-.17,.31),(.33,-.17,.31)])
nroad('Edelfirn street','street',[(24.82,28.33),(25.0,28.44),(25.06,28.62)],town='Edelfirn')
nroad('Edelfirn street','street',[(24.66,28.06),(24.86,28.1),(24.98,28.24),(25.0,28.44)],town='Edelfirn')
nroad('Klarsee street','street',[(17.17,25.9),(17.32,25.98),(17.37,26.17),(17.3,26.32),(17.1,26.35)],town='Klarsee')
nroad('Grubenau street','street',[(15.06,30.43),(15.0,30.35),(14.87,30.36),(14.74,30.44),(14.70,30.58),(14.76,30.70)],town='Grubenau')
def npoi(kind,name,x,y,**k):N['pois'].append({'type':kind,'name':name,'at':[x,y],**k})
npoi('depot','Varnholt Depot',21.62,24.8)
npoi('depot','Edelfirn Depot',24.72,28.2)
npoi('depot','Klarsee Depot',17.2,25.7)
npoi('depot','Tindal Depot',21.2,30.9)
npoi('depot','Grubenau Depot',15.1,30.4)
# the railway: Larch Cross to Varnholt, most of it in one long tunnel. [from, to] in metres along the line, worked out by the game's builder
M['rail']={'line':[[22.12,14.98],[22.12,15.35],[22.14,16.4],[22.1,17.8],[22.02,19.1],[21.95,20.4],[21.92,21.8],[21.86,22.8],[21.68,23.6],[21.42,24.2],[21.12,24.56],[20.86,24.70]],
  'half':4.5,'stations':[{'name':'Larch Cross Station','at':[22.12,15.12],'country':'aldmoor'},{'name':'Varnholt Station','at':[20.98,24.64],'country':'norvale'}]}
# skiing at Edelfirn: the lift goes straight up, the piste swings down beside it. half: half the piste's width in metres
M['ski']={'lift':[[25.12,28.60],[26.17,29.90]],'half':21,
  'piste':[[26.10,29.93],[25.98,29.86],[25.93,29.70],[25.99,29.52],[25.90,29.36],[25.72,29.28],[25.66,29.12],[25.70,28.96],[25.56,28.84],[25.36,28.80],[25.22,28.72],[25.13,28.63]]}
M['credits']='Planning map. Edit tools/make_map.py and run it to regenerate.'
json.dump(M,open('maps/aldmoor.json','w'),indent=1)
# the game loads the same data as a script
open('maps/aldmoor.js','w').write('/* generated by tools/make_map.py: do not edit by hand */\nconst MAPDATA='+json.dumps(M,separators=(',',':'))+';\n')
print('roads',len(R),'places',len(P),'pois',len(POI))
