import importlib.util, io, json, tempfile
from pathlib import Path
from urllib.parse import parse_qs,urlparse

root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('release_history',root/'tools/github-release-history.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
body='## Changes\r\n- Café ✨\n- <exact> **wording**'
def row(i,**kw):
    return dict(id=i,tag_name=f'v0.4.{i}',name=f'Release {i}',body=body,published_at=f'2027-01-{(i%28)+1:02d}T12:00:00Z',draft=False,prerelease=False)|kw
pages=[[row(n) for n in range(100)], [row(100,tag_name='v0.4.93m'),row(101,draft=True),row(102,prerelease=True),row(103,published_at=None)]]
calls=[]
def open_fixture(req,timeout):
    page=int(parse_qs(urlparse(req.full_url).query)['page'][0]);calls.append(page)
    assert req.get_header('Authorization')=='Bearer test-only'
    return io.BytesIO(json.dumps(pages[page-1]).encode())
records=m.records_from_pages(m.github_pages('owner/repo','test-only',open_fixture))
assert calls==[1,2] and len(records)==102
assert all(x['body']==body for x in records)
assert any(x['prerelease'] for x in records)
assert not any(x['tag'] in ('v0.4.101','v0.4.103') for x in records)
assert [r['date'] for r in records]==sorted((r['date'] for r in records),reverse=True)
data=m.snapshot(records,'v0.4.93m')
with tempfile.TemporaryDirectory() as d:
    p=Path(d)/'release-history.js';m.write_snapshot(p,data)
    s=p.read_text();assert 'test-only' not in s
    assert json.loads(s.split('window.ARCANA_RELEASE_HISTORY=',1)[1].strip().removesuffix(';'))==data
try:m.snapshot(records,'0.4.999')
except ValueError:pass
else:raise AssertionError('Missing production tag accepted')
workflow=(root/'.github/workflows/deploy-pages.yml').read_text()
assert 'github-release-history.py' in workflow and 'GH_TOKEN: ${{ github.token }}' in workflow
assert workflow.index('tools/build-pages.py')<workflow.index('tools/github-release-history.py')
print('Patch Notes build: full pagination, exact descriptions, production release verification passed')
