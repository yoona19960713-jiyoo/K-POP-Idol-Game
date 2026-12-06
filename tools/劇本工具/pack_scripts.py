# pack_scripts.py 第十二版(2026-11-10 大腦回覆 ⑦ 第二批企劃表:粉絲站與新聞可以用 {粉絲名};粉絲站 center、kp 可以寫 only(只給某位成員,遊戲會優先挑))
# 第十一版(2026-11-10:新種類 fan 粉絲站貼文、news 新聞——手機的粉絲站與新聞,照公開紀錄填變數)
# 第十版(2026-11-09 大腦回覆 ⑦ 企劃表:band 可以寫 "*"(不限段落,記得你、等你處理的狀況、日記);等你處理的狀況只有 start 的選項一定要設旗標,第二層可以不設)
# 第九版(2026-11-09:擬真第一階段——選項的 tone、w、tell、memv、secret;記得你 need.mem、anniv memyear/bday、heard、turn;新種類 walkin 等你處理的狀況、diary 成員日記、weekly 每週整理);第八版(2026-11-05:宣傳期劇情 promo,ev = fansign/radio/magazine/variety/comfort_crack/comfort_slip);第七版(2026-11-03:ys_care 可以選填 sick:"fever"/"cold",打包時保留);第六版(2026-11-03:1.1 第 3 輪,6 個新地點都有背景了,可以寫、可以換背景);第五版(2026-10-31:{粉絲名}、粉絲名公布 fan_name;第四版 2026-10-30,改版 1.1 第 1 輪:成員之間 overhear 的檢查跟遊戲一樣;第三版 2026-10-29 改版 1.0 格式)
# 把寫好的一批劇本(好寫的格式)轉成遊戲內部格式、逐段檢查,打包成遊戲的匯入連結。
# 用法:python3 pack_scripts.py batch.json
#   → 印出每段的檢查結果、數量表與連結;另存 batch_遊戲格式.json(備份,也可以在內容庫「匯入修訂後的片段」用)
# 格式說明:《改版1.0_新內容格式.md》(新種類)與《長對話劇本_專用對話說明.md》第 3、4 節(原本的種類)
# 第三版:新種類 casual 隨口互動、night 深夜、act 日常活動、overhear 成員之間、recall 記得你,里程碑事件;
#         12 種表情、演出指令(cam、fx、mood);band、hour、season、date、state 等欄位;每條路的選擇點與句數檢查
import json, zlib, base64, sys, time, random, string, re
from collections import Counter

GAME = "https://yoona19960713-jiyoo.github.io/K-POP-Idol-Game/"
MEM = ["ys", "tr", "hy", "he", "hr"]
MN = {"ys": "藝瑟", "tr": "泰梨", "hy": "日和", "he": "夏恩", "hr": "河嵐", "all": "全員"}
EXPRS = ["neutral", "smile", "laugh", "sad", "angry", "shy", "tired", "surprise", "pout", "moved", "serious", "wink"]
STYLES = ["安慰", "鼓勵", "嚴厲", "開玩笑", "轉移話題", "陪著", "出手幫忙"]
STAGES = ["戒備", "信任", "夥伴", "心動", "戀人", "親密", "多人親密"]
PERIODS = ["練習生期", "出道與上升期", "巔峰期", "轉型期"]
BANDS = {"A": ["戒備", "信任"], "B": ["夥伴", "心動"], "C": ["戀人", "親密", "多人親密"]}
TYPES = {"long": "長對話", "pairlong": "雙人長對話", "arc": "連續劇情", "event": "事件", "situ": "近況", "encounter": "撞見",
         "practice": "練習中", "chat": "閒聊", "request": "請求", "friction": "小摩擦", "surprise": "驚喜", "worry": "心事",
         "between": "成員之間", "topic": "再聊一下",
         "casual": "隨口互動", "night": "深夜", "act": "日常活動", "overhear": "成員之間(旁聽)", "recall": "記得你", "promo": "宣傳期",
         "walkin": "等你處理的狀況", "diary": "成員日記", "weekly": "每週整理", "fan": "粉絲站貼文", "news": "新聞"}
NEW = {"casual", "night", "act", "overhear", "recall", "promo", "walkin", "diary", "weekly", "fan", "news"}
FAN_KINDS = ["release", "center", "kp", "tracks", "win", "concert", "debut", "recap"]
NEWS_KINDS = ["release", "win", "concert", "debut"]
PUB_VARS = ["團名", "粉絲名", "歌名", "專輯", "center", "kp", "hook", "收錄2", "收錄3", "座數", "演唱會", "場館", "觀眾", "ago"]
TONES = ["溫暖", "心動", "好笑", "心疼", "驕傲"]
HINTS = ["light", "sound", "door", "none"]
WEEKLY_PARTS = ["open", "best", "work", "member", "close"]
MEMV_KEY = re.compile(r"^[A-Za-z][A-Za-z0-9_]{0,15}$")
PROMO_EV = {"fansign": "簽售會", "radio": "深夜廣播", "magazine": "雜誌拍攝", "variety": "綜藝錄影", "comfort_crack": "安慰・高音破了", "comfort_slip": "安慰・跳錯"}
PLACES = ["practice", "dorm", "studio", "office", "styling", "out", "phone"]
# 房間 → at(遊戲用 at 比對地點群,用 room 比對房間)
ROOM_AT = {"practice": "practice", "lobby": "practice", "studio": "studio", "vocal": "studio", "office": "office",
           "styling": "styling", "photo": "styling", "living": "dorm", "kitchen": "dorm", "roof": "dorm",
           "bed_ys": "dorm", "bed_tr": "dorm", "bed_hy": "dorm", "bed_he": "dorm", "bed_hr": "dorm",
           "store": "out", "river": "out",
           "cafe": "out", "market": "out", "street": "out", "mart": "out", "court": "out", "karaoke": "out"}
