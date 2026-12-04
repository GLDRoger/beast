// Generates vo/beatN.wav with Gemini 3.8 TTS, then writes vo/words.json (word start times) and vo/turns.json (turn start times).
// No director's note. The text is a verbatim transcript; each beat is 2 to 5 short turns, each steered by its own short
// `style` (speech_metadata annotation on the Interactions API, the form the speech-generation guide documents), with inline
// <tags> and CAPITALS for stress. Dead air is cut afterwards, and the two keynote pauses are put back on purpose.
// The key comes from GEMINI_API_KEY only. It is never printed or written anywhere.
// usage: node tools/tts.mjs [beatNumbers...]      VOICE=Puck OUT=vo/try-Puck node tools/tts.mjs 1      --assemble = no new audio
//        node tools/tts.mjs --check          the transcript check on the finished clips, and nothing else
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error('GEMINI_API_KEY missing');
const VOICE = process.env.VOICE ?? 'Aoede', OUT = process.env.OUT ?? 'vo', MODE = process.env.MODE ?? 'beat';
const MAX_GAP = Number(process.env.MAX_GAP ?? 0.3), TURN_GAP = 0.26;
const SCRIPT = JSON.parse(fs.readFileSync(new URL('./script.json', import.meta.url), 'utf8'));
// Deliberate pauses, put back after dead air is cut: tools/pauses.json, {"<beat>": [["<word>", <extra seconds>]]}.
const PAUSES = fs.existsSync(new URL('./pauses.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('./pauses.json', import.meta.url), 'utf8')) : {};
const WHISPER = `${process.env.HOME}/.cache/whisper-cpp/ggml-small.bin`;
const args = process.argv.slice(2);
const CHECK_ONLY = args.includes('--check');
const which = args.includes('--assemble') || CHECK_ONLY ? [] : args.length ? args.map(Number) : Object.keys(SCRIPT).map(Number);
fs.mkdirSync(`${OUT}/raw`, { recursive: true }); fs.mkdirSync(`${OUT}/sq`, { recursive: true });

const norm = (s) => s.toLowerCase().replace(/<[^>]*>/g, ' ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const spoken = (n) => SCRIPT[n].map((t) => t.text).join(' ');
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const py = (...a) => JSON.parse(execFileSync('python3', [new URL('./audio.py', import.meta.url).pathname, ...a]).toString());
// Without a prompt whisper tidies speech up and drops "um" and repeated words; this prompt makes it keep them.
const VERBATIM = 'Um, so-- okay. I, I mean, uh, you know, we just, we just, um, did it. Watch. Watch.';
function whisper(wav, tmp, words = false) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-ar', '16000', '-ac', '1', tmp + '.wav']);
  execFileSync('whisper-cli', ['-m', WHISPER, '-f', tmp + '.wav', '-np', ...(words ? ['-ml', '1'] : ['--prompt', VERBATIM]), '-oj', '-of', tmp], { stdio: 'ignore' });
  return JSON.parse(fs.readFileSync(tmp + '.json', 'utf8')).transcription.map((sg) => [sg.text.trim(), sg.offsets.from / 1000]).filter((w) => w[0]);
}
function lcs(a, b) { const m = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
  return m[a.length][b.length]; }
// The transcript check: the clip must say the script and nothing else. Any style or direction text read aloud shows up as extra words.
function check(n, wav, tag) {
  const tx = norm(whisper(wav, `/tmp/vo_c_${tag}_${n}`).map((w) => w[0]).join(' ')).split(' '), want = norm(spoken(n)).split(' ');
  const styleWords = new Set(SCRIPT[n].flatMap((t) => norm(t.style ?? '').split(' ')).filter((w) => w.length > 4 && !want.includes(w)));
  // compared letter by letter, so "plug in" for "plugin" is not a miss
  const leaked = tx.filter((w) => styleWords.has(w)), match = lcs(want.join(''), tx.join('')) / want.join('').length, extra = tx.length - want.length;
  const secs = dur(wav), wpm = want.length / secs * 60;
  // a whispered or drifted take: too few voiced frames, or a pitch far from the voice's own (PITCH_HZ, when given)
  const f = JSON.parse(execFileSync('python3', [new URL('./audio.py', import.meta.url).pathname, 'f0', wav]).toString()), voiced = (f.voiced_frames ?? 0) / secs;
  const ref = Number(process.env.PITCH_HZ ?? 0), offPitch = voiced < 20 || (ref > 0 && (f.median_hz < ref * 0.72 || f.median_hz > ref * 1.38));
  const bad = leaked.length > 0 || match < 0.9 || extra > Math.max(3, want.length * 0.12) || wpm < 110 || wpm > 230 || offPitch;
  return { bad, line: `${secs.toFixed(2)} s, ${want.length} words, ${wpm.toFixed(0)} wpm, match ${(match * 100).toFixed(0)}%, extra ${extra}, style words heard: ${leaked.join(',') || 'none'}, voiced ${voiced.toFixed(0)}/s at ${f.median_hz ?? '?'} Hz${offPitch ? ' OFF-VOICE' : ''}`, tx: tx.join(' ') };
}
async function speak(content) {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({ model: 'gemini-3.8-flash-tts', input: [{ type: 'user_input', content }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: VOICE }] } }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const audio = (j.steps ?? []).flatMap((s) => s.content ?? []).filter((c) => c.type === 'audio' && c.data);
  if (!audio.length) throw new Error('no audio: ' + JSON.stringify(j).slice(0, 300));
  return Buffer.from(audio[audio.length - 1].data, 'base64');
}
const item = (t) => ({ type: 'text', text: t.text, annotations: t.style ? [{ type: 'speech_metadata', style: t.style }] : [] });
const toWav = (buf, file) => { const tmp = file + '.in'; fs.writeFileSync(tmp, buf);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...(buf.subarray(0, 4).toString() === 'RIFF' ? [] : ['-f', 's16le', '-ar', '24000', '-ac', '1']), '-i', tmp, '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', file]); fs.unlinkSync(tmp); };

