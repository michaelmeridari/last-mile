/* D: worker/roads.bin, opened. Everything in here is the same for every crew, so it's only done once */
/*BASE*/
export function openRoads(buf) {
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), F = new Float32Array(buf, 4 + n, h.n * 3), L = new Uint8Array(buf, 4 + n + h.n * 12, h.n); let k = 0;
  for (const r of h.roads) { const P = r.pts = []; for (let i = 0; i < r.n; i++, k++) P.push({ x: F[k * 3], y: F[k * 3 + 1], z: F[k * 3 + 2], s: 0, tx: 0, tz: 0, lim: L[k] });
    let s = 0; for (let i = 0; i < r.n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(r.n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; if (i) s += Math.hypot(P[i].x - a.x, P[i].z - a.z); P[i].s = s; P[i].tx = (b.x - a.x) / l; P[i].tz = (b.z - a.z) / l; } r.len = s; r.edges = []; }
  for (const [i, j, x, z] of h.tan) { const p = h.roads[i].pts[j]; p.tx = x; p.tz = z; }
  const nodes = h.nodes.map(([x, y, z, mw], id) => ({ id, x, y, z, out: [], mw: !!mw }));
  const edges = h.edges.map(([r, s0, s1, a, b, f, w], id) => { const e = { id, r: h.roads[r], s0, s1, a: nodes[a], b: nodes[b], len: s1 - s0, fwd: !!f, bwd: !!w }; e.r.edges.push(e); e.a.out.push(e); if (a !== b) e.b.out.push(e); return e; });
  for (const [n, off, arms] of h.sigs) nodes[n].sig = { n: nodes[n], off, arms: arms.map(([e, dir, stop, grp]) => ({ e: edges[e], dir, stop, grp })) };
  for (const S of h.stops) { S.r = h.roads[S.r]; for (const b of S.berths) for (const W of [b.in, b.out]) { W.n = W.X.length; W.len = (W.n - 1) * .5; } }
  const G = new Map(); for (const r of h.roads) for (let i = 1; i < r.n; i++) { const a = r.pts[i - 1], b = r.pts[i], m = (r.wide || r.half) + 12; for (let x = Math.floor((Math.min(a.x, b.x) - m) / 60), X = Math.floor((Math.max(a.x, b.x) + m) / 60); x <= X; x++) for (let z = Math.floor((Math.min(a.z, b.z) - m) / 60), Z = Math.floor((Math.max(a.z, b.z) + m) / 60); z <= Z; z++) { const k = x + ',' + z; let l = G.get(k); if (!l) G.set(k, l = []); l.push(r, i); } }
  return { roads: h.roads, nodes, edges, G, stops: h.stops, lands: h.lands, WB: h.WB, cars: h.cars };
}
/* one lot of traffic, for riders who're near each other. TT: the clock the lights go by, in seconds */
export function makeCars(D, TT) {
const GNODES = D.nodes, GEDGES = D.edges, NG = D.G, NG_S = 60, WB = D.WB, NV_Z = -20000, linksOff = false;
const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
const LANDX = D.lands.map(([k, x0, x1, z0, z1]) => ({ k, x0, x1, z0, z1 })), landX = (x, z) => { if (x >= WB.x0 && x < WB.x1) return null; for (const L of LANDX) if (x >= L.x0 && x < L.x1 && z >= L.z0 && z < L.z1) return L; return null; }, landOf = (x, z) => { const L = landX(x, z); return L ? L.k : z < NV_Z ? 'norvale' : 'aldmoor'; };
/* what there is to see of a car: nothing, here. Where it is and which way up, and that's all */
class Spot { constructor() { this.x = this.y = this.z = 0; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
const THREE = { MeshBasicMaterial: class { }, Group: class { constructor() { this.position = new Spot(); this.rotation = new Spot(); this.visible = false; } } }, scene = { add() { } };
const P = { foot: false, inside: null, crashT: 1, v: 0, yaw: 0, pos: { x: 1e9, y: 0, z: 1e9 } }, FT = { x: 1e9, y: 0, z: 1e9, yaw: 0 }, sfxAt = () => { }, surfaceH = (x, z, y) => y, RESTS = [];
const bodyX = () => 0, bodyZ = () => 0, followTraffic = () => false, roadUsers = () => [], netCar = () => { };
/* the riders: {x, y, z} each */
let RIDERS = []; const mateNear = (x, z, r) => { for (const m of RIDERS) if (Math.hypot(m.x - x, m.z - z) < r) return true; return false; };
/* whose number plate, and so what sort of car: js/cars.js */
const FROM = (x, z) => { const L = landX(x, z); return +(L ? rnd() < .9 && 2 + LANDX.indexOf(L) : z < NV_Z ? rnd() < .88 : rnd() < (Math.hypot(x - 23500, z + 20000) < 3500 ? .22 : .06)); };
let dressing = null; const plateHome = (x, z) => dress(dressing, FROM(x, z));
function dress(v, nv) { const C = D.cars[v.n], q = C[nv] || C[0]; v.model = v.n + '/' + (C[nv] ? nv : 0); v.halfLen = q.l; v.halfWid = q.w; v.axles = q.ax || (q.ax = q.a.map(z => [{ parent: 1, position: { z } }])); v.trailer = q.t ? { rotation: { y: 0 } } : null; return v.nv = nv; }
/*ROADS*/
/*LIGHTS*/
