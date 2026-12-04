// Generates the score with Lyria 3.5 (v1beta/models/lyria-3.5:generateContent) and saves every take under music/.
// The prompt is music/prompt.txt: one instrumental, with [m:ss - m:ss] sections laid on the film's beat times.
// The key comes from GEMINI_API_KEY only. It is never printed or written anywhere.
// usage: node tools/music.mjs <takeName> [promptFile]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error('GEMINI_API_KEY missing');
const take = process.argv[2] ?? 'take', prompt = fs.readFileSync(process.argv[3] ?? 'music/prompt.txt', 'utf8');
fs.mkdirSync('music', { recursive: true });
const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/lyria-3.5:generateContent', {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
  body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['AUDIO', 'TEXT'], responseFormat: { audio: { mimeType: 'AUDIO_WAV' } } } }),
});
const j = await r.json();
if (!r.ok) { console.log(`${take}: HTTP ${r.status} ${JSON.stringify(j).slice(0, 500).replace(/AIza[0-9A-Za-z_-]*/g, '[KEY]')}`); process.exit(1); }
const parts = j.candidates?.[0]?.content?.parts ?? [];
const audio = parts.find((p) => p.inlineData?.data);
if (!audio) { console.log(`${take}: no audio ${JSON.stringify(j).slice(0, 500)}`); process.exit(1); }
const ext = /wav/i.test(audio.inlineData.mimeType) ? 'wav' : 'mp3';
fs.writeFileSync(`music/${take}.${ext}`, Buffer.from(audio.inlineData.data, 'base64'));
fs.writeFileSync(`music/${take}.txt`, `PROMPT\n${prompt}\n\nMODEL TEXT\n${parts.filter((p) => p.text).map((p) => p.text).join('\n')}\n\nUSAGE\n${JSON.stringify(j.usageMetadata ?? {})}\n`);
const d = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `music/${take}.${ext}`]).toString().trim();
console.log(`${take}: music/${take}.${ext}, ${Number(d).toFixed(1)} s (${audio.inlineData.mimeType})`);
