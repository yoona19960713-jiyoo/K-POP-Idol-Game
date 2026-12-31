# 完美女團(K-POP Idol Game)

遊戲本體(網頁版 + Android APK,橫向)。原本的四支工具(衣帽間工坊、歌曲企劃室、打歌準備室、劇本工坊)都已搬進遊戲:

- 造型室(公司 1F):衣櫃、髮型・髮色;設計工作室(製作中心 2F)打開製作工具時有設計工作台(OpenAI 生圖)、成員底模與姿勢底模
- 企劃室(2F)、錄音室(3F):歌曲企劃、逐句分配、回歸日
- 待機室(電視台):宣傳期打歌;其他時間是練習模式
- 選單:聲音、對話、存檔備份、匯入劇情更新;連點版本號 7 下打開「製作工具」(審稿、內容庫、試玩存檔、生圖設定、效能自測),平常不顯示
- 手機:訊息、群組、行程、STARLOG、相簿(戀愛紀念 CG)

程式在 www/:index.html(畫面與樣式;樣式與 body 由 src/ 重建,見 src/README.md)、game.js(核心)與各模組。

- 網頁版:推送到 main 後,由 GitHub Actions 發布到 GitHub Pages
- 安裝版:同一次流程打包 APK(KPOP-Game.apk),放在 Releases(網頁版的舊下載網址會自動轉過去)
- 簽章:KEYSTORE_B64_V2(簽章檔)與 KEYSTORE_PASSWORD_V2(它的密碼)兩個 Secret;密碼不寫在程式裡。打包時會核對憑證指紋,和之前的版本不同就不發布
- 雲端同步:Firebase(Email 登入),資料在 users/{uid}/

其他資料夾:src/(index.html 的建置來源)、tests/(GitHub 自動檢查 ci_smoke.py)、tools/(大腦用的測試、模擬、素材處理與劇本工具,見 tools/README.md)。
