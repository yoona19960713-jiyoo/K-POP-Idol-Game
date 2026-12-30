# lint_library.py 第一版(2026-11-25,⑦ 長對話 第一輪健檢)
# 用遊戲「製作者模式 → 內容庫 → 匯出全部片段」的 JSON 做一致性檢查。只讀、不改任何東西。
# 用法:
#   python3 lint_library.py 內容庫匯出.json [--flags 旗標表_⑦.json] [--rename 舊旗標校對_第二版.xlsx] [--setting 共用設定集_完美女團.md] [--codes]
#   --codes 會把每一項的 code 全部列出(預設每項只列前 8 個)
# 需要:Python 3.9 以上。--rename 要 openpyxl;有裝 opencc(pip install opencc)會多做一項「簡體字」檢查,沒裝就用內建字表。
import json, re, sys, datetime
from collections import Counter, defaultdict

ARGS = sys.argv[1:]
def opt(name):
    return ARGS[ARGS.index(name) + 1] if name in ARGS and ARGS.index(name) + 1 < len(ARGS) else None
LIB = ARGS[0] if ARGS and not ARGS[0].startswith("--") else None
if not LIB:
    print(__doc__ or "用法:python3 lint_library.py 內容庫匯出.json [--flags ...] [--rename ...] [--setting ...]"); sys.exit(1)
SHOW_ALL = "--codes" in ARGS
ITEMS = json.load(open(LIB, encoding="utf-8"))["items"]
MEM = ["ys", "tr", "hy", "he", "hr"]
MN = {"ys": "藝瑟", "tr": "泰梨", "hy": "日和", "he": "夏恩", "hr": "河嵐"}
NORM = str.maketrans({"，": ",", "！": "!", "？": "?", "（": "(", "）": ")", "～": "~", "：": ":", "；": ";"})
FLAG_RE = re.compile(r"^(ys|tr|hy|he|hr|grp)[A-Z][A-Za-z0-9]{1,30}$")
CODE = {i["code"]: i for i in ITEMS}
OUT = []
def say(s=""): OUT.append(s)
def codes(lst, n=8):
    lst = list(lst)
    return "、".join(lst if SHOW_ALL else lst[:n]) + ("" if SHOW_ALL or len(lst) <= n else f" …(共 {len(lst)})")

# ---------- 來源 ----------
def group(it):
    c = it["code"]
    if it.get("source"):
        if re.match(r"^(wk|dy|wy|fn|nw)-", c): return "⑦擬真"
        if c.startswith("rc-"):
            d = datetime.datetime.fromtimestamp(it.get("createdAt", 0) / 1000)
            return "⑦擬真" if (d.year, d.month, d.day) >= (2026, 11, 9) else "⑦其他"
        return "⑦其他"
    return "Gemini" if "params" in it else "其他"
GROUPS = ["Gemini", "⑦其他", "⑦擬真"]

def texts(it):
    """(欄位, 說話者, 文字);日記、粉絲站、新聞的 text/head 已經在 nodes 裡,不重複算"""
    has_nodes = isinstance(it.get("nodes"), dict) and len(it["nodes"]) > 0
    for f in ("sc", "text", "head"):
        if f in ("text", "head") and has_nodes: continue
        v = it.get(f)
        if isinstance(v, str) and v.strip(): yield (f, "narr" if f != "text" else it.get("member", ""), v)
    for l in it.get("hear") or []:
        if isinstance(l, list) and len(l) >= 2 and l[0] != "@": yield ("hear", l[0] or "narr", l[1])
    def walk(N, pre):
        for n in (N or {}).values():
            for l in n.get("L", []) or []:
                if isinstance(l, list) and len(l) >= 2 and l[0] != "@": yield (pre + "L", l[0] or "narr", l[1])
            for c in n.get("C", []) or []:
                if c.get("t"): yield (pre + "C", "me", c["t"])
                for l in c.get("r", []) or []:
                    if isinstance(l, list) and len(l) >= 2 and l[0] != "@": yield (pre + "R", l[0] or "narr", l[1])
    if isinstance(it.get("nodes"), dict): yield from walk(it["nodes"], "")
    if isinstance(it.get("join"), dict): yield from walk(it["join"].get("nodes"), "join")
