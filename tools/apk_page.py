#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""在網頁版的舊安裝檔網址(…/KPOP-Game.apk)放一頁,自動轉到 Releases 下載。
用法:python3 tools/apk_page.py www(要先寫好 www/version.json;打包 APK 之後才跑,這頁不進安裝檔)"""
import html, json, os, sys

www = sys.argv[1]
v = json.load(open(os.path.join(www, "version.json"), encoding="utf-8"))
url = v["apk"]
assert url.startswith("https://github.com/") and url.endswith("/KPOP-Game.apk"), url
d = os.path.join(www, "KPOP-Game.apk"); os.makedirs(d, exist_ok=True)
u, n = html.escape(url), html.escape(v["version"])
open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(f"""<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url={u}">
<title>下載新版</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:20px;text-align:center;padding:24px;box-sizing:border-box;background:#17131f;color:#fff;font:18px/1.6 sans-serif">
<div>正在下載 {n} 的安裝檔。<br>下載完點開安裝,進度會保留。</div>
<a href="{u}" style="padding:14px 24px;border-radius:14px;background:#ff7fae;color:#2a0f1c;font-weight:700;text-decoration:none">沒有開始下載請按這裡</a>
""")
print("舊下載網址會轉到", url)
