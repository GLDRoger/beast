// Lays the voiceover over the score and the film's interface sounds, ducks the score under speech, normalises, and muxes.
// Timeline comes from the built film.html (VO, LEAD, TAIL), the same constants the picture uses.
//   OUT=out/film-final.mp4 node tools/mix.mjs
// EXAMPLE from a client teaser: `ride` and `probes` name that film's beats (beat 5's "It just works", beat 10's "One more thing").
// Rewrite them for each film; the rest is generic.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const src = fs.readFileSync('film.html', 'utf8');
const arr = (name) => JSON.parse(new RegExp(`const ${name} = (\\[[^\\]]+\\])`).exec(src)[1]);
const VO = arr('VO'), LEAD = arr('LEAD'), TAIL = arr('TAIL'), TURNS = JSON.parse(fs.readFileSync('vo/turns.json', 'utf8'));
const NB = VO.length, OUT = process.env.OUT ?? 'out/film-final.mp4';
const voAt = []; let a = 0;
for (let i = 0; i < NB; i++) { voAt.push(a + LEAD[i]); a += LEAD[i] + VO[i] + TAIL[i]; }
const DUR = a;
const DUCK_DB = Number(process.env.DUCK_DB ?? 11), MUSIC_DB = Number(process.env.MUSIC_DB ?? -4), SFX_DB = Number(process.env.SFX_DB ?? 3), MUSIC_AT = Number(process.env.MUSIC_AT ?? 0.7);
const ff = (args) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr.slice(-800)}`); return r.stdout + r.stderr; };

// The arc the score rides, in dB against its base level: up into "It just works", nearly gone around "One more thing", full for the close.
const jw = voAt[4] + TURNS[5][4], omt = voAt[9], close = voAt[10];
const ride = [[0, -2], [jw - 2.2, 0], [jw - 0.9, 4], [jw + 1.4, 4], [jw + 3, 0], [omt - 2.2, 0], [omt - 0.7, -12], [omt + 1.3, -12], [omt + 2.6, -1], [close - 1, 0], [close + 0.4, 3], [DUR - 2.2, 3], [DUR - 0.2, -50], [DUR, -60]];
const probes = [['cold open', 2, 14], ['problem', 17, 28], ['logo', voAt[2] + 6.4, voAt[2] + 8.6], ['demo', voAt[4] + 5, voAt[4] + 16], ['pause before It just works', jw - 0.7, jw - 0.05], ['It just works', jw, jw + 1.6],
  ['trust', voAt[7], voAt[7] + 10], ['before One more thing', omt - 0.6, omt], ['pause after One more thing', omt + 1.5, omt + 2.6], ['close', close + 1, DUR - 2.4]];
const spec = { dur: DUR, vo: VO.map((_, i) => [`vo/beat${i + 1}.wav`, voAt[i]]), vo_rms_db: -20, music: 'music/score.wav', music_at: MUSIC_AT, music_db: MUSIC_DB, duck_db: DUCK_DB, ride, sfx: 'out/film.wav', sfx_db: SFX_DB, out: 'out/mix-raw.wav', probes };
fs.writeFileSync('out/mix-spec.json', JSON.stringify(spec));
const py = spawnSync('python3', ['tools/mix.py', 'out/mix-spec.json'], { encoding: 'utf8' });
if (py.status !== 0) throw new Error(py.stderr);
const rep = JSON.parse(py.stdout);

// two-pass loudnorm to -16 LUFS, true peak -1.5 dBTP
const m = ff(['-i', 'out/mix-raw.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']);
const j = JSON.parse(m.slice(m.lastIndexOf('{'), m.lastIndexOf('}') + 1));
ff(['-i', 'out/mix-raw.wav', '-af', `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000`, '-c:a', 'pcm_f32le', 'out/mix.wav']);
// the sound is padded to the picture's exact length, so no video frame is dropped at the end
ff(['-i', 'out/film.mp4', '-i', 'out/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', (Math.round(DUR * 24) / 24).toFixed(4), OUT]);
console.log(JSON.stringify({ out: OUT, DUR: +DUR.toFixed(3), voAt: voAt.map((v) => +v.toFixed(2)), raw: { I: j.input_i, TP: j.input_tp }, duck_db: DUCK_DB, ...rep }, null, 1));
