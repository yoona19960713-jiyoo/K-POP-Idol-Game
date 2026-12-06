# src:index.html 的建置來源

www/index.html 的 `<style>` 和 `<body>` 是從這個資料夾組出來的。**改畫面的樣式或版面時,改這裡,再重建 index.html**,不要直接改 index.html 的樣式(下次重建會被蓋掉)。

```
python src/build_index.py www/index.html
```

- 28 個 .css:依 build_index.py 裡 ORDER 的順序接起來,放進 `<style>`。新的樣式表要加進 ORDER。
- body.html:放進 `<body>` 到 `<script src="version.js">` 之前。
- `<script src=…>` 的清單不在這裡,直接改 www/index.html(在 version.js 之後)。

2026-11-30(第十個大腦)從交接包的「建置來源」搬進儲存庫,之後交接包不用再帶這一份。
