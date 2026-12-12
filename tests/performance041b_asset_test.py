"""Artwork release guard. Baseline includes the explicitly approved revised Brontanas frames and corrected Gate 2 floor; unrelated hashes remain unchanged."""
from pathlib import Path
from hashlib import sha256
import json,re
root=Path(__file__).resolve().parents[1]
expected=json.loads((root/'tests/artwork041a_hashes.json').read_text())
for name,h in expected.items():
    assert sha256((root/name).read_bytes()).hexdigest()==h, name
paths={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and (p.relative_to(root).as_posix().startswith(('Companion Files/assets/','icons/')) or p.suffix.lower() in ('.png','.jpg','.jpeg','.webp','.gif','.svg','.ico','.avif'))}
assert paths<=expected.keys(), paths-expected.keys()
art=root/'Companion Files/assets'; from hashlib import sha256 as digest; h=digest()
for p in sorted(art.rglob('*')):
    if p.is_file(): h.update(p.relative_to(art).as_posix().encode()+b'\0'+digest(p.read_bytes()).digest())
assert re.search(r"ART='([^']+)'",(root/'service-worker.js').read_text())[1]=='midir-art-content-'+h.hexdigest()[:16]
print(f'PASS {len(expected)} unchanged asset/icon-code SHA-256 checks and matching artwork cache identity')
