"""Check shipped pre-encoded icon data against the canonical atlas, not filenames alone."""
import base64, hashlib, io, json
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
base=root/'Companion Files'
def payload(name):
    s=(base/name).read_text()
    return json.loads(s[s.index('={')+1:s.rindex('}')+1])
a=payload('icon-atlas-data.js'); p=payload('icon-packed-data.js')
assert set(a['entries'])==set(p) and len(p)==1086
for key,(w,h,data) in p.items():
    assert [w,h]==a['entries'][key][-2:],key
    with Image.open(io.BytesIO(base64.b64decode(data,validate=True))) as im:
        assert im.format=='PNG' and im.size==(w,h) and im.mode=='RGBA',key
        assert hashlib.sha256(im.tobytes()).hexdigest()==a['rgbaSHA256'][key],key
assert a['entries']['assets/icons/skills/moving-performance-user.png']==[4,504,4,42,42]
assert a['rgbaSHA256']['assets/icons/skills/moving-performance-user.png']=='69f61872596f2b23d895f6410fae2b6cf5bbae13f31265bdeab04923db1bb5f4'
for f in ['Midir Companion.html','service-worker.js']:
    s=(root/f).read_text()
    assert 'icon-packed-data.js' in s and 'icon-packed.js' in s
    assert 'icon-atlas-data.js' not in s and 'icon-atlas-zlib.js' not in s and 'icon-atlas.js' not in s
print('PASS 1086 shipped PNGs: native dimensions, canonical RGBA SHA256, identical logical key set, runtime and cache wiring')