OVH_ROOMS = ["practice", "studio", "vocal", "lobby", "styling", "photo", "living", "kitchen", "roof", "bed_ys", "bed_tr", "bed_hy", "bed_he", "bed_hr", "store", "river"]   # 成員之間可以發生的房間
ROOM_LATER = set()   # 2026-11-03:6 個新地點(cafe、market、street、mart、court、karaoke)都有背景了
VARS = ["最新主打", "演唱會", "場館", "一位節目", "一位歌曲", "團名", "出道曲", "粉絲名"]   # 粉絲名:2026-10-31 加(2017/02/14 公布之後才能用,要加 date)
BG = ["practice", "studio", "office", "styling", "living", "kitchen", "river", "store", "van", "backstage",
      "vocal", "lobby", "photo", "roof", "bed_ys", "bed_tr", "bed_hy", "bed_he", "bed_hr",
      "cafe", "market", "street", "mart", "court", "karaoke"]   # 2026-11-03 新地點
FX = {"cam:close", "cam:wide", "fx:shake", "fx:flash", "fx:pause", "fx:slow", "mood:memory", "mood:dim", "mood:off"}
REQ = ["after_concert", "after_win", "promo", "pre_comeback", "xmas", "newyear"]
EV_CARD = {"first_win", "debut", "comeback", "debut_announce"}
EV_SCENE = {"first_day", "first_eval", "showcase_in", "group_name", "debut_song", "chuseok", "concept_shoot", "final_eval", "rehearsal", "fan_name"}   # 2026-10-31 加 fan_name   # 2026-10-29 加 first_eval、chuseok、final_eval
EV = ["concert_backstage", "concert_rehearsal", "first_win", "debut", "comeback", "debut_announce"] + sorted(EV_SCENE)
SEASONS = ["春", "夏", "秋", "冬"]
WX = ["clear", "rain", "snow"]
STATES = ["tired", "after_practice", "sleepy", "bright"]
CA = {"hello": "戒備", "drink": "戒備", "notice": "戒備", "scroll": "信任", "five": "信任", "pat": "夥伴", "hand": "戀人", "hug": "戀人"}
NK = {"insomnia": "失眠", "snack": "宵夜", "roof": "頂樓談心", "msg": "深夜訊息"}
FLAG_RE = re.compile(r"^(ys|tr|hy|he|hr|grp)[A-Z][A-Za-z0-9]{1,30}$")
# 活動定義:代號 → (專屬成員或 None, 門檻, 地點, 可以開始的時間, 名稱);時間 24 小時制,過午夜往上加
ACTS = {
    "ys_fangirl": ("ys", "戒備", ["bed_ys", "living"], [[21, 24], [14, 24]], "追星時間"),
    "ys_notebook": ("ys", "戒備", ["living", "office"], [[22, 24]], "隊長筆記本"),
    "ys_drink": ("ys", "夥伴", ["roof", "living"], [[23, 26]], "小酌談心"),
    "ys_care": ("ys", "信任", ["bed_ys"], [[6, 30]], "反過來照顧她"),
    "tr_earphone": ("tr", "戒備", ["studio", "bed_tr"], [[21, 26]], "分一邊耳機"),
    "tr_rap": ("tr", "信任", ["studio", "bed_tr"], [[20, 26]], "一起改 rap 詞"),
    "tr_ramen": ("tr", "戒備", ["kitchen", "store"], [[23, 26]], "深夜泡麵評鑑"),
    "hy_ballet": ("hy", "戒備", ["practice"], [[6, 7]], "芭蕾伸展"),
    "hy_lang": ("hy", "戒備", ["living", "lobby"], [[20, 23], [14, 22]], "語言交換"),
    "hy_okonomi": ("hy", "信任", ["kitchen"], [[18, 21]], "大阪燒之夜"),
    "hy_drama": ("hy", "戒備", ["living"], [[21, 25], [14, 24]], "一起看韓劇學台詞"),
    "he_kitchen": ("he", "戒備", ["kitchen"], [[6, 7], [18, 19]], "夏恩的廚房"),
    "he_market": ("he", "信任", ["market"], [[13, 20]], "變裝當普通人"),
    "he_skincare": ("he", "心動", ["bed_he"], [[22, 24]], "保養之夜"),
    "he_call": ("he", "夥伴", ["bed_he", "roof"], [[21, 23]], "打電話給家人"),
    "hr_guitar": ("hr", "戒備", ["bed_hr", "vocal"], [[19, 24]], "吉他自彈自唱"),
    "hr_sports": ("hr", "戒備", ["court"], [[6.5, 7.5], [14, 18]], "打球流汗"),
    "hr_karaoke": ("hr", "信任", ["karaoke"], [[21, 25], [14, 22]], "卡拉 OK 對決"),
    "dance": (None, "戒備", ["practice"], [[19, 21], [6, 7]], "一起練舞"),
    "vocal": (None, "戒備", ["studio", "vocal"], [[19, 21]], "陪練唱"),
    "review": (None, "戒備", ["practice"], [[18, 19], [21, 22]], "看練習影片檢討"),
    "outfit": (None, "戒備", ["styling"], [[12, 13], [18, 20]], "幫忙挑衣服"),
    "starlog": (None, "信任", ["photo", "roof", "river"], [[9, 22]], "拍 STARLOG 照片"),
    "cook": (None, "戒備", ["kitchen"], [[18, 20], [11, 20]], "一起下廚"),
    "drama": (None, "戒備", ["living"], [[21, 25], [14, 24]], "客廳追劇"),
    "movie": (None, "戒備", ["living"], [[21, 25]], "電影之夜"),
    "boardgame": (None, "戒備", ["living"], [[20, 24], [14, 24]], "桌遊之夜"),
    "game": (None, "戒備", ["living"], [[20, 25]], "打電動"),
    "chores": (None, "戒備", ["living", "kitchen"], [[10, 13]], "大掃除與洗衣"),
    "river": (None, "戒備", ["river"], [[19, 23], [14, 23]], "漢江散步"),
    "store": (None, "戒備", ["store"], [[22, 26]], "便利商店宵夜"),
    "cafe": (None, "戒備", ["cafe"], [[12, 13], [13, 20]], "咖啡廳"),
    "shopping": (None, "信任", ["street"], [[13, 19]], "變裝逛街"),
    "mart": (None, "戒備", ["mart"], [[19, 22], [10, 20]], "超市採買"),
    "run": (None, "戒備", ["river"], [[6.5, 7.5]], "晨跑或健身"),
    "roof": (None, "戒備", ["roof"], [[20, 27]], "看夜景和星星"),
}
FIRST = {"ys_notebook", "tr_earphone", "hy_ballet", "he_kitchen", "hr_guitar", "dance", "vocal", "drama", "river", "store", "roof", "run"}
SLOT_H = [(0, 6, 9), (1, 9, 12), (2, 12, 18), (3, 18, 23), (4, 23, 30)]


