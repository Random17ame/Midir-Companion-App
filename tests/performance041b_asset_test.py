"""Artwork release guard. Baseline includes the explicitly approved revised Brontanas frames and corrected Gate 2 floor; unrelated hashes remain unchanged."""
from pathlib import Path
from hashlib import sha256
import json,re,base64
root=Path(__file__).resolve().parents[1]
expected=json.loads((root/'tests/artwork041a_hashes.json').read_text())
pack=json.JSONDecoder().raw_decode((root/'Companion Files/gear-item-icons.js').read_text().split('window.MIDIR_GEAR_SHARE_ICONS=',1)[1])[0]
for name,h in expected.items():
    path=root/name
    if name.startswith('Companion Files/assets/equipment/') and name.endswith('.png'):
        assert not path.exists(), name
        b=base64.b64decode(pack[name.removeprefix('Companion Files/')].split(',')[1],validate=True)
    else: b=path.read_bytes()
    assert sha256(b).hexdigest()==h, name
paths={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and (p.relative_to(root).as_posix().startswith(('Companion Files/assets/','icons/')) or p.suffix.lower() in ('.png','.jpg','.jpeg','.webp','.gif','.svg','.ico','.avif'))}
assert paths<=expected.keys(), paths-expected.keys()
art=root/'Companion Files/assets'; from hashlib import sha256 as digest; h=digest()
for p in sorted(art.rglob('*')):
    if p.is_file(): h.update(p.relative_to(art).as_posix().encode()+b'\0'+digest(p.read_bytes()).digest())
assert re.search(r"ART='([^']+)'",(root/'service-worker.js').read_text())[1]=='midir-art-content-'+h.hexdigest()[:16]
print(f'PASS {len(expected)} unchanged asset/icon-code SHA-256 checks and matching artwork cache identity')
