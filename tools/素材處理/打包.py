# 打包(2026-10-30):中文檔名一定要用這支(Python zipfile 會標 UTF-8 旗標)。
# 不要用 zip 指令:沙盒沒有設定 locale,zip 指令不會標 UTF-8,使用者那邊中文資料夾會變亂碼、看起來是空的。
# 用法:python3 打包.py 輸出.zip 基準資料夾 清單檔(每行一個相對路徑;資料夾會整個放進去)
import zipfile, os, sys
def pack(out, base, items):
    n = 0
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for it in items:
            p = os.path.join(base, it)
            if os.path.isdir(p):
                for r, d, fs in os.walk(p):
                    d.sort()
                    for f in sorted(fs):
                        fp = os.path.join(r, f); z.write(fp, os.path.relpath(fp, base)); n += 1
            else:
                z.write(p, it); n += 1
    with zipfile.ZipFile(out) as z:   # 檢查:每個中文檔名都有 UTF-8 旗標、可以讀
        bad = [i.filename for i in z.infolist() if any(ord(c) > 127 for c in i.filename) and not i.flag_bits & 0x800]
        assert not bad and z.testzip() is None, bad
    return n
if __name__ == '__main__':
    out, base, lst = sys.argv[1:4]
    items = [l.strip() for l in open(lst, encoding='utf-8') if l.strip()]
    print(out, pack(out, base, items), '個檔')
