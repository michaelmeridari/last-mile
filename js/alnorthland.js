/* ---------- Altanuur: the wild north, close up ----------
   Fetched with the rest of the country, after js/alland.js. What grows there, and the water in the lakes. The ground's in js/am/alnorth.js.
   Nothing made by hand goes in this file. That's the whole idea of the place. */
{const was=AL_.items;AL_.items=function*(ti,tj){if((tj+.5)*TILE>-36600)return yield*was(ti,tj);const S=(tj+.5)*TILE>-42800,L=S?yield*was(ti,tj):[];yield;const keep=L.filter(q=>anW(q.x,q.z)<.4);yield*anItems(ti,tj,keep,alRaw,alEdge,'allarch','alrock');return keep;};}
/* the water */
alLater(function*(){for(const L of ANL){alDisc(L.x,L.z,L.y,L.rx*1.16+14,L.rz*1.16+14,9000);yield;}});
