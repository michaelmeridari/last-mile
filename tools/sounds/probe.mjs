// What this key may do, printed to the log: which voices there are, and which regional ones the library has. Makes nothing and costs nothing.
const H = { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' };
const get = async (u) => { const r = await fetch('https://api.elevenlabs.io' + u, { headers: H }); return [r.status, await r.json().catch(() => ({}))]; };
export async function probe() {
  let [s, q] = await get('/v1/voices');
  console.log('PROBE voices', s, (q.voices || []).map((v) => `${v.name}|${v.category}|${v.labels && v.labels.accent}|${v.labels && v.labels.age}|${v.voice_id}`).join(' ; ') || JSON.stringify(q).slice(0, 250));
  for (const w of ['yorkshire', 'lancashire', 'northern english', 'cockney', 'west country', 'scottish', 'welsh', 'midlands', 'posh british', 'british old man', 'british old woman', 'east african', 'italian accent english', 'swiss german english']) {
    [s, q] = await get('/v1/shared-voices?page_size=12&language=en&search=' + encodeURIComponent(w));
    console.log('PROBE lib', w, s, (q.voices || []).map((v) => `${v.name}|${v.accent}|${v.gender}|${v.age}|${v.use_case}|free${v.free_users_allowed}|x${v.rate}|${v.voice_id}|${v.public_owner_id}`).join(' ; ') || JSON.stringify(q).slice(0, 250));
  }
}
