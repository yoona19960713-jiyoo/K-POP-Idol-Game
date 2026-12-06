#!/usr/bin/env python3
"""check_choreo.py: self-check for a choreography JSON (kpop-choreo ver 1).
(編舞 JSON 自我檢查,交付前跑一次。)

Usage:
  python3 check_choreo.py choreo.json
      Section lengths are computed from the JSON's own bpm and sync.
  python3 check_choreo.py choreo.json --bars 1,7,22,31,43,51,59,68,80,97,117 --end 228.4
      Overrides the section start bars (one per section, in order) and sync.end,
      to see which cues spill over after the section lengths change.
  python3 check_choreo.py choreo.json --sheet export.json
      (2026-11-25) Uses the practice-room export (kpop-choreo-sheet) as the truth:
      section lengths come from the sheet, the code/title must match, and every
      solo or duet line is checked against the focus cues (is the singer the focus
      when the line starts?), every "Chase, chase"-type line against the KEY POINT
      spots, and lines that start after their section ends are listed.
      A line count "0-b" in the sheet means (1 - b) beats before the section's
      first beat (pickup), e.g. "0-0.5" = half a beat early.

Checks (rules come from 編舞室_專用對話說明.md, sections 4 and 6):
  - move / formation / face / member codes
  - each cue and each formation change stays inside its section
  - the same member's cues do not overlap
  - free formations give positions for all five members
  - walking speed (10 x 6 m stage; limit 3.2 m/s), including the seam between sections
  - KEY POINT: beats <= 4, at most 3 "also" positions, and every section with the
    KEY POINT's name has a highlight-type cue at each KEY POINT position
"""
import argparse
import json
import math
import sys

MEMBERS = ["ys", "tr", "hy", "he", "hr"]
MOVES = set(
    "groove bounce sway clap walk catwalk gesture heart point unison power wave "
    "canon mirror lift popping tutting footwork floor jump spin hairflip body "
    "aegyo slow acting freeze solo".split()
)
STAR_MOVES = {"clap", "gesture", "heart", "point", "wave", "mirror", "tutting", "aegyo"}
FORMATIONS = set("line v iv diamond w two pyramid spread circle column diag free".split())
FACES = {"front", "back", "left", "right", "out", "in", "look",
         "正面", "背對", "朝左", "朝右", "朝外", "朝內", "回頭"}
STAGE_W, STAGE_D, MAX_SPEED = 10.0, 6.0, 3.2
EPS = 0.05


def beat_of(count):
    """'a-b' -> 0-based beat inside the section."""
    a, b = str(count).split("-")
    return (int(a) - 1) * 8 + float(b) - 1


