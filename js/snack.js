/* ---------- 5: something to eat, wherever you are ----------
   H on foot, then 5. What's packed on the bike comes along in your pockets now, so there's no walking back for a sandwich. js/supplies.js has the tin and the bottles. */
function snackOut(){wearShow(false);const go=k=>()=>{closeBoard();supEat(k,true);};
  openMenu('Hungry?',[{label:'Have a sandwich',sub:SUP.e?SUP.e+(SUP.e>1?' left. ':' left. The last one. ')+'Cheese and pickle. Warms you up':'None left. Cafés and garages sell them',price:SUP.e+'/'+SUPMAX.e,off:!SUP.e,why:'Cafés and garages sell them',act:go('e')},
    {label:'Have some water',sub:SUP.d?SUP.d+' bottle'+(SUP.d>1?'s':'')+' left. Warms you a little':'Not a drop. Cafés and garages sell it',price:SUP.d+'/'+SUPMAX.d,off:!SUP.d,why:'Cafés and garages sell it',act:go('d')},{label:'Not yet',sub:'',act:closeBoard}]);}
{const p=$('wearP'),b=document.createElement('button');b.type='button';b.append(Object.assign(document.createElement('b'),{textContent:5}),Object.assign(document.createElement('span'),{textContent:'Food and drink'}),document.createElement('small'));b.onclick=()=>{b.blur();snackOut();};
 const f=wearDraw;wearDraw=function(){b.remove();f();b.lastChild.textContent=SUP.e+SUP.d?SUP.e+' to eat, '+SUP.d+' to drink':'All gone';p.append(b);};
 const k=wearKey;wearKey=function(q,rep){if(WEAR.on&&q==='5'){if(!rep)snackOut();return true;}return k(q,rep);};}