def rank(s):
    return STAGES.index(s) if s in STAGES else -1


def okdir(d):
    k, _, v = d.partition(":")
    return (k == "bg" and v in BG) or (k in ("enter", "exit") and v in MEM) or (k == "sfx" and bool(re.fullmatch(r"[a-z_]{2,16}", v or ""))) or d in FX


def norm_hour(h, warn):
    try:
        a, b = float(h[0]), float(h[1])
    except Exception:
        warn.append(f"hour 要寫成 [開始, 結束]:{h}"); return None
    if a < 6:
        a += 24
        if b <= 6: b += 24
    if b <= a: b += 24
    if not (6 <= a < b <= 30): warn.append(f"hour {h} 超出 6~30(過午夜往上加,例如 [23, 26])"); return None
    f = lambda x: int(x) if x == int(x) else x
    return [f(a), f(b)]


def slots_of(h):
    return [i for i, a, b in SLOT_H if h[0] < b and h[1] > a]


def overlap(h, wins):
    return any(h[0] < w[1] + 2 and h[1] > w[0] for w in wins)   # 可以開始的時間 + 活動最長 2 小時


def conv_line(l, main, warn, cnt):
    if l.get("dir"):
        d = str(l["dir"]).strip()
        if okdir(d):
            cnt["fx" if d in FX else "scene"] += 1; return ["@", d]
        warn.append(f"不認得的舞台指示 {d}"); return None
    t = str(l.get("text", "")).strip()
    if not t: return None
    who = l.get("who", "narr")
    if who == "narr":
        cnt["narr"] += 1
        if l.get("expr", "neutral") != "neutral": warn.append("旁白的表情要填 neutral")
        if len(t) > 45: warn.append(f"旁白超過 45 字:{t[:16]}…")
        return ["", t]
    if who not in MEM: warn.append(f"不認得的說話者 {who}"); who = main
    e = l.get("expr", "neutral")
    if e not in EXPRS: warn.append(f"不認得的表情 {e}"); e = "neutral"
    if len(t) > 45: warn.append(f"台詞超過 45 字:{t[:16]}…")
    for v in re.findall(r"\{([^{}\s\"]{1,20})\}", t):
        if v.startswith("mem."):   # 第九版:記憶的細節(遊戲演的時候填)
            if not re.fullmatch(r"mem\.[A-Za-z][A-Za-z0-9_]{0,15}", v): warn.append(f"記憶變數 {{{v}}} 的寫法不對")
        elif v not in VARS: warn.append(f"不認得的變數 {{{v}}}")
    cnt["line"] += 1
    return [who, t, e]


