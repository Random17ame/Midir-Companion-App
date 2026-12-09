"""Production Settings recording panel, inspector and CSS in a Chromium fixture.
Uses a delayed storage double, not a native IndexedDB or full application test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
app=(root/'Companion Files/app.js').read_text()
source=app[app.index('function renderReportInspection('):app.index('function rotation(){')]+app[app.index('let libraryDetailBusy='):app.index('function storageSize(')]
setup='''const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),fmt=n=>Number(n||0).toLocaleString(),pane=(title,body)=>`<section class="card"><h2>${title}</h2>${body}</section>`;
let reads=0,opened='',advanced=true;const state={page:'settings',settings:{secretSauce:true},reports:Array.from({length:5000},(_,i)=>({id:'r'+i,name:'Recording '+i+' — '+(i===4999?'A very long unbroken filename '.repeat(7):''),encounter:'Bri Leith',htmlSaved:true,archiveCompact:i===4998,sessionStart:1700000000+i}))};
const companionPrefs=()=>({secretSauce:advanced}),reportStorageReady=Promise.resolve(),reportDetailsDeferred=true,reportStorageBlocked=false,backupBusy=false,bundleImportBusy=false,bundleSelectionBusy=false,archiveBusy=false,reportDetailsLoading=null,backupWait=p=>p;
const reportDbRead=async id=>{reads++;await new Promise(r=>setTimeout(r,100));if(id==='r4997')return null;return {id,name:'Inspected '+id,encounter:'Bri Leith',duration:100,players:[{name:'Player A',entityId:'a',skills:[],deathTimes:[]},{name:'Player B',entityId:'b',skills:[],deathTimes:[]}],targets:[],encounters:[{label:'Gate 1',start:0,end:10}],skillUseEvents:[],damageHitEvents:[]}};
const openMobileReportReader=id=>{opened=id};window.MIDIR_SKILL_USES={summary:(_r,p,scope)=>({uses:[],skills:[{name:p+' '+(scope.start??'session'),count:1,hits:1,damage:100,cooldown:1,maxHits:1}]})};
'''
script=setup+source+'''document.getElementById('app').innerHTML=recordingLibraryMarkup();recordingLibraryMount();window.stats=()=>({reads,opened,indexOnly:state.reports.every(r=>!r.players)});'''
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(320,700)]:
  pg=b.new_page(viewport={'width':w,'height':h});pg.set_default_timeout(6000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content('<main id="app" class="settings-page"></main>');pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text());pg.add_script_tag(content=script)
  pg.locator('#recording-library summary').click();pg.locator('.recording-library-row').first.wait_for();assert pg.locator('.recording-library-row').count()==10;assert pg.evaluate('stats().reads')==0
  assert pg.locator('[data-library-inspect="r4998"]').count()==0
  pg.locator('[data-library-page="1"]').click();assert pg.locator('[data-library-inspect="r4989"]').count()==1
  pg.locator('#recording-library-query').fill('Recording 4999');assert pg.locator('.recording-library-row').count()==1
  pg.locator('[data-library-inspect="r4999"]').click();pg.locator('#skill-evidence-player').wait_for();assert pg.evaluate('stats()')=={'reads':1,'opened':'','indexOnly':True}
  pg.locator('#skill-evidence-player').select_option('b');assert 'b session' in pg.locator('#recording-library-inspect').inner_text();pg.locator('#skill-evidence-attempt').select_option('0');assert 'b 0' in pg.locator('#recording-library-inspect').inner_text();assert pg.evaluate('stats().reads')==1
  assert pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'),w
  pg.locator('#recording-library-query').fill('Recording 4997');assert pg.locator('#skill-evidence-player').count()==0;pg.locator('[data-library-inspect="r4997"]').click();pg.locator('#recording-library-status').get_by_text('Detailed recording is not available.').wait_for()
  pg.locator('#recording-library-query').fill('Recording 4996');pg.locator('[data-library-inspect="r4996"]').click();pg.locator('#recording-library summary').click();pg.wait_for_timeout(200);assert pg.locator('#recording-library-inspect').inner_text()==''
  pg.locator('#recording-library summary').click();pg.locator('[data-library-open="r4996"]').click();assert pg.evaluate('stats().opened')=='r4996';assert pg.evaluate('stats().indexOnly');assert not errors,errors
  print(f'PASS {w}x{h}: 5,000-entry pagination, search, single read, scope/player reuse, missing detail, close during read, original viewer dispatch, no horizontal overflow',flush=True);pg.close()
 b.close()
