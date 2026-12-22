/* Last Mile on Cloudflare. The game itself is static files; this only passes messages between riders.
   One Crew object per crew name. It keeps nothing: each rider sends their own state, everyone else in the crew gets it. */
import { DurableObject } from 'cloudflare:workers';
const MAX_RIDERS = 8, MAX_MSG = 8000;
const crewName = s => /^[a-z0-9-]{4,32}$/.test(s || '') ? s : null;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/co-op') return Response.json({ coop: true }, { headers: { 'cache-control': 'no-store' } });
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
      /* only our own page may connect */
      let from = ''; try { from = new URL(req.headers.get('Origin')).host; } catch { }
      if (from !== url.host) return new Response('Not from here', { status: 403 });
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
