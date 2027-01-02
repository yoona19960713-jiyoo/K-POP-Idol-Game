import json,glob,base64,io,os
from PIL import Image
os.makedirs('/tmp/w/mk',exist_ok=True)
t=0
for f in glob.glob('/tmp/w/sp/*.json'):
    r=json.load(open(f));im=Image.open(io.BytesIO(base64.b64decode(r['mask'].split(',')[1]))).convert('L')
    o='/tmp/w/mk/'+os.path.basename(f)[:-5]+'.png';im.save(o,optimize=True);t+=os.path.getsize(o)
print(len(glob.glob('/tmp/w/mk/*')),t>>10,'KB')
