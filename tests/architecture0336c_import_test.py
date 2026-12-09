"""Companion 0.3.13: production importer/viewer in offline Chromium with a storage test double. Real navigation is blocked in the test environment."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import sys, tempfile, zipfile, json, hashlib, re
root=Path(__file__).resolve().parents[1]
fixture_temp=tempfile.TemporaryDirectory();fixtures=Path(fixture_temp.name)
with zipfile.ZipFile(root/'tests/fixtures/Midir-49.a-Companion-Fixtures.zip') as z:z.extractall(fixtures)
with zipfile.ZipFile(fixtures/'single.zip') as z:
 manifest=json.loads(z.read('manifest.json'));original=z.read(manifest['sessions'][0]['path']).decode()
for name in ('revision','bad-hash','no-hash','bad-schema','bad-id','unsafe','bad-payload'):
 m=json.loads(json.dumps(manifest));e=m['sessions'][0];html=original
 if name=='revision':
  html=html.replace('"exporterVersion":"49.a"','"exporterVersion":"49.b"',1);m['exporterVersion']='49.b';raw=re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',html,re.S).group(1);e['payloadSha256']=hashlib.sha256(raw.encode()).hexdigest();e['fileSha256']=hashlib.sha256(html.encode()).hexdigest();assert html!=original
 elif name=='bad-hash':e['fileSha256']='0'*64
 elif name=='bad-payload':e['payloadSha256']='0'*64
 elif name=='no-hash':del e['fileSha256'];del e['payloadSha256']
 elif name=='bad-schema':m['schemaVersion']=2
 elif name=='bad-id':e['id']='recording-'+'f'*32
 elif name=='unsafe':e['path']='../test.html'
 with zipfile.ZipFile(fixtures/(name+'.zip'),'w',zipfile.ZIP_DEFLATED) as out:out.writestr('manifest.json',json.dumps(m));out.writestr(e['path'],html)
# Keep the original fixture bytes unchanged; this malicious file is a separate security test.
(fixtures/'malicious.html').write_text(original.replace('<head>','<head><img src="https://example.invalid/pixel"><script src="https://example.invalid/remote.js"></script>',1).replace('</body>','<script>try{parent.localStorage.setItem("testEscape","yes")}catch{};fetch("https://example.invalid/fetch").catch(()=>{});setTimeout(()=>location.href="https://example.invalid/navigation",500)</script></body>'))

soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser');scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
app=(root/'Companion Files/app.js').read_text(); needle='const reportStorageReady=reportStorageInitialize().then('; assert needle in app
mock='''const __stores={details:new Map(),reports:new Map(),cold:new Map()};
openVaultDb=async()=>({close(){},transaction(names,mode){const tx={oncomplete:null,onerror:null,onabort:null,objectStore(name){const map=__stores[name];return {put(v,k){map.set(k,structuredClone(v))},delete(k){map.delete(k)},get(k){const req={result:map.get(k)};queueMicrotask(()=>req.onsuccess?.());return req},count(){const req={result:map.size};queueMicrotask(()=>req.onsuccess?.());return req}}}};setTimeout(()=>tx.oncomplete?.(),0);return tx}});
'''
app=app.replace(needle,mock+needle)
needle='companionApplyAppearance();\nrender();\n\n})();'; assert needle in app
app=app.replace(needle,'''window.__bundleAudit={ready:reportStorageReady,readHtml,open: viewReportInline,records:()=>state.reports,archive:archiveToggle,run:filesSelectedVault,stores:__stores,deferred:()=>reportDetailsDeferred,action,save,hydrate:reportStorageInitialize,profile:()=>state,render,parseReport,reloadIndex:async()=>{const saved=JSON.parse(localStorage.getItem(storeKey));state.reports=saved.reports;state.reportStorage=saved.reportStorage;await reportStorageInitialize()}};\n'''+needle)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 def boot(width=1200):
  pg=b.new_page(viewport={'width':width,'height':900},is_mobile=width<600,has_touch=width<600,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36' if width<600 else None);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('dialog',lambda d:d.accept());pg.set_content(str(soup));pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text());pg.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>{if(window.__failNextProfileSave&&k==='midir-companion-01'){window.__failNextProfileSave=false;throw Error('simulated quota failure')}m.set(k,String(v))},removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i]||null,get length(){return m.size}}});}""")
  for src in scripts:pg.add_script_tag(content=app if src=='app.js' else (root/'Companion Files'/src).read_text())
  pg.evaluate('()=>__bundleAudit.ready');pg.context.set_offline(True);pg.evaluate('()=>{__bundleAudit.profile().settings.secretSauce=true;__bundleAudit.profile().page="settings";__bundleAudit.render()}');return pg,errors
 pg,errors=boot();print('loaded',errors,flush=True)
 import base64
 def imp(name):
  payload=base64.b64encode((fixtures/name).read_bytes()).decode()
  return pg.evaluate("""([name,raw])=>__bundleAudit.run([new File([Uint8Array.from(atob(raw),x=>x.charCodeAt(0))],name)])""",[name,payload])
 c=imp('single.zip');assert c['imported']==1 and c['rejected']==0,c
 assert pg.evaluate('__bundleAudit.deferred()&&__bundleAudit.records().length===1&&!__bundleAudit.records()[0].players&&__bundleAudit.stores.details.size===1')
 c=imp('individual.html');assert c['duplicate']==1 and c['rejected']==0,c
 c=imp('revision.zip');assert c['revised']==1 and c['rejected']==0,c
 assert pg.evaluate('__bundleAudit.deferred()&&__bundleAudit.records().length===1&&[...__bundleAudit.stores.details.values()][0].bundleHistory.length===2')
 c=imp('overlap-a.zip');assert c['imported']==1 and c['rejected']==0,c
 before=pg.evaluate('__bundleAudit.records().length');pg.evaluate('window.__failNextProfileSave=true');c=imp('overlap-b.zip');assert c['rejected']>=1,c
 assert pg.evaluate('__bundleAudit.records().length')==before
 assert pg.evaluate('__bundleAudit.stores.details.size')==before
 assert pg.evaluate('__bundleAudit.stores.reports.size')==before
 assert not errors,errors
 print('PASS indexed import commit, original/ZIP duplicate, revision history, overlap and rollback (injected storage double)');b.close()
