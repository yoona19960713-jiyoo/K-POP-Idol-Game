#!/usr/bin/env python3
"""背景音樂作曲:和弦、旋律、鼓點都寫在這支程式裡,用開源音色庫 FluidR3(MIT 授權)演奏,再混音成 m4a。

用法:python3 背景音樂作曲.py <輸出資料夾> [曲名 …]      例:python3 背景音樂作曲.py www/assets/bgm map_day
需要:fluidsynth、fluid-soundfont-gm、ffmpeg(apt)、mido、numpy、scipy(pip)
"""
import os, random, subprocess, sys, tempfile
import mido
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SF2, SR = "/usr/share/sounds/sf2/FluidR3_GM.sf2", 48000
Q = {"maj9": (0, 4, 7, 11, 14), "add9": (0, 4, 7, 14), "9": (0, 4, 7, 10, 14), "13": (0, 4, 10, 14, 21), "7b9": (0, 4, 7, 10, 13),
     "7#5": (0, 4, 8, 10), "m9": (0, 3, 7, 10, 14), "m7": (0, 3, 7, 10), "sus": (0, 5, 7, 10, 14), "dim7": (0, 3, 6, 9)}
N = {"C": 0, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
MAJ, MIN = (0, 2, 4, 5, 7, 9, 11), (0, 2, 3, 5, 7, 8, 10)


def chords(text):
    """每小節一格,一格裡兩個和弦就各佔兩拍。寫法:根音:種類[/低音]"""
    out = []
    for b, bar in enumerate(text.split("|")):
        parts = bar.split()
        for i, c in enumerate(parts):
            name, bass = (c.split("/") + [None])[:2]
            root, kind = name.split(":")
            out.append((b * 4 + i * 4 / len(parts), 4 / len(parts), N[root], Q[kind], N[bass or root]))
    return out


def voicing(root, kind, near):
    """從上一個和弦走最近的路:不彈根音(低音樂器會彈),音放在中音區"""
    pcs = sorted({(root + i) % 12 for i in (kind[1:] if len(kind) > 4 else kind)})
    best = None
    for k in range(len(pcs)):
        for base in (48, 60):
            v, last = [], base + 3
            for p in pcs[k:] + pcs[:k]:
                last += (p - last) % 12 or 12
                v.append(last)
            cost = abs(np.mean(v) - near) + (v[-1] > 76) * 9 + (v[0] < 52) * 9
            if best is None or cost < best[0]:
                best = (cost, v)
    return best[1]


# 旋律:(第幾拍, 音階第幾級〔0=主音,7=高八度〕, 長度);四小節一句
SONGS = {
    "map_day": dict(
        bpm=95, key="F", scale=MAJ, oct=60, swing=.12, form="iAABAbo",
        A="Bb:maj9|C:9|A:m7|D:m9", B="G:m9|C:13|F:maj9|D:7b9",
        mA=[(.5, 4, .5), (1, 5, .5), (1.5, 7, 1.5), (4.5, 8, .5), (5, 7, .5), (5.5, 5, 1.5), (8.5, 4, .5), (9, 5, .5), (9.5, 4, .5), (10, 2, 1.5), (12.5, 1, .5), (13, 2, 1.8)],
        mB=[(0, 8, 1), (1.5, 7, .5), (2, 5, 1.5), (4, 8, 1), (5.5, 7, .5), (6, 5, 1.5), (8, 9, 1), (9.5, 8, .5), (10, 7, 1.5), (12, 4, 1), (13.5, 5, 1.5)],
        keys=(4, "stab"), pad=(89, .35), lead=(11, .62), color=(25, "arp", .3), bass=(33, "funk"), kit=(8, "lofi"), lofi=True),
    "map_night": dict(
        bpm=80, key="Eb", scale=MAJ, oct=60, swing=.16, form="iAABAbo",
        A="Ab:maj9|G:7#5|C:m9|Bb:m9 Eb:13", B="Ab:maj9|Bb:9|G:m7|C:m9",
        mA=[(1, 9, 1), (2, 8, .5), (2.5, 7, 1.5), (5, 8, .5), (5.5, 9, .5), (6, 7, 1.8), (9, 4, .5), (9.5, 5, .5), (10, 7, 1.8), (13, 4, .5), (13.5, 5, 2)],
        mB=[(0, 4, 1.5), (1.5, 5, .5), (2, 7, 1.8), (4.5, 8, .5), (5, 9, 2.5), (8, 8, 1.5), (9.5, 7, .5), (10, 5, 1.8), (13, 4, .5), (13.5, 2, 2)],
        keys=(4, "roll"), pad=(89, .55), lead=(73, .4), color=(8, "arp", .22), bass=(38, "slow"), kit=(25, "rnb"), lofi=True),
    "dorm": dict(
        bpm=85, key="G", scale=MAJ, oct=72, swing=.06, form="iAABAbo",
        A="G:add9|D:add9/F#|E:m9|C:maj9", B="C:maj9|B:m7|A:m9|D:sus",
        mA=[(0, 4, 1), (1.5, 2, .5), (2, 4, 1.8), (4, 8, 1), (5.5, 7, .5), (6, 4, 1.8), (8, 5, 1), (9.5, 4, .5), (10, 2, 1.8), (12, 4, .5), (12.5, 2, .5), (13, 1, 2)],
        mB=[(0, 9, 1), (1.5, 8, .5), (2, 7, 1.8), (4, 8, 1), (5.5, 7, .5), (6, 6, 1.8), (8, 7, 1), (9.5, 5, .5), (10, 4, 1.8), (12, 4, 1), (13, 5, .5), (13.5, 4, 2)],
        keys=(24, "pick"), pad=(48, .28), lead=(9, .36), color=(0, "soft", .4), bass=(32, "slow"), kit=(40, "soft"), lofi=False),
    "practice": dict(
        bpm=122, key="F", scale=MIN, oct=60, swing=0, form="iAABAABBo",
        A="Db:maj9|Eb:9|C:m7|F:m9", B="Bb:m9|C:m7|Db:maj9|Eb:9",
        mA=[(0, 4, .5), (.75, 4, .5), (1.5, 6, .5), (2.5, 7, 1), (4, 6, .5), (4.75, 6, .5), (5.5, 4, .5), (6.5, 3, 1), (8, 2, .5), (8.75, 2, .5), (9.5, 3, .5), (10.5, 4, 1), (12, 3, .5), (12.75, 2, .5), (13.5, 0, 1.5)],
        mB=[(0, 7, .75), (.75, 8, .75), (1.5, 9, 1.5), (4, 8, .75), (4.75, 7, .75), (5.5, 6, 1.5), (8, 7, .75), (8.75, 6, .75), (9.5, 4, 1.5), (12, 6, .75), (12.75, 7, .75), (13.5, 8, 2)],
        keys=(5, "house"), pad=(90, .32), lead=(80, .24), color=(28, "chop", .4), bass=(38, "octave"), kit=(24, "dance"), lofi=False),
    "recording": dict(
        bpm=88, key="D", scale=MAJ, oct=60, swing=.1, form="iAABAbo",
        A="G:maj9|F#:m7|E:m9|A:sus", B="B:m9|A:9|G:maj9|A:sus",
        mA=[(1, 4, .5), (1.5, 5, .5), (2, 4, 1.8), (5, 2, .5), (5.5, 4, 2), (9, 1, .5), (9.5, 2, .5), (10, 4, 1.8), (13, 2, .5), (13.5, 1, 2)],
        mB=[(0, 7, 1.5), (2, 8, 1.5), (4, 4, 1.5), (6, 6, 1.5), (8, 5, 1), (9, 4, .5), (9.5, 2, 2), (13, 2, .5), (13.5, 1, 2)],
        keys=(0, "ballad"), pad=(89, .4), lead=(4, .5), color=(8, "arp", .16), bass=(33, "slow"), kit=(25, "min"), lofi=False),
    "office": dict(
        bpm=104, key="C", scale=MAJ, oct=72, swing=.3, form="iAABAAbo",
        A="C:maj9|A:7b9|D:m9|G:13", B="F:maj9|F#:dim7|C:maj9/G A:7b9|D:m9 G:13",
        mA=[(.5, 4, .5), (1, 5, .5), (1.5, 4, .5), (2.5, 2, 1), (4.5, 5, .5), (5, 7, .5), (5.5, 9, 1.5), (8.5, 8, .5), (9, 7, .5), (9.5, 5, .5), (10.5, 3, 1), (12.5, 4, .5), (13, 3, .5), (13.5, 1, 1.5)],
        mB=[(0, 9, 1), (1.5, 7, .5), (2, 5, 1.5), (4.5, 7, .5), (5, 5, .5), (5.5, 7, 1.5), (8, 9, .5), (8.5, 8, .5), (9, 7, 1), (10.5, 5, 1), (12, 3, .5), (12.5, 4, .5), (13, 5, .5), (13.5, 6, 1.5)],
        keys=(0, "comp"), pad=(48, .14), lead=(11, .55), color=(26, "four", .32), bass=(32, "walk"), kit=(40, "swing"), lofi=False),
}


def compose(name, s, rng):
    """回傳 {聲部: [(拍, 音高, 長度, 力度)]} 和總拍數"""
    T = {k: [] for k in ("keys", "pad", "lead", "color", "bass", "drums")}
    key, near = N[s["key"]], 63
    beat = 0
    for si, sec in enumerate(s["form"]):
        reps = 1 if sec in "io" else 2          # 每段 8 小節,前奏尾奏 4 小節
        prog, mel = (s["B"], s["mB"]) if sec in "Bb" else (s["A"], s["mA"])
        full, first = sec in "AB", s["form"][:si].count(sec) == 0
        for r in range(reps):
            for t, d, root, kind, low in chords(prog):
                at = beat + t
                v = voicing(root, kind, near)
                near = .7 * np.mean(v) + .3 * 63
                last = sec == "o" and t + d == 16
                if last:                          # 尾奏最後落在主和弦,讓聲音自然收掉
                    v, low, d = voicing(key, Q["maj9" if s["scale"] is MAJ else "m9"], near), key, 4
                part(T["keys"], s["keys"][1], at, d, v, rng, last)
                T["pad"] += [(at, p, d * .98, 52) for p in v[-3:]]
                if sec != "i" and (full or sec in "ob"):
                    part(T["color"], "hold" if last else s["color"][1], at, d, [p + 12 for p in v] if s["color"][1] == "arp" else v, rng, last)
                if sec != "i" or t >= 8:
                    bass(T["bass"], s["bass"][1], at, d, 36 + low - (12 if low > 7 else 0), kind, rng, last)
            for b in range(4):
                if sec == "o" and b == 3:
                    T["drums"].append((beat + 12, 49 if s["kit"][1] == "dance" else 51, 1, 60))
                    break
                drums(T["drums"], s["kit"][1], beat + b * 4, rng, sec, fill=(b == 3 and r == reps - 1), light=sec in "iob")
            if sec in "AB" and not (first and si == 1 and r == 0 and name in ("recording",)):
                for t, deg, d in mel:
                    if r == 1 and t >= 12:        # 第二次句尾換個收法,不要一模一樣
                        deg += 2 if deg < 3 else -1
                    p = s["oct"] + key - (12 if key > 5 else 0) + 12 * (deg // 7) + s["scale"][deg % 7]
                    T["lead"].append((beat + t, p, d, 78 + rng.randint(-6, 6) - (8 if t % 1 else 0)))
            beat += 16
    return T, beat


def part(o, style, at, d, v, rng, last):
    h = lambda b=62: b + rng.randint(-6, 6)
    if last or style in ("hold", "soft"):
        o += [(at + i * .03, p, d * (1.3 if last else .95), h(50)) for i, p in enumerate(v)]
        return
    hits = {"stab": [(0, 1.3), (1.5, .4), (2.75, .9)], "house": [(0, .5), (.75, .4), (1.5, .4), (2.5, .5), (3.25, .4)],
            "comp": [(0, .7), (1.5, .35), (3.5, .4)], "four": [(0, .45), (1, .4), (2, .45), (3, .4)], "chop": [(1, .15), (2.5, .12), (3, .15)]}
    if style in hits:
        for t, l in hits[style]:
            if t < d and not (t and rng.random() < .12):
                o += [(at + t + i * .008, p, l, h(66 if t == 0 else 56)) for i, p in enumerate(v)]
    elif style in ("roll", "ballad"):
        o += [(at + i * .07, p, d * .95, h(58)) for i, p in enumerate(v)]
        for t in ((2.5, 3) if style == "roll" else (1.5, 2, 3)):
            if t < d:
                o.append((at + t, v[rng.choice((-1, -2))] + (12 if style == "ballad" and t == 3 else 0), .9, h(46)))
    elif style == "pick":
        seq = [0, 2, -1, 1, 2, -1, 1, 2]
        o += [(at + i * .5, v[k % len(v)], 1.4, h(66 if i % 4 == 0 else 52)) for i, k in enumerate(seq) if i * .5 < d]
    elif style == "arp":
        o += [(at + i * .5, v[i % len(v)], .5, h(44)) for i in range(int(d * 2)) if i % 4 != 0]


def bass(o, style, at, d, r, kind, rng, last):
    fifth = r + (kind[2] if len(kind) > 2 and 6 <= kind[2] <= 8 else 7)
    third = r + kind[1]
    if last:
        o.append((at, r, 4, 82)); return
    pat = {"funk": [(0, r, .9, 90), (1.5, r, .3, 72), (2, fifth, .45, 78), (2.75, r + 12, .2, 70), (3.5, fifth, .4, 74)],
           "slow": [(0, r, 1.4, 84), (1.75, r, .25, 62), (2.5, fifth, 1.2, 74)],
           "octave": [(0, r, .4, 96), (.75, r, .2, 80), (1.5, r + 12, .3, 84), (2, r, .4, 92), (2.75, r, .2, 78), (3.5, r + 12, .3, 82)],
           "walk": [(0, r, .9, 86), (1, third, .9, 76), (2, fifth, .9, 80), (3, r + (9 if kind[1] == 4 else 10), .9, 74)]}[style]
    o += [(at + t, p, l, v + rng.randint(-5, 5)) for t, p, l, v in pat if t < d]


def drums(o, style, at, rng, sec, fill, light):
    K, S, H, OH, SH, RS = 36, 38, 42, 46, 70, 37
    e = lambda t, n, v: o.append((at + t, n, .2, max(20, min(120, v + rng.randint(-7, 7)))))
    hats = lambda step, a, b: [e(i * step, H, a if i % 2 == 0 else b) for i in range(int(4 / step))]
    if style in ("lofi", "rnb", "min"):
        if sec == "i" and at % 16 < 8: hats(1, 34, 34); return
        for t in ((0, 2.5) if style != "lofi" else (0, 1.75, 2.5)): e(t, K, 92 if t == 0 else 74)
        for t in (1, 3): e(t, RS if light or style == "min" else S, 74)
        hats(.5, 46, 32) if style != "rnb" else [e(i * .25, H, 42 if i % 4 == 0 else 24) for i in range(16)]
        if style == "lofi" and not light: [e(i * .5 + .25, SH, 26) for i in range(8)]
        if fill: e(3.5, S, 50); e(3.75, S, 62)
    elif style == "soft":
        if light: return [e(t, SH, 34) for t in (0, 1, 2, 3)] and None
        e(0, K, 66); e(2.5, K, 50); e(1, S, 46); e(3, S, 48); [e(i * .5, SH, 36 if i % 2 else 26) for i in range(8)]
    elif style == "swing":
        for t in (0, 1, 1.5, 2, 3, 3.5): e(t, 51, 56 if t % 1 == 0 else 40)
        e(1, 44, 48); e(3, 44, 48)
        if not light:
            e(0, K, 58); e(2, K, 44); e(1, S, 44); e(3, S, 46); rng.random() < .4 and e(2.5, S, 30)
        if fill: e(3, S, 54); e(3.5, S, 60)
    elif style == "dance":
        if sec == "i" and at % 16 < 8: hats(.5, 50, 38); return
        for t in range(4): e(t, K, 104)
        for t in (1, 3): e(t, S, 88); e(t, 39, 70)
        [e(t + .5, OH, 58) for t in range(4)]; hats(.25, 46, 30)
        if sec != "i" and at % 32 == 0: e(0, 49, 66)
        if fill: [e(3 + i * .25, S, 60 + i * 12) for i in range(4)]


def render(notes, prog, drum, bpm, swing, total, rng, tmp):
    ch, tpb = (9 if drum else 0), 480
    ev = []
    for t, p, d, v in notes:
        frac = t % .5 if swing < .2 else t % 1          # 搖擺:弱位的音往後推一點
        t += swing * .5 if (swing < .2 and abs(frac - .25) < .01) or (abs(t % 1 - .5) < .01) else 0
        t = max(0, t + rng.gauss(0, .006))
        ev += [(t, 1, int(p), int(max(1, min(127, v)))), (t + max(.08, d), 0, int(p), 0)]
    ev.sort(key=lambda e: (e[0], e[1]))
    mid = mido.MidiFile(ticks_per_beat=tpb); tr = mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(bpm)))
    tr.append(mido.Message("program_change", channel=ch, program=prog))
    now = 0
    for t, on, p, v in ev:
        k = round(t * tpb)
        tr.append(mido.Message("note_on" if on else "note_off", channel=ch, note=p, velocity=v, time=k - now)); now = k
    m, w = os.path.join(tmp, "a.mid"), os.path.join(tmp, "a.wav")
    mid.save(m)
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", ".5", "-R", "0", "-C", "0", "-r", str(SR), "-F", w, SF2, m], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x = wavfile.read(w)[1].astype(np.float32) / 32768
    out = np.zeros((total, 2), np.float32); n = min(total, len(x)); out[:n] = x[:n]
    return out


