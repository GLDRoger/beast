// Voice design (Gemini 3.8 TTS): makes a stored voice from a one or two sentence description and saves its id and preview.
// The key comes from GEMINI_API_KEY only. It is never printed or written anywhere.
// usage: node tools/voice.mjs "<display name>" "<description>" [male|female]   -> vo/designed-voice.json, vo/designed-voice-preview.wav
import fs from 'node:fs';
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error('GEMINI_API_KEY missing');
const [name, input, gender = 'male'] = process.argv.slice(2);
const r = await fetch('https://generativelanguage.googleapis.com/v1beta/voices', {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
  body: JSON.stringify({ store: true, voice: { model: 'gemini-3.8-flash-tts', type: 'prompted', display_name: name, gender, language_code: 'en-US', prompted: { input } } }),
});
const j = await r.json();
if (!r.ok) throw new Error(`HTTP ${r.status} ${JSON.stringify(j).slice(0, 400)}`);
const v = j.voice ?? j, sample = j.sample_audio ?? v.sample_audio;
if (sample?.data) fs.writeFileSync('vo/designed-voice-preview.wav', Buffer.from(sample.data, 'base64'));
fs.writeFileSync('vo/designed-voice.json', JSON.stringify({ id: v.id, display_name: name, gender, description: input }, null, 2));
console.log(`designed voice ${v.id}${sample?.data ? ', preview saved' : ''}`);