def conv_nodes(nodes, main, warn, cnt, band=""):
    N = {}
    for i, n in enumerate(nodes):
        k = n.get("key") or ("start" if i == 0 else f"n{i}")
        if k in N: warn.append(f"節點 key 重複:{k}")
        C = []
        for c in n.get("choices", []):
            o = {"t": str(c.get("text", "")).strip(), "s": c.get("style", "陪著"), "to": c.get("to", main), "g": max(-2, min(4, int(c.get("g", 1))))}
            if not o["t"]: warn.append(f"節點 {k} 有空白的選項"); continue
            if len(o["t"]) > 45: warn.append(f"選項超過 45 字:{o['t'][:16]}…")
            if o["s"] not in STYLES: warn.append(f"不認得的回應方式 {o['s']}"); o["s"] = "陪著"
            if o["to"] not in MEM: warn.append(f"選項的 to 不是成員 {o['to']}"); o["to"] = main if main in MEM else "ys"
            for f, lo, hi in (("mood", -6, 6), ("stress", -6, 6), ("heart", 0, 2)):
                if c.get(f): o[f] = max(lo, min(hi, int(c[f])))
            if o.get("heart") and band == "A": warn.append("A 段的 heart 不會生效(夥伴以上才累積心動),請拿掉")
            if c.get("set"):
                o["set"] = c["set"]
                if not FLAG_RE.match(c["set"]): warn.append(f"旗標 {c['set']} 要用成員代號(或 grp)開頭的駝峰,例如 trEarNextSong")
            if c.get("bw") in MEM and c.get("bv") and c["bw"] != o["to"]: o["bw"] = c["bw"]; o["bv"] = max(-2, min(3, int(c["bv"])))
            # 第九版:這筆記憶的感覺、重要程度、告訴了誰、細節、保密(都要配 set 才有用)
            for f in ("tone", "w", "tell", "memv", "secret"):
                if c.get(f) not in (None, "", [], {}, False) and not c.get("set"): warn.append(f"選項的 {f} 要配 set(旗標)才會記成記憶")
            if c.get("tone"):
                if c["tone"] in TONES: o["tone"] = c["tone"]
                else: warn.append(f"tone {c['tone']} 不對(溫暖、心動、好笑、心疼、驕傲)")
            if c.get("w") is not None and c.get("set"): o["w"] = max(1, min(3, int(c["w"])))
            if c.get("tell"):
                tl = c["tell"] if isinstance(c["tell"], list) else [c["tell"]]
                bad = [x for x in tl if x not in MEM]
                if bad: warn.append(f"tell 只能寫成員代號:{bad}")
                tl = [x for x in tl if x in MEM]
                if tl: o["tell"] = tl
            if c.get("memv"):
                mv = c["memv"]
                if not isinstance(mv, dict): warn.append("memv 要寫成 {\"key\": \"值\"}")
                else:
                    if len(mv) > 3: warn.append("memv 最多 3 個")
                    ok = {}
                    for k_, v_ in list(mv.items())[:3]:
                        if not MEMV_KEY.match(str(k_)): warn.append(f"memv 的 key {k_} 要用英文字母開頭")
                        elif len(str(v_)) > 12: warn.append(f"memv 的值超過 12 字:{v_}")
                        else: ok[str(k_)] = str(v_)
                    if ok: o["memv"] = ok
            if c.get("secret"):
                o["secret"] = True
                if o.get("tell"): warn.append("保密的選項不能同時 tell(保密就是不讓別人知道)"); del o["tell"]
            if c.get("next"): o["next"] = c["next"]
            r = [x for x in (conv_line(l, main, warn, cnt) for l in c.get("reply", [])) if x]
            if r: o["r"] = r
            C.append(o)
        N[k] = {"L": [x for x in (conv_line(l, main, warn, cnt) for l in n.get("lines", [])) if x], "C": C}
    if N and "start" not in N: warn.append("沒有 start 節點")
    for k, n in N.items():
        for c in n["C"]:
            if c.get("next") and c["next"] not in N: warn.append(f"節點 {k} 的選項指向不存在的 {c['next']}"); del c["next"]
        if 0 < len(n["C"]) < 2: warn.append(f"節點 {k} 只有 1 個選項(要 2~4 個,或 0 個代表結尾)")
        if len(n["C"]) > 4: warn.append(f"節點 {k} 有 {len(n['C'])} 個選項(最多 4 個)")
    seen, q = set(), ["start"]
    while q:
        k = q.pop(0)
        if k in seen or k not in N: continue
        seen.add(k); q += [c["next"] for c in N[k]["C"] if c.get("next")]
    for k in N:
        if k not in seen: warn.append(f"走不到的節點 {k}")
    ok = {k for k, n in N.items() if not n["C"] or any(not c.get("next") for c in n["C"])}; ch = True
    while ch:
        ch = False
        for k, n in N.items():
            if k not in ok and any(c.get("next") in ok for c in n["C"]): ok.add(k); ch = True
    for k in seen - ok: warn.append(f"繞不出去的節點 {k}")
    return N


def paths(N):
    """每一條路的(選擇點數, 句數)。句數含節點台詞與選了之後的反應,不含舞台指示"""
    out = []
    L = lambda a: sum(1 for x in a if x[0] != "@")
    def go(k, cp, ln, vis):
        if len(out) > 3000: return
        n = N.get(k)
        if not n or k in vis: out.append((cp, ln)); return
        ln += L(n["L"])
        if not n["C"]: out.append((cp, ln)); return
        for c in n["C"]:
            l2 = ln + L(c.get("r", []))
            if c.get("next"): go(c["next"], cp + 1, l2, vis | {k})
            else: out.append((cp + 1, l2))
    if "start" in N: go("start", 0, 0, frozenset())
    return out or [(0, 0)]


def check_range(w, what, ps, cp, ln, min_cp=None, min_ln=None):
    mx_cp, mx_ln = max(p[0] for p in ps), max(p[1] for p in ps)
    mn_cp, mn_ln = min(p[0] for p in ps), min(p[1] for p in ps)
    if not (cp[0] <= mx_cp <= cp[1]): w.append(f"{what}:最長的路有 {mx_cp} 個選擇點(要 {cp[0]}~{cp[1]})")
    if min_cp is not None and mn_cp < min_cp: w.append(f"{what}:有一條路只有 {mn_cp} 個選擇點(至少 {min_cp})")
    if mx_ln > ln[1]: w.append(f"{what}:有一條路有 {mx_ln} 句(最多 {ln[1]})")
    if mx_ln < ln[0]: w.append(f"{what}:最長的路只有 {mx_ln} 句(要 {ln[0]}~{ln[1]})")
    if min_ln is not None and mn_ln < min_ln: w.append(f"{what}:有一條路只有 {mn_ln} 句(至少 {min_ln})")