LINES = [(group(it), it["code"], it["type"], it.get("member"), w, who, t.translate(NORM)) for it in ITEMS for w, who, t in texts(it)]

say(f"# 內容庫健檢({LIB},{len(ITEMS)} 則)")
g = Counter(group(i) for i in ITEMS)
say("來源:" + "、".join(f"{k} {v} 則" for k, v in g.most_common()) + f";台詞與旁白 {len(LINES)} 行")

# ---------- 1. 旗標 ----------
say("\n## 1. 旗標")
SET = defaultdict(list)
for it in ITEMS:
    for part in (it.get("nodes"), (it.get("join") or {}).get("nodes")):
        for n in (part or {}).values():
            for c in n.get("C", []) or []:
                if c.get("set"): SET[c["set"]].append((it["code"], group(it), c))
REN = {}
if opt("--rename"):
    import openpyxl
    ws = openpyxl.load_workbook(opt("--rename"), read_only=True)["旗標表"]
    rows = list(ws.iter_rows(values_only=True))[1:]
    REN = {r[0]: r[1] for r in rows if r[1]}
    OLDW = {(r[1] or r[0]): r[7] for r in rows}
else:
    OLDW = {}
def eff(f): return REN.get(f, f)
EFF = defaultdict(list)
for f, v in SET.items(): EFF[eff(f)] += v
NEED = defaultdict(list)
for it in ITEMS:
    nd = it.get("need") or {}
    for k in ("flag", "mem"):
        if nd.get(k): NEED[nd[k]].append(it)
miss = {f: v for f, v in NEED.items() if f not in EFF}
say(f"- 內容設的旗標 {len(EFF)} 個(⑦ {sum(1 for v in EFF.values() if any(x[1].startswith('⑦') for x in v))});被 need 用到 {len(NEED)} 個")
say(f"- need 指向不存在的旗標:{len(miss)}" + (" → " + codes(f'{f}({", ".join(i["code"] for i in v)})' for f, v in miss.items()) if miss else ""))
renamed = [f for f in NEED if f in REN.values()]
if renamed: say(f"- need 用的是改名後的新名字(要靠遊戲的改名對照):{len(renamed)} 個 → {codes(renamed)}")
multi = [f for f, v in EFF.items() if NEED.get(f) and len({x[0] for x in v}) > 1]
say(f"- 有後續、卻被兩則以上的片段設的旗標(回想可能接錯劇情):{len(multi)}" + (" → " + codes(multi) if multi else ""))
mine = {f: v for f, v in EFF.items() if any(x[1].startswith("⑦") for x in v)}
if opt("--flags"):
    FT = {x["flag"] for x in json.load(open(opt("--flags"), encoding="utf-8"))["flags"]}
    out = sorted(f for f in mine if f not in FT)
    say(f"- ⑦ 設的旗標不在旗標表裡:{len(out)} 個(多半是 1.0 第一批專屬活動與 2016 的長對話)→ {codes(out)}")
    out_nf = [f for f in out if not NEED.get(f)]
    say(f"  其中還沒有任何後續的:{len(out_nf)} 個 → {codes(out_nf)}")
    nf = sorted(f for f in FT if not NEED.get(f))
    say(f"- 旗標表裡還沒有任何後續的:{len(nf)} 個 → {codes(nf)}")
def w_of(f):
    ws = [x[2].get("w") for x in EFF[f] if x[2].get("w")]
    if ws: return max(ws)
    if OLDW.get(f): return OLDW[f]   # A 表(遊戲照表套用)優先
    if any(x[2].get("heart") for x in EFF[f]): return 2
    return 1
