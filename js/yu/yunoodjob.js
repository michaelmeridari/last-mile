/* ================= The Long Answer, a noodle bar on Lantern Street in Lanshu =================
   The light half, loaded with the game: who you'd be working for, the messages, the line on the phone and the badge on the map. It has to be here
   from the start because a job's number goes in the co-op message (shift.js). The building, the food and the work are in js/yu/yunoodle.js (NDK),
   fetched with the rest of Yunhai. It stands on YUSITES.noodles, facing south on to the street. */
const NDW=typeof YUSITES==='undefined'||!YUSITES.noodles?null:(s=>({x:s.x,z:s.z+4.4,y:s.y+.36,t:9,way:{name:'The Long Answer, Lanshu',type:'noodle',x:s.x+2,z:s.z+16.5,y:s.y+.1}}))(YUSITES.noodles);
if(NDW){landFiles('yunhai',['js/yu/yunoodle.js'],{});
 PLK.noodle={name:'Noodle bar',near:'Noodles',col:'#a8261c',fg:'#f8e6bc',pri:3.4};
 PLG.noodle={f:'M3 11.800h18c0 4-2.200 6.500-5 7.600v1.400H8v-1.400c-2.800-1.100-5-3.600-5-7.600z',s:'M8.200 9.400c-1.200-1.600 1.200-2.600 0-4.400M12 9.400c-1.200-1.600 1.200-2.600 0-4.400M15.800 9.400c-1.200-1.600 1.200-2.600 0-4.400'};
 NEAR_ORDER.push('noodle');
 PALS.hanlo={name:'Hanlo',sub:'The Long Answer, Lanshu',col:'#a8261c',i:'H',opts:()=>[['Where are you?',()=>{setWay(NDW.way);tell('hanlo',['On Lantern Street in Lanshu, west of the drum tower. There are eleven lanterns and one is out. Look for steam. It is on your GPS.']);}],
  ['How does it work?',()=>tell('hanlo',['Tickets on the rail. Take dough, hold it, pull your hands wide, bring them together, pull wide again. Every fold doubles it: 32 is thick, 64 is medium, 128 is thin.','Then the pot, and watch it. Lift, shake the water off. A bowl, a spoon of sauce, broth to the line, noodles in, turn them into a nest. Then what the ticket says, put on by hand as if somebody will look at it.','{e} picks up and puts down. With two of you, one pulls and one pours. The bridge people call it load sharing.'])]]};
 MSG.th.hanlo=[];MSG.opt.hanlo=[];MSG.q.hanlo=[];MSG.un.hanlo=0;
 const H=()=>typeof NDK==='undefined'?null:NDK;
 /* the first time, once you've a delivery or two behind you and you're in the town */
 const invite=()=>{const n=performance.now();if(n<(NDW.at||0))return;NDW.at=n+1000;if(MSG.told.noodle||MSG.step!==9||!P.done||P.job||SHF.on||MSG.q.dispatch.length||Math.hypot(NDW.x-bodyX(),NDW.z-bodyZ())>1500||visaBars(NDW.x,NDW.z))return;told('noodle');
   tell('hanlo',['Good day. Hanlo, of The Long Answer. It is a noodle bar, on Lantern Street. The depot tells me you have two hands.','I inspected bridges for thirty years. A noodle is a bridge that has relaxed. I can teach you in six minutes, and I pay for the six minutes. Two may come: one to pull, one to pour.','Or only come and eat. That is also a skill.'],
    [['On my way',()=>{setWay(NDW.way);tell('hanlo',['It is on your GPS. The step at the door is eleven centimetres. People are surprised by it.']);},'nd'],['Maybe later',()=>tell('hanlo',['The broth has been on since four this morning. It can wait. It is better at waiting than anybody.']),'nd']]);};
 addJob({},{id:'noodle',who:'Hanlo',name:'Noodles at The Long Answer',what:'Lanshu, on Lantern Street. Pull them, boil them, build the bowl',pay:'£800 to £2,000',len:360,more:110,H,
  at:()=>NDW,way:()=>NDW.way,place(add){add('noodle','The Long Answer',NDW.x,NDW.z,NDW.way);},
  near(){invite();const h=H();return!!h&&h.ready&&(SHF.on&&SHF.on.job===this||h.close());},
  tick(dt,live){H().tick(dt,live);},far(){H().far();},prompt(pr){return H().prompt(pr);},use(){return H().use();},home(){return H().home();},
  ticket(i,r){return ndTicket(i,r);},calm(){return!!SHF.on&&SHF.on.key[0]==='0';},gap(i,crew){return[0,62,58,54,50,47,44,41][Math.min(7,i)]*(crew>1?.64:1)*(this.calm()?1.65:1);},
  quit:()=>({q:0,pay:0}),hold(T){return H().hold(T);},start(j){H().start(j);},stop(w,s){H().stop(w,s);},fresh(T){H().fresh(T);},mateDid(T,r,n){H().mateDid(T,r,n);},
  out(){return H().out();},heard(s,t){const h=H();if(h&&h.ready)h.heard(s,t);},mateHands(m,s){const h=H();return h?h.mateHands(m,s):null;},board(){const h=H();h&&h.board&&h.board();},
  jobOut(j){return H().jobOut(j);},jobIn(a){const h=H();return h&&h.ready?h.jobIn(a):null;}});}

/* ================= the Quiet City and the monastery: the light half (js/yu/yupalace.js builds them, js/yu/yuguide.js has the books and the tours) ================= */
if(typeof YUSITES!=='undefined'&&YUSITES.palace)landFiles('yunhai',['js/yu/yupalace.js','js/yu/yuguide.js'],{});
