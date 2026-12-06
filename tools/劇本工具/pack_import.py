# pack_import.py:把一批造型打包成遊戲的匯入連結
import json, zlib, base64, sys
GAME="https://yoona19960713-jiyoo.github.io/K-POP-Idol-Game/"
def pack(items):
    raw=json.dumps({"app":"kpop-clothes","ver":2,"from":"claude-batch","items":items},ensure_ascii=False,separators=(",",":")).encode("utf-8")
    c=zlib.compressobj(9,zlib.DEFLATED,-15); z=c.compress(raw)+c.flush()   # deflate-raw
    b=base64.urlsafe_b64encode(z).decode().rstrip("=")
    return GAME+"#import=z."+b
items=json.load(open(sys.argv[1],encoding="utf-8"))
print(pack(items))