dy_need = {i["need"]["mem"] for i in ITEMS if i["type"] == "diary" and (i.get("need") or {}).get("mem")}
w2_nodiary = sorted(f for f in mine if w_of(f) >= 2 and f not in dy_need)
say(f"- ⑦ 的 w2 以上旗標沒有專屬日記:{len(w2_nodiary)} → {codes(w2_nodiary)}")
w1_dy = sorted(f for f in dy_need if f in EFF and w_of(f) < 2)
if w1_dy: say(f"- 有專屬日記、但旗標只有 w1(日記不會觸發):{codes(w1_dy)}")
notag = [f for f, v in EFF.items() if not FLAG_RE.match(f) and f not in REN]
if notag: say(f"- 名稱不合規則、也沒有新名字的旗標(不能當 need.mem):{len(notag)} → {codes(sorted(notag))}")
# tell / heard / secret
tells, secrets = {}, set()
for f, v in EFF.items():
    for x in v:
        if x[2].get("tell"): tells[f] = x[2]["tell"]
        if x[2].get("secret"): secrets.add(f)
prob = []
for f, its in NEED.items():
    if f not in EFF: continue
    src = CODE[EFF[f][0][0]]; present = set(src.get("who") or [src.get("member")])
    for it in its:
        m, nd = it["member"], it.get("need") or {}
        told = m in (tells.get(f) or [])
        if nd.get("mem"):
            if it.get("heard") and not told: prob.append(f"{it['code']}:heard 但沒有被告訴")
            if not it.get("heard") and m not in present and not told: prob.append(f"{it['code']}:她不在場也沒被告訴(不會演)")
        if f in secrets and m != src.get("member"): prob.append(f"{it['code']}:用到別人保密的 {f}")
for f, ms in tells.items():
    for m in ms:
        if not any(i.get("heard") and i["member"] == m for i in NEED.get(f, [])): prob.append(f"{f}:告訴了{MN.get(m, m)},但沒有她的 heard 回想")
say(f"- tell {len(tells)} 個、secret {len(secrets)} 個;規則問題 {len(prob)}" + (" → " + codes(prob) if prob else ""))
tone_miss = [f for f, v in EFF.items() if not any(x[2].get("tone") for x in v) and f not in OLDW and f not in REN]
if opt("--rename"): say(f"- 沒有 tone/w 的旗標(不在 A 表、選項也沒寫):{len(tone_miss)}")

# ---------- 2. 記得你、日記、變數 ----------
say("\n## 2. 記得你、日記、變數")
def paths(N):
    out = []
    def go(k, cp, ln, vis):
        n = N.get(k)
        if not n or k in vis or len(out) > 2000: out.append((cp, ln)); return
        ln += sum(1 for x in n["L"] if x[0] != "@")
        if not n["C"]: out.append((cp, ln)); return
        for c in n["C"]:
            l2 = ln + sum(1 for x in c.get("r", []) if x[0] != "@")
            if c.get("next"): go(c["next"], cp + 1, l2, vis | {k})
            else: out.append((cp + 1, l2))
    go("start", 0, 0, frozenset())
    return out or [(0, 0)]
rp = defaultdict(list)
for it in ITEMS:
    if it["type"] != "recall": continue
    ps = paths(it["nodes"]); st = it["nodes"].get("start", {}).get("L", [])
    first = next((l for l in st if l[0] != "@"), None)
    if not first or first[0] != it["member"]: rp["第一句不是她"].append(it["code"])
    if max(p[1] for p in ps) > 9 or min(p[1] for p in ps) < 5: rp["句數不在 5~9"].append(it["code"])
    if max(p[0] for p in ps) > 3: rp["選擇點超過 3"].append(it["code"])
    if not it.get("sc"): rp["沒有 sc"].append(it["code"])
