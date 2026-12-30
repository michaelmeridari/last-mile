/* Last Mile on Cloudflare. The game itself is static files; this only passes messages between riders.
   One Crew object per crew name. It keeps nothing: each rider sends their own state, everyone else in the crew gets it.
   The World object holds the Everyone chat, and the slips handed in at the town halls (js/hallwork.js), at /hall. */
import { DurableObject } from 'cloudflare:workers';
import { courier, Kept } from './kept.js';
export { Kept };
import { openRoads, makeCars } from './cars.js';
import roads from './roads.bin';
let ROADS = null;
const MAX_RIDERS = 8, MAX_MSG = 8000;
const strong = /\b(?:(?:mother)?fuck\w*|cunt\w*|nigg\w*|fagg?ot\w*|retard\w*|pakis?|spastic\w*|tranny\w*|kike\w*|rap(?:e|es|ed|ists?))\b/gi, links = /(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|net|org|io|co|uk|gg|xyz|ru|dev|app|me|tv|link|site|shop)\b\S*/gi;
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const bleep = s => s.replace(links, '(link)').replace(strong, w => w[0] + '*'.repeat(w.length - 1));
const nameOf = s => bleep(clean(s, 14)).replace(/[^\p{L}\p{N} '._*-]/gu, '') || 'Rider';
/* the town halls: how many slips are kept, how long one may be, and how many one address may hand in */
const HALL = { max: 300, text: 500, body: 4000, gap: 8000, burst: 5, burstT: 6e5, day: 20 };
const crewName = s => /^[a-z0-9-]{4,32}$/.test(s || '') ? s : null;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/co-op') return Response.json({ coop: true }, { headers: { 'cache-control': 'no-store' } });
    if (url.pathname.startsWith('/courier/')) return courier(req, env, url);
    if (url.pathname === '/hall') return env.WORLD.get(env.WORLD.idFromName('aldmoor')).fetch(req);
    if (url.pathname === '/ws' || url.pathname === '/chat') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
      /* only our own page may connect */
      let from = ''; try { from = new URL(req.headers.get('Origin')).host; } catch { }
      if (from !== url.host) return new Response('Not from here', { status: 403 });
      if (url.pathname === '/chat') return env.WORLD.get(env.WORLD.idFromName('aldmoor')).fetch(req);
      const crew = crewName(url.searchParams.get('crew')); if (!crew) return new Response('Bad crew name', { status: 400 });
      return env.CREW.get(env.CREW.idFromName(crew)).fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};

/* The traffic, once two of a crew are near each other: worker/cars.js, which is the game's own driving. Nobody's own game has a say in it, so when somebody pauses, or drops
   out, or rides off, it goes on as it was for everybody else. A lot is {id, C: the cars, in: the riders who have it}. Two lots never mix: riders far apart have one each.
   It only moves on when somebody says something, which is twenty times a second each, so there's no clock running and an empty road costs nothing.
     out  {k: the cars as js/coop.js packs them, x: which way each is indicating, g: which lot}, and {k: ''} when they're yours to drive again */
const NEAR = 950, FAR = 1350, num = (v, a, b, d) => { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
class Traffic {
  constructor(crew) { this.crew = crew; this.R = new Map(); this.lots = []; this.n = 0; this.t = 0; this.sent = 0; this.sorted = 0; this.off = false; }
  hear(i, ws, s, t) {
    const b = s.p; if (!Array.isArray(b)) return; let r = this.R.get(i); if (!r) this.R.set(i, r = { i, lot: null, far: 0 });
    const n = (k, d) => num(b[k], -2e5, 2e5, d); r.ws = ws; r.at = t; r.pz = !!s.z; r.foot = !!b[8]; r.inside = !!b[14]; r.bx = n(0, 0); r.by = n(1, 0); r.bz = n(2, 0); r.yaw = n(3, 0); r.v = num(b[7], -3, 80, 0); r.ind = s.y === 1 || s.y === -1 ? s.y : 0;
    r.x = r.foot ? n(9, r.bx) : r.bx; r.y = r.foot ? n(10, r.by) : r.by; r.z = r.foot ? n(11, r.bz) : r.bz; r.fy = n(12, 0);
    /* on the ferry it's where they are on the boat: nowhere near a road, or each other */if (s.f === 0 || s.f === 1 || s.ff === 0 || s.ff === 1) { r.x = r.bx = 1e7 * (1 + (r.sea = r.sea || ++this.n)); }
    if (typeof s.k === 'string' && s.k.length > 20) { r.k = s.k; r.kt = t; } r.X = Array.isArray(s.XU) ? s.XU.slice(0, 8) : null;
    this.tick(t);
  }
  gone(i) { const r = this.R.get(i); if (r && r.lot) r.lot.in.delete(r); this.R.delete(i); }
  give(r, m) { try { r.ws.send(JSON.stringify(m)); } catch { } }
  join(r, L) { r.lot = L; r.far = 0; L.in.add(r); }
  leave(r) { if (!r.lot) return; r.lot.in.delete(r); r.lot = null; r.no = Date.now(); this.give(r, { k: '' }); }
  sort(t) {
    const up = [...this.R.values()].filter(r => t - r.at < 4000 && !r.pz), D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    for (const r of this.R.values()) if (r.lot) {   /* away with the tablet for ten minutes, or gone off over the hill */
      if (t - r.at > 600000) { this.leave(r); continue; }
      if (r.lot.in.size > 1 && ![...r.lot.in].some(q => q !== r && D(q, r) < FAR)) { r.far = r.far || t; if (t - r.far > 5000) this.leave(r); } else r.far = 0; }
    for (const r of up) if (!r.lot) { const m = up.find(q => q !== r && q.lot && D(q, r) < NEAR); if (m) { this.join(r, m.lot); continue; }
      const o = up.find(q => q !== r && !q.lot && D(q, r) < NEAR); if (!o) { r.wait = 0; continue; }
      /* a moment, for whoever's been driving them to say where they are */const seed = [r, o].find(q => q.k && t - q.kt < 1500); r.wait = r.wait || t; if (!seed && t - r.wait < 2500) continue;
      const L = { id: ++this.n % 90, C: makeCars(ROADS || (ROADS = openRoads(roads)), () => this.crew.H === null ? t / 1000 : secOf(this.crew.hour(Date.now()))), in: new Set(), few: 0 }; this.lots.push(L); if (seed) L.C.seed(seed.k); this.join(r, L); this.join(o, L); }
    /* two lots that have come together: the fewer join the more */
    for (const r of up) if (r.lot) { const m = up.find(q => q.lot && q.lot !== r.lot && q.lot.in.size >= r.lot.in.size && D(q, r) < NEAR); if (m) { const L = r.lot; for (const q of [...L.in]) { L.in.delete(q); this.join(q, m.lot); } } }
    /* one left by themselves: they keep it a while, as the other's likely to be straight back */
    this.lots = this.lots.filter(L => { if (L.in.size > 1) { L.few = 0; return true; } if (!L.in.size) return false; L.few = L.few || t; if (t - L.few < 20000) return true; for (const r of [...L.in]) this.leave(r); return false; });
  }
  tick(t) {
    if (this.off) return;
    try {
      if (t - this.sorted > 500) { this.sorted = t; this.sort(t); }
      if (!this.lots.length) { this.t = t; return; } if (t - this.t < 50) return;
      const dt = Math.min(1, (t - this.t) / 1000), say = t - this.sent > 95; this.t = t; if (say) this.sent = t;
      for (const L of this.lots) { const riders = [...L.in], users = [];
        for (const r of this.R.values()) { if (t - r.at > 4000 && !r.pz) continue; if (!r.inside) users.push({ x: r.x, y: r.y, z: r.z, v: r.foot || r.pz ? 0 : r.v, fx: -Math.sin(r.foot ? r.fy : r.yaw), fz: -Math.cos(r.foot ? r.fy : r.yaw), ind: r.foot ? 0 : r.ind, me: true });
          if (r.foot) users.push({ x: r.bx, y: r.by, z: r.bz, v: 0, fx: -Math.sin(r.yaw), fz: -Math.cos(r.yaw), ind: 0, hl: 1.1, hw: .45 });
          if (r.X && !r.pz) for (const q of r.X) if (Array.isArray(q)) { const [x, y, z, v, a, hl, hw] = q.map(w => num(w, -2e5, 2e5, 0)); users.push({ x, y, z, v, fx: -Math.sin(a), fz: -Math.cos(a), ind: 0, hl: hl > 0 ? Math.min(hl, 8) : undefined, hw: hw > 0 ? Math.min(hw, 2) : undefined }); } }
        for (let left = dt; left > .001; left -= .05) { const d = Math.min(.05, left); for (const u of users) if (left < dt) { u.x += u.fx * u.v * d; u.z += u.fz * u.v * d; } L.C.step(d, riders, users); }
        if (say) for (const r of riders) if (t - r.at < 4000) this.give(r, { ...L.C.list(r), g: L.id }); }
    } catch (e) { console.error('traffic', e && e.stack); this.off = true; for (const r of this.R.values()) this.leave(r); this.lots = []; }   /* then the riders drive them, as they used to */
  }
}

/* A crew: who's in it, and the things everybody has to agree on. Riders still say where they are and it's passed on, but the time of day, the weather and the clock on the
   wall are the server's as soon as there are two of them riding. Up to then it's whatever the one rider says, so it stops when they do.
     in   a rider's state (js/coop.js), {pi: anything} to ask the time, {sk: hours} when somebody's slept or had their bike mended
     out  {i, s} somebody's state, {l} somebody's gone, {hi} somebody's come, {po, now}, {c: {H: hours since the first day began, now, w: [which spell of weather, u, storm, how hard]}}
   u is the same for everybody: it rains where you are if it's less than how rainy your country is.
   Kept in memory only. If it's put to sleep it starts again from whoever speaks first, and that's them all agreed anyway. */
/* as in js/core.js: half an hour of daylight, a quarter of an hour of night */
const DAYS = 2700, secOf = H => { const d = Math.floor(H / 24), h = H - d * 24; return d * DAYS + (h < 6 ? h * 90 : h < 20 ? 540 + (h - 6) * 1800 / 14 : 2340 + (h - 20) * 90); },
  hourOf = T => { const d = Math.floor(T / DAYS), s = T - d * DAYS; return d * 24 + (s < 540 ? s / 90 : s < 2340 ? 6 + (s - 540) * 14 / 1800 : 20 + (s - 2340) / 90); };
export class Crew extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.live = new Map(); this.H = null; this.at = 0; this.w = null; this.said = 0; this.cars = new Traffic(this); }
  who(ws) { try { return ws.deserializeAttachment() || {}; } catch { return {}; } }
  all() { return this.ctx.getWebSockets().filter(w => this.who(w).i && w.readyState === 1); }
  async fetch(req) {
    const { 0: client, 1: server } = new WebSocketPair(), me = (new URL(req.url).searchParams.get('me') || '').replace(/\D/g, '').slice(0, 14);
    /* the same rider again: their old line's dead, whether it knows it or not. Left alone it stood in the road where they'd last been */
    if (me) for (const ws of this.all()) if (this.who(ws).me === me) this.drop(ws, 4002, 'again');
    if (this.all().length >= MAX_RIDERS) { server.accept(); server.close(4001, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    this.ctx.acceptWebSocket(server);                       /* may sleep between messages, so an idle crew costs nothing */
    server.serializeAttachment({ i: crypto.randomUUID().slice(0, 8), me });
    this.pass(server, '{"hi":1}');                          /* tells the others to send their state straight away */
    return new Response(null, { status: 101, webSocket: client });
  }
  pass(from, text) { for (const ws of this.all()) if (ws !== from) try { ws.send(text); } catch { } }
  hour(t) { return hourOf(secOf(this.H) + (t - this.at) / 1000); }
  tell(t) { this.said = t; this.pass(null, JSON.stringify({ c: { H: this.hour(t), now: t, w: this.w } })); }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    let s; try { s = JSON.parse(msg); } catch { return; }
    if (!s || typeof s !== 'object' || Array.isArray(s)) return;
    const t = Date.now(), { i } = this.who(ws); if (!i) return;
    if (s.pi !== undefined) { try { ws.send(JSON.stringify({ po: +s.pi || 0, now: t })); } catch { } return; }
    if (s.sk !== undefined) {   /* two of them going to bed together is one night, not two */
      const h = +s.sk; if (this.H === null || !(h > .05 && h <= 24) || h > 1 && t - (this.slept || 0) < 20000) { if (this.H !== null) this.tell(t); return; }
      if (h > 1) this.slept = t; this.H = this.hour(t) + h; this.at = t; this.tell(t); return;
    }
    const fresh = !this.live.has(i); this.live.set(i, t); for (const [k, v] of this.live) if (t - v > 15000) this.live.delete(k);
    const w = Array.isArray(s.w) ? s.w : null, h = w ? +w[3] * 24 + +w[0] : NaN, lone = this.live.size < 2;
    if ((lone || this.H === null) && isFinite(h)) { this.H = h; this.at = t; }
    if (this.H !== null && !lone) {
      let news = fresh || t - this.said > 10000;
      if (!this.w || t > this.until) { const wet = this.w && this.w[1] < 1, u = wet ? 1 : Math.random(), st = Math.random() < .17 ? 1 : 0; this.w = [t % 1e9, u, st, .6 + .36 * Math.random()]; this.until = t + (u < 1 ? st ? 175 : 120 : 200) * (700 + 600 * Math.random()); news = true; }
      if (news) this.tell(t);
    }
    this.cars.hear(i, ws, s, t);
    this.pass(ws, JSON.stringify({ i, s }));
    /* a line nobody's said a word on for ten minutes */if (!this.swept || t - this.swept > 60000) { this.swept = t; const L = this.last || (this.last = new Map()); for (const q of this.all()) { const k = this.who(q).i; if (!L.has(k)) L.set(k, t); else if (t - L.get(k) > 600000) this.drop(q, 4003, 'quiet'); } }
    (this.last || (this.last = new Map())).set(i, t);
  }
  drop(ws, code, why) { const { i } = this.who(ws); ws.serializeAttachment({}); this.live.delete(i); this.cars.gone(i); if (this.last) this.last.delete(i); if (i) this.pass(ws, JSON.stringify({ l: i })); try { ws.close(code, why); } catch { } }
  webSocketClose(ws) { this.drop(ws, 1000, ''); }
  webSocketError(ws) { this.drop(ws, 1011, ''); }
}

/* The Everyone chat: one public room. Each message is trimmed, has links and the worst words taken out, and is paced per
   person and per address. The last 40 from the past day are kept, so whoever arrives next can see what they missed. */
export class World extends DurableObject {
  async fetch(req) {
    if (new URL(req.url).pathname === '/hall') return this.hall(req);
    const { 0: client, 1: server } = new WebSocketPair(), ip = req.headers.get('CF-Connecting-IP') || '', all = this.ctx.getWebSockets();
    if (all.length >= 200 || all.filter(w => (w.deserializeAttachment() || {}).ip === ip).length >= 6) { server.accept(); server.close(4001, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ ip });
    server.send(JSON.stringify({ log: await this.log() })); this.count();
    return new Response(null, { status: 101, webSocket: client });
  }
  async log() { const day = Date.now() - 864e5; return ((await this.ctx.storage.get('log')) || []).filter(m => m.t > day); }
  send(o) { const t = JSON.stringify(o); for (const ws of this.ctx.getWebSockets()) try { ws.send(t); } catch { } }
  count(gone) { this.send({ on: this.ctx.getWebSockets().filter(w => w !== gone && w.readyState === 1).length }); }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 1500) return;
    let q; try { q = JSON.parse(msg); } catch { return; }
    if (!q || typeof q.s !== 'string' || typeof q.w !== 'string' || !/^[a-z0-9]{10}$/.test(q.w)) return;
    const s = bleep(clean(q.s, 200)), n = nameOf(q.n), now = Date.now(), a = ws.deserializeAttachment() || { ip: '' };
    if (!s) return;
    /* no more than one a second, or six in twenty seconds, from one address however many tabs it has open */
    const seen = this.recent || (this.recent = new Map()), times = (seen.get(a.ip) || []).filter(t => now - t < 20000);
    if (times.length >= 6 || times.some(t => now - t < 1000)) { ws.send('{"no":"fast"}'); return; }
    if (seen.size > 500) seen.clear(); seen.set(a.ip, [...times, now]);
    const m = { n, w: q.w, s, t: now }; this.send({ m });
    const l = await this.log(); l.push(m); await this.ctx.storage.put('log', l.slice(-40));
  }
  /* ---- the town halls. GET /hall: every slip, newest first. POST /hall {i,k,s,n,c,p}: hand one in.
     Each is kept for good under a key of its own: {i id, k kind, s text, n name, c country, p place in the game, t when}.
     Text only: whoever shows it must show it as text. Names go to our own page and nobody else. */
  async hall(req) {
    const say = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }), store = this.ctx.storage;
    if (req.method === 'GET') {
      const own = req.headers.get('Sec-Fetch-Site') === 'same-origin', L = [...(await store.list({ prefix: 'hall:' })).values()].sort((a, b) => b.t - a.t);
      return say({ max: HALL.max, slips: own ? L : L.map(({ n, ...m }) => m) });
    }
    if (req.method !== 'POST') return say({ no: 'method' }, 405);
    let from = ''; try { from = new URL(req.headers.get('Origin')).host; } catch { }
    if (from !== new URL(req.url).host) return say({ no: 'origin' }, 403);
    if (+(req.headers.get('Content-Length') || 0) > HALL.body) return say({ no: 'long' }, 413);
    const body = await req.text(); if (body.length > HALL.body) return say({ no: 'long' }, 413);
    let q; try { q = JSON.parse(body); } catch { } if (!q || typeof q !== 'object' || Array.isArray(q)) return say({ no: 'form' }, 400);
    const i = String(q.i || ''), k = q.k, s = typeof q.s === 'string' ? bleep(clean(q.s, HALL.text)).slice(0, HALL.text) : '', now = Date.now();
    if (!/^[a-z0-9]{8}$/.test(i) || !['request', 'idea', 'bug'].includes(k) || s.length < 3) return say({ no: 'form' }, 400);
    /* paced by address. The address itself isn't kept, only a scramble of it, and that for a day */
    const salt = (await store.get('hallsalt')) || crypto.randomUUID(), who = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + (req.headers.get('CF-Connecting-IP') || ''))))].slice(0, 8).map(v => v.toString(16).padStart(2, '0')).join('');
    /* from here on nothing is waited for but the storage, so no second slip can slip in between (the object's input gate) */
    const L = await store.list({ prefix: 'hall:' }); for (const m of L.values()) if (m.i === i) return say({ ok: 1, slip: m });      /* sent twice: once is enough */
    if (L.size >= HALL.max) return say({ no: 'full' }, 507);
    const rate = (await store.get('hallrate')) || {};
    for (const w in rate) if (!(rate[w] = rate[w].filter(t => now - t < 864e5)).length) delete rate[w];
    const mine = rate[who] || [];
    if (mine.length >= HALL.day) return say({ no: 'day' }, 429);
    if (mine.some(t => now - t < HALL.gap) || mine.filter(t => now - t < HALL.burstT).length >= HALL.burst) return say({ no: 'fast' }, 429);
    const m = { i, k, s, n: nameOf(q.n), c: /^[a-z]{3,12}$/.test(q.c || '') ? q.c : 'aldmoor', p: clean(q.p, 40).replace(/[^\p{L}\p{N} '.,&-]/gu, ''), t: now };
    rate[who] = [...mine, now]; await store.put({ hallsalt: salt, hallrate: rate, ['hall:' + String(now).padStart(14, '0') + i]: m });
    return say({ ok: 1, slip: m });
  }
  webSocketClose(ws) { this.count(ws); try { ws.close(); } catch { } }
  webSocketError(ws) { this.count(ws); try { ws.close(); } catch { } }
}