def check_dirs(w, cnt, scene_max, fx_max, what):
    if cnt["scene"] > scene_max: w.append(f"{what}的換背景、進退場最多 {scene_max} 個(現在 {cnt['scene']})")
    if cnt["fx"] > fx_max: w.append(f"{what}的演出指令最多 {fx_max} 個(現在 {cnt['fx']})")


def item(s, stamp):
    w = []; t = s.get("type"); cnt = Counter()
    if t not in TYPES: w.append(f"種類 {t} 不對")
    member = s.get("member", "")
    main = member if member in MEM else (s.get("who") or ["ys"])[0]
    stage, band, period = s.get("stage", ""), s.get("band", ""), s.get("period", "")
    if stage not in STAGES + ["", "*"]: w.append(f"關係階段 {stage} 不對")
    if period not in PERIODS + [""]: w.append(f"時期 {period} 不對")
    # 地點
    room, at = s.get("room", ""), s.get("at", "")
    is_msg = t == "night" and s.get("nk") == "msg"
    if room:
        if room not in ROOM_AT: w.append(f"房間 {room} 不對")
        else:
            if room in ROOM_LATER: w.append(f"{room} 的背景 1.1 才有,1.0 先不要寫這個地點")
            if at and at != ROOM_AT[room] and not is_msg: w.append(f"at {at} 和 room {room} 對不上(應該是 {ROOM_AT[room]})")
            at = at or ROOM_AT[room]
    if is_msg: at = "phone"
    if t == "promo" and not at: at = "out"
    if t in ("diary", "weekly") and not at: at = "dorm"
    if t in ("fan", "news") and not at: at = "phone"   # 第九版:日記、每週整理不在任何地點演   # 宣傳期劇情的地點由遊戲決定(簽售會場、廣播電台、攝影棚、待機室)
    if at not in PLACES: w.append(f"地點 {at} 不對")
    # 共同的新欄位
    if t in ("casual", "night", "act") and band not in BANDS and not (t == "act" and member == "all"): w.append("這個種類要填 band(A、B、C;全員版的活動留空)")
    if band == "*" and t in ("recall", "walkin", "diary"): band = ""   # 第十版:不限段落
    if band:
        if band not in BANDS: w.append(f"band {band} 不對")
        else:
            if stage and stage not in BANDS[band]: w.append(f"stage {stage} 不在 {band} 段裡")
            if band == "C" and period == "練習生期": w.append("C 段(戀人以上)只能在出道後")
    hour = norm_hour(s["hour"], w) if s.get("hour") else None
    sl = s.get("sl") or (slots_of(hour) if hour else [])
    if s.get("season") and s["season"] not in SEASONS: w.append(f"season {s['season']} 不對(春夏秋冬)")
    if s.get("wx") and s["wx"] not in WX: w.append(f"wx {s['wx']} 不對")
    if s.get("state") and s["state"] not in STATES: w.append(f"state {s['state']} 不對")
    for d in s.get("date") or []:
        if d and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", d): w.append(f"date 要寫成 YYYY-MM-DD:{d}")
    if s.get("req") and s["req"] not in REQ: w.append(f"出場條件 {s['req']} 不對")
    if s.get("ev") and t != "promo" and s["ev"] not in EV: w.append(f"事件 {s['ev']} 不對")
    extra = {}
    # 內容
    if t == "casual":
        if s.get("choices") or s.get("nodes"): w.append("隨口互動沒有選項,只寫 lines")
        L = [x for x in (conv_line(l, main, w, cnt) for l in s.get("lines", [])) if x]
        if any(x[0] == "@" for x in L): w.append("隨口互動不能有舞台指示"); L = [x for x in L if x[0] != "@"]
        if not 1 <= len(L) <= 3: w.append(f"隨口互動要 1~3 句(現在 {len(L)})")
        if cnt["narr"] > 1: w.append("隨口互動的旁白最多 1 句")
        if not any(x[0] == main for x in L): w.append("她至少要說 1 句")
        ca = s.get("ca")
        if ca not in CA: w.append(f"ca {ca} 不對")
        else:
            lo = rank(stage) if stage else rank(BANDS.get(band, ["戒備"])[0])
            if lo < rank(CA[ca]): w.append(f"{ca} 要{CA[ca]}以上" + ("(A 段請標 stage 信任)" if CA[ca] == "信任" and band == "A" else ""))
            if ca in ("hand", "hug"): w.append("牽手、抱一下是出道後的內容,先不用寫")
        if s.get("by") not in ("me", "her"): w.append("by 要填 me(你主動)或 her(她主動)")
        N = {"start": {"L": L, "C": []}}
        extra = {"ca": ca, "by": s.get("by")}
    elif t == "overhear":   # 2026-10-30 1.1 第 1 輪:遊戲接上了,規則跟遊戲裡的檢查一樣
        two = [x for x in dict.fromkeys(s.get("who") or (str(s.get("pair", "")).split("-") if s.get("pair") else [])) if x in MEM]
        if len(two) != 2: w.append("成員之間要寫兩位成員:who 例如 [\"he\", \"hr\"](或 pair \"he-hr\")")
        else: main = two[0]; s["who"] = two
        if band: w.append("成員之間不用 band(不分關係段落)")
        if not hour: w.append("成員之間要寫 hour(兩人那時候真的會一起在那個房間)")
        if room and room not in OVH_ROOMS: w.append(f"成員之間不能在 {room}(可以用:{'、'.join(OVH_ROOMS)})")
        H = [x for x in (conv_line(l, main, w, cnt) for l in s.get("lines", [])) if x]
        if not 4 <= sum(1 for x in H if x[0] in MEM) <= 8: w.append("旁聽的部分要 4~8 句成員台詞")
        if cnt["narr"] > 1: w.append("旁聽的部分旁白最多 1 句")
        if any(x[0] == "@" for x in H): w.append("旁聽的部分不能有舞台指示")
        if len(two) == 2 and any(x[0] in MEM and x[0] not in two for x in H): w.append("旁聽的部分只有這兩個人說話")
        N = conv_nodes(s["join"].get("nodes", []), main, w, cnt) if s.get("join") else {}
        if not N: w.append("要寫 join(代表加入之後的部分)")
        else:
            check_range(w, "加入之後", paths(N), (2, 3), (4, 16))
            for n in N.values():
                for c in n["C"]:
                    if len(two) == 2 and c.get("to") not in two: w.append(f"選項的 to 只能是 {'、'.join(two)}")
                    if c.get("heart"): w.append("成員之間不用 heart")
        extra = {"hear": H, "pair": "-".join(sorted(two)) if len(two) == 2 else s.get("pair", "")}
    elif t in ("fan", "news"):   # 第十一版:手機的粉絲站、新聞(一段文字,遊戲照公開紀錄填變數)
        txt = str(s.get("text", "")).strip(); kind = s.get("kind")
        def chkv(x):
            for v in re.findall(r"\{([^{}\s\"]{1,8})\}", x):
                if v not in PUB_VARS: w.append(f"不認得的變數 {{{v}}}(可以用:{'、'.join(PUB_VARS)})")
        if t == "fan":
            if kind not in FAN_KINDS: w.append(f"kind {kind} 不對({'、'.join(FAN_KINDS)})")
            if kind == "recap" and s.get("on") and s["on"] not in ("release", "win", "concert", "debut"): w.append("recap 的 on 只能是 release、win、concert、debut")
            if not 8 <= len(txt) <= 70: w.append(f"粉絲貼文建議 10~60 字(現在 {len(txt)} 字)")
            chkv(txt); N = {"start": {"L": [["", txt]], "C": []}}
            only = s.get("only")
            if only and (only not in MEM or kind not in ("center", "kp")): w.append("only 只能用在 center、kp,寫成員代號"); only = None
            extra = {"text": txt, "kind": kind, "on": s.get("on"), "needc": True if s.get("needc") else None, "only": only}
        else:
            head = str(s.get("head", "")).strip()
            if kind not in NEWS_KINDS: w.append(f"kind {kind} 不對({'、'.join(NEWS_KINDS)})")
            if not 8 <= len(head) <= 44: w.append(f"新聞標題建議 10~40 字(現在 {len(head)} 字)")
            if txt and not 8 <= len(txt) <= 90: w.append(f"新聞內文建議 10~80 字(現在 {len(txt)} 字)")
            chkv(head); chkv(txt); N = {"start": {"L": [["", head], ["", txt]] if txt else [["", head]], "C": []}}
            extra = {"text": txt, "head": head, "kind": kind}
        member = "all"
    elif t in ("diary", "weekly"):   # 第九版:只有一段文字
        txt = str(s.get("text", "")).strip()
        if s.get("nodes") or s.get("lines") or s.get("choices"): w.append(f"{TYPES[t]}只寫 text,沒有台詞與選項")
        if t == "diary":
            if member not in MEM: w.append("日記要寫是誰的(member)")
            need = s.get("need") or {}
            if need.get("mem") and not FLAG_RE.match(need["mem"]): w.append(f"need.mem {need['mem']} 的寫法不對")
            if not need.get("mem") and s.get("tone") not in TONES: w.append("通用日記要寫 tone(溫暖、心動、好笑、心疼、驕傲);專屬日記寫 need.mem")
            if s.get("tone") and s["tone"] not in TONES: w.append(f"tone {s['tone']} 不對")
            if band and band not in BANDS: pass
            if not 40 <= len(txt) <= 180: w.append(f"日記建議 60~140 字(現在 {len(txt)} 字)")
            N = {"start": {"L": [[member if member in MEM else "ys", txt]], "C": []}}
            extra = {"text": txt, "need": need if need else None, "tone": s.get("tone")}
        else:
            part = s.get("part")
            if part not in WEEKLY_PARTS: w.append(f"part {part} 不對(open、best、work、member、close)")
            if not 8 <= len(txt) <= 80: w.append(f"每週整理一句建議 15~60 字(現在 {len(txt)} 字)")
            member = "all"
            N = {"start": {"L": [["", txt]], "C": []}}
            extra = {"text": txt, "part": part}
        at = at or "dorm"
    else:
        nodes = s.get("nodes")
        if t == "recall" and not nodes and s.get("lines"): nodes = [{"key": "start", "lines": s["lines"], "choices": []}]
        N = conv_nodes(nodes or [], main, w, cnt, band)
        ps = paths(N)
        if t in ("long", "pairlong"):
            if max(p[0] for p in ps) < 8: w.append(f"長對話最長只有 {max(p[0] for p in ps)} 個選擇點(要 8~10 個)")
            check_dirs(w, cnt, 3, 2, "這段")
        elif t == "night":
            nk = s.get("nk")
            if nk not in NK: w.append(f"nk {nk} 不對")
            if hour and hour[0] < 23: w.append("深夜的 hour 要在 23~30 之間")
            if nk == "roof" and room != "roof": w.append("頂樓談心的 room 要寫 roof")
            if nk == "msg":
                check_range(w, "深夜訊息", ps, (1, 2), (3, 8))
                if cnt["narr"]: w.append("訊息不能有旁白")
                check_dirs(w, cnt, 0, 0, "訊息")
            else:
                check_range(w, "深夜", ps, (2, 4), (8, 16), min_cp=1)
                check_dirs(w, cnt, 2, 1, "深夜")
            extra = {"nk": nk}
        elif t == "act":
            a = s.get("act"); d = ACTS.get(a)
            if not d: w.append(f"活動代號 {a} 不對")
            else:
                who_m, gate, rooms, wins, _ = d
                if who_m and member != who_m: w.append(f"{a} 是{MN[who_m]}的專屬活動,member 要寫 {who_m}")
                if not who_m and member not in MEM + ["all"]: w.append("通用活動的 member 寫成員代號,全員版寫 all")
                if band in BANDS and rank(BANDS[band][-1]) < rank(gate): w.append(f"{a} 要{gate}以上,{band} 段不用寫")
                elif stage and rank(stage) < rank(gate): w.append(f"{a} 要{gate}以上")
                if room and room not in rooms: w.append(f"{a} 的地點是 {'、'.join(rooms)}")
                if hour and not overlap(hour, wins): w.append(f"{a} 的時間不對(可以開始的時間:{wins})")
                vmax = 4 if who_m else 2
                v = s.get("ver")
                if member != "all" and not (isinstance(v, int) and 1 <= v <= vmax): w.append(f"ver 要 1~{vmax}")
                if who_m and not any(c.get("set") for n in N.values() for c in n["C"]): w.append("專屬活動每版至少要設一個旗標 set")
            memo = str(s.get("memo", "")).strip()
            if not memo: w.append("活動要寫 memo(一句紀錄)")
            elif len(memo) > 40: w.append(f"memo 超過 40 字({len(memo)})")
            st = N.get("start", {"C": []})
            if any(not c.get("next") for c in st["C"]): w.append("活動第一個節點的選項都要接下去(活動不會一開始就結束)")
            check_range(w, "活動", ps, (3, 5), (12, 28), min_cp=2, min_ln=12)
            check_dirs(w, cnt, 3, 2, "活動")
            extra = {"act": a, "memo": memo}
        elif t == "event" and s.get("ev") in EV_CARD:
            st = N.get("start", {"L": [], "C": []})
            if len(N) > 1 or st["C"]: w.append("事件卡只有 start 一個節點,沒有選項")
            if any(not x[0] for x in st["L"]): w.append("事件卡不能有旁白")
            if not 3 <= len(st["L"]) <= 5: w.append("事件卡要 3~5 句成員台詞")
        elif t == "event" and s.get("ev") in EV_SCENE:
            check_range(w, "里程碑事件", ps, (2, 4), (8, 30), min_cp=1)
            check_dirs(w, cnt, 3, 2, "事件")
        elif t == "recall":
            need = s.get("need") or {}
            turn = s.get("turn")
            if turn and turn not in ("心動", "戀人"): w.append(f"turn {turn} 不對(心動、戀人)")
            if not any(k in need for k in ("flag", "act", "anniv", "mem")) and not turn: w.append("記得你要填 need(flag、act、anniv 或 mem),或寫 turn")
            if need.get("flag") and not FLAG_RE.match(need["flag"]): w.append(f"need.flag {need['flag']} 的寫法不對")
            if need.get("mem") and not FLAG_RE.match(need["mem"]): w.append(f"need.mem {need['mem']} 的寫法不對")
            if need.get("act") and need["act"] not in ACTS: w.append(f"need.act {need['act']} 不對")
            if need.get("anniv") == "memyear" and not need.get("mem"): w.append("memyear(滿一年)要配 need.mem")
            if s.get("heard") and not need.get("mem"): w.append("heard 要配 need.mem")
            if turn == "戀人" and period == "練習生期": w.append("戀人要出道後")
            wt = s.get("wait")
            free = need.get("anniv") in ("memyear", "bday") or (turn and not need)
            if wt is None and free: pass
            elif not (isinstance(wt, list) and len(wt) == 2 and 0 <= wt[0] <= wt[1]): w.append("wait 要寫成 [最少幾天, 最多幾天]")
            if max(p[0] for p in ps) > 3: w.append("記得你最多 3 個選擇點")
            extra = {"need": need, "wait": wt, "heard": True if s.get("heard") else None, "turn": turn}
        elif t == "walkin":   # 第九版:等你處理的狀況
            if member not in MEM: w.append("等你處理的狀況要寫主角(member,一位)")
            if not room: w.append("要寫 room(她那時候真的會在的房間)")
            if not hour: w.append("要寫 hour(照作息表)")
            hint = s.get("hint", "light")
            if hint not in HINTS: w.append(f"hint {hint} 不對(light、sound、door、none)")
            st = N.get("start", {}).get("C", [])
            if not 2 <= len(st) <= 4: w.append("start 要有 2~4 個選項")
            quiet = [c for c in st if not c.get("set") and int(c.get("g", 1)) == 0]
            if not quiet: w.append("start 要有一個「先不打擾她」的選項(不設旗標、g 寫 0)")
            for k_, n in N.items():
                for c in n["C"]:
                    if c in quiet: continue
                    if k_ == "start" and not c.get("set"): w.append(f"選項「{c['t'][:12]}」要設旗標(set),選了才會記成記憶")
                    elif c.get("set") and not c.get("tone"): w.append(f"選項「{c['t'][:12]}」要寫 tone")   # 第十版:第二層可以不設旗標;設了就要寫 tone
            tones = [c.get("tone") for c in st if c.get("tone")]
            if len(tones) != len(set(tones)): w.append("start 的選項 tone 要彼此不同")
            check_range(w, "等你處理的狀況", ps, (1, 3), (6, 20), min_cp=1)
            check_dirs(w, cnt, 2, 1, "等你處理的狀況")
            extra = {"hint": hint, "cd": int(s.get("cd", 30))}
        elif t == "promo":
            ev = s.get("ev")
            if ev not in PROMO_EV: w.append(f"宣傳期的 ev {ev} 不對(fansign、radio、magazine、variety、comfort_crack、comfort_slip)")
            if period == "練習生期": w.append("宣傳期劇情不能標練習生期")
            comfort = str(ev).startswith("comfort_")
            if comfort:
                if member not in MEM: w.append("安慰要寫是哪一位(member)")
                if s.get("who") and list(s["who"]) != [member]: w.append("安慰只有她一個人在(who 只寫她)")
                check_range(w, "安慰", ps, (1, 3), (6, 16), min_cp=1)
            else:
                if member not in MEM + ["all"]: w.append("member 寫焦點成員,全團版寫 all")
                elif member in MEM and s.get("who") and member not in s["who"]: w.append("who 要包含焦點成員")
                check_range(w, "宣傳期", ps, (2, 4), (10, 24), min_cp=1)
            check_dirs(w, cnt, 3, 2, "宣傳期")
        elif t != "event":
            check_dirs(w, cnt, 3, 2, "這段")
    if s.get("sick") not in (None, ""):   # 第七版(2026-11-03):照顧她可以只在累倒或感冒那天演
        if s["sick"] not in ("fever", "cold"): w.append("sick 只能寫 fever(累倒、微燒)或 cold(感冒)")
        elif not (t == "act" and s.get("act") == "ys_care"): w.append("sick 只用在 ys_care(照顧她)")
    who = s.get("who") or ([member] if member in MEM else MEM)
    sub = s.get("act") or s.get("ca") or s.get("nk") or s.get("ev") or ""
    code = s.get("code") or f"cl-{t}-{sub + '-' if sub else ''}{member or s.get('pair') or 'all'}-{stamp}{''.join(random.choices(string.ascii_lowercase + string.digits, k=4))}"
    it = {"code": code, "type": t, "k": TYPES.get(t, t), "member": member, "pair": s.get("pair", ""), "stage": stage, "period": period,
          "at": at or "dorm", "sl": sl, "who": who, "sc": s.get("sc", ""),
          "w": int(s.get("w", 3)), "cd": int(s.get("cd", {"casual": 3, "night": 5, "act": 10, "promo": 7, "walkin": 30}.get(t, 4))),
          "nodes": N, "status": "review", "createdAt": int(time.time() * 1000), "source": "Claude 長對話專用對話"}
    for f in ("req", "ev", "arc", "part", "parts", "room", "wx", "band", "ver", "season", "date", "state", "sick"):
        if s.get(f) not in (None, "", []): it[f] = s[f]
    if hour: it["hour"] = hour
    for k, v in extra.items():
        if v not in (None, "", [], {}): it[k] = v
    return it, list(dict.fromkeys(w))


