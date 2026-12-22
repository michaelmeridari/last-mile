# Builds maps/aldmoor.json: the planning map of the Kingdom of Aldmoor.
# Units are kilometres, x east, y north, origin at the south-west corner.
# The game will build its world from this same file, so keep it the single source.
import json, math
def circle(cx,cy,r,n=28,rx=None,ry=None):
    rx=rx or r; ry=ry or r
    return [[round(cx+rx*math.cos(2*math.pi*i/n),3),round(cy+ry*math.sin(2*math.pi*i/n),3)] for i in range(n)]
M={'name':'Kingdom of Aldmoor','version':'0.2','units':'km','bounds':[0,-3,30,20],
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
Wt.append({'type':'river','name':'River Fen','w':.09,'line':[[6.5,20],[7.8,17.5],[9.2,15],[10.2,12.6],[11.8,10.2],[14,8.6],[16.2,7.6],[17.6,6.6],[19,5.2],[20.3,3.6]]})
Wt.append({'type':'river','name':'Larch Beck','w':.05,'line':[[24.5,18],[22.5,13.8],[20.6,10.2],[18.8,8.2],[17.6,6.6]]})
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
A.append({'type':'pedestrian','name':'Market Square & Aldgate','poly':circle(17,6.9,.42,16)})
A.append({'type':'pedestrian','name':'Brannock Market Place','poly':circle(6,6.2,.22,12)})
A.append({'type':'pedestrian','name':'Fenmoor Riverside','poly':circle(10.35,12.35,.2,12)})
A.append({'type':'park','name':'Cathedral Green','poly':circle(16.3,6.3,.3,12)})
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
road('M1','motorway',[[0,9.4],[3,9.5],[5.5,9.9],[8,10.4],[10.8,10.9],[12.6,11.55]])
road('M1 Hollin Edge Tunnel','motorway',[[12.6,11.55],[13.6,11.9],[15.4,12.0]],tunnel=True)
road('M1','motorway',[[15.4,12.0],[17.5,11.6],[20,11.8],[22.5,12.6],[25,13.2],[28,13.6],[30,13.8]])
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
road('B1 High Moor Road','b',[[4.2,15.2],[7,16.2],[10,16.5],[13.2,15.8]])
road('B2 Hollin Road','b',[[13.2,15.8],[11.8,14],[10.4,12.2]])
road('B3 Old Edge Road','b',[[12.2,12.6],[13.4,13.45],[14.8,13.5],[16,12.9],[17.45,10.2]],note='Steep old road over Hollin Edge: the way round when the tunnel is shut.')
road('B4 Sea Lane','b',[[25.2,4.4],[26,4.44],[27,4.5],[28.2,5.5],[29,7],[28.5,9]])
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
for road_,x,y,to in [('M1',0,9.4,'Westmark'),('A2',0,6.4,'Westmark'),('A5',23.5,20,'Norvale'),('M1',30,13.8,'Eastmere'),('Saltby Lane',30,10.4,'Eastmere')]:
    M['borders'].append({'road':road_,'at':[x,y],'to':to})
# city streets: a loose grid inside the ring, plus town high streets
for i in range(-3,4):
    road('Aldbury street','street',[[17+i*.42,5.15],[17+i*.42,8.45]])
    road('Aldbury street','street',[[15.35,6.8+i*.42],[18.65,6.8+i*.42]])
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
poi('shopping','Aldgate Shopping Centre',17.55,7.25)
poi('shopping','Fen Retail Park',13.9,8.3)
poi('racetrack','Wethercote Park',3.3,3.25,note='Racing cars all day: grandstand, café and a betting desk. The circuit can be hired.')
poi('social','Market Square',17,6.9,note='Pedestrian heart of the city: cafés, buskers, the Pixel Pit.')
poi('social','Cathedral Green',16.3,6.3)
poi('social','Brannock Market Place',6,6.2)
poi('social','Fenmoor Riverside',10.35,12.35)
poi('social','Kestrel Promenade',24.9,3.75,note='Seafront walk, arcade and chip shop.')
poi('social','Larch Cross Green',22.6,14.75)
poi('harbour','Kestrel Harbour',25.95,3.05)
poi('industrial','Riverside Docks',19.6,4.8)
poi('viewpoint','Hollin Edge Top',14.3,13.5)
M['credits']='Planning map. Edit tools/make_map.py and run it to regenerate.'
json.dump(M,open('maps/aldmoor.json','w'),indent=1)
# the game loads the same data as a script
open('maps/aldmoor.js','w').write('/* generated by tools/make_map.py: do not edit by hand */\nconst MAPDATA='+json.dumps(M,separators=(',',':'))+';\n')
print('roads',len(R),'places',len(P),'pois',len(POI))
