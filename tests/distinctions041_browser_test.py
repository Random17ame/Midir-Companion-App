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
 pg.evaluate('''code=>{const records=Array.from({length:7},(_,j)=>({id:'r'+j,name:'Synthetic '+j,provenance:'companion-v1',targetScope:'all-targets',sessionStart:1700000000+j*120,duration:60,bundleFileHash:'fixture-'+j,archived:false,players:[{name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99887',name:'Polar Vortex'}],conditions:[],deathTimes:[],damageEvents:Array.from({length:60},(_,i)=>({time:i,totalDamage:600000}))}],targets:[{entityId:'boss',seenAppear:true}],encounters:[{label:'Boss',start:0,end:60,entityIds:['boss'],completion:'observed-zero-hp'}],damageHitSchemaVersion:1,damageHitEvents:Array.from({length:50-j*5},(_,i)=>({playerId:'p',targetId:'boss',skillId:'99887',relativeMs:i*1000,damage:1000000+j*1000,critical:false})),skillUseEvents:[],skillObservations:[]}));window.records=records;window.detailReads=0;window.summaryWrites=0;window.groupMessages=0;window.boundedStarts=0;window.fullStarts=0;window.summaries=new Map();const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:true,lightweightStartup:true},characterName:'Tester',page:'rotation',arcana:'dd',reports:records.map(({id,name,sessionStart,duration,bundleFileHash,archived})=>({id,name,sessionStart,duration,bundleFileHash,archived}))})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});const Native=window.Worker,url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));window.Worker=class{constructor(){this.worker=new Native(url);this.worker.onmessage=e=>this.onmessage?.(e);this.worker.onerror=e=>this.onerror?.(e);this.worker.onmessageerror=e=>this.onmessageerror?.(e);}postMessage(m){if(m.op==='bounded-start')boundedStarts++;if(m.op==='bounded-group')groupMessages++;if(m.op==='start')fullStarts++;this.worker.postMessage(m)}terminate(){this.worker.terminate()}};}''',worker)
 for script in scripts:
  source=(base/script).read_text()
  if script=='combat-worker-client.js':source=source.replace('document.currentScript?.src',"'https://example.invalid/Companion%20Files/combat-worker-client.js'").replace("&&/^https?:/.test(location.protocol)",'')
  if script=='app.js':
   a=source.index('async function reportDbRead(id)');z=source.index('// Startup needs',a);source=source[:a]+"async function reportDbRead(id){detailReads++;if(window.qaPauseAfter&&detailReads>=window.qaPauseAfter){window.qaPlaying=true;window.qaPauseAfter=0;}await new Promise(r=>setTimeout(r,25));return structuredClone(window.records.find(r=>r.id===id));}\n"+source[z:]
   a=source.index('async function reportDbReadBatch(entries){');z=source.index('async function reportDbRemove',a);source=source[:a]+"async function reportDbReadBatch(entries){throw Error('Full hydration unexpected in bounded route');}\n"+source[z:]
   a=source.index('async function rhCacheAccess(');z=source.index('async function rhSharedSummaryContext(',a);source=source[:a]+"async function rhCacheAccess(mode,key,value){const k=JSON.stringify(key);if(mode==='readonly')return structuredClone(summaries.get(k));summaryWrites++;summaries.set(k,structuredClone(value));}\nasync function rhCachePrune(){}\n"+source[z:]
   source=source.replace('function deliveryPlaying(){','function deliveryPlaying(){if(window.qaPlaying)return true;')
   source=source.replace('companionApplyAppearance();\nrender();\n\n})();', "window.distinctionQA={sharedCheck:async(revise=false)=>{const entries=state.reports.map((r,i)=>revise&&i===0?{...r,bundleFileHash:'revised-for-test'}:r);const shared=await rhSharedSummaryContext(entries,state.burstComparisons||[],distinctionName(),new Map(),()=>true);return await Promise.all(shared.groups.map(async g=>!!(await shared.read(g.key))));},status:()=>({busy:distinctionRunning,dirty:distinctionDirty,error:distinctionError,profile:state.distinctionLedger?.profiles?.['[\\\"tester\\\"]'],awards:state.minigameUnlocked,secret:companionPrefs().secretSauce}),route:(key)=>{state.arcana=key;state.page='rotation';rotationView='reference';render();},secret:(on)=>{state.settings.secretSauce=on;save();render();},reload:()=>{state=JSON.parse(localStorage.getItem(storeKey));distinctionSaved();render();},change:()=>{distinctionChanged();},add:()=>{const r=structuredClone(window.records[0]);r.id='new-report';r.bundleFileHash='new-revision';r.sessionStart+=10000;r.players[0].damageEvents.forEach(x=>x.totalDamage=1100000);window.records.push(r);state.reports.push(reportIndexEntry(r));distinctionChanged();save();},remove:()=>{state.reports=[];distinctionChanged();save();render();}};\ncompanionApplyAppearance();\nrender();\n\n})();")
  pg.add_script_tag(content=source)
 pg.evaluate("distinctionQA.route('dd')")
 pg.locator('#arcana-distinction-showcase').wait_for(timeout=30000)
 pg.wait_for_function('!distinctionQA.status().dirty&&!distinctionQA.status().busy',timeout=60000)
 status=pg.evaluate('distinctionQA.status()');assert not status['error'],status;assert len(status['profile']['processed'])==7,status;assert any(x['type'].startswith('distinction-dd-best-') and x.get('qualification') for x in status['awards']),status
 assert pg.locator('[data-act="distinction-show:encounter"]').count()==1
 assert '600,000' in pg.locator('[data-act="distinction-show:encounter"]').inner_text()
 assert pg.locator('[data-act="distinction-show:encounter"]').is_visible()
 pg.locator('[data-act="distinction-show:encounter"]').click();pg.locator('#distinction-dialog').wait_for();assert 'Qualifying result' in pg.locator('#distinction-dialog').inner_text();pg.locator('#distinction-dialog button').first.click()
 cold=pg.evaluate('[detailReads,fullStarts]');assert cold==[7,1],cold
 assert pg.evaluate('distinctionQA.sharedCheck()')==[True]*7
 assert pg.evaluate('distinctionQA.sharedCheck(true)')==[False]+[True]*6
 assert pg.evaluate('summaryWrites')==7
 print('PASS seven initial reads, seven durable summary groups, exact revision invalidation')
 for w in [320,390,768,1280]:
  pg.set_viewport_size({'width':w,'height':844});pg.evaluate("distinctionQA.route('as');distinctionQA.route('dd')");assert pg.locator('#arcana-distinction-showcase').evaluate('(el)=>el.scrollWidth<=el.clientWidth+2')
 pg.wait_for_timeout(1100);assert pg.evaluate('[detailReads,fullStarts]')==cold,(cold,pg.evaluate('[detailReads,fullStarts]'))
 pg.evaluate('distinctionQA.secret(false)');assert pg.locator('[data-act="distinction-show:encounter"]').count()==0
 pg.evaluate('distinctionQA.secret(true)');pg.wait_for_function('!distinctionQA.status().dirty&&!distinctionQA.status().busy',timeout=30000);assert pg.evaluate('[detailReads,fullStarts]')==cold
 pg.evaluate('distinctionQA.reload()');pg.wait_for_function('!distinctionQA.status().dirty&&!distinctionQA.status().busy',timeout=30000);assert pg.evaluate('[detailReads,fullStarts]')==cold
 # Inject a gameplay start after the next detailed read, then let the scheduler yield.
 pg.evaluate('window.qaPauseAfter=detailReads+1;distinctionQA.add()');pg.wait_for_function('window.qaPlaying&&!distinctionQA.status().busy&&distinctionQA.status().dirty',timeout=30000)
 paused=pg.evaluate('[detailReads,fullStarts]');pg.wait_for_timeout(2200);assert pg.evaluate('[detailReads,fullStarts]')==paused
 assert len(pg.evaluate('distinctionQA.status().profile.processed'))==8,'completed raw evidence must be committed before yielding'
 pg.evaluate('window.qaPlaying=false');pg.wait_for_function('!distinctionQA.status().dirty&&!distinctionQA.status().busy',timeout=30000);print('PASS mid-queue gameplay suspension, committed evidence, no additional reads/jobs while paused and resumed normalization');assert len(pg.evaluate('distinctionQA.status().profile.processed'))==8;assert '1,100,000' in pg.locator('[data-act="distinction-show:encounter"]').inner_text();assert pg.evaluate('summaryWrites')==8;assert pg.evaluate('distinctionQA.sharedCheck()')==[True]*8;print('PASS append writes only one new shared group')
 pg.evaluate('distinctionQA.remove()');pg.wait_for_function('!distinctionQA.status().dirty&&!distinctionQA.status().busy',timeout=30000);assert pg.locator('[data-act="distinction-show:encounter"]').count()==1
 assert not errors,errors
 print('PASS queued actual and normalized evaluation, persisted receipts, detail dialog, responsive medal widths, unchanged navigation/reload zero reads, ordinary isolation, deletion retention; reads/jobs',cold);b.close()
