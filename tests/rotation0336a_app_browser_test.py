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
   a=source.index('async function reportDbRead(id)');z=source.index('// Startup needs',a);source=source[:a]+"async function reportDbRead(id){detailReads++;await new Promise(r=>setTimeout(r,25));return structuredClone(window.records.find(r=>r.id===id));}\n"+source[z:]
   a=source.index('async function reportDbReadBatch(entries){');z=source.index('async function reportDbRemove',a);source=source[:a]+"async function reportDbReadBatch(entries){throw Error('Full hydration unexpected in bounded route');}\n"+source[z:]
   a=source.index('async function rhCacheAccess(');z=source.index('async function rhSharedSummaryContext(',a);source=source[:a]+"async function rhCacheAccess(mode,key,value){const k=JSON.stringify(key);if(mode==='readonly')return structuredClone(summaries.get(k));summaryWrites++;summaries.set(k,structuredClone(value));}\nasync function rhCachePrune(){}\n"+source[z:]
  pg.add_script_tag(content=source)
 pg.locator('#recording-library').wait_for();assert pg.evaluate('detailReads')==0
 pg.locator('nav [data-page="rotation"]').click();pg.locator('[data-act="hub:highlights"]').wait_for();pg.locator('.recorded-progress').wait_for(state='hidden',timeout=30000);cold=pg.evaluate('[detailReads,summaryWrites]');assert cold==[0,0],cold
 pg.locator('[data-act="hub:highlights"]').click();pg.locator('.recorded-progress').wait_for();assert pg.locator('.rh-metric strong').first.inner_text()=='—';assert pg.locator('[data-act="hub:home"]').is_visible();pg.locator('.rh-results').first.wait_for();pg.locator('.recorded-progress').wait_for(state='hidden',timeout=30000);assert pg.locator('.rh-metric').count()>0;pg.wait_for_function("Object.values(JSON.parse(localStorage.getItem('midir-companion-01')).distinctionLedger?.profiles||{}).some(p=>p.normalKey)",timeout=30000);assert pg.evaluate('boundedStarts===1&&fullStarts===1'),pg.evaluate('[boundedStarts,fullStarts]');first=pg.evaluate('[detailReads,summaryWrites,groupMessages]');assert first[0]>=14,first
 metrics=pg.locator('.rh-metric strong').all_inner_texts();pg.locator('[data-act="hub:home"]').click();pg.locator('[data-act="hub:craft"]').click();pg.locator('.craft-damage-panel').wait_for();assert pg.evaluate('[detailReads,summaryWrites,groupMessages]')==first
 # Leaving the route retains ready compact results; return to
 # the same character/Arcana, confirm no reference detail read and exact scores.
 pg.locator('nav [data-page="debuff"]').click();pg.locator('nav [data-page="rotation"]').click();pg.locator('.craft-damage-panel').wait_for();pg.locator('[data-act="hub:home"]').click()
 pg.locator('[data-act="hub:highlights"]').wait_for();pg.locator('[data-act="hub:highlights"]').click();pg.locator('.rh-results').first.wait_for();pg.locator('.recorded-progress').wait_for(state='hidden',timeout=30000);warm=pg.evaluate('[detailReads,summaryWrites,groupMessages]');assert warm==first,warm;assert pg.locator('.rh-metric strong').all_inner_texts()==metrics
 # All six scores fit in a compact overview. Only one chosen timeline is rendered.
 for w,h in [(320,700),(390,844),(844,390),(1200,844)]:
  pg.set_viewport_size({'width':w,'height':h})
  assert pg.locator('.rh-overview-score').count()==6
  assert pg.locator('.rh-visual').count()==0
  pg.locator('.rh-overview').scroll_into_view_if_needed()
  box=pg.locator('.rh-overview').bounding_box();assert box['height']<h-80,(w,h,box)
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  before=pg.evaluate('[detailReads,summaryWrites,groupMessages]')
  pg.locator('[data-act="rh-expand:best-60"]').click()
  assert pg.locator('.rh-detail .rh-visual').count()==1
  assert pg.locator('.rh-overview').count()==0
  detail=pg.locator('.rh-detail').bounding_box();visual=pg.locator('.rh-visual').bounding_box();assert visual['width']>detail['width']*.70,(w,detail,visual)
  pg.locator('.rh-detail .rh-view-options label').last.click();assert pg.locator('.rh-track-scroll').is_visible()
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  pg.locator('[data-act="rh-collapse"]').click();assert pg.locator('.rh-overview-score').count()==6
  assert pg.locator('.rh-metric strong').all_inner_texts()==metrics
  assert pg.evaluate('[detailReads,summaryWrites,groupMessages]')==before
 for lang in ['ko','es','en']:
  pg.locator('#companion-language').select_option(lang);assert pg.locator('.rh-results').first.count();assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 assert not errors,errors
 print(f'PASS injected Chromium + native Blob worker, cold reference={cold}, cold total={first}, warm cumulative={warm}, Crafter reuse, EN/KO/ES switching and 390px layout');b.close()
