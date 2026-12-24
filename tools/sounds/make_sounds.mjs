// Make the game's missing sound clips with ElevenLabs' sound-effects API, from the prompts in
// tools/sounds/prompts.json, and add them to sounds/manifest.json.
//
//   Windows (PowerShell):  $env:ELEVENLABS_API_KEY="sk_..."; node tools/sounds/make_sounds.mjs
//   macOS / Linux:         ELEVENLABS_API_KEY=sk_... node tools/sounds/make_sounds.mjs
//
// Run it from the repo's folder (Node 18 or newer). It only makes files that don't exist yet,
// so it can be stopped and run again, and a clip you don't like can be deleted and remade.
// Options: --only rat-call,frog-call   just these keys
//          --takes 4                   takes per sound (default: what the manifest lists, else 4)
//          --dry                       list what it would make, call nothing
// Then listen, delete any duds, run again, and commit sounds/ (the bundles don't need rebuilding).
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd(), SOUNDS = path.join(root, 'sounds'), MAN = path.join(SOUNDS, 'manifest.json');
const prompts = JSON.parse(fs.readFileSync(new URL('./prompts.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(MAN, 'utf8'));
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const only = arg('--only') ? arg('--only').split(',') : null, dry = process.argv.includes('--dry');
const takesArg = arg('--takes') ? +arg('--takes') : null;
const key = process.env.ELEVENLABS_API_KEY;
if (!key && !dry) { console.error('Set ELEVENLABS_API_KEY first (see the top of this file).'); process.exit(1); }

// Music (radio tracks and jingles): ElevenLabs' music API. prompts.json entries with "music": true,
// "seconds" (3 to 600), optional "vocals": true (otherwise forced instrumental) and "takes".
async function makeMusic(text, seconds, vocals) {
  const body = { prompt: text, music_length_ms: Math.round(Math.min(600, Math.max(3, seconds || 120)) * 1000), force_instrumental: !vocals };
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', {
      method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = await r.text();
    if (r.status === 429 || r.status >= 500) { console.log(`  busy (${r.status}), waiting…`); await new Promise((s) => setTimeout(s, 8000 * attempt)); continue; }
    throw new Error(`${r.status}: ${msg.slice(0, 300)}`);
  }
  throw new Error('gave up after 3 tries');
}

// DJ links and other speech: ElevenLabs text-to-speech. prompts.json entries with "tts": true,
// "text" and "voice": a list of voice names to try in order (falls back to any available voice).
let voices = null;
const PREMADE = { George: 'JBFqnCBsd6RMkjVDRZzb', Lily: 'pFZP5JQG7iQjIQuC4Bku', Charlotte: 'XB0fDUnXU5powFXDhCwa', Alice: 'Xb7hH8MSUJpSbSDYk0k2',
  Sarah: 'EXAVITQu4vr4xnJGV5Xu', Daniel: 'onwK4e9ZLuTAKqWW03F9', Brian: 'nPczCjzI2devNBz1zQrb', Charlie: 'IKne3meq5aSn9XLyUdCD',
  Callum: 'N2lVS1w4EtoT3dxV4cJ6', Liam: 'TX3LPaxmHKxFdv7VMQ7z', Roger: 'CwhRBWXzGAHq8TQ4Fs17', Will: 'bIHbv24MWmeRgasZH58o',
  Matilda: 'XrExE9yKIg1WjnnlVkGX', Harry: 'SOYHLrjzK2X1ezoPC6cr', Bill: 'pqHfZKP75CvOlQylNhV4', Jessica: 'cgSgspJ2msm6clMCkdW9', Eric: 'cjVigY5qzO86Huf0OWal' };
async function voiceId(names, salt) {
  if (!voices) {
    // Listing voices needs the key's "voices read" permission; without it, use ElevenLabs' premade voices by id.
    const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } });
    voices = r.ok ? (await r.json()).voices || [] : Object.entries(PREMADE).map(([name, voice_id]) => ({ name, voice_id }));
  }
  for (const n of names || []) { const v = voices.find((x) => x.name.toLowerCase().startsWith(n.toLowerCase())); if (v) return v.voice_id; }
  if (!voices.length) throw new Error('no voices available');
  return voices[salt % voices.length].voice_id;
}
async function speak(text, names, salt, model) {
  // Try each named voice in turn: a premade voice may not exist on every account.
  const tries = [...(names || []).map((n) => [n]), [null]];
  let lastErr;
  for (const [n] of tries) {
    const id = n ? await voiceId([n], salt) : await voiceId([], salt);
    try { return await speakWith(id, text, model); } catch (e) { lastErr = e; if (!/voice_not_found/.test(e.message)) throw e; }
  }
  throw lastErr;
}
// "model": "eleven_v3" takes directions in square brackets at the start of the text, such as an accent.
async function speakWith(id, text, model) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify(model ? { text, model_id: model, voice_settings: { stability: 0.5 } } : { text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.35, similarity_boost: 0.75, style: 0.6 } }),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = await r.text();
    if (r.status === 429 || r.status >= 500) { await new Promise((s) => setTimeout(s, 5000 * attempt)); continue; }
    throw new Error(`${r.status}: ${msg.slice(0, 300)}`);
  }
  throw new Error('gave up after 3 tries');
}

async function make(text, seconds, loop) {
  const body = { text, prompt_influence: 0.5 };
  if (seconds) body.duration_seconds = Math.min(22, Math.max(0.5, seconds));
  if (loop) body.loop = true;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
      method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = await r.text();
    if (r.status === 429 || r.status >= 500) { console.log(`  busy (${r.status}), waiting…`); await new Promise((s) => setTimeout(s, 5000 * attempt)); continue; }
    throw new Error(`${r.status}: ${msg.slice(0, 300)}`);
  }
  throw new Error('gave up after 3 tries');
}

if (only && only[0] === 'probe') { await (await import('./probe.mjs')).probe(); process.exit(0); }
let made = 0, failed = 0;
for (const [name, p] of Object.entries(prompts)) {
  if (only && !only.includes(name)) continue;
  const entry = manifest[name] || (manifest[name] = { files: [], loop: !!p.loop, group: 'later' });
  const n = takesArg || p.takes || entry.files.length || (p.loop ? 1 : 3);
  const stem = p.loop ? `${name}-loop` : name;
  if (entry.files.length < n) entry.files = Array.from({ length: n }, (_, i) => `${stem}-${i + 1}.mp3`);
  for (const f of entry.files) {
    const out = path.join(SOUNDS, f);
    if (fs.existsSync(out)) continue;
    console.log(`${dry ? 'would make' : 'making'} ${f}`);
    if (dry) continue;
    try { fs.writeFileSync(out, p.tts ? await speak(p.text, p.voice, name.length, p.model) : p.music ? await makeMusic(p.prompt, p.seconds, p.vocals) : await make(p.prompt, p.seconds, p.loop)); made++; }
    catch (e) { console.error(`  ${f} failed: ${e.message}`); failed++; }
  }
}
// Leave out anything that didn't get made, so the game never asks for it.
for (const [k, e] of Object.entries(manifest)) { e.files = e.files.filter((f) => fs.existsSync(path.join(SOUNDS, f))); if (!e.files.length) delete manifest[k]; }
if (!dry) fs.writeFileSync(MAN, JSON.stringify(manifest));
console.log(dry ? 'dry run: nothing made' : `made ${made} clip${made === 1 ? '' : 's'}${failed ? `, ${failed} failed` : ''}; manifest updated`);