def count_of(beat):
    a = int(beat // 8) + 1
    b = beat - (a - 1) * 8 + 1
    return f"{a}-{b:g}"


def line_beat(count):
    """Sheet line count -> 0-based beat. '0-b' is a pickup: (b - 1) beats, i.e. before 1-1."""
    a, b = str(count).split("-")
    a, b = int(a), float(b)
    return b - 1 if a == 0 else (a - 1) * 8 + b - 1


def dist(p, q):
    return math.hypot((p[0] - q[0]) * STAGE_W, (p[1] - q[1]) * STAGE_D)


def section_lengths(doc, bars_override=None, end_override=None):
    sections = doc["sections"]
    spb = 60.0 / doc["bpm"]
    sync = doc.get("sync") or {}
    downbeat = sync.get("downbeat")
    end = end_override if end_override is not None else sync.get("end")
    if bars_override:
        bars = bars_override
    else:
        synced = sync.get("sections") or []
        if len(synced) != len(sections) or any(
            s.get("name") != t["name"] for s, t in zip(synced, sections)
        ):
            return None, "sync.sections does not list every section in order; length check skipped"
        bars = [s["bar"] for s in synced]
    if len(bars) != len(sections):
        return None, f"--bars has {len(bars)} entries but there are {len(sections)} sections"
    lens = [(bars[i + 1] - bars[i]) * 4.0 for i in range(len(bars) - 1)]
    if downbeat is not None and end is not None:
        total = (end - downbeat) / spb
        lens.append(total - (bars[-1] - 1) * 4.0)
    else:
        lens.append(None)
    return lens, None


def check(doc, lens):
    issues = []
    spb = 60.0 / doc["bpm"]
    prev_end_pos = None
    prev_name = None
    for idx, sec in enumerate(doc["sections"]):
        name = f"{idx + 1:02d} {sec['name']}"
        L = lens[idx] if lens else None
        if sec.get("formation") not in FORMATIONS:
            issues.append((name, f"unknown formation {sec.get('formation')!r}"))
        if sec.get("formation") == "free" and not sec.get("positions"):
            issues.append((name, "free formation without positions"))
        pos = sec.get("positions")
        if pos and set(pos) != set(MEMBERS):
            issues.append((name, "positions must list all five members"))
            pos = None
        if pos and prev_end_pos:
            gap = max(dist(pos[m], prev_end_pos[m]) for m in MEMBERS)
            if gap > 0.3:
                issues.append((name, f"starting positions differ from where {prev_name} ended (up to {gap:.1f} m)"))

        busy = {m: [] for m in MEMBERS}
        for c in sec.get("cues", []):
            tag = f"cue {c.get('count')} {c.get('move')}"
            if c.get("move") not in MOVES:
                issues.append((name, f"{tag}: unknown move"))
            who = MEMBERS if c.get("who") == "all" else c.get("who", [])
            bad = [w for w in who if w not in MEMBERS]
            if bad:
                issues.append((name, f"{tag}: unknown member {bad}"))
            if c.get("face") is not None and c["face"] not in FACES:
                issues.append((name, f"{tag}: unknown face {c['face']!r}"))
            if c.get("focus") not in (None, *MEMBERS):
                issues.append((name, f"{tag}: unknown focus {c.get('focus')!r}"))
            start = beat_of(c["count"])
            end = start + float(c["beats"])
            if L is not None and start >= L - EPS:
                issues.append((name, f"{tag}: starts at beat {start + 1:g}, after the section ends (length {L:g})"))
            elif L is not None and end > L + EPS:
                issues.append((name, f"{tag} ({c['beats']} beats) ends at beat {end:g} > section length {L:g} (over by {end - L:g})"))
            for m in who:
                for s0, e0, t0 in busy.get(m, []):
                    if start < e0 - 1e-6 and s0 < end - 1e-6:
                        issues.append((name, f"{m}: '{t0}' overlaps '{tag}'"))
                busy.setdefault(m, []).append((start, end, tag))

        cur = pos
        for f in sorted(sec.get("forms", []), key=lambda x: beat_of(x["count"])):
            at = beat_of(f["count"])
            tag = f"form {f['count']} {f.get('formation')}"
            if f.get("formation") not in FORMATIONS:
                issues.append((name, f"{tag}: unknown formation"))
            if L is not None and at + 1 > L + EPS:
                issues.append((name, f"{tag}: lands at beat {at + 1:g} > section length {L:g}"))
            p = f.get("positions")
            if f.get("formation") == "free" and not p:
                issues.append((name, f"{tag}: free formation without positions"))
            if p and set(p) != set(MEMBERS):
                issues.append((name, f"{tag}: positions must list all five members"))
                p = None
            if p and cur and float(f.get("walk", 0)) > 0:
                secs = float(f["walk"]) * spb
                d = max(dist(p[m], cur[m]) for m in MEMBERS)
                if d / secs > MAX_SPEED:
                    issues.append((name, f"{tag}: walk {d:.1f} m in {secs:.2f} s = {d / secs:.2f} m/s > {MAX_SPEED}"))
            if p:
                cur = p
        prev_end_pos, prev_name = cur, sec["name"]

    kp = doc.get("keyPoint")
    if kp:
        if float(kp.get("beats", 0)) > 4:
            issues.append(("keyPoint", f"beats {kp['beats']} > 4"))
        also = kp.get("also") or []
        if len(also) > 3:
            issues.append(("keyPoint", "more than 3 'also' positions"))
        spots = [kp["count"]] + [a["count"] for a in also]
        hits = [i for i, s in enumerate(doc["sections"]) if s["name"] == kp["section"]]
        if not hits:
            issues.append(("keyPoint", f"section {kp['section']!r} not found"))
        for i in hits:
            for spot in spots:
                ok = any(
                    abs(beat_of(c["count"]) - beat_of(spot)) < 1e-6 and c.get("move") in STAR_MOVES
                    for c in doc["sections"][i].get("cues", [])
                )
                if not ok:
                    issues.append((f"{i + 1:02d} {kp['section']}", f"no highlight-type cue at KEY POINT {spot}"))
        if len(str(kp.get("name", ""))) > 16:
            issues.append(("keyPoint", "name longer than 16 characters"))
        if len(str(kp.get("why", ""))) > 120:
            issues.append(("keyPoint", f"why is {len(kp['why'])} characters; the game cut it at 120 in the 11/25 export"))
    return issues


def check_sheet(doc, sheet, tol=1.0):
    """Compare the choreography with the practice-room export (sung lines with counts)."""
    issues, notes = [], []
    if doc.get("code") != sheet.get("code") or doc.get("title") != sheet.get("title"):
        issues.append(("sheet", f"code/title mismatch: JSON {doc.get('code')}/{doc.get('title')} vs sheet {sheet.get('code')}/{sheet.get('title')}"))
        return issues, notes
    secs, ssecs = doc["sections"], sheet["sections"]
    if [s["name"] for s in secs] != [s["name"] for s in ssecs]:
        issues.append(("sheet", "section names/order differ from the sheet"))
        return issues, notes
    kp = doc.get("keyPoint") or {}
    # the KEY POINT lyric: first phrase of the KEY POINT line in its first section
    prefix = None
    first = next((i for i, s in enumerate(ssecs) if s["name"] == kp.get("section")), None)
    if first is not None and kp.get("line"):
        zh = ssecs[first]["lines"][kp["line"] - 1]["zh"]
        prefix = zh.split("　")[0].strip()
    final_sec = (kp.get("final") or {}).get("section")
    for i, (sec, ssec) in enumerate(zip(secs, ssecs)):
        name = f"{i + 1:02d} {sec['name']}"
        L = float(ssec["beats"])
        cues = sec.get("cues", [])
        for j, ln in enumerate(ssec.get("lines", [])):
            if "count" not in ln:
                continue
            k = line_beat(ln["count"])
            who = ln["who"]
            tag = f"L{j + 1} {'/'.join(who) if len(who) < 5 else 'all'} {ln['count']}"
            if k >= L - EPS:
                nxt = ssecs[i + 1]["name"] if i + 1 < len(ssecs) else "(end)"
                notes.append((name, f"{tag}: starts after the section ends -> sung in {nxt} {count_of(k - L)}"))
                continue
            if len(who) <= 2:
                mine = [c for c in cues if c.get("focus") in who and
                        (c.get("who") == "all" or c.get("focus") in c.get("who", []))]
                live = [c for c in mine if beat_of(c["count"]) - tol <= k < beat_of(c["count"]) + float(c["beats"])]
                if not live:
                    if mine:
                        near = min(mine, key=lambda c: abs(beat_of(c["count"]) - k))
                        off = beat_of(near["count"]) - k
                        issues.append((name, f"{tag}: singer is not the focus when the line starts; nearest focus cue {near['count']} is {off:+g} beats away"))
                    else:
                        issues.append((name, f"{tag}: no cue gives the singer focus in this section"))
            elif prefix and ssec.get("chorus") and ln["zh"].startswith(prefix):
                if sec["name"] == kp.get("section"):
                    spots = [kp["count"]] + [a["count"] for a in kp.get("also") or []]
                elif sec["name"] == final_sec:
                    spots = [c["count"] for c in cues if c.get("move") in STAR_MOVES and "KEY POINT" in c.get("desc", "")]
                else:
                    spots = []
                if not spots:
                    issues.append((name, f"{tag}: '{prefix}' line has no KEY POINT"))
                    continue
                off = min((beat_of(s) - k for s in spots), key=abs)
                if abs(off) > 0.5 + 1e-6:
                    issues.append((name, f"{tag}: '{prefix}' line; nearest KEY POINT is {off:+g} beats away"))
    return issues, notes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("json")
    ap.add_argument("--bars", help="section start bars, comma separated, one per section")
    ap.add_argument("--end", type=float, help="mp3 end in seconds (overrides sync.end)")
    ap.add_argument("--sheet", help="practice-room export (kpop-choreo-sheet) to check against")
    args = ap.parse_args()
    with open(args.json, encoding="utf-8") as fh:
        doc = json.load(fh)
    sheet = None
    if args.sheet:
        with open(args.sheet, encoding="utf-8") as fh:
            sheet = json.load(fh)
    bars = [int(x) for x in args.bars.split(",")] if args.bars else None
    if sheet and not bars:
        bars = [s["bar"] for s in sheet["sections"]]
        own = [s.get("bar") for s in (doc.get("sync") or {}).get("sections") or []]
        if own and own != bars:
            print("note: JSON sync bars", own, "differ from the sheet", bars, "- using the sheet")
    lens, note = section_lengths(doc, bars, args.end)
    print(f"{doc.get('title')} ({doc.get('code')}), bpm {doc.get('bpm')}")
    if note:
        print("note:", note)
    if lens:
        print("section beats:", ", ".join(
            f"{s['name']} {L:g}" if L is not None else f"{s['name']} ?"
            for s, L in zip(doc["sections"], lens)))
    issues = check(doc, lens)
    notes = []
    if sheet:
        more, notes = check_sheet(doc, sheet)
        issues += more
    if not issues:
        print("OK: no issues")
    for where, msg in issues:
        print(f"[{where}] {msg}")
    for where, msg in notes:
        print(f"(info) [{where}] {msg}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