def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=0).astype(np.float32)


def rms1(x):
    a = np.abs(x).max(1); a = a[a > .003]
    return x / (np.sqrt(np.mean(a ** 2)) + 1e-6) if len(a) else x


def mix(name, s, out):
    rng, nr = random.Random(name), np.random.default_rng(sum(map(ord, name)))
    T, beats = compose(name, s, rng)
    total = int((beats * 60 / s["bpm"] + 1.2) * SR)
    gain = dict(keys=.52, pad=s["pad"][1] * .6, lead=s["lead"][1] * .72, color=s["color"][2] * .7, bass=.6, drums=.62)
    pan = dict(keys=-.12, pad=0, lead=.1, color=.35, bass=0, drums=0)
    send = dict(keys=.16, pad=.3, lead=.3, color=.3, bass=0, drums=.06)
    dry, wet = np.zeros((total, 2), np.float32), np.zeros((total, 2), np.float32)
    with tempfile.TemporaryDirectory() as tmp:
        for k, notes in T.items():
            prog = s["kit"][0] if k == "drums" else s[k][0]
            x = rms1(render(notes, prog, k == "drums", s["bpm"], s["swing"], total, rng, tmp)) * gain[k] * .16
            if k == "bass": x = filt(x, 32, "high"); x = filt(x, 2600, "low"); x[:] = x.mean(1, keepdims=True)
            else: x = filt(x, 38 if k == "drums" else 170, "high")
            if k in ("keys", "color") and s["lofi"]:       # 錄音帶的輕微飄動
                t = np.arange(total); idx = np.clip(t + 22 * np.sin(2 * np.pi * .55 * t / SR), 0, total - 1)
                x = np.stack([np.interp(idx, t, x[:, c]) for c in (0, 1)], 1).astype(np.float32); x = filt(x, 5200, "low")
            if k == "drums": x = np.tanh(x * 2.2) / 2.2; x = filt(x, 9000 if s["lofi"] else 15000, "low")
            if k in ("pad", "keys") and s["kit"][1] in ("dance", "lofi", "rnb"):   # 大鼓一下時讓開一點
                spb = 60 / s["bpm"] * SR; env = np.ones(total, np.float32); L = int(spb * .45)
                depth = .5 if s["kit"][1] == "dance" else .2
                for t, p, _, _ in T["drums"]:
                    if p == 36:
                        a = int(t * spb); n = min(L, total - a)
                        if n > 0: env[a:a + n] = np.minimum(env[a:a + n], 1 - depth * (1 - np.arange(n) / L))
                x = x * filt(env[:, None], 60, "low")
            x = x * np.array([1 - max(0, pan[k]), 1 + min(0, pan[k])], np.float32)
            dry += x; wet += x * send[k]
    n = int(SR * 1.7); ir = nr.normal(size=(n, 2)).astype(np.float32) * np.exp(-np.arange(n) / SR * 4.2)[:, None]
    ir[:int(SR * .018)] = 0; ir = filt(filt(ir, 5500, "low"), 250, "high"); ir /= np.sqrt((ir ** 2).sum(0))
    y = dry + np.stack([fftconvolve(wet[:, c], ir[:, c])[:total] for c in (0, 1)], 1) * 1.1
    f = int(SR * 1.2); y[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
    y = np.tanh(y / np.abs(y).max() * 1.5)
    tmpw = out + ".wav"; wavfile.write(tmpw, SR, (y / np.abs(y).max() * .9 * 32767).astype(np.int16))
    # 音量對齊既有的曲子(約 -18 LUFS)
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmpw, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float([l for l in e.splitlines() if l.strip().startswith("I:")][-1].split()[1])
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmpw, "-af", f"volume={-18 - lufs:.2f}dB,alimiter=limit=.89:level=false", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], check=True)
    os.remove(tmpw)
    print(f"{name} {total / SR:.0f} 秒,原音量 {lufs} LUFS,{os.path.getsize(out) / 1e6:.1f} MB", flush=True)


if __name__ == "__main__":
    for n in sys.argv[2:] or SONGS:
        mix(n, SONGS[n], os.path.join(sys.argv[1], n + "_1.m4a"))
