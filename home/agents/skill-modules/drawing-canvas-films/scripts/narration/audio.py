#!/usr/bin/env python3
"""Small audio helpers for the teaser.

  audio.py squeeze in.wav out.wav [max_gap]   cut dead air: any silence longer than max_gap seconds is shortened to max_gap
  audio.py f0 a.wav [b.wav ...]               pitch statistics by autocorrelation, one JSON line per file
  audio.py env in.wav [step]                  loudness envelope (dB per step seconds), JSON
  audio.py quiet in.wav a b                   the quietest moment between a and b seconds
"""
import json
import sys
import wave

import numpy as np


def read(path):
    with wave.open(path, 'rb') as w:
        sr, ch, n, sw = w.getframerate(), w.getnchannels(), w.getnframes(), w.getsampwidth()
        raw = w.readframes(n)
    if sw != 2:
        raise SystemExit(f'{path}: expected 16-bit PCM')
    x = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768.0
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    return x, sr


def write(path, x, sr):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def silences(x, sr, rel_db=-36.0, min_len=0.12):
    """Runs of low energy, as (start, end) in samples. Threshold is relative to the clip's loud level."""
    hop = int(sr * 0.01)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    ref = np.percentile(rms, 95)
    quiet = 20 * np.log10(rms / ref) < rel_db
    runs, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) * 0.01 >= min_len:
                runs.append((i * hop, j * hop))
            i = j
        else:
            i += 1
    return runs


def squeeze(src, dst, max_gap=0.32):
    x, sr = read(src)
    runs = silences(x, sr)
    keep, pos, cuts = [], 0, []
    xf = int(sr * 0.008)
    for a, b in runs:
        head, tail = a == 0, b >= len(x) - int(sr * 0.02)
        limit = int(sr * (0.03 if head or tail else max_gap))
        if b - a <= limit:
            continue
        if head:
            ca, cb = 0, b - limit
        elif tail:
            ca, cb = a + limit, len(x)
        else:
            ca, cb = a + limit // 2, b - (limit - limit // 2)
        keep.append(x[pos:ca])
        cuts.append([round(ca / sr, 3), round((cb - ca) / sr, 3)])
        pos = cb
    keep.append(x[pos:])
    out = keep[0]
    for seg in keep[1:]:
        if len(out) > xf and len(seg) > xf:
            ramp = np.linspace(0, 1, xf)
            out = np.concatenate([out[:-xf], out[-xf:] * (1 - ramp) + seg[:xf] * ramp, seg[xf:]])
        else:
            out = np.concatenate([out, seg])
    write(dst, out, sr)
    print(json.dumps({'in': round(len(x) / sr, 3), 'out': round(len(out) / sr, 3), 'cuts': cuts}))


def f0_track(x, sr, fmin=70.0, fmax=420.0):
    """Normalised autocorrelation per 40 ms frame, 10 ms hop. Returns f0 (Hz) for voiced frames."""
    win, hop = int(sr * 0.04), int(sr * 0.01)
    lo, hi = int(sr / fmax), int(sr / fmin)
    ref = np.percentile(np.abs(x), 95) + 1e-9
    out = []
    w = np.hanning(win)
    for i in range(0, len(x) - win, hop):
        fr = x[i : i + win]
        if np.sqrt(np.mean(fr**2)) < 0.08 * ref:
            continue
        fr = (fr - fr.mean()) * w
        ac = np.correlate(fr, fr, 'full')[win - 1 :]
        if ac[0] <= 0:
            continue
        ac = ac / ac[0]
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] < 0.5:
            continue
        # parabolic refinement
        if 0 < k < len(ac) - 1:
            a, b, c = ac[k - 1], ac[k], ac[k + 1]
            k = k + 0.5 * (a - c) / (a - 2 * b + c + 1e-12)
        out.append(sr / k)
    return np.array(out)


def f0_stats(path):
    x, sr = read(path)
    f = f0_track(x, sr)
    if len(f) < 20:
        return {'file': path, 'voiced': int(len(f))}
    med = np.median(f)
    f = f[(f > med / 1.9) & (f < med * 1.9)]  # drop octave errors
    st = 12 * np.log2(f / np.median(f))
    p5, p95 = np.percentile(st, [5, 95])
    d = np.abs(np.diff(st))
    return {
        'file': path,
        'dur_s': round(len(x) / sr, 2),
        'median_hz': round(float(np.median(f)), 1),
        'sd_semitones': round(float(st.std()), 2),
        'range_p5_p95_semitones': round(float(p95 - p5), 2),
        'movement_st_per_s': round(float(np.median(d[d < 2]) * 100), 2),
        'voiced_frames': int(len(f)),
    }


def env(path, step=1.0):
    x, sr = read(path)
    hop = int(sr * step)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    print(json.dumps({'dur': round(len(x) / sr, 2), 'db': [round(float(v), 1) for v in 20 * np.log10(rms)]}))


def quiet(path, a, b):
    x, sr = read(path)
    hop, w = int(sr * 0.005), int(sr * 0.03)
    best, at = 1e9, a
    for i in range(int(a * sr), max(int(a * sr) + 1, int(b * sr) - w), hop):
        e = float(np.sqrt(np.mean(x[i : i + w] ** 2)))
        if e < best:
            best, at = e, (i + w / 2) / sr
    print(json.dumps({'t': round(at, 3)}))


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'squeeze':
        squeeze(sys.argv[2], sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else 0.32)
    elif cmd == 'f0':
        for p in sys.argv[2:]:
            print(json.dumps(f0_stats(p)))
    elif cmd == 'quiet':
        quiet(sys.argv[2], float(sys.argv[3]), float(sys.argv[4]))
    elif cmd == 'env':
        env(sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.0)
