"""Production lazy loader in injected Chromium; storage/transport doubles, no native-origin claim."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; base=root/'Companion Files'
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js' and e.get('type')!='application/x-midir-feature']
late={e['src']:(base/e['src']).read_text() for e in soup.find_all('script') if e.get('type')=='application/x-midir-feature'}
shared={'reforge-simulator.js','erg-simulator.js','herb-collection.js','special-upgrade.js'}
catalogs={'reforge-data.js','echostone-talent-map.js','ogham-effect-levels.js'}
assert len(late)==16 and shared|catalogs <= late.keys()
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1200,390):
  pg=b.new_page(viewport={'width':width,'height':844},is_mobile=width==390,has_touch=width==390);pg.set_default_timeout(12000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text())
  pg.evaluate('''late=>{const base=document.createElement('base');base.href='https://midir.invalid/Companion%20Files/';document.head.prepend(base);const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:false,lightweightStartup:true,achievementPopups:[false,false,false,false,false]},reports:[]})],['midir-reforge-sandbox-v1',JSON.stringify({gold:1234567,ducats:42})],['midir-companion-herb-chest-v1',JSON.stringify({counts:{base:37},gathered:{base:40}})],['midir-erg-simulator-v1',JSON.stringify({weapons:[{id:'test',type:'Staff',route:'S',level:50,saved:true}]})],['midir-special-upgrade-v1',JSON.stringify({stones:{red:2}})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});window.lazyReads=[];const append=document.head.appendChild.bind(document.head);document.head.appendChild=el=>{const name=el.src&&decodeURIComponent(el.src.split('/').at(-1));if(late[name]){lazyReads.push(name);const url=URL.createObjectURL(new Blob([late[name]],{type:'text/javascript'}));el.src=url;el.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});}return append(el);};}''',late)
  for name in scripts:
   code=(base/name).read_text()
   if name=='app.js':
    code=code.replace('companionApplyAppearance();\nrender();','''window.sharedTest={seed:(revision,busy)=>{state.settings.secretSauce=true;reportDbReady=true;reportDetailsDeferred=false;reportStorageBlocked=false;reportStartupPending=false;backupBusy=busy;state.reports=[{id:'x',name:'test',...(revision?{rhRevision:'known'}:{}),players:[{name:'Test'}],damageHitEvents:[{damage:123}]}];window.MIDIR_BURST_COMPARISON.cache.set('test',{players:[]});},route:()=>{state.page='debuff';render();},details:()=>({deferred:reportDetailsDeferred,has:!!state.reports[0]?.players,comparisons:window.MIDIR_BURST_COMPARISON.cache.size}),busyOff:()=>{backupBusy=false;}};\ncompanionApplyAppearance();\nrender();''')
   pg.add_script_tag(content=code)
  pg.locator('[data-setting="lightweightStartup"]').wait_for();assert pg.evaluate('lazyReads.length')==0;assert pg.evaluate('!window.MIDIR_REFORGE&&!window.MIDIR_ERG&&!window.MIDIR_HERBS&&!window.MIDIR_SPECIAL_UPGRADE&&!window.MIDIR_REFORGE_TABLE&&!window.MIDIR_OGHAM_CATALOG')
  def overview(route,selector):
   pg.locator('#overview-toggle').click();pg.locator(f'[data-overview-route="{route}"]').click();pg.locator(selector).first.wait_for()
  overview('ek:pig','#ek-pig-canvas');assert set(pg.evaluate('lazyReads'))==shared|{'ek-pig-pursuit.js'};assert pg.evaluate('MIDIR_REFORGE.getGold()')==1234567;assert pg.evaluate('MIDIR_HERBS.getState().counts.base')==37;assert pg.evaluate('MIDIR_ERG.getSavedS50Staffs().length')==1;assert pg.evaluate('MIDIR_SPECIAL_UPGRADE.exportState().stones.red')==2
  overview('ev:reforge','#reforge-type');assert catalogs<=set(pg.evaluate('lazyReads'));assert pg.evaluate('MIDIR_REFORGE.pickPool().length>0');assert pg.locator('#reforge-type option[value="Rune"]').count()==1
  original=pg.evaluate('JSON.stringify(MIDIR_REFORGE.pickPool())');pg.evaluate('MIDIR_REFORGE.releasePool()');assert pg.evaluate('JSON.stringify(MIDIR_REFORGE.pickPool())')==original
  pg.locator('#reforge-type').select_option('Rune');pg.locator('#ogham-sim-root').wait_for();assert pg.locator('[data-storage-chest="shared"]').count()==1
  pg.locator('#reforge-type').select_option('Hat');pg.locator('#reforge-roll').wait_for();assert pg.locator('#reforge-type option[value="Rune"]').count()==1
  # Backup/restore uses this same preflight before enumerating every state provider.
  pg.evaluate('MIDIR_LAZY_FEATURES.all()');assert len(set(pg.evaluate('lazyReads')))==16;assert len(pg.evaluate('lazyReads'))==16
  assert pg.evaluate('MIDIR_REFORGE.exportState().gold')==1234567;assert pg.evaluate('MIDIR_HERBS.exportState().chest.counts.base')==37
  # Guarded detail release: preserve legacy and in-flight operations; release committed revisioned reports.
  pg.evaluate('sharedTest.seed(false,false);sharedTest.route()');assert pg.evaluate('sharedTest.details().has')
  pg.evaluate('sharedTest.seed(true,true);sharedTest.route()');assert pg.evaluate('sharedTest.details().has')
  pg.evaluate('sharedTest.busyOff();sharedTest.route()');assert pg.evaluate('sharedTest.details()')=={'deferred':True,'has':False,'comparisons':0}
  assert not errors,errors;print(f'PASS {width}px: 16 deferred scripts, saved economy, real reforge/Rune selector, exact pool rebuild, preflight, legacy/busy/detail release guards',flush=True);pg.close()
 b.close()