for (const n of which) {
  let ok = false;
  for (let attempt = 0; attempt < 4 && !ok; attempt++) {
    const raw = `${OUT}/raw/beat${n}.wav`;
    try {
      if (MODE === 'turn') { // one call per turn, joined with a short gap
        const parts = [];
        for (const [i, t] of SCRIPT[n].entries()) { const f = `/tmp/vo_t_${VOICE}_${n}_${i}.wav`; toWav(await speak([item(t)]), f); py('squeeze', f, f + '.sq.wav', String(MAX_GAP)); parts.push(f + '.sq.wav'); }
        const fc = parts.map((_, i) => `[${i}]apad=pad_dur=${i < parts.length - 1 ? TURN_GAP : 0}[a${i}]`).join(';') + ';' + parts.map((_, i) => `[a${i}]`).join('') + `concat=n=${parts.length}:v=0:a=1`;
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...parts.flatMap((p) => ['-i', p]), '-filter_complex', fc, '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', raw]);
      } else toWav(await speak(SCRIPT[n].map(item)), raw);
    } catch (e) { console.log(`beat${n} try${attempt}: ${e.message}`); continue; }
    const c = check(n, raw, VOICE);
    console.log(`beat${n} try${attempt} [${VOICE}]: ${c.line} ${c.bad ? 'REJECT' : 'ok'} | ${c.tx}`);
    ok = !c.bad;
    if (ok) fs.copyFileSync(raw, `${OUT}/raw/beat${n}.take.wav`);
  }
  if (!ok) console.log(`beat${n}: NO GOOD TAKE`);
}

if (CHECK_ONLY) { let bad = 0; for (const n of Object.keys(SCRIPT)) { const c = check(n, `${OUT}/beat${n}.wav`, 'final'); if (c.bad) bad++; console.log(`beat${n}: ${c.line} ${c.bad ? 'REJECT' : 'ok'}`); }
  console.log(`${bad} of ${Object.keys(SCRIPT).length} clips failed`); process.exit(bad ? 1 : 0); }

