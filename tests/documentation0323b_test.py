"""Living-document contract; run from any working directory. Historical notes are not rewritten."""
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit
import json, hashlib

root = Path(__file__).resolve().parents[1]
doc = root / 'Midir-Companion-Documentation'
read = lambda p: p.read_text(encoding='utf-8')
version = re.match(r'# Arcana Companion (\d+\.\d+\.\d+[a-z]?)\n', read(root/'README.md'))[1]
guides = sorted((doc/'features').glob('*.md'))
assert [int(p.name[:2]) for p in guides] == list(range(1,25))
for p in guides:
    s = read(p)
    assert len(re.findall(r'^# ', s, re.M)) == 1, p
    assert s.count(f'**Applies to:** Arcana Companion {version}.') == 1, p
    assert s.count('**Applies to:**') == s.count('**Scope:**') == 1, p
    assert not re.search(r'^#{1,3} .*\b0\.3\.\d+[a-z]?\b', s, re.M), p
    assert s.count('## Source references\n') == 1, p
    refs = s.split('## Source references\n')[1]
    lines = [x for x in refs.splitlines() if x.strip()]
    assert all(re.match(r'^\d+\. ', x) for x in lines), p
    assert [int(x.split('.')[0]) for x in lines] == list(range(1,len(lines)+1)), p
    assert lines, p
    assert '\n\n## Source references\n\n' in s, p
    assert not re.search(r'\n[^\n]+\n#{1,3} ', s), p  # heading separated from preceding prose
feature_map = read(doc/'CURRENT-FEATURES.md')
rows = re.findall(r'^\|.*\|$', feature_map, re.M)
assert len(rows) == 26
assert '\n'.join(rows) in feature_map, 'feature map must be one uninterrupted table'
assert [re.search(r'\(features/([^)]*)\)', row)[1] for row in rows[2:]] == [p.name for p in guides]
index = read(doc/'README.md')
releases = sorted(doc.glob('RELEASE-*.md'))
for p in releases:
    assert f']({p.name})' in index, p
for name in ('README.md','CURRENT-FEATURES.md','COMPANION-REFERENCE.md','DESIGN-AND-TESTING-PRINCIPLES.md','FEATURE-LOG-INDEX.md','ROTATION-SKILL-RULES-INVENTORY.md','VERIFICATION.md','CHANGELOG.md'):
    assert version in read(doc/name).splitlines()[0] or version in '\n'.join(read(doc/name).splitlines()[:6]), name
assert (doc/f'RELEASE-{version.upper()}.md').is_file()
assert re.search(rf'^## {re.escape(version)} —',read(doc/'CHANGELOG.md'),re.M)
assert re.search(rf'^## {re.escape(version)} —',read(doc/'VERIFICATION.md'),re.M)
for p in [root/'README.md',root/'Companion Files/README.md']:
    s=read(p); assert version in s.splitlines()[0], p
    assert not re.search(r'^#{2,3} (?:Release )?0\.3\.',s,re.M),p
# Check local inline Markdown links across shipped documents, not external sites or private input file names.
links=0; docs=sorted(root.rglob('*.md'))
for p in docs:
    for m in re.finditer(r'\]\(([^)\n]+)\)',read(p)):
        dest=m[1].strip('<>'); u=urlsplit(dest)
        if u.scheme or u.netloc or not u.path: continue
        target=(p.parent/unquote(u.path)).resolve()
        assert target.is_relative_to(root) and target.exists(), (p.relative_to(root),dest)
        links+=1
for name in ('Midir Companion.html','index.html','Companion Files/i18n.js','service-worker.js'):
    assert version in read(root/name),name
assert re.search(r"ACH_PROJECTION_RULES='0\.4\.93[hi]'", read(root/'Companion Files/app.js')), "unchanged projection rules retain the prior cache version"
sw=read(root/'service-worker.js');core=json.loads(re.search(r'const CORE=(\[.*?\]);',sw)[1]);
for path in core: assert (root/path).exists(),path
cache_version=version.removeprefix('0.').replace('.','')
assert re.search(rf"midir-shell-{cache_version}-",sw)
art=root/'Companion Files/assets';h=hashlib.sha256()
for p in sorted(art.rglob('*')):
    if p.is_file():h.update(p.relative_to(art).as_posix().encode()+b'\0'+hashlib.sha256(p.read_bytes()).digest())
assert f"midir-art-content-{h.hexdigest()[:16]}" in sw
print(f'PASS: {len(guides)} current guides, {len(releases)} release records, {links} local links across {len(docs)} Markdown files, {len(core)} offline core paths; current version {version}.')
