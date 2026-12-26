# tools:大腦用的工具

2026-11-30(第十個大腦)從交接包搬進儲存庫,之後換大腦直接從 GitHub 抓,不用再帶這些。**金鑰、密碼、交接文件不放這裡**(儲存庫是公開的)。

| 資料夾 | 內容 |
| --- | --- |
| bundle.mjs | GitHub Actions 打包時壓縮程式(build.yml 用) |
| tests/ | 測試與模擬(下面) |
| 素材處理/ | 立繪、背景、CG、字型、表情、眨眼、去背、放大、動態 CG 提示詞、自動逐句對拍(WhisperX)、背景音樂作曲(FluidR3 音色庫,MIT 授權)等處理腳本 |
| 劇本工具/ | 內容包的打包與匯入腳本、寫對話用的人物與寫作設定(寫作設定.js)、遊戲格式的示範檔(真正的內容庫在雲端,不在這裡) |

## tests

自動檢查是 `tests/ci_smoke.py`(在儲存庫最上層的 tests/,GitHub 每次上傳都會跑)。這裡是其他的:

| 檔案 | 做什麼 |
| --- | --- |
| check_fix_20261130.py | 第二十四包的修正檢查(月評、結算成長、連勝紀錄、大賞連霸、一鍵效能自測、一鍵匯出、打歌服立繪、漢江按鈕) |
| check_fix_20261125.py | 第二十三包的修正檢查(`python check_fix_20261125.py www tests/ci_smoke.py`) |
| balance.mjs | 多年模擬:一位次數、粉絲、頒獎(`node balance.mjs new 3 500`) |
| lint_library.py | 內容庫檢查:簡體字、口頭禪、照抄設定集、標點(用「一鍵匯出給大腦」的 內容庫.json) |
| check_choreo.py | 編舞 JSON 檢查 |
| fps_test.py、perf_boot.py、perf_screens.py、perf_long_session.py、boot_audit.py | 效能(電腦上 CPU 降速 4 倍;實機看「一鍵效能自測」) |
| usage_watch.py | 流暢度與用量的定期檢查:素材大小、開機、看過很多套衣服後的記憶體、玩好幾年的存檔大小(`python tools/tests/usage_watch.py www`) |
| check_mobile.py | A55 長台詞、長選項、名牌與臉、返回鍵 |
| check_export.py、check_mv_pack.py | 造型清單匯出、MV 素材包 |
| check_mv.py、check_concert.py、chart_test.py | MV、演唱會、榜單 |
| r60_sandbox.py | 試玩存檔(正式存檔與雲端不動) |
| r62_promosim.py、sim.py、sim_year.py | 整年、宣傳期的長時間模擬 |
| check_sync.py、r1_sync.py | 雲端同步(假的 Firestore);基本的部分已併進 ci_smoke 的「雲端同步」 |
| audit.js | 版面檢查(文字或按鈕跑出畫面) |
| 封存_舊測試_20261130.zip | 以前各包的一次性測試 171 支,要查舊的再解開 |

很多舊腳本裡寫死了大腦工作環境的路徑(/home/claude/…),用之前先看最上面幾行。
