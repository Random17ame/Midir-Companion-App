"""Injected Chromium mobile app, native Blob Worker, mocked persistent storage.
No native-origin navigation, physical-device or deployed PWA certification."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files';soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser');scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
worker=(base/'combat-worker.js').read_text().replace("importScripts('skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js');",'\n'.join((base/f).read_text() for f in ['skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js']))
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);pg=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg.set_default_timeout(15000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text())
 pg.evaluate('''code=>{const records=Array.from({length:7},(_,j)=>({id:'r'+j,name:'Synthetic '+j,sessionStart:1700000000+j*120,duration:60,bundleFileHash:'fixture-'+j,archived:false,players:[{name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99887',name:'Fireball'}],conditions:[],deathTimes:[],damageEvents:[]}],targets:[],encounters:[{label:'Boss',start:0,end:60,entityIds:['boss']}],damageHitSchemaVersion:1,damageHitEvents:Array.from({length:50-j*5},(_,i)=>({playerId:'p',targetId:'boss',skillId:'99887',relativeMs:i*1000,damage:1000000+j*1000,critical:false})),skillUseEvents:[],skillObservations:[]}));window.records=records;window.detailReads=0;window.summaryWrites=0;window.groupMessages=0;window.boundedStarts=0;window.fullStarts=0;window.summaries=new Map();const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:true,lightweightStartup:true},characterName:'Tester',arcana:'dd',reports:records.map(({id,name,sessionStart,duration,bundleFileHash,archived})=>({id,name,sessionStart,duration,bundleFileHash,archived}))})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});const Native=window.Worker,url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));window.Worker=class{constructor(){this.worker=new Native(url);this.worker.onmessage=e=>this.onmessage?.(e);this.worker.onerror=e=>this.onerror?.(e);this.worker.onmessageerror=e=>this.onmessageerror?.(e);}postMessage(m){if(m.op==='bounded-start')boundedStarts++;if(m.op==='bounded-group')groupMessages++;if(m.op==='start')fullStarts++;this.worker.postMessage(m)}terminate(){this.worker.terminate()}};}''',worker)
 for script in scripts:
  source=(base/script).read_text()
  if script=='combat-worker-client.js':source=source.replace('document.currentScript?.src',"'https://example.invalid/Companion%20Files/combat-worker-client.js'").replace("&&/^https?:/.test(location.protocol)",'')
  if script=='app.js':
   a=source.index('async function reportDbRead(id)');z=source.index('// Startup needs',a);source=source[:a]+"async function reportDbRead(id){detailReads++;return structuredClone(window.records.find(r=>r.id===id));}\n"+source[z:]
   a=source.index('async function reportDbReadBatch(entries){');z=source.index('async function reportDbRemove',a);source=source[:a]+"async function reportDbReadBatch(entries){throw Error('Full hydration unexpected in bounded route');}\n"+source[z:]
   a=source.index('async function rhCacheAccess(');z=source.index('function rhBoundedRoute()',a);source=source[:a]+"async function rhCacheAccess(mode,key,value){const k=JSON.stringify(key);if(mode==='readonly')return structuredClone(summaries.get(k));summaryWrites++;summaries.set(k,structuredClone(value));}\nasync function rhCachePrune(){}\n"+source[z:]
  pg.add_script_tag(content=source)
 pg.locator('#recording-library').wait_for();assert pg.evaluate('detailReads')==0
 pg.locator('nav [data-page="vault"]').click();pg.locator('.achievement-book-launch').wait_for(timeout=30000);cold=pg.evaluate('[detailReads,summaryWrites,fullStarts]');assert cold[1]==7,cold
 pg.locator('.achievement-book-launch').click();pg.locator('.achievement-book-dialog').wait_for();pg.locator('.achievement-book-close').click();assert pg.evaluate('[detailReads,summaryWrites,fullStarts]')==cold
 pg.locator('nav [data-page="debuff"]').click();pg.locator('nav [data-page="vault"]').click();pg.locator('.achievement-book-launch').wait_for(timeout=30000);warm=pg.evaluate('[detailReads,summaryWrites,fullStarts]');assert warm[1]==cold[1] and warm[2]==cold[2],(cold,warm)
 assert not errors,errors
 print(f'PASS indexed Vault, Book navigation, cold={cold}, warm={warm}, no bulk hydration');b.close()
