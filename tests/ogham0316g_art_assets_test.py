"""Check all active rune artwork, transparency, centering and offline cache coverage."""
from pathlib import Path
from PIL import Image
import json,re
BASE=Path(__file__).resolve().parents[1]
art=BASE/'Companion Files/assets/ogham/game-reference'
files=sorted(art.glob('*.png'))
assert len(files)==26
assert set((art.parent).rglob('*.png'))==set(files),"Retired or duplicate Rune art must not ship"
assert not (art.parent/'provisional').exists()
js=(BASE/'Companion Files/ogham-runes.js').read_text()
keys=re.search(r'const GAME_PLATES=\{(.*?)\};',js,re.S)[1]
assert set(re.findall(r":'([^']+)'",keys))=={p.stem for p in files}
assert 'PROVISIONAL_PLATES' not in js
core=json.loads(re.search(r'const CORE=(\[.*?\]);',(BASE/'service-worker.js').read_text())[1])
assert len(core)==len(set(core)) and all((BASE/p).exists() for p in core)
assert not any('/ogham/provisional/' in p for p in core)
for p in files:
 im=Image.open(p);assert im.mode=='RGBA' and im.size==(80,80),p
 x,y,X,Y=im.getchannel('A').point(lambda a:255 if a>64 else 0).getbbox()
 assert 68<=max(X-x,Y-y)<=72 and abs(x+X-80)<=2 and abs(y+Y-80)<=2,(p,(x,y,X,Y))
 assert './'+p.relative_to(BASE).as_posix() in core,p
print(f'PASS all 26 mapped and centered rune assets, {len(core)} offline resource paths')