say("- 記得你:" + ("全部合格" if not rp else ";".join(f"{k} {len(v)}({codes(v, 5)})" for k, v in rp.items())))
ago = [i["code"] for i in ITEMS if i["type"] not in ("recall",) and any("{mem.ago}" in t for _, _, t in texts(i))]
say(f"- {{mem.ago}} 用在記得你以外:{codes(ago) if ago else '無'}(格式 9.5 允許每週整理 best 用)")
gen2 = [i["code"] for i in ITEMS if i["type"] == "diary" and not (i.get("need") or {}).get("mem") and len(re.findall(r"\{mem\.(room|slot)\}", i.get("text", ""))) > 1]
say(f"- 通用日記同時用兩個 {{mem.room}}/{{mem.slot}}:{codes(gen2) if gen2 else '無'}")
roomtime = [i["code"] for i in ITEMS if any(re.search(r"(?<!在)\{mem\.room\}的時候", t) for _, _, t in texts(i))]
say(f"- 「{{mem.room}}的時候」(舊存檔填成「那裡的時候」不通順):{len(roomtime)} → {codes(roomtime)}")
D = [i for i in ITEMS if i["type"] == "diary"]
if D:
    raw = [len(i.get("text", "")) for i in D]
    shown = lambda t: len(t.replace("{mem.room}", "練習室").replace("{mem.slot}", "深夜"))
    short = [i["code"] for i in D if shown(i.get("text", "")) < 60]
    sent = [len([p for p in re.split(r"[。!?！？]+", i.get("text", "").replace("……", "")) if p.strip()]) for i in D]
    raw.sort(); sent.sort()
    say(f"- 日記 {len(D)} 篇:字數 {raw[0]}~{raw[-1]}(中位數 {raw[len(raw)//2]});變數換成實際文字後不到 60 字 {len(short)} 篇;句數中位數 {sent[len(sent)//2]}(格式寫 2~4 句)")

# ---------- 3. 作息 ----------
say("\n## 3. 房間與時間(作息)")
def sched(it):
    r, h = it.get("room"), it.get("hour"); out = []
    if not r or not h or it["type"] == "act": return out   # 活動是代表邀的,不照作息
    a, b = h
    if r == "studio" and b > 23: out.append("錄音室 23 點關")
    if r == "vocal" and b > 23: out.append("聲樂室晚上就關")
    if r in ("styling", "photo") and b > 23: out.append("造型室、攝影棚深夜關")
    for x in it.get("who") or [it.get("member")]:
        if x == "tr" and r not in ("bed_tr", "roof") and a < 23 and b > 22: out.append(f"泰梨 22~23 點在自己房間(寫了 {r})")
        if x == "tr" and r == "store" and b > 22: out.append("平日深夜泰梨不會在便利商店")
        if x == "hr" and r == "vocal" and b > 19: out.append("河嵐晚上在錄音室,不在聲樂室")
        if x == "ys" and r == "roof" and a < 23: out.append("藝瑟只在深夜頂樓事件上頂樓")
    return out
sp = defaultdict(list)
for it in ITEMS:
    if sched(it): sp[(group(it), it["type"])].append(it["code"])
say("- " + ("全部合格" if not sp else ";".join(f"{k[0]} {k[1]} {len(v)}({codes(v, 4)})" for k, v in sorted(sp.items()))))

# 場景寫的時間和排的時段(2026-12-30,第三份外部評語):sl 0 清晨 1 上午 2 下午 3 晚上 4 深夜(23 點後);晚上那格寫「深夜」算合理
WHEN = [("深夜|半夜|凌晨|午夜", {3, 4}), ("清晨|早晨|早上|上午", {0, 1}), ("中午|正午|午後|下午", {1, 2}), ("傍晚|晚上|夜晚", {3, 4})]
say("\n### 場景寫的時間和排的時段對不上(沒寫 hour 的)")
for pat, ok in WHEN:
    bad = []
    for it in ITEMS:
        sc = it.get("sc") or ""; k = re.search(pat, sc[:24])
        if k and it.get("sl") and not it.get("hour") and set(it["sl"]) - ok and not (pat.startswith("中午") and k.group() == "中午" and set(it["sl"]) <= {1, 2}): bad.append(it["code"])
    say(f"- 寫「{pat.split('|')[0]}」類:{len(bad)}" + (f"({codes(bad, 30)})" if bad else ""))
