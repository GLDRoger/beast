#!/usr/bin/env python3
"""Sums voice, score and interface sounds into out/mix-raw.wav. Called by tools/mix.mjs with a JSON spec.

The voice clips are levelled to one loudness and placed at their cues. The score is ducked under speech by following the
voice itself (down just before a word, back up in the gaps), and rides a few dB of automation for the film's arc.
"""
import json
import subprocess
import sys

import numpy as np

SR = 48000


def load(path, ch=2, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype='<f4').reshape(-1, ch).astype(np.float64)


def save(path, x):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_f32le', path], stdin=subprocess.PIPE)
    p.communicate(x.astype('<f4').tobytes())


def rms_db(x, hop):
    n = len(x) // hop
    return 20 * np.log10(np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)


def main():
    spec = json.load(open(sys.argv[1]))
    n = int(spec['dur'] * SR)
    out = {}

    # voice: each clip brought to the same active level, then placed
    vo = np.zeros(n)
    for path, at in spec['vo']:
        c = load(path, 1)[:, 0]
        db = rms_db(c, SR // 50)
        active = db[db > db.max() - 30]
        c = c * 10 ** ((spec['vo_rms_db'] - np.mean(active)) / 20)
        i = int(at * SR)
        vo[i : i + len(c)] += c[: max(0, n - i)]
    out['vo'] = np.stack([vo, vo], axis=1)

    # duck envelope: 1 while someone is speaking. It looks 0.12 s ahead, bridges gaps under 0.3 s, and lets go over 0.45 s.
    hop = SR // 100
    db = rms_db(vo, hop)
    speak = (db > db.max() - 38).astype(float)
    k = len(speak)
    bridged = speak.copy()
    gap = 0
    for i in range(k):
        if speak[i]:
            if 0 < gap <= 30:
                bridged[i - gap : i] = 1
            gap = 0
        else:
            gap += 1
    env = np.zeros(k)
    ahead = np.concatenate([bridged[12:], np.zeros(12)])
    v = 0.0
    for i in range(k):
        target = max(bridged[i], ahead[i])
        v += (target - v) * (0.18 if target > v else 0.022)
        env[i] = v
    duck = np.interp(np.arange(n) / SR, np.arange(k) / 100, env)
    ducked_share = float(np.mean(env > 0.5))

    # the score: delayed to line up with the film, gently compressed so its quiet passages survive the duck, then ducked and ridden
    music = load(spec['music'], 2, 'acompressor=threshold=-26dB:ratio=2.2:attack=120:release=900:makeup=2')
    m = np.zeros((n, 2))
    i = int(spec['music_at'] * SR)
    m[i : i + len(music)] = music[: max(0, n - i)]
    keys = np.array(spec['ride'])
    ride = np.interp(np.arange(n) / SR, keys[:, 0], keys[:, 1])
    gain = 10 ** ((spec['music_db'] + ride - spec['duck_db'] * duck) / 20)
    out['music'] = m * gain[:, None]

    sfx = load(spec['sfx'], 2)
    s = np.zeros((n, 2))
    s[: min(n, len(sfx))] = sfx[:n]
    out['sfx'] = s * 10 ** (spec['sfx_db'] / 20)

    mix = out['vo'] + out['music'] + out['sfx']
    save(spec['out'], mix)
    save(spec['out'].replace('mix-raw', 'music-ducked'), out['music'])
    save(spec['out'].replace('mix-raw', 'vo-track'), out['vo'])

    def lvl(x, a, b):
        seg = x[int(a * SR) : int(b * SR)]
        return round(float(20 * np.log10(np.sqrt(np.mean(seg**2)) + 1e-9)), 1)

    sp = duck > 0.9
    gp = duck < 0.1
    rep = {
        'speech_share': round(ducked_share, 3),
        'voice_rms_while_speaking': round(float(20 * np.log10(np.sqrt(np.mean(out['vo'][sp] ** 2)) + 1e-9)), 1),
        'music_rms_under_speech': round(float(20 * np.log10(np.sqrt(np.mean(out['music'][sp] ** 2)) + 1e-9)), 1),
        'music_rms_in_gaps': round(float(20 * np.log10(np.sqrt(np.mean(out['music'][gp] ** 2)) + 1e-9)), 1),
        'music_at': {name: lvl(out['music'], a, b) for name, a, b in spec['probes']},
    }
    print(json.dumps(rep))


if __name__ == '__main__':
    main()
