/* Couriers kept safe, so that one can be ridden on more than one computer (js/kept.js has the other half).
   One Kept object for each courier, named after a scramble of the key only their computers have, and one called 'gate' that minds the codes and how often anybody may knock.
   What's kept: two parcels, squeezed. a: everything but pictures. b: the photographs and drawings. Each has a number that goes up by one when it's replaced, and whoever sends a new one says
   which number they had, so nobody writes over something they've never seen. No names, no addresses, no accounts. Nobody touches it for 400 days, and it's thrown away.
     PUT /courier/<id>/a|b      x-key, x-base (the number they had), x-by (whose computer: 8 letters made up on the spot)
     GET /courier/<id>, GET /courier/<id>/a|b, DELETE /courier/<id>
     POST /courier/code {f, x}  puts a sealed box behind a code for ten minutes. f: a scramble of the code. The key inside is mixed up with the code itself, which never gets here
     POST /courier/open {f}     hands the box over, once */
import { DurableObject } from 'cloudflare:workers';
const MAX = { a: 3e6, b: 13e6 }, CH = 1.5e6, LIVE = 400 * 864e5, TEN = 6e5, KEEPOLD = 20 * 36e5;
const say = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(v => v.toString(16).padStart(2, '0')).join('');
const gate = env => env.KEPT.get(env.KEPT.idFromName('gate'));

export async function courier(req, env, url) {
  if (req.method !== 'GET') { let from = ''; try { from = new URL(req.headers.get('Origin')).host; } catch { } if (from !== url.host) return say({ no: 'origin' }, 403); }
  const p = url.pathname.split('/').slice(2), who = req.headers.get('CF-Connecting-IP') || '';
  if (p[0] === 'code' || p[0] === 'open') { if (req.method !== 'POST' || p.length > 1) return say({ no: 'method' }, 405);
    const t = await req.text(); let q; try { q = t.length < 300 && JSON.parse(t); } catch { } if (!q || !/^[0-9a-f]{64}$/.test(q.f || '') || p[0] === 'code' && !/^[2-9A-HJ-NP-Z]{20}$/.test(q.x || '')) return say({ no: 'form' }, 400);
    return say(...await gate(env)[p[0] === 'code' ? 'hide' : 'open'](who, q.f, q.x)); }
  if (!/^[0-9a-f]{32}$/.test(p[0] || '') || p.length > 2 || p[1] !== undefined && p[1] !== 'a' && p[1] !== 'b') return say({ no: 'form' }, 400);
  const key = req.headers.get('x-key') || ''; if (!/^[0-9a-f]{64}$/.test(key)) return say({ no: 'key' }, 403);
  if (req.method === 'PUT') { if (!p[1]) return say({ no: 'form' }, 400); const n = +(req.headers.get('content-length') || 0); if (!n || n > MAX[p[1]]) return say({ no: 'long' }, 413);
    if (p[1] === 'a' && req.headers.get('x-base') === '0' && !await gate(env).fresh(who)) return say({ no: 'fast' }, 429); }
  return env.KEPT.get(env.KEPT.idFromName('c' + p[0])).fetch(req);
}

export class Kept extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS bits (part TEXT, i INTEGER, d BLOB, PRIMARY KEY (part, i))'); }
  async fetch(req) {
    const st = this.ctx.storage, part = new URL(req.url).pathname.split('/')[3], key = await sha(req.headers.get('x-key')), put = req.method === 'PUT', buf = put ? new Uint8Array(await req.arrayBuffer()) : null;
    /* nothing's waited for from here but the storage, so nobody gets in between */
    let m = await st.get('m');
    if (m && m.key !== key) return say({ no: 'key' }, 403);
    if (!m) { if (!put || part !== 'a' || req.headers.get('x-base') !== '0') return say({ no: 'nobody' }, 404); m = { key, a: { r: 0 }, b: { r: 0 } }; }
    const head = () => ({ a: m.a, b: m.b });
    if (req.method === 'DELETE') { await st.deleteAlarm(); await st.deleteAll(); return say({ ok: 1 }); }
    if (put) {
      if (buf.length > MAX[part] || !buf.length) return say({ no: 'long' }, 413);
      const now = Date.now(), by = (req.headers.get('x-by') || '').replace(/[^a-z0-9]/g, '').slice(0, 8);
      if (+req.headers.get('x-base') !== m[part].r) return say({ no: 'newer', ...head() }, 409);
      if (part === 'a' && m.a.t && now - m.a.t < 3000) return say({ no: 'fast' }, 429);
      this.ctx.storage.transactionSync(() => {
        /* the last one from another day is put by, in case somebody's courier comes to grief */
        if (part === 'a' && m.a.r && !(now - (m.old || 0) < KEEPOLD)) { this.sql.exec("DELETE FROM bits WHERE part='old'"); this.sql.exec("INSERT INTO bits SELECT 'old', i, d FROM bits WHERE part='a'"); m.old = now; }
        this.sql.exec('DELETE FROM bits WHERE part=?', part); for (let i = 0; i * CH < buf.length; i++) this.sql.exec('INSERT INTO bits VALUES (?,?,?)', part, i, buf.slice(i * CH, (i + 1) * CH).buffer); });
      m[part] = { r: m[part].r + 1, t: now, n: buf.length, by }; await st.put('m', m); await st.setAlarm(now + LIVE); return say(head());
    }
    if (req.method !== 'GET') return say({ no: 'method' }, 405);
    if (!part) return say(head());
    if (!m[part].r) return say({ no: 'nothing' }, 404);
    const L = this.sql.exec('SELECT d FROM bits WHERE part=? ORDER BY i', part).toArray().map(q => new Uint8Array(q.d)), o = new Uint8Array(L.reduce((n, q) => n + q.length, 0)); let i = 0; for (const q of L) { o.set(q, i); i += q.length; }
    return new Response(o, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-store', 'x-rev': String(m[part].r) } });
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
  /* ---- the gate. Addresses are only ever here as a scramble, in memory, and gone when it dozes off ---- */
  async many(who, what, n, ms) { const k = what + await sha((this.salt = this.salt || crypto.randomUUID()) + who), M = this.seen || (this.seen = new Map()), now = Date.now(), l = (M.get(k) || []).filter(t => now - t < ms); if (M.size > 5000) M.clear(); if (l.length >= n) return true; l.push(now); M.set(k, l); return false; }
  async fresh(who) { return !await this.many(who, 'new', 6, 864e5) && !await this.many('', 'new', 400, 864e5); }
  async hide(who, f, x) { if (await this.many(who, 'code', 12, 36e5)) return [{ no: 'fast' }, 429]; await this.sweep(); await this.ctx.storage.put('k:' + f, { x, t: Date.now() }); return [{ ok: 1 }]; }
  async open(who, f) { if (await this.many(who, 'open', 10, TEN) || await this.many('', 'open', 300, TEN)) return [{ no: 'fast' }, 429];
    const q = await this.ctx.storage.get('k:' + f); if (!q || Date.now() - q.t > TEN) return [{ no: 'nobody' }, 404]; await this.ctx.storage.delete('k:' + f); return [{ x: q.x }]; }
  async sweep() { const now = Date.now(); for (const [k, q] of await this.ctx.storage.list({ prefix: 'k:' })) if (now - q.t > TEN) await this.ctx.storage.delete(k); }
}