# 旁白後面黏著別的字:台詞沒分開,或 Gemini 留下的英文碎片(id、use、not_used),玩家會直接看到
glue = []
for it in ITEMS:
    for n in (it.get("nodes") or {}).values():
        for l in n.get("L") or []:
            m = re.match(r"^\s*[((][^()()]*[))]\s*([^\s((].*)$", str(l[1])) if l[0] == "" else None
            if m: glue.append(f"{it['code']}「{m.group(1)[:12]}」")
say(f"- 旁白後面黏著別的字:{len(glue)}" + (f"({codes(glue, 30)})" if glue else ""))

# ---------- 4. 宣傳期 ----------
P = [i for i in ITEMS if i["type"] == "promo"]
if P:
    say("\n## 4. 宣傳期劇情")
    EVS = ["fansign", "radio", "magazine", "variety", "comfort_crack", "comfort_slip"]
    t = Counter((i.get("ev"), i["member"]) for i in P)
    say("| ev | " + " | ".join(MN.get(m, "全團") for m in MEM + ["all"]) + " | 合計 |")
    say("| --- |" + " --- |" * 7)
    for e in EVS: say(f"| {e} | " + " | ".join(str(t.get((e, m), 0)) for m in MEM + ["all"]) + f" | {sum(t.get((e, m), 0) for m in MEM + ['all'])} |")
    say("- 段落:" + "、".join(f"{k or '不分'} {v}" for k, v in Counter(i.get("band") for i in P).most_common()))
    KW = ["一公分", "最後一擊", "兩圈", "killing", "KEY POINT", "Chase"]
    tied = [i["code"] for i in P if not i.get("date") and any(k in t_ for _, _, t_ in texts(i) for k in KW)]
    say(f"- 提到〈Chase〉編舞卻沒有 date(之後回歸也會演):{codes(tied) if tied else '無'}")

# ---------- 5. 常用句 ----------
say("\n## 5. 常用句與套話")
SIG = {"ys": ["我是隊長嘛", "慢慢來,我在", "我沒事啦"], "tr": ["……嗯。", "知道了", "算了,我來", "Not bad"],
       "hy": ["大丈夫", "好喜歡", "這句韓語"], "he": ["先吃飯再說", "臉又不能吃", "好像在家裡一樣"], "hr": ["交給我", "三碗飯", "咻"]}
spk = defaultdict(lambda: defaultdict(set)); hit = defaultdict(lambda: defaultdict(set))
for gp, code, typ, m, w, who, t in LINES:
    if who in SIG:
        spk[who][gp].add(code)
        for p in SIG[who]:
            if p in t: hit[(who, p)][gp].add(code)
say("出現在她有說話的片段裡的比例(Gemini / ⑦其他 / ⑦擬真):")
for m, ps in SIG.items():
    say(f"- {MN[m]}:" + ";".join(f"「{p}」" + " / ".join(f"{100 * len(hit[(m, p)][gp]) / max(1, len(spk[m][gp])):.0f}%" for gp in GROUPS) for p in ps))
BAN = ["心裡暖暖的", "謝謝你一直陪著我", "其實我想說的是", "你讓我覺得很溫暖", "有你真好", "我會一直陪在你身邊"]
bh = [(p, c) for gp, c, *_, t in LINES for p in BAN if p in t]
say(f"- 禁用套話:{len(bh)} 處" + (" → " + codes(f"{c}「{p}」" for p, c in bh) if bh else ""))
if opt("--setting"):
    s = open(opt("--setting"), encoding="utf-8").read()
    sec = s[s.find("## 2. 五位成員"):s.find("### 家人與老家")]
    samples = {q.translate(NORM) for q in re.findall(r"「([^「」]{8,})」", sec)}
    cp = defaultdict(set)
    for gp, code, *_, t in LINES:
        if any(q in t for q in samples): cp[gp].add(code)
    say("- 整句照抄共用設定集第 2 節句庫的片段:" + "、".join(f"{gp} {len(cp[gp])}" for gp in GROUPS) + f"(⑦擬真:{codes(sorted(cp['⑦擬真']), 20)})")