// raw -> sq (dead air cut) -> beatN.wav (keynote pauses back in), then word and turn start times for the picture.
const words = {}, turns = {}, report = [];
for (const n of Object.keys(SCRIPT)) {
  const raw = `${OUT}/raw/beat${n}.take.wav`, sq = `${OUT}/sq/beat${n}.wav`, fin = `${OUT}/beat${n}.wav`, tmp = `/tmp/vo_w_${VOICE}_${n}`;
  if (!fs.existsSync(raw)) continue;
  const s = py('squeeze', raw, sq, String(MAX_GAP));
  const w = whisper(sq, tmp, true).filter((x) => /[a-z0-9]/i.test(x[0]));
  const log = execFileSync('sh', ['-c', `ffmpeg -hide_banner -nostats -i ${sq} -af silencedetect=n=-34dB:d=0.1 -f null - 2>&1`]).toString();
  const st = [...log.matchAll(/silence_start: ([0-9.]+)/g)].map((m) => Number(m[1])), en = [...log.matchAll(/silence_end: ([0-9.]+)/g)].map((m) => Number(m[1]));
  const cuts = [];
  for (const [word, extra] of PAUSES[n] ?? []) {
    let i = -1; w.forEach((x, k) => { if (norm(x[0]) === word) i = k; });
    if (i < 0) throw new Error(`beat${n}: pause word "${word}" not found`);
    const next = w[i + 1]?.[1] ?? Infinity, k = st.findIndex((v, j) => en[j] !== undefined && en[j] > w[i][1] + 0.12);
    // a real gap before the next word, or, when the two words run together, the quietest moment between them
    if (k >= 0 && st[k] < next + 0.1) cuts.push([(st[k] + en[k]) / 2, extra]);
    else if (Number.isFinite(next)) cuts.push([py('quiet', sq, String(Math.max(w[i][1] + 0.15, next - 0.25)), String(next + 0.08)).t, extra]);
    else throw new Error(`beat${n}: no gap after "${word}"`);
  }
  fs.copyFileSync(sq, fin);
  cuts.sort((a, b) => b[0] - a[0]);
  for (const [cut, extra] of cuts) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', fin, '-filter_complex',
      `[0]atrim=0:${cut},asetpts=N/SR/TB[a];anullsrc=r=24000:cl=mono,atrim=0:${extra}[s];[0]atrim=${cut},asetpts=N/SR/TB[b];[a][s][b]concat=n=3:v=0:a=1`, '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', tmp + '_p.wav']);
    fs.copyFileSync(tmp + '_p.wav', fin);
  }
  // snap word starts out of silences, then shift past the inserted pauses
  words[n] = w.map(([x, t]) => { const k = st.findIndex((v, j) => en[j] !== undefined && t > v + 0.06 && t < en[j]); if (k >= 0) t = en[k];
    for (const [cut, extra] of cuts) if (t > cut) t += extra; return [x, +t.toFixed(2)]; });
  // where each turn starts: its first words, searched forward from the previous turn
  let str = ''; const at = []; for (const [x, t] of words[n]) { const q = norm(x).replace(/ /g, ''); for (let i = 0; i < q.length; i++) at.push(t); str += q; }
  let from = 0; turns[n] = SCRIPT[n].map((t, i) => { if (i === 0) return 0; const q = norm(t.text).replace(/ /g, '');
    for (const len of [14, 10, 7, 5]) { const k = str.indexOf(q.slice(0, len), from); if (k >= 0) { from = k + len; return at[k]; } }
    // the turn opens on a filler the word pass dropped ("And, um, they"): find its later words and step back to the turn's first word
    const ws = norm(t.text).split(' '); for (let sk = 1; sk < 4; sk++) { const tail = ws.slice(sk).join(''), k = str.indexOf(tail.slice(0, 10), from);
      if (k >= 0) { const k0 = str.lastIndexOf(ws[0], k); from = k + 10; return at[k0 >= 0 && k - k0 < 12 ? k0 : k]; } }
    return null; });
  const d = dur(fin), nw = norm(spoken(n)).split(' ').length;
  report.push({ beat: Number(n), s: +d.toFixed(2), words: nw, wpm: Math.round(nw / (d - cuts.reduce((p, c) => p + c[1], 0)) * 60), cut_s: +(s.in - s.out).toFixed(2), turns: turns[n] });
  console.log(`beat${n}: ${d.toFixed(2)} s (dead air cut ${(s.in - s.out).toFixed(2)} s)${cuts.length ? `, pause +${cuts.map((c) => c[1]).join(', +')} s` : ''}, turns at ${turns[n].join(', ')}`);
  if (turns[n].includes(null)) console.log(`beat${n}: A TURN START WAS NOT FOUND`);
}
fs.writeFileSync(`${OUT}/words.json`, JSON.stringify(words)); fs.writeFileSync(`${OUT}/turns.json`, JSON.stringify(turns));
const tot = report.reduce((p, r) => p + r.s, 0), tw = report.reduce((p, r) => p + r.words, 0);
console.log(`${OUT}: ${report.length} clips, ${tot.toFixed(2)} s, ${tw} words, ${Math.round(tw / tot * 60)} wpm overall`);
