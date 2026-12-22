/* Last Mile on Cloudflare. The game itself is static files; this only passes messages between riders.
   One Crew object per crew name. It keeps nothing: each rider sends their own state, everyone else in the crew gets it. */
import { DurableObject } from 'cloudflare:workers';
const MAX_RIDERS = 8, MAX_MSG = 8000;
const strong = /\b(?:(?:mother)?fuck\w*|cunt\w*|nigg\w*|fagg?ot\w*|retard\w*|pakis?|spastic\w*|tranny\w*|kike\w*|rap(?:e|es|ed|ists?))\b/gi, links = /(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|net|org|io|co|uk|gg|xyz|ru|dev|app|me|tv|link|site|shop)\b\S*/gi;
const crewName = s => /^[a-z0-9-]{4,32}$/.test(s || '') ? s : null;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/co-op') return Response.json({ coop: true }, { headers: { 'cache-control': 'no-store' } });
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

export class Crew extends DurableObject {
  async fetch() {
    const { 0: client, 1: server } = new WebSocketPair();
    if (this.ctx.getWebSockets().length >= MAX_RIDERS) { server.accept(); server.close(4001, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    this.ctx.acceptWebSocket(server);                       /* may sleep between messages, so an idle crew costs nothing */
    server.serializeAttachment(crypto.randomUUID().slice(0, 8));
    this.pass(server, '{"hi":1}');                          /* tells the others to send their state straight away */
    return new Response(null, { status: 101, webSocket: client });
  }
  pass(from, text) { for (const ws of this.ctx.getWebSockets()) if (ws !== from) try { ws.send(text); } catch { } }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    let s; try { s = JSON.parse(msg); } catch { return; }
    if (!s || typeof s !== 'object' || Array.isArray(s)) return;
    this.pass(ws, JSON.stringify({ i: ws.deserializeAttachment(), s }));
  }
  webSocketClose(ws) { this.left(ws); }
  webSocketError(ws) { this.left(ws); }
  left(ws) { this.pass(ws, JSON.stringify({ l: ws.deserializeAttachment() })); try { ws.close(); } catch { } }
}

/* The Everyone chat: one public room. Each message is trimmed, has links and the worst words taken out, and is paced per
   person and per address. The last 40 from the past day are kept, so whoever arrives next can see what they missed. */
export class World extends DurableObject {
  async fetch(req) {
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
    const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
    const bleep = s => s.replace(links, '(link)').replace(strong, w => w[0] + '*'.repeat(w.length - 1));
    const s = bleep(clean(q.s, 200)), n = bleep(clean(q.n, 14)).replace(/[^\p{L}\p{N} '._*-]/gu, '') || 'Rider', now = Date.now(), a = ws.deserializeAttachment() || { ip: '' };
    if (!s) return;
    /* no more than one a second, or six in twenty seconds, from one address however many tabs it has open */
    const seen = this.recent || (this.recent = new Map()), times = (seen.get(a.ip) || []).filter(t => now - t < 20000);
    if (times.length >= 6 || times.some(t => now - t < 1000)) { ws.send('{"no":"fast"}'); return; }
    if (seen.size > 500) seen.clear(); seen.set(a.ip, [...times, now]);
    const m = { n, w: q.w, s, t: now }; this.send({ m });
    const l = await this.log(); l.push(m); await this.ctx.storage.put('log', l.slice(-40));
  }
  webSocketClose(ws) { this.count(ws); try { ws.close(); } catch { } }
  webSocketError(ws) { this.count(ws); try { ws.close(); } catch { } }
}
