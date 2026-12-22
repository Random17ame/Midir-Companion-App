"""Build a clean, static Pages deployment; never publish repository files wholesale."""
from pathlib import Path
import argparse, json, re, shutil
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('output',type=Path);p.add_argument('--host',default='');p.add_argument('--release',default='');args=p.parse_args()
out=args.output.resolve()
if out==root or out in root.parents or out.exists():raise SystemExit('Choose a new empty output directory (will not overwrite existing files).')
version=re.search(r'Offline Companion (\d+\.\d+\.\d+[a-z]?)',(root/'index.html').read_text())[1]
if args.release and args.release.removeprefix('v')!=version:raise SystemExit('Published tag does not match app version: '+version)
if args.host:
 u=urlsplit(args.host)
 if u.scheme!='https' or not u.hostname or u.username or u.password or u.query or u.fragment or not args.host.endswith('/') or any(c.isspace() for c in args.host):raise SystemExit('Host must be a trusted HTTPS launch directory ending in /')
core=json.loads(re.search(r'const CORE=(\[.*?\]);',(root/'service-worker.js').read_text())[1]);paths={Path(x) for x in core if x!='./'}
# The registration endpoint must be published even though a worker does not cache itself.
paths.add(Path('service-worker.js'))
# The release probe is deliberately network-only, not a service-worker CORE asset.
release=json.loads((root/'arcana-release.json').read_text())
if release != {'schema':1,'version':version}:raise SystemExit('Release probe does not match app version')
paths.add(Path('arcana-release.json'))
# Include all runtime artwork, including assets cached only after first visit.
paths.update(p.relative_to(root) for p in (root/'Companion Files/assets').rglob('*') if p.is_file() and p.suffix.lower() in {'.png','.jpg','.jpeg','.gif','.webp','.svg'})
# Preserve the upstream codec notice even though the retired atlas is not used by the live app.
paths.add(Path('Companion Files/icon-atlas-zlib-LICENSE.txt'))
for rel in sorted(paths):
 src=root/rel
 if not src.is_file() or src.is_symlink() or not src.resolve().is_relative_to(root):raise SystemExit('Missing or invalid runtime asset: '+str(rel))
 if src.stat().st_size>25*1024*1024:raise SystemExit('Pages individual asset limit: '+str(rel))
 dest=out/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dest)
(out/'Companion Files/host-config.js').write_text('window.ARCANA_HOST_URL = '+json.dumps(args.host)+';\nwindow.ARCANA_EVENTS_GATEWAY = '+json.dumps(bool(args.host))+';\nwindow.ARCANA_WEEKLY_URL = "";\n')
# Development QA triggers are not part of the public runtime; keep the API shape for app compatibility.
(out/'Companion Files/runtime-profile.js').write_text('window.MIDIR_RUNTIME_SCOPE=Object.freeze({active:false,matches:()=>false,enter(){},leave(){}});\n')
(out/'404.html').write_text('<!doctype html><meta charset="utf-8"><title>Arcana Companion</title><a href="/">Arcana Companion</a>\n')
(out/'_headers').write_text('/service-worker.js\n  Cache-Control: no-cache\n/arcana-release.json\n  Cache-Control: no-store, max-age=0, must-revalidate\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/Companion%20Files/host-config.js\n  Cache-Control: no-cache\n/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n')
(out/'_routes.json').write_text(json.dumps({'version':1,'include':['/api/events','/api/events/*'],'exclude':[]})+'\n')
files=[x for x in out.rglob('*') if x.is_file()]
if len(files)>20000:raise SystemExit('Pages file count exceeded')
for x in files:
 if x.suffix in {'.js','.html','.webmanifest','.css'}:
  # Block the former installation account, even in comments or configuration.
  if 'random17ame' in x.read_text(errors='replace').lower():raise SystemExit('Old account reference: '+str(x))
print(f'Arcana Companion {version}: {len(files)} public files, {sum(x.stat().st_size for x in files):,} bytes')
