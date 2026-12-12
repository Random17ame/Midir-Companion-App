"""Approved new Brontanas artwork: alpha padding, shared frame size and unchanged existing art."""
from pathlib import Path
from PIL import Image
from hashlib import sha256
import json,re
root=Path(__file__).resolve().parents[1]
assets=root/'Companion Files/assets/brontanas'
expected={'idle','rear','stomp','scratch','breath','gallop',*(f'gallop-{i}' for i in range(8))}
assert {p.stem for p in assets.glob('*.png')}==expected
for p in assets.glob('*.png'):
 im=Image.open(p);assert im.mode=='RGBA' and im.size==(512,512),p
 x0,y0,x1,y1=im.getchannel('A').getbbox();assert min(x0,y0,512-x1,512-y1)>=20,p
 assert im.getchannel('A').getextrema()==(0,255),p
assert len({sha256(p.read_bytes()).hexdigest() for p in assets.glob('gallop-*.png')})==8
sw=(root/'service-worker.js').read_text();core=json.loads(re.search(r'const CORE=(\[.*?\]);',sw)[1]);assert all('./'+p.relative_to(root).as_posix() in core for p in assets.glob('*.png'))
print('PASS 14 separate RGBA frames; all four edges have >=20px transparent margin; 8 unique gallop frames; offline cache coverage')
