/* ---------- the small pictures beside the lines of a menu ----------
   openMenu (jobs.js) asks menuIcon(row) for each line, so every shop, garage, café and conversation has them and nobody has to say which.
   What a line is about is read off its label, then its small print; mi: 'name' on a row picks one outright, mi: '' none at all.
   Drawn like the map's (PLG, places.js), in a 24 by 24 box: f filled, s stroked, c cut back out in the background's colour. */
const MICON={
  spanner:()=>PLG.garage,fuel:()=>PLG.fuel,cup:()=>PLG.cafe,games:()=>PLG.games,bed:()=>PLG.hotel,home:()=>PLG.home,box:()=>PLG.depot,bag:()=>PLG.mall,bike:()=>PLG.bikes,train:()=>PLG.station,boat:()=>PLG.boats||PLG.harbour,
  can:{f:'M5 7.500h9l3.500 3V21H5z',s:'M7 7V4.200h5V7M14.500 6l3-2.200',c:'M8 11.500l5.500 6M13.500 11.500L8 17.500l1.100 1 5.500-6z'},
  brush:{f:'M13.600 11.200l6-8 1.600 1.300-6.300 7.900zM12.600 12.200l2.300 2c.6 3.600-2.700 6.600-9.900 6.200 2.200-1.200 2-2.700 2.500-4.700.6-2.200 2.700-3.600 5.100-3.500z'},
  dial:{s:'M4.300 17.500a9 9 0 1 1 15.400 0M12 13.600l4-5M6.600 12.700h1.500M12 6.800v1.500M15.900 12.700h1.500',f:'M13.800 13.600a1.800 1.800 0 1 1-3.600 0a1.800 1.800 0 1 1 3.600 0z'},
  bolt:{f:'M13.800 2.500L5.500 13.600h5l-1.300 8 8.500-11.400h-5.200z'},
  paw:()=>PLG.zoo,
  snow:{s:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.600 4.400L12 6.800l2.400-2.400M9.600 19.600L12 17.200l2.400 2.400'},
  sun:{f:'M16.200 12a4.200 4.200 0 1 1-8.400 0a4.200 4.200 0 1 1 8.400 0z',s:'M12 2.800v2.200M12 19v2.200M2.800 12H5M19 12h2.200M5.500 5.500L7 7M17 17l1.500 1.500M18.500 5.500L17 7M7 17l-1.500 1.500'},
  talk:{f:'M3.500 5h17v11.500h-9L7 20.500v-4H3.500z',c:'M7 8.600h10v1.500H7zM7 11.700h6.500v1.500H7z'},
  tag:{f:'M3.500 4h8l9 9-7.500 7.500-9.500-9.200z',c:'M9.200 8a1.500 1.500 0 1 1-3 0a1.500 1.500 0 1 1 3 0z'},
  glass:{f:'M6.500 9h11l-1.300 12H7.800z',s:'M12.500 9l2-6h3M6 6.500h8'},
  drop:{f:'M12 2.800c3.600 4.700 6 7.800 6 11.300a6 6 0 0 1-12 0c0-3.500 2.400-6.600 6-11.300z',c:'M8.400 14.200h1.500c0 1.500.9 2.500 2.300 2.700v1.400c-2.300-.2-3.800-1.800-3.800-4.100z'},
  bread:{f:'M4.500 12c0-4 3.400-6.500 7.500-6.500s7.500 2.500 7.500 6.500zM4 13.400h16v2H4zM5 16.800h14c0 1.700-1.200 2.700-2.800 2.700H7.800C6.200 19.500 5 18.500 5 16.800z'},
  bowl:{f:'M3.500 11.500h17c0 4-2.300 6.600-5.300 7.600V21H8.800v-1.900c-3-1-5.300-3.600-5.300-7.600z',s:'M9 8.800c-1.200-1.600 1.200-2.600 0-4.400M13.500 8.800c-1.200-1.600 1.200-2.600 0-4.400'},
  cake:{f:'M4 12.500L20 7v5.500zM4 14h16v5.500H4z',c:'M4 15.900h16v1.400H4z',s:'M15 6.500V4'},
  fruit:{f:'M12 8c2-1.700 7.500-1.700 7.500 4.300 0 4.700-3 8.700-5.300 8.700-.9 0-1.300-.5-2.200-.5s-1.300.5-2.200.5c-2.300 0-5.300-4-5.300-8.700C4.500 6.300 10 6.300 12 8z',s:'M12 7.500c0-2 .9-3.600 2.600-4.300'},
  phone:{f:'M7 2.500h10v19H7z',c:'M8.500 5h7v11.500h-7zM10.800 18.300h2.400v1.300h-2.400z'},
  picture:{f:'M3 5h18v14H3z',c:'M5 7h14v7.500l-3.500-3.300-3 3-3.700-4.700L5 14z'},
  book:{f:'M5 3.500h13.500v14H7.500a1.200 1.200 0 0 0 0 2.500h11v1.500H7a2.500 2.500 0 0 1-2.500-2.500V4z',c:'M8 6.500h7.500V8H8zM8 9.500h5V11H8z'},
  map:{f:'M3 6l5.300-2.200v14.400L3 20.400zM9.400 3.800l5.200 2.200v14.400l-5.200-2.200zM15.700 6L21 3.800v14.400l-5.300 2.200z'},
  clock:{s:'M20.500 12a8.500 8.500 0 1 1-17 0a8.500 8.500 0 1 1 17 0M12 6.800V12l3.600 2.200'},
  coin:{f:'M20.500 12a8.500 8.500 0 1 1-17 0a8.500 8.500 0 1 1 17 0z',s2:'M14.600 8.700c-.5-1-1.400-1.500-2.400-1.500-1.500 0-2.400 1-2.400 2.500 0 2 .8 2.900 0 5-.2.500-.5.900-.9 1.200h5.900M8.600 12.200h4.200'},
  ticket:{f:'M3 6.500h18V10a2 2 0 0 0 0 4v3.500H3V14a2 2 0 0 0 0-4z',c:'M14.200 8h1.300v1.800h-1.300zM14.200 11.100h1.300v1.800h-1.300zM14.200 14.200h1.300V16h-1.300z'},
  stamp:{f:'M9.500 3h5v4.500l1 5H19V17H5v-4.500h3.500l1-5zM5 18.500h14v2H5z'},
  key:{f:'M12.300 9.500a4.700 4.700 0 1 1-1.500-3.400 4.700 4.700 0 0 1 1.500 3.400zM11 11h10.500v3H19v2.500h-2.800V14H11z',c:'M9.300 9.500a1.700 1.700 0 1 1-3.400 0a1.700 1.700 0 1 1 3.400 0z'},
  shirt:{f:'M8.500 3.500c1 1.700 6 1.700 7 0L21 6.800l-2 4.200-2.200-1V20.500H7.200V10L5 11 3 6.800z'},
  hat:{f:'M7 14c-.3-5 1.200-8.500 5-8.500s5.300 3.500 5 8.500zM2.500 15.200h19c-.6 2.200-4.600 3.300-9.500 3.300s-8.900-1.100-9.500-3.300z'},
  lamp:{s:'M8.500 6.500c0-4.500 7-4.500 7 0M7.500 20.500h9',f:'M7 7h10v2.200H7zM8 10.500h8l1 7.500H7z',c:'M12 11.700c1.500 1.800 2 2.700 2 3.500a2 2 0 0 1-4 0c0-.8.500-1.700 2-3.500z'},
  flag:{s:'M5 3v18.500',f:'M6.300 4h13l-3 4 3 4h-13z'},
  horn:{f:'M3 9.500h4L15 4v16l-8-5.500H3z',s:'M17.500 8.700c1.500 2 1.500 4.600 0 6.600M19.900 6.300c2.700 3.500 2.700 7.900 0 11.400'},
  pencil:{f:'M4 20l1-4.800L16 4.200l3.800 3.800-11 11z',c:'M14 7.100l1-1 3 3-1 1z'},
  star:{f:'M12 2.800l2.800 6 6.500.8-4.800 4.500 1.200 6.500L12 17.400l-5.700 3.200 1.200-6.500L2.700 9.600l6.500-.8z'},
  door:{f:'M6 3h12v18H6z',c:'M8 5h8v14H8zM13.300 11.300h1.500v2h-1.500z',s:'M3.500 21h17'},
  back:{s:'M10 6l-6 6 6 6M4.500 12H20'},
  go:{s:'M9 5.500l6.500 6.500L9 18.500'},
  tick:{s:'M4.500 12.800l5 5L19.500 6.500'},
  seat:{f:'M6 3.500h3V12h9v3H6zM6 16.200h2.300V21H6zM15.700 16.200H18V21h-2.300z'},
  chart:{f:'M4 13h3.600v7.500H4zM10.200 8.500h3.600v12h-3.600zM16.400 3.500H20v17h-3.600z'},
  walk:{f:'M14.800 4.300a2 2 0 1 1-4 0a2 2 0 1 1 4 0z',s:'M12.300 8l-1.500 6 3 2.500 1 5M10.800 14l-2.500 7M11.800 8.500l-4 2.500v3M12.300 8.500l2.500 3 3 .8'}};
/* what a line's about: the first that fits. Going, waiting and saying no first, so "Just looking, thanks" isn't about looking */
const MIWORD=[
  ['back',/^(back|not now|not today|not yet|maybe later|leave (it|them)|close|never mind|cancel)\b/i],['door',/^(just (looking|passing|listening|smelling|warming|getting)|that('|’)?s (all|the lot)|nothing|no,|no thank|check out|call it a day|i('|’)m just|i('|’)ll (just|find)|that('|’)?ll do|say nothing|hand them back)/i],
  ['seat',/^(just sit|sit |stay on|pass the time)/i],['talk',/^["“]|^(can (you|i) |ask|talk|have a word|tell|say |show her|about )/i],
  ['snow',/winter|\bski|snow|sled|skate/i],['sun',/dalmalio extras|dress it up/i],['paw',/for the tank|give a dog|whistle for|\bdogs?\b|biscuits for|his head|deer biscuit|camel|calf|\bpets?\b|bear\b/i],['dial',/gauge|clocks for your bike|speedo/i],['bolt',/^tune|acceleration|top speed|engine|turbo|carburett/i],
  ['spanner',/once over|repair|mend|patch it|bodge|fittings|do it yourself|brake|tyre|steering|handling|chain|panel|screen|basket|panniers|on the back|\brack/i],['brush',/respray|paint|scheme|sticker|varnish|colou?r|pattern/i],['can',/jerrycan|pour (a|one)|for the road|a can\b/i],['fuel',/fill (the (bike|tank)|her|it|your bike)|petrol|fuel|\btank\b/i],
  ['games',/^games|\bgame\b|snek/i],['picture',/wallpaper|picture|photo|album|postcard|poster/i],['phone',/phone|\bcases?\b|charm|winkle|ring ?tone/i],['horn',/^horn|honk/i],['bike',/bikes?\b|motorcycle|ride it|in a double/i],
  ['lamp',/lantern|torch|lamp|candle/i],['clock',/clock|watch\b|shift|wake me|next one|how long/i],['map',/\bmap|where|which way|how do i get|look ?out|gate$|round here|out there|what('|’)?s (down|worth)|places/i],
  ['stamp',/visa|passport|citizen|number plate|licen[cs]e|nationality/i],['ticket',/ticket|single|return\b|\bpass\b|lift pass|admission/i],['coin',/£|loan|borrow|pay |deposit|owe|bet\b|on the slate|cash|money/i],
  ['cake',/cake|strudel|bun\b|buns\b|biscuit|sweets|chocolates|gelato|ice cream|granita|pastr|\btart|knot$|cannol|pudding|fritter/i],['bowl',/soup|stew|noodle|dumpling|broth|bowl|goulash|rice|curry|pasta|ribollita/i],
  ['cup',/coffee|\btea\b|tea,|tea$|cappuc|espresso|latte|flat white|chocolate|smoked black|second steep|green\b.*short|black\b.*long|spiced apple|flask/i],['glass',/lemonade|juice|spritz|beer|wine|cider|punch|cordial|cola|soda|coconut|drink$/i],['drop',/water\b/i],
  ['fruit',/melon|mango|banana|plum|fruit|olive|chestnut|nuts\b|cherr|apple|orange|grape/i],['bread',/sandwich|bread|roll\b|breakfast|focaccia|egg|cheese|bacon|toast|pizza|pie\b|burger|sausage|something (to eat|hot|warm to eat)|panini|order something/i],
  ['hat',/\bhats?\b|\bcaps?\b|helmet/i],['shirt',/jacket|coat|trouser|gloves|boots|scarf|scarves|skirt|clothes|wear|blanket|apron|jumper|shirt|saddle/i],['pencil',/pencil|paper|notebook|notepad|name\b|sign and|crossword/i],['book',/book|leaflet|tales|story|read\b/i],
  ['bed',/room\b|bed\b|sleep|night\b|wake up|tent/i],['home',/home|house|for sale|cottage|flat\b|paint the walls/i],['train',/train|station|platform/i],['boat',/boat|ferry|kayak|yacht|raft|gozzo|paddle|oyster|pearl/i],['box',/parcel|deliver|jobs?\b|work a|post\b|cargo|basket/i],
  ['flag',/race|trial|slalom|timed|run\b|lap|track|cup$/i],['star',/best|favourite|special|souvenir|badge/i],['chart',/best times|how are we doing|records?\b|so far/i],['walk',/walk|on foot|follow|climb|guide/i],['bag',/shop|market|souvenir|buy|stall|goods/i],['tick',/^(yes|done|right|ok|go on|save|let('|’)s)/i]];
function menuIcon(it){if(it.mi==='')return null;let k=it.mi;if(!k){const f=s=>{if(s)for(const[n,r]of MIWORD)if(r.test(s))return n;return'';};k=f(it.label||'');if(!k){const q=/\?$|^["“]/.test(it.label||'');k=q?'talk':f(it.price?it.sub:'')||(it.price?'tag':'go');}}
  let G=MICON[k];if(typeof G==='function')G=G();if(!G)G=MICON.go;const S=document.createElementNS('http://www.w3.org/2000/svg','svg'),P=(d,a)=>{if(!d)return;const p=document.createElementNS(S.namespaceURI,'path');p.setAttribute('d',d);for(const n in a)p.setAttribute(n,a[n]);S.append(p);};
  S.setAttribute('viewBox','0 0 24 24');S.setAttribute('aria-hidden','true');S.setAttribute('class','mi');const st=c=>({fill:'none',stroke:c,'stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round'});P(G.f,{fill:'currentColor'});P(G.s,st('currentColor'));P(G.c,{fill:'var(--mib)'});P(G.s2,st('var(--mib)'));return S;}
{const s=document.createElement('style');s.textContent='.job .k.ki{display:grid;grid-template-columns:22px 24px;gap:9px;align-items:center;--mib:#2a2344}.job .mi{width:24px;height:24px;display:block;color:#e9dfc8}.job.hasmi{grid-template-columns:55px 1fr auto}@media(max-width:480px){.job .k.ki{grid-template-columns:20px 21px;gap:6px}.job .mi{width:21px;height:21px}.job.hasmi{grid-template-columns:47px 1fr auto}}';document.head.appendChild(s);}