def label(s):
    t = s.get("type")
    sub = ACTS[s["act"]][4] if t == "act" and s.get("act") in ACTS else (s.get("ca") or NK.get(s.get("nk"), "") or s.get("ev") or "")
    return "・".join(x for x in [TYPES.get(t, str(t)), sub, MN.get(s.get("member"), s.get("pair") or ""), s.get("band", ""), s.get("stage", ""), s.get("period", "")] if x)


if __name__ == "__main__":
    items = json.load(open(sys.argv[1], encoding="utf-8"))
    out, bad, stamp = [], 0, time.strftime("%y%m%d")
    for i, s in enumerate(items):
        it, w = item(s, stamp)
        out.append(it); bad += bool(w)
        print(f"{i + 1:>3}. {label(s)}:{'OK' if not w else '；'.join(w)}")
    tab = Counter()
    for it in out:
        nm = MN.get(it["member"], it["member"])
        if it["type"] == "act": tab[f"活動 {ACTS.get(it.get('act'), (0, 0, 0, 0, it.get('act')))[4]}・{nm}・{it.get('band', '')}"] += 1
        elif it["type"] == "casual": tab[f"隨口 {it.get('ca')}・{nm}・{it.get('band', '')}"] += 1
        elif it["type"] == "night": tab[f"深夜 {NK.get(it.get('nk'), '')}・{nm}・{it.get('band', '')}"] += 1
    if tab:
        print("\n數量:")
        for k, v in sorted(tab.items()): print(f"  {k}:{v}")
    json.dump(out, open(sys.argv[1].replace(".json", "_遊戲格式.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    raw = json.dumps({"app": "kpop-scripts", "ver": 3, "from": "claude-dialogue", "items": out}, ensure_ascii=False, separators=(",", ":")).encode()
    c = zlib.compressobj(9, zlib.DEFLATED, -15); z = c.compress(raw) + c.flush()
    link = GAME + "#import=z." + base64.urlsafe_b64encode(z).decode().rstrip("=")
    print(f"\n共 {len(out)} 段,有問題 {bad} 段。連結長度 {len(link)} 字元{'(太長,請分批)' if len(link) > 60000 else ''}:\n{link}")
