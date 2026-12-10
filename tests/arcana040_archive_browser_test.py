"""Injected Chromium mobile app, native Blob Worker, mocked persistent storage.
No native-origin navigation, physical-device or deployed PWA certification."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files';soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser');scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
worker=(base/'combat-worker.js').read_text().replace("importScripts('skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js');",'\n'.join((base/f).read_text() for f in ['skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js']))
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);pg=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg.set_default_timeout(15000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('console',lambda e:print('console',e.type,e.text[:500],flush=True) if e.type in ['warning','error'] else None)
 pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text())
 pg.evaluate('''code=>{const records=Array.from({length:25},(_,j)=>({id:'r'+j,name:'Synthetic '+j,sessionStart:1700000000+j*120,duration:60,bundleFileHash:'fixture-'+j,archived:j!==0,retainOriginalHtml:true,archiveCompact:false,archiveSummary:j!==0?{}:null,players:[{name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99887',name:'Fireball'}],conditions:[],deathTimes:[],damageEvents:[]}],targets:[],encounters:[{label:'Boss',start:0,end:60,entityIds:['boss']}],damageHitSchemaVersion:1,damageHitEvents:Array.from({length:Math.max(1,50-j*5)},(_,i)=>({playerId:'p',targetId:'boss',skillId:'99887',relativeMs:i*1000,damage:1000000+j*1000,critical:false})),skillUseEvents:[],skillObservations:[]}));window.records=records;window.detailReads=0;window.summaryWrites=0;window.groupMessages=0;window.boundedStarts=0;window.fullStarts=0;window.summaries=new Map();const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:true,lightweightStartup:true},characterName:'',archiveLedger:{sources:Object.fromEntries(records.filter(r=>r.archived).map(r=>[r.id,{awardCredits:{},collectibleCredits:{}}]))},arcana:'dd',reports:records.map(({id,name,sessionStart,duration,bundleFileHash,archived,retainOriginalHtml,archiveCompact,archiveSummary})=>({id,name,sessionStart,duration,bundleFileHash,archived,retainOriginalHtml,archiveCompact,archiveSummary}))})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});const Native=window.Worker,url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));window.Worker=class{constructor(){this.worker=new Native(url);this.worker.onmessage=e=>this.onmessage?.(e);this.worker.onerror=e=>this.onerror?.(e);this.worker.onmessageerror=e=>this.onmessageerror?.(e);}postMessage(m){if(m.op==='bounded-start')boundedStarts++;if(m.op==='bounded-group')groupMessages++;if(m.op==='start')fullStarts++;this.worker.postMessage(m)}terminate(){this.worker.terminate()}};}''',worker)
 for script in scripts:
  source=(base/script).read_text()
  if script=='combat-worker-client.js':source=source.replace('document.currentScript?.src',"'https://example.invalid/Companion%20Files/combat-worker-client.js'").replace("&&/^https?:/.test(location.protocol)",'')
  if script=='app.js':
   a=source.index('async function reportDbRead(id)');z=source.index('// Startup needs',a);source=source[:a]+"async function reportDbRead(id){detailReads++;return structuredClone(window.records.find(r=>r.id===id));}\n"+source[z:]
   a=source.index('async function reportDbReadBatch(entries){');z=source.index('async function reportDbRemove',a);source=source[:a]+"async function reportDbReadBatch(entries){throw Error('Full hydration unexpected in bounded route');}\n"+source[z:]
   a=source.index('async function rhCacheAccess(');z=source.index('async function rhSharedSummaryContext(',a);source=source[:a]+"async function rhCacheAccess(mode,key,value){const k=JSON.stringify(key);if(mode==='readonly')return structuredClone(summaries.get(k));summaryWrites++;summaries.set(k,structuredClone(value));}\nasync function rhCachePrune(){}\n"+source[z:]
  pg.add_script_tag(content=source)
 pg.locator('#recording-library').wait_for();pg.locator('nav [data-page="vault"]').click();pg.locator('.achievement-book-launch').wait_for(timeout=20000)
 pg.locator('[data-act="active-select-all"]').click();assert pg.locator('[data-active-select]:checked').count()==1;assert not pg.locator('[data-act="archive-active-selected"]').is_disabled()
 pg.locator('[data-active-select]').first.uncheck();assert pg.locator('[data-act="archive-active-selected"]').is_disabled()
 pg.locator('[data-act="active-select-all"]').click()
 pg.locator('[data-act="report-archive"]').click();pg.locator('[data-act="archive-select-all"]').wait_for();assert pg.locator('[data-archive-select]').count()==10
 pg.locator('[data-act="archive-select-all"]').click();assert pg.locator('.archive-selection').inner_text().find('24 / 24')>=0
 assert pg.locator('[data-archive-select]:checked').count()==10
 pg.locator('[data-act="report-next"]').click();assert pg.locator('[data-archive-select]:checked').count()==10
 pg.locator('[data-archive-select]').first.uncheck();assert pg.locator('.archive-selection').inner_text().find('23 / 24')>=0
 pg.locator('[data-act="report-next"]').click();assert pg.locator('[data-archive-select]').count()==4;assert pg.locator('[data-archive-select]:checked').count()==4
 pg.locator('[data-act="archive-select-all"]').click();assert pg.locator('.archive-selection').inner_text().find('24 / 24')>=0
 pg.locator('[data-act="archive-select-all"]').click();assert pg.locator('.archive-selection').inner_text().find('0 / 24')>=0;assert pg.locator('[data-act="archive-delete-selected"]').is_disabled()
 for lang in ('ko','es','en'):
  pg.locator('#companion-language').select_option(lang);assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 pg.locator('[data-act="report-active"]').click();assert pg.locator('[data-active-select]:checked').count()==1
 pg.locator('#overview-toggle').click();pg.locator('[data-overview-page="settings"]').click();pg.locator('#companion-secret-sauce').uncheck();pg.locator('nav [data-page="vault"]').click();assert pg.locator('[data-act="archive-select-all"]').count()==0
 assert not errors,errors;print('PASS actual indexed Vault archive selection across 3 pages, individual toggle, clear, locale and ordinary-mode isolation');b.close()