dup = defaultdict(set)
for gp, code, typ, m, w, who, t in LINES:
    k = re.sub(r"\s+", "", t)
    if len(k) >= 8 and who != "me": dup[k].add(code)
top = sorted(((len(v), k) for k, v in dup.items() if len(v) >= 4), reverse=True)[:10]
say("- 一模一樣、出現在 4 則以上的句子:" + ";".join(f"{k[:24]}({n})" for n, k in top))
D_end = defaultdict(Counter)
for i in D:
    parts = [p for p in re.split(r"(?<=[。!?])", i.get("text", "").translate(NORM)) if p.strip()]
    if parts: D_end[i["member"]][parts[-1].strip("…")] += 1
say("- 日記重複的結尾(3 次以上):" + ";".join(f"{MN[m]} " + "、".join(f"{k}×{v}" for k, v in c.most_common() if v >= 3) for m, c in D_end.items() if any(v >= 3 for v in c.values())))

# ---------- 6. 繁體與台灣用語 ----------
say("\n## 6. 繁體與台灣用語")
SIMP = set("着麽裏这会时来后说习练顺两办见额没给脸翘装编温刚够诶词闻围结传剥个点气盘们为对还过让发开关问现样经头长门车东间觉边认话爱听写买卖乐图画")
# 給遊戲「收下 Gemini 片段前」用的安全字表:只換這些(不要用 OpenCC 整段轉換,實測會把「不准」改成「不準」、「只有」改成「隻有」)
SAFE_FIX = {"着": "著", "麽": "麼", "裏": "裡", "这": "這", "会": "會", "时": "時", "来": "來", "说": "說", "习": "習", "练": "練",
            "顺": "順", "两": "兩", "办": "辦", "见": "見", "额": "額", "没": "沒", "给": "給", "脸": "臉", "翘": "翹", "装": "裝",
            "编": "編", "温": "溫", "刚": "剛", "够": "夠", "诶": "欸", "词": "詞", "闻": "聞", "围": "圍", "结": "結", "传": "傳",
            "剥": "剝", "个": "個", "点": "點", "气": "氣", "盘": "盤"}
SAFE_PAIR = {"什么": "什麼", "怎么": "怎麼", "这么": "這麼", "那么": "那麼", "多么": "多麼", "手里": "手裡", "嘴里": "嘴裡", "眼里": "眼裡", "心里": "心裡", "退后": "退後", "以后": "以後", "然后": "然後"}
# 日文句子(含假名)不要套,例如「歌声」「本当」「脚の」
JA = re.compile(r"[぀-ヿ]")
sh = defaultdict(set)
for gp, code, *_, t in LINES:
    f = {ch for ch in t if ch in SIMP} | ({"么"} if re.search(r"[什怎那這多]么", t) else set())
    if f and not JA.search(t): sh[gp].add(code)
say("- 有簡體字的片段:" + "、".join(f"{gp} {len(sh[gp])}" for gp in GROUPS) + (f"(⑦:{codes(sorted(sh['⑦其他'] | sh['⑦擬真']))})" if sh["⑦其他"] or sh["⑦擬真"] else ""))
TW = {"嗓子": "喉嚨", "空調": "冷氣", "外賣": "外送", "夜宵": "宵夜", "挺好": "蠻好", "來著": "(刪)", "晚上好": "晚安", "一會兒": "一下", "屏幕": "螢幕", "程序": "程式", "靠譜": "可靠", "唄": "啦", "咋": "怎麼", "倆": "兩個", "回頭見": "待會見", "項目": "專案", "反饋": "回饋"}
th = Counter(); tg = defaultdict(Counter)
for gp, code, typ, m, w, who, t in LINES:
    for k in TW:
        if k in t and (k != "一會兒" or who in MEM): th[k] += 1; tg[k][gp] += 1   # 旁白的「過了一會兒」不算
