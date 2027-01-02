# 生活音效(2027-01-02):從 freesound.org 的 CC0(公眾領域)錄音剪一小段,輸出到 www/assets/sfx/。沒有人聲。
# 用法:python3 tools/素材處理/生活音效.py 暫存資料夾      (要加一個:SRC 加一行、list.json 加名字、在遊戲裡呼叫 sfx("名字",音量))
import subprocess, sys, os, re, urllib.request, json
# 名字: (freesound 編號/上傳者, 從第幾秒, 長度, 低頻切掉多少 Hz, 說明)
SRC = {
    "peel": ("474/474580_9341313", 1.44, .50, 140, "拿起便利貼「Sticky Note.mp3」"),
    "stick": ("474/474580_9341313", 2.40, .24, 140, "貼上便利貼,同一段錄音的後面"),
    "wood": ("551/551921_9961300", .345, .34, 60, "東西輕放在木桌上「Tiny_Soft_Lay_Down_Wood_Table_12」"),
    "wrap": ("455/455012_9257855", 4.57, .85, 140, "拆塑膠封膜「Opening plastic wrapper」"),
    "card": ("84/84322_754949", .40, .42, 140, "翻一張卡片「flipCard」"),
}
tmp, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../www/assets/sfx")
os.makedirs(tmp, exist_ok=True)
ff = lambda *a: subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-y", *map(str, a)], check=True, capture_output=True, text=True).stderr
for n, (src, at, d, hp, _) in SRC.items():
    raw = os.path.join(tmp, os.path.basename(src) + ".ogg")
    if not os.path.exists(raw): urllib.request.urlretrieve(f"https://cdn.freesound.org/previews/{src}-hq.ogg", raw)
    w = os.path.join(tmp, n + ".wav")
    ff("-ss", at, "-t", d, "-i", raw, "-af", f"aformat=channel_layouts=mono,highpass=f={hp},afade=t=in:d=0.006,afade=t=out:st={d-.09:.3f}:d=0.09", "-ar", 44100, w)
    top = float(re.search(r"max_volume: (-?[\d.]+)", ff("-i", w, "-af", "volumedetect", "-f", "null", "-"))[1])
    o = os.path.join(out, n + ".m4a")   # 最大聲都調到 -6 dB,實際多大聲在遊戲裡決定
    ff("-i", w, "-af", f"volume={-6-top:.1f}dB", "-c:a", "aac", "-b:a", "80k", "-movflags", "+faststart", "-map_metadata", "-1", o)
    print(n, os.path.getsize(o), re.findall(r"(?:mean|max)_volume: .*", ff("-i", o, "-af", "volumedetect", "-f", "null", "-")))
json.dump(list(SRC), open(os.path.join(out, "list.json"), "w"))
