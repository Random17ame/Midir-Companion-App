"""Full injected application with real Chromium Worker (Blob bootstrap) and mocked database.
The adapter replaces only hosted URL detection and importScripts loading; deployment remains untested."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files';soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser');scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
worker=(base/'combat-worker.js').read_text().replace("importScripts('skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js');",'\n'.join((base/f).read_text() for f in ['skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js']))
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);pg=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg.set_default_timeout(10000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text());pg.evaluate('''code=>{const r={id:'r',name:'Test recording',sessionStart:1700000000,provenance:'companion-v1',duration:60,archived:false,players:[{name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99887',name:'Fireball'}],conditions:[],deathTimes:[],damageEvents:[]}],targets:[{entityId:'boss',raceId:7603,firstSeen:0,lastSeen:60,conditions:[]}],encounters:[{label:'Midir the Beloved',start:0,end:60,entityIds:['boss'],phases:[{raceId:7603}]}],damageHitSchemaVersion:1,damageHitEvents:Array.from({length:60},(_,i)=>({playerId:'p',targetId:'boss',skillId:'99887',relativeMs:i*1000,damage:2000000,critical:false})),skillUseEvents:[],skillObservations:[{}]};window.testReport=r;const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:true},characterName:'Tester',arcana:'dd',reports:[{id:'r',name:r.name,sessionStart:r.sessionStart,archived:false}]})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});const Native=window.Worker,url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));window.workerJobs=0;window.workerClosed=0;window.Worker=class{constructor(){workerJobs++;this.worker=new Native(url);this.worker.onmessage=e=>this.onmessage?.(e);this.worker.onerror=e=>this.onerror?.(e);this.worker.onmessageerror=e=>this.onmessageerror?.(e);}postMessage(m){this.worker.postMessage(m)}terminate(){workerClosed++;this.worker.terminate()}};}''',worker)
 for script in scripts:
  source=(base/script).read_text()
  if script=='combat-worker-client.js':source=source.replace('document.currentScript?.src',"'https://example.invalid/Companion%20Files/combat-worker-client.js'").replace("&&/^https?:/.test(location.protocol)",'')
  if script=='app.js':
   a=source.index('async function reportDbReadBatch(entries){');z=source.index('async function reportDbRemove',a);source=source[:a]+"async function reportDbReadBatch(entries){return entries.map(()=>structuredClone(window.testReport));}\n"+source[z:]
   # No native DB in this fixture; archive and repair paths are separately covered.
   a=source.index('async function archiveCompactAll(){')+len('async function archiveCompactAll(){');source=source[:a]+'return;'+source[a:]
  pg.add_script_tag(content=source)
 pg.locator('[data-act="achievement-book-open"]').wait_for();assert pg.evaluate('workerJobs===1&&workerClosed===1'),pg.evaluate('[workerJobs,workerClosed]');assert not errors,errors
 pg.locator('nav [data-page="rotation"]').click();pg.locator('[data-act="hub:highlights"]').click();pg.locator('.rh-results').first.wait_for();assert pg.evaluate('workerJobs===2&&workerClosed===2');assert pg.locator('.rh-metric').count()>0;assert not errors,errors
 print('PASS full injected mobile Vault and Rotation Highlights with actual Chromium Blob worker, cold award evaluation and worker shutdown',flush=True);b.close()