say("- 大陸用語(建議改成):" + "、".join(f"{k}→{TW[k]} {v}" + ("(⑦ " + str(tg[k]['⑦其他'] + tg[k]['⑦擬真']) + ")" if tg[k]['⑦其他'] + tg[k]['⑦擬真'] else "") for k, v in th.most_common()))
pun = Counter()
for it in ITEMS:
    for _, _, t in texts(it):
        pun[(group(it), "全形")] += t.count("，"); pun[(group(it), "半形")] += t.count(",")
say("- 逗號:" + "、".join(f"{gp} 全形 {pun[(gp, '全形')]} / 半形 {pun[(gp, '半形')]}" for gp in GROUPS))

# ---------- 7. 家人與世界設定 ----------
say("\n## 7. 家人與世界設定")
def who_of(code, who):
    return who if who in MEM else CODE[code].get("member")
fam = [("hr", "外婆"), ("hr", "外公"), ("hr", "阿嬤"), ("hy", "奶奶"), ("hy", "祖母"), ("he", "阿嬤"), ("he", "奶奶"), ("ys", "媽媽"), ("ys", "爸爸"), ("ys", "奶奶")]
for m, w in fam:
    c = [code for gp, code, typ, mm, ww, who, t in LINES if w in t and who_of(code, who) == m]
    if c: say(f"- {MN[m]}「{w}」{len(c)} 行 → {codes(sorted(set(c)))}")
bd = [code for gp, code, *_, t in LINES if "黑鑽" in t]
say(f"- 「黑鑽」{len(bd)} 行(共用設定集:CARAT NOIR 的中文名;專用說明的公司表也有「黑鑽」)→ {codes(sorted(set(bd)))}")
early = [i["code"] for i in ITEMS if i.get("period") in ("練習生期", "") and not i.get("date") and any(("CARAT" in t or "黑鑽" in t) for _, _, t in texts(i))]
say(f"- 練習生期、沒有 date 卻提到 CARAT NOIR/黑鑽(8 月出道前也會演):{len(early)}")
pr = [code for gp, code, *_, t in LINES if "PRISM" in t]
say(f"- PRISM 9:{len(pr)} 行")
for k in ["兩年前在前公司", "上個月楓葉", "楓葉娛樂時期", "彩排前三天就解散", "以前那個團"]:
    c = [code for gp, code, *_, t in LINES if k in t]
    if c: say(f"- 藝瑟背景可能矛盾「{k}」:{codes(sorted(set(c)))}")
aw = [code for gp, code, *_, t in LINES if "新人獎" in t and CODE[code].get("period") == "練習生期"]
if aw: say(f"- 練習生期提到年底新人獎(新人獎是出道那一年,2017 年底):{len(set(aw))} 則")

# ---------- 8. 粉絲站與新聞 ----------
F = [i for i in ITEMS if i["type"] in ("fan", "news")]
if F:
    say("\n## 8. 粉絲站與新聞")
    fan = [i for i in F if i["type"] == "fan"]
    u = [i for i in fan if "{粉絲名}" in i.get("text", "")]
    bad = [i["code"] for i in u if i.get("kind") == "debut" or (i.get("kind") == "recap" and i.get("on") == "debut")]
    say(f"- 用 {{粉絲名}}:{len(u)}/{len(fan)}({100 * len(u) / max(1, len(fan)):.0f}%);出道與出道回顧用了:{codes(bad) if bad else '無'}")
    W = ["名次", "排名", "銷量", "萬張", "初動", "CARAT", "黑鑽", "TWINKLE", "RADIANT", "PRISM", "宿舍", "代表", "月評", "練習生"]
    b2 = [f"{i['code']}「{w}」" for i in F for w in W if any(w in t for _, _, t in texts(i))]
    say(f"- 排名銷量、其他團、私下的事:{codes(b2) if b2 else '無'}")
    role = {"tr": "主舞", "he": "主舞", "ys": "主舞", "hr": "主舞"}
    rb = [i["code"] for i in fan if i.get("only") in role and role[i["only"]] in i.get("text", "")]
    if rb: say(f"- 專屬句寫錯成員的位置(只有日和是主舞):{codes(rb)}")

print("\n".join(OUT))
