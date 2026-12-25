// The cinema's spoken lines (js/films.js, js/filmlong.js and js/filmads.js). Calls no service and needs no key.
//   node tools/sounds/film_lines.cjs          write tools/sounds/waiting-films.json: every line without a recording yet
//   node tools/sounds/film_lines.cjs lengths  after recording: read how long each clip in sounds/ is and put it in FILMVO in js/films.js
// To record: copy the entries of waiting-films.json into prompts.json, run make_sounds.mjs, then this with "lengths".
// Change a line's words and it gets a new id, so it goes back on the list and is mumbled until it's recorded again.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', '..'), J = f => path.join(root, 'js', f), SND = f => path.join(root, 'sounds', f);
const cx = vm.createContext({ console, Math, Date: class extends Date { getUTCMonth() { return 11; } } });   // always December, so that the Christmas film is in
vm.runInContext('const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));function mulberry(){return()=>.5}\n' + fs.readFileSync(J('films.js'), 'utf8') + fs.readFileSync(J('filmlong.js'), 'utf8') + fs.readFileSync(J('filmads.js'), 'utf8') + '\n;globalThis.ALL=[...FILM,HUSH,...SHOWN.map(f=>filmTrailer({f,at:"20:00"}))];', cx);

/* voice: names to try in order in make_sounds.mjs; is: who they are; say: a few words of direction put in front of each line */
const V = {
  KEV: { voice: ['Charlie', 'Liam'], is: 'A gull who runs a gang. Forties, London, fast, sure of himself and wrong. Low in the throat, talks out of the side of his beak.', say: 'cocky London gang boss' },
  MAUREEN: { voice: ['Alice', 'Lily'], is: 'A gull, fifties, Lancashire. Tired, dry, unhurried. Has heard every one of Kev\'s plans.', say: 'dry, weary older woman, strong Lancashire accent' },
  NIGEL: { voice: ['George', 'Daniel'], is: 'A gull pretending to be a vicar. Sixties, soft, sing-song, churchy. Slow, and enjoying it far too much.', say: 'gentle, sing-song English vicar' },
  BARRY: { voice: ['Charlie', 'George'], is: 'A gull with a bandaged wing and nothing wrong with him. Thirties, Essex, cheerful, shameless.', say: 'cheerful, strong Essex accent' },
  COURIER: { voice: ['Daniel', 'George'], is: 'The courier, in every film. Late twenties, northern English, mild, polite, puzzled. Plain speech at an ordinary pace, never acting.', say: 'mild, polite, puzzled young man, northern English accent' },
  REG: { voice: ['Charlie', 'George'], is: 'Gary\'s dad, in a film Gary made. Sixties, Midlands. Reads his lines as if off a cereal packet. Flat and slow.', say: 'flat amateur actor, British Midlands accent' },
  DORIS: { voice: ['Lily', 'Alice'], is: 'Gary\'s mum. Sixties, Midlands. The keen one: overacts, and screams beautifully.', say: 'keen amateur actress, Midlands' },
  MONSTER: { voice: ['Charlie', 'George'], is: 'Gary, about twenty, inside a traffic cone. A big, slow, booming monster for the announcements in capitals; when he forgets, a shy Midlands lad, muffled by the cone.', say: 'slow, booming, theatrical British monster' },
  PROFESSOR: { voice: ['Daniel', 'George'], is: 'A 1950s science fiction professor. Fifties, clipped old BBC English, grave and quick, relishing every word.', say: 'grave 1950s film scientist' },
  GENERAL: { voice: ['George', 'Daniel'], is: 'A 1950s general. Sixties, very deep, very short sentences, plummy, baffled.', say: 'gruff, plummy old British general' },
  BRENDA: { voice: ['Alice', 'Matilda'], is: 'Brenda, from the council. Forties, West Midlands, brisk, kind underneath. She has a clipboard and a lot of these to get through.', say: 'brisk council officer, West Midlands' },
  'MR FENN': { voice: ['George', 'Daniel'], is: 'A man waiting in for a parcel. Seventy, Yorkshire, very slow, very quiet, no feeling at all. Leaves a gap before each line.', say: 'very slow, flat, quiet old man, strong Yorkshire accent' },
  'MRS FENN': { voice: ['Alice', 'Lily'], is: 'His wife, back from the shop after some years. Seventy, Yorkshire, bright and ordinary, as if she had been ten minutes.', say: 'bright, ordinary older woman, strong Yorkshire accent' },
  MAUD: { voice: ['Lily', 'Alice'], is: 'Maud from dispatch, as on the phone in the rest of the game. Sixties, Yorkshire, warm, wry, calls everybody love. Easy pace.', say: 'warm, wry older Yorkshire woman' },
  NARRATOR: { voice: ['George', 'Daniel'], is: 'A nature programme narrator. Seventies, hushed, educated, full of wonder, slowly losing his patience. Unhurried.', say: 'hushed nature documentary narrator' },
  DOG: { voice: ['Callum', 'Charlie'], is: 'A sheepdog. Welsh, middle-aged, one line, firm, a professional being asked to do something silly.', say: 'firm, unimpressed Welshman' },
  HAMISH: { voice: ['Brian', 'Bill'], is: 'A Highland cow. Says the word moo, rather than making the noise: enormous, deep, calm, final.', say: 'enormous, deep, calm' },
  SANTA: { voice: ['Bill', 'Brian'], is: 'Father Christmas in a lay-by with a broken engine. Seventies, West Country, deep, jolly, a bit out of breath.', say: 'deep, jolly, West Country' },
  NAN: { voice: ['Lily', 'Matilda'], is: 'Everybody\'s nan. Eighty, Scottish, small sharp voice, concerned.', say: 'small, sharp, elderly Scottish woman' },
  VEE: { voice: ['Charlotte', 'Matilda'], is: 'Vee, who owns Vesuvia\'s. Fifties, light southern Italian accent, low, dangerous, very calm.', say: 'low, calm, light Italian accent' },
  CAPTAIN: { voice: ['George', 'Daniel'], is: 'Captain of the Selkie ferry. Sixties, Orkney or Hebridean lilt. Half speaks, half sings a rhyme in waltz time, comfortable and salty.', say: 'old sea captain, lilting Scottish Hebridean accent, almost singing' },
  HANLO: { voice: ['Daniel', 'George'], is: 'Hanlo of The Long Answer, a retired bridge inspector. Sixties, very light accent that can\'t be placed, exact, solemn, pleased with his work.', say: 'exact, solemn, quietly proud, light Chinese accent' },
  /* Lost Property, the serial (js/filmlong.js) */
  IVY: { voice: ['Alice', 'Lily'], is: 'Miss Ivy Hasp, keeper of a railway lost property office. Thirty-one, Yorkshire, dry, quick, exact, kind without mentioning it. She never raises her voice. Underplay everything, most of all the sad lines.', say: 'dry, precise, warm young woman, northern English accent' },
  TANNOY: { voice: ['Daniel', 'George'], is: 'A parrot left on a train, who learned to talk from station announcements. Squawky, plummy, very pleased to be asked. Flat railway announcer rhythm with a rasp in it.', say: 'squawking parrot doing a plummy British railway announcer' },
  OGDEN: { voice: ['George', 'Daniel'], is: 'Mr Ogden, the stationmaster. Sixties, Yorkshire, deep, pompous when frightened, dreadful at bad news. In part four he is very quiet, and leaves room between sentences.', say: 'deep, awkward, kindly older Yorkshireman' },
  DEZ: { voice: ['Charlie', 'Liam'], is: 'Dez, the porter. Twenty-two, London, cheerful, loses everything, never worried for long. SORRY! and I\'VE GOT IT! are shouted from the sky.', say: 'cheerful young Londoner' },
  VANE: { voice: ['Charlotte', 'Matilda'], is: 'Mrs Vane, on that train since she was a child, in other people\'s coats. Sixty-nine, English, silky, amused, a little dangerous. After the coats come off she sounds about eight, and cross with her brother.', say: 'silky, amused, elderly English lady' },
  POCOCK: { voice: ['Bill', 'Daniel'], is: 'Mr Pocock, who asks every Friday whether anybody has handed in his sister. Early seventies, West Country, gentle, hopeful out of habit. No self-pity at all.', say: 'gentle, hopeful old man, West Country accent' },
  GUARD: { voice: ['Callum', 'George'], is: 'The guard of the twelve sixty-one: a coat with nobody in it. Ageless, hushed, terribly courteous, a stickler for forms. Never sinister, only correct.', say: 'hushed, hollow, extremely courteous British railway guard' },
  MAN: { voice: ['Charlie', 'George'], is: 'A customer who has lost an umbrella, a hat and a boy. Forties, southern English, flustered.', say: 'flustered, southern English' },
  SOLDIER: { voice: ['George', 'Daniel'], is: 'A very old soldier come for his pike. Nineties, courteous, embarrassed to be a bother.', say: 'very old, courteous English soldier' },
  STRANGER: { voice: ['Lily', 'Alice'], is: 'Somebody at the counter, out of sight, thirty-one years late. Fifties, soft, out of breath, trying to sound as if it were a small thing.', say: 'soft, breathless, hesitant woman, British accent' },
  /* Enid's Night Off (js/filmlong.js) */
  ENID: { voice: ['Lily', 'Alice'], is: 'Enid Strake, lighthouse keeper for forty-one years. Sixty-five, Scottish, clipped, stubborn, nobody\'s fool. Short sentences with a full stop you can hear. Tender only by accident.', say: 'clipped, stubborn older Scottish woman' },
  COLIN: { voice: ['Daniel', 'Charlie'], is: 'Colin, the relief. Twenty-four, Midlands, eager, honest to a fault, always half an apology. On the telephone he is suddenly very good at this.', say: 'eager, apologetic young man, British Midlands accent' },
  RUDGE: { voice: ['George', 'Daniel'], is: 'Rudge, who runs the ferry. Sixties, Hebridean, slow, low, says about a third of what he means. Saying goodnight is the most he has ever said.', say: 'low, slow, shy Scottish ferryman' },
  MARGARET: { voice: ['Alice', 'Charlotte'], is: 'Margaret from the village, in her curlers. Fifties, Yorkshire, loud, practical, long in the leg.', say: 'loud, practical Yorkshire woman' },
  BAKER: { voice: ['Charlie', 'George'], is: 'Mr Dunn the baker, halfway up two hundred and fourteen steps with a fridge. Forties, puffed, aggrieved.', say: 'out of breath, aggrieved, British accent' },
  '~GRAND': { voice: ['Daniel', 'George'], is: 'The travelogue voice, from an old newsreel. Fifties, plummy, confident, refuses to notice the weather. Stately.', say: 'excited, rousing, plummy old British newsreel announcer' },
  '~NORVALE': { voice: ['Alice', 'Lily'], is: 'The Norvale voice. Forties, light Alpine accent, crisp, exact, no smile, not unkind. A little pause after each full stop.', say: 'crisp, exact, light Alpine accent' },
  '~DALMALIO': { voice: ['George', 'Daniel'], is: 'The Dalmalio voice. Fifties, warm Mediterranean accent, happy, has eaten. Slow and rolling.', say: 'warm, happy, Italian accent' },
  '~TORTANYA': { voice: ['Charlotte', 'Lily'], is: 'The Tortanya voice. A storyteller of about forty, warm East African English, dignified, amused, rich and measured.', say: 'warm, dignified storyteller, light East African accent' },
  '~ALTANUUR': { voice: ['Callum', 'Brian'], is: 'The Altanuur voice. Sixties, deep, a slight accent of the steppe, enormous silences. In no doubt and in no hurry.', say: 'deep, spare, very slow' },
  '~YUNHAI': { voice: ['George', 'Daniel'], is: 'The Yunhai voice. Seventies, quiet, very gentle, a smile in it, a light accent that belongs nowhere real. Slow, with space round each word.', say: 'delighted, gentle, smiling old man, light Chinese accent' },
  '~LOUD': { voice: ['Charlie', 'George'], is: 'A local advert. Thirties, estuary English, SHOUTING every word right on top of the microphone. After Vee speaks: tiny, ashamed.', say: 'shouting local radio advert, British accent' },
  '~PERFUME': { voice: ['Callum', 'George'], is: 'A perfume advert. Forties, close whisper, vaguely French, one word at a time. The price at the end in the same whisper.', say: 'smouldering close whisper, French accent' },
  '~FIFTIES': { voice: ['Daniel', 'George'], is: 'A 1950s household advert. Thirties, bright, grinning, clipped, quick, bouncing along with the music.', say: 'bright 1950s British advert announcer' },
  '~CLUB': { voice: ['Charlotte', 'Jessica'], is: 'The Velvet Gasket. Thirties, low, smooth, late night radio, then completely matter of fact.', say: 'low, smooth, late night' },
  '~TRAILER': { voice: ['Brian', 'Callum'], is: 'The trailer voice. Any age, all gravel, enormous, deadly serious whatever the words are. Slow.', say: 'huge gravelly film trailer voice' },
  '~FLEA': { voice: ['Charlie', 'George'], is: 'The flea who manages the cinema. Tiny, high, posh, proud, quick. Think of a very small butler.', say: 'very excited, tiny, terribly posh British butler, showing off, theatrical' }
};
const lines = new Map(); for (const f of cx.ALL) for (const l of f.lines) if (/[a-z]/i.test(l[3])) lines.set(l[4], { f, who: l[2], text: l[3], slot: +(l[1] - l[0]).toFixed(1) });
if (process.argv[2] === 'lengths') {
  // An mp3 as make_sounds.mjs asks for it: 128 kbit/s all the way through, perhaps with a label (ID3) in front.
  const out = []; for (const id of lines.keys()) { const p = SND(id + '-1.mp3'); if (!fs.existsSync(p)) continue; const b = fs.readFileSync(p); let n = b.length; if (b.toString('latin1', 0, 3) === 'ID3') n -= 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | b[9] & 127); out.push(`'${id}':${(n / 16000).toFixed(2)}`); }
  const s = fs.readFileSync(J('films.js'), 'utf8').replace(/const FILMVO=\{[^}]*\};/, `const FILMVO={/*VO*/${out.join(',')}};`); fs.writeFileSync(J('films.js'), s); console.log(out.length, 'recordings measured'); return;
}
let man = {}; try { man = JSON.parse(fs.readFileSync(SND('manifest.json'), 'utf8')); } catch (_) {}
const O = {}, tot = {}; let plain = 0, all = 0; for (const [id, l] of lines) { if (man[id]) continue; const v = V[l.who]; if (!v) throw new Error('no voice for ' + l.who); const text = `[${v.say}] ${l.text}`;
  O[id] = { tts: true, model: 'eleven_v3', voice: v.voice, text, takes: 1, who: l.who.replace('~', ''), film: l.f.title, room: l.slot, voiceIs: v.is }; plain += l.text.length; all += text.length; tot[l.who] = (tot[l.who] || 0) + l.text.length; }
fs.writeFileSync(path.join(__dirname, 'waiting-films.json'), JSON.stringify(O, null, 1) + '\n');
console.log(Object.keys(O).length, 'lines,', Object.keys(tot).length, 'speaking parts,', plain, 'characters of text,', all, 'with the directions'); console.log(tot);
