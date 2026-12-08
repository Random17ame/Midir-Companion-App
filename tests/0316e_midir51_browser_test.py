"""Companion 0.3.16e: production importer/viewer in offline Chromium with a storage test double. Real navigation is blocked in the test environment."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import sys, tempfile, zipfile, json, hashlib, re
root=Path(__file__).resolve().parents[1]
fixture_temp=tempfile.TemporaryDirectory();fixtures=Path(fixture_temp.name)
with zipfile.ZipFile(root/'tests/fixtures/Midir-51-Companion-Fixtures.zip') as z:z.extractall(fixtures)
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser');scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
app=(root/'Companion Files/app.js').read_text(); needle='const reportStorageReady=reportStorageInitialize().finally(()=>render());'; assert needle in app
mock='''const __stores={details:new Map(),reports:new Map(),cold:new Map()};
openVaultDb=async()=>({close(){},transaction(names,mode){const tx={oncomplete:null,onerror:null,onabort:null,objectStore(name){const map=__stores[name];return {put(v,k){map.set(k,structuredClone(v))},delete(k){map.delete(k)},get(k){const req={result:map.get(k)};queueMicrotask(()=>req.onsuccess?.());return req},count(){const req={result:map.size};queueMicrotask(()=>req.onsuccess?.());return req}}}};setTimeout(()=>tx.oncomplete?.(),0);return tx}});
'''
app=app.replace(needle,mock+needle)
needle='companionApplyAppearance();\nrender();\n\n})();'; assert needle in app
app=app.replace(needle,'''window.__bundleAudit={ready:reportStorageReady,readHtml,open: viewReportInline,records:()=>state.reports,archive:archiveToggle,run:filesSelectedVault,stores:__stores,action,save,hydrate:reportStorageInitialize,profile:()=>state,render,parseReport,briSurvivalEvidence,vaultEventsForImport,bundleScopeCovers,chosenPlayer,reloadIndex:async()=>{const saved=JSON.parse(localStorage.getItem(storeKey));state.reports=saved.reports;state.reportStorage=saved.reportStorage;await reportStorageInitialize()}};\n'''+needle)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 def boot(width=1200):
  pg=b.new_page(viewport={'width':width,'height':900},is_mobile=width<600,has_touch=width<600,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36' if width<600 else None);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('dialog',lambda d:d.accept());pg.set_content(str(soup));pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text());pg.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>{if(window.__failNextProfileSave&&k==='midir-companion-01'){window.__failNextProfileSave=false;throw Error('simulated quota failure')}m.set(k,String(v))},removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i]||null,get length(){return m.size}}});}""")
  for src in scripts:pg.add_script_tag(content=app if src=='app.js' else (root/'Companion Files'/src).read_text())
  pg.evaluate('()=>__bundleAudit.ready');pg.context.set_offline(True);pg.evaluate('()=>{__bundleAudit.profile().settings.secretSauce=true;__bundleAudit.render()}');return pg,errors
 pg,errors=boot();print('loaded',errors,flush=True)
 def imp(pg,name,counts=None):
  # Actual chooser dispatch; wait for summary after progress. Read each file via real browser File API.
  pg.evaluate("document.querySelector('#notice').textContent=''")
  pg.locator('#reports-picker').set_input_files(str(fixtures/name));pg.wait_for_function("document.querySelector('#notice')?.textContent.includes('rejected') && !document.querySelector('#notice')?.textContent.match(/\\.zip: \\d+\\//)",timeout=120000);note=pg.locator('#notice').inner_text();print(name,note,pg.evaluate('__bundleAudit.records().length'),flush=True)
  if counts: assert note.startswith(counts),(note,counts)

 for width in (1200,390,320):
  pg.close();pg,errors=boot(width)
  pg.evaluate("__bundleAudit.profile().characterName='example damage player'")
  imp(pg,'private-split.html','1 imported');r=pg.evaluate('__bundleAudit.records()[0]');rid=r['id'];assert len(r['players'])==2 and r['playerScope']=='selected';assert len(r['bundleIdentity']['scope']['playerIds'])==2
  assert pg.evaluate('__bundleAudit.chosenPlayer(__bundleAudit.records()[0]).name')=='Example Damage Player'
  assert pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==(fixtures/'private-split.html').read_text()
  imp(pg,'private-split.zip','1 imported · 1 duplicates');assert pg.evaluate('__bundleAudit.records().length')==2
  imp(pg,'private-all.html','0 imported · 0 duplicates · 0 revisions · 1 scope variants');assert pg.evaluate('(id)=>__bundleAudit.records().find(r=>r.id===id).players.length',rid)==3
  assert pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==(fixtures/'private-all.html').read_text()
  imp(pg,'private-split.html','0 imported · 1 duplicates');assert pg.evaluate('(id)=>__bundleAudit.records().find(r=>r.id===id).playerScope',rid)=='all'
  imp(pg,'standard.zip');imp(pg,'one-player.zip');assert pg.evaluate('(id)=>__bundleAudit.records().find(r=>r.id===id).players.length',rid)==3
  pg.evaluate('(id)=>__bundleAudit.open(id)',rid);fr=pg.frame_locator('.vault-report-frame' if width==1200 else '.midir-report-reader-frame');fr.locator('#chart').wait_for();assert 'Example Damage Player' not in fr.locator('body').inner_text();assert 'Alchemic Sharpshooter' in fr.locator('body').inner_text()
  pg.evaluate("""()=>{const A=MIDIR_ANALYSIS,r={playerScope:'selected',players:[{entityId:'a',name:'A'},{entityId:'b',name:'B'}],targets:[{entityId:'t',conditions:[{conditionId:1164,start:2,end:8},{conditionId:1165,start:3,end:8,attackerId:'a'},{conditionId:426,start:4,end:8,attackerId:'excluded'}]}],damageHitSchemaVersion:1,damageHitEvents:[{playerId:'a',skillId:'24201',relativeMs:2000},{playerId:'a',skillId:'27010',relativeMs:4000}]},a={start:0,end:10,targetIds:['t']};let d=A.debuffs(r,a);if(d.applied.length!==3||d.players.get('a').credits.length!==1||d.players.get('a').credits[0].method!=='recorded-attacker')throw Error('partial debuff');r.playerScope='all';d=A.debuffs(r,a);if(d.players.get('a').credits.length!==2)throw Error('full debuff');}""")
  # Positive evidence of two teammates exhausting revives remains sufficient even in a subset.
  pg.evaluate("""()=>{const a=__bundleAudit,old=a.profile().reports,source=a.records().find(r=>r.playerScope==='all'),r=structuredClone(source);r.id='synthetic-survival';r.players=[{name:'Example Damage Player',entityId:'a',arcana:'Alchemic Sharpshooter',deathTimes:[],skills:[],damageEvents:[]},{name:'B',entityId:'b',arcana:'Alchemic Sharpshooter',deathTimes:[2,4],skills:[],damageEvents:[]},{name:'C',entityId:'c',arcana:'Dark Diviner',deathTimes:[3,5],skills:[],damageEvents:[]}];r.encounters=[{id:'gate',label:'Bri Leith Gate 2',entityIds:['boss'],start:0,end:10,completion:'observed-zero-hp',phases:[{raceId:7602}]}];r.targets=[{entityId:'boss',raceId:7602,conditions:[],hp:[]}];r.damageHitEvents=[];r.skillUseEvents=[];r.skillObservations=[];r.playerScope='selected';r.bundleIdentity=null;a.profile().reports=[r];try{let e=a.vaultEventsForImport(r).map(x=>x.type);if(!e.includes('against-all-odds')||!e.includes('first-deathless')||e.includes('sole-survivor')||e.includes('last-one-standing'))throw Error('partial survival: '+e);r.playerScope='all';e=a.vaultEventsForImport(r).map(x=>x.type);if(!['against-all-odds','sole-survivor','last-one-standing','first-deathless'].every(x=>e.includes(x)))throw Error('full survival: '+e);}finally{a.profile().reports=old}}""")
  pg.evaluate("""()=>{const B=MIDIR_BUNDLE,s={playerId:null,targetId:null,targetEntityIds:[]};for(const v of [[],['a'],['a','a'],['a',2]]){let threw=false;try{B.scope({...s,playerIds:v})}catch{threw=true}if(!threw)throw Error('bad selected scope accepted')}const a={scope:B.scope({...s,playerIds:['b','a']})},b={scope:B.scope({...s,playerId:'a'})},c={scope:B.scope({...s,playerIds:['b','c']})};if(!__bundleAudit.bundleScopeCovers(a,b)||__bundleAudit.bundleScopeCovers(a,c)||__bundleAudit.bundleScopeCovers(a,{scope:s}))throw Error('scope coverage')}""")
  assert not errors,errors
  print('PASS Midir 51 split/full, privacy, tracking, debuff evidence',width,flush=True)
 pg.close();pg,errors=boot();imp(pg,'private-split.html');pg.evaluate("""()=>{const r=__bundleAudit.records()[0];delete r.playerScope;delete r.bundleIdentity.scope.playerIds;r.bundleIdentity.scopeKey=JSON.stringify(r.bundleIdentity.scope);__bundleAudit.stores.details.set(r.id,structuredClone(r));__bundleAudit.save()}""");pg.evaluate('()=>__bundleAudit.reloadIndex()');assert pg.evaluate('__bundleAudit.records()[0].playerScope')=='selected';imp(pg,'private-all.html','0 imported · 0 duplicates · 0 revisions · 1 scope variants');assert pg.evaluate('__bundleAudit.records()[0].players.length')==3
 print('PASS historical scope repair',flush=True);b.close()
