/* ---- the server's own part: several riders to mind instead of one. js/traffic.js has the same for one, in updateTraffic ---- */
CLP.S = D.stops.map(S => ({ ...S, berths: S.berths.map(b => ({ ...b, who: null })) })); CLP.air = true;
for (const v of traffic) dress(v, 0);
let clock = 0, nearT = -9, turn = 0, fillNow = 1;
const G = {
  traffic,
  /* the cars that were there already, from whoever was driving them: a list as js/coop.js sends it */
  seed(text) { const c = trafficOpen(text); if (!c) return 0; let n = 0; for (let q = 2; q + 5 < c.length; q += 6) { const v = traffic[c[q] & 63]; if (!v || v.on) continue; dress(v, c[q] >> 6); v.mesh.position.set(c[0] + c[q + 1] / 10, c[q + 2] / 10, c[1] + c[q + 3] / 10); v.yaw = c[q + 4] / 100; v.mesh.rotation.set(0, v.yaw, 0); v.speed = c[q + 5] / 10; if (adoptCar(v)) { v.on = true; n++; } } fillNow = n < 6 ? 2 : 0; return n; },
  /* riders: [{x,y,z}], users: everybody the cars should mind (roadUsers, js/coop.js) */
  step(dt, riders, users) {
    RIDERS = riders; if (!riders.length) return; clock += dt; _tfr++;
    if (clock - nearT > 1) { nearT = clock; const S = new Set(); for (const r of riders) { refreshNear(r.x, r.z); for (const e of nearEdges) S.add(e); } nearEdges = [...S]; turn++; }
    const me = riders[turn % riders.length]; let cap = 0; for (const r of riders) { const l = landOf(r.x, r.z); cap = Math.max(cap, l === 'altanuur' ? Math.min(5, Math.ceil(nearEdges.length * .8)) : l === 'norvale' ? clamp(nearEdges.length, 12, TRAFFIC_N) : TRAFFIC_N); }
    let made = 0; for (const v of traffic) {
      if (v.on && !mateNear(v.mesh.position.x, v.mesh.position.z, T_FAR)) despawn(v);
      if (!v.on && v.n < cap && made < (fillNow ? TRAFFIC_N : 2)) { if (!fillNow && v.idle > 0) { v.idle--; continue; } const q = riders[Math.floor(rnd() * riders.length)]; dressing = v; if (spawnOne(v, fillNow ? 210 : 280, q.x, q.z)) made++; else v.idle = 20; } }
    if (nearEdges.length) fillNow = 0;
    driveTraffic(dt, false, users, me.x, me.z, clock, false);
    for (const v of traffic) if (v.on && v.trailer) haul(v);
  },
  /* the list for one rider, nearest first: {k: as js/coop.js packs it, x: which way each is indicating} */
  list(r) { const ox = Math.round(r.x), oz = Math.round(r.z), l = []; for (const v of traffic) if (v.on) { const m = v.mesh.position, d = Math.hypot(m.x - ox, m.z - oz); if (d < 1500 && Math.abs(m.y - r.y) < 190) l.push([d, v]); }
    l.sort((a, b) => a[0] - b[0]); const o = [ox, oz]; let x = ''; for (const [, v] of l) { const m = v.mesh.position; o.push(v.n + v.nv * 64, Math.round((m.x - ox) * 10), Math.round(m.y * 10), Math.round((m.z - oz) * 10), Math.round(v.yaw % 6.28319 * 100), Math.round(v.speed * 10)); x += 'r-l'[(v.sig || 0) + 1]; }
    P.pos.y = r.y; return { k: trafficPack(o), x }; }
};
/* a trailer goes where its pin pulls it: js/cars.js */
function haul(v) { const m = v.mesh.position, kx = m.x - Math.sin(v.yaw) * 3.3, kz = m.z - Math.cos(v.yaw) * 3.3; let dx = kx - v.tx, dz = kz - v.tz; const l = Math.hypot(dx, dz); if (v.trYaw == null || !(l > 4 && l < 13.4)) { dx = -Math.sin(v.yaw); dz = -Math.cos(v.yaw); } v.trYaw = Math.atan2(-dx, -dz); const e = v.trYaw - v.yaw, c = clamp(Math.atan2(Math.sin(e), Math.cos(e)), -1.2, 1.2); v.trYaw = v.yaw + c; v.tx = kx + Math.sin(v.trYaw) * 9.4; v.tz = kz + Math.cos(v.trYaw) * 9.4; v.trailer.rotation.y = c; }
return G; }
