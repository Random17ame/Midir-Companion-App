"""Production delivery queue, UI, settings and catalog in Chromium with storage/state doubles."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; base=root/'Companion Files'; app=(base/'app.js').read_text()
cat=app[app.index('const achievementKinds='):app.index('\n];',app.index('const achievementKinds='))+3]
book=app[app.index('const ACH_BOOK_GROUPS='):app.index('let achievementBookModel')]
core=app[app.index('// Achievement delivery is presentation-only.'):app.index('window.MIDIR_ACHIEVEMENT_DELIVERY=')]
setup='''let advanced=false,fail=false,playing=false,backupBusy=false,bundleImportBusy=false,bundleSelectionBusy=false,archiveBusy=false,reportStorageBlocked=false,rotationView='home';
const state={page:'vault',settings:{},metricMilestones:[],archiveLedger:{awards:{},sources:{}},minigameUnlocked:[]};const store=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>{store.set(k,String(v))},removeItem:k=>store.delete(k)}});const companionPrefs=()=>({secretSauce:advanced}),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');function save(){return !fail}function minigameAwards(){}function render(){};
'''
bridge='''window.api={state,grade:deliverySaveGrade,settings:deliverySettingsMarkup,allow:deliveryAllowed,add(id,n=1){deliveryEnqueue(id,n);deliveryPersist();deliveryWake()},finish:deliveryComplete,pending:()=>delivery.pending,active:()=>deliveryActive?.group,mode:v=>{advanced=v;deliveryWake()},page:v=>{state.page=v;deliveryWake()},play:v=>{playing=v;document.querySelector('#theta-root')?.remove();if(v!==null){const node=document.createElement('div');node.id='theta-root';document.body.append(node);window.MIDIR_THETA={achievementPlaying:()=>playing}}deliveryWake()},restore:deliveryRestored,fail:v=>fail=v,capture:deliveryCapture,defs:()=>achievementKinds.map(k=>({id:k.id,g:achBookGrade(k),combat:achBookCombat(k),hidden:!!k.hidden,planned:!!k.planned})),reset(){deliveryRemove();delivery.pending=[];deliveryWake();}};'''
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(320,480),(844,390)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><main id="settings"></main>');page.add_style_tag(content=(base/'styles.css').read_text());page.add_script_tag(content=setup);page.add_script_tag(content=(base/'i18n.js').read_text());page.add_script_tag(content=cat+book+core+bridge)
  def ev(s):return page.evaluate(s)
  def wait(cls):page.locator(cls).wait_for()
  def finish():ev('api.finish()')
  ids=ev('Array.from({length:6},(_,g)=>api.defs().find(k=>k.g===g&&!k.combat&&!k.planned&&!k.hidden||g===5&&k.hidden&&!k.combat).id)')
  combat=ev('api.defs().find(k=>k.combat&&!k.planned).id');assert not page.evaluate('id=>api.allow(id)',combat);ev('api.mode(true)');assert page.evaluate('id=>api.allow(id)',combat);ev('api.mode(false)')
  ev('document.querySelector("#settings").innerHTML=api.settings()');assert page.locator('[data-setting^="achievementGrade"]').count()==5;assert page.locator('[data-setting="achievementGrade5"]').count()==0;assert page.locator('[data-setting="achievementRestorePopups"]').count()==1
  # Commit failure does not award; successful disabling once creates mandatory secret even with obsolete grade-5=false.
  ev('api.fail(true)');assert not ev('api.grade(0,false)');assert ev('api.state.minigameUnlocked.length')==0;ev('api.fail(false)');ev('api.state.settings.achievementPopups=[true,true,true,true,true,false]');assert ev('api.grade(0,false)');wait('.delivery-celebration-5');assert page.locator('.delivery-card strong').inner_text()=='Kono Achievement Da!';assert ev('api.state.minigameUnlocked.length')==1;page.locator('.delivery-confirm').click();page.locator('.delivery-celebration').wait_for(state='detached');ev('api.grade(1,false)');assert ev('api.state.minigameUnlocked.length')==1;ev('api.grade(0,true);api.grade(1,true)');
  # Award groups, grid batching, multipliers and repeat confirmations.
  page.evaluate('ids=>{api.add(ids[4],3);api.add(ids[2]);api.add(ids[0],3);api.add(ids[1],2)}',ids);wait('.delivery-grid');assert page.locator('.delivery-card').count()==2;assert page.locator('.delivery-multiplier').all_inner_texts()==['×3','×2'];page.locator('.delivery-card').first.click();wait('.delivery-center');assert page.locator('.delivery-card').count()==1;page.locator('.delivery-skip').click();wait('.delivery-celebration-4');assert page.locator('.delivery-multiplier').count()==0
  for n in [2,3]:
   page.locator('.delivery-confirm').click();wait('.delivery-celebration-4');assert page.locator('.delivery-multiplier').inner_text()==f'×{n}'
  page.locator('.delivery-confirm').click();page.locator('.achievement-delivery').wait_for(state='detached');assert not ev('api.pending().length')
  # Blue batches show exactly three, then the remaining two, before higher tiers.
  blues=ev('api.defs().filter(k=>k.g===2&&!k.combat&&!k.planned&&api.allow(k.id)).slice(0,5).map(k=>k.id)');assert len(blues)==5
  page.evaluate('ids=>ids.forEach(id=>api.add(id))',blues);wait('.delivery-center');assert page.locator('.delivery-card').count()==3
  assert page.locator('.delivery-cards').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  page.locator('.delivery-skip').click();wait('.delivery-center');assert page.locator('.delivery-card').count()==2
  page.locator('.delivery-card').first.click();page.locator('.achievement-delivery').wait_for(state='detached');assert not ev('api.pending().length')
  # Real pause state, toast remains noninteractive; major award is held until game pauses.
  ev('api.page("rotation");api.play(true)');page.evaluate('ids=>{api.add(ids[3]);api.add(ids[2]);api.add(ids[0])}',ids);wait('.delivery-toast');assert page.locator('.delivery-toast').evaluate('el=>getComputedStyle(el).pointerEvents')=='none';finish();wait('.delivery-prominent');finish();page.wait_for_timeout(450);assert page.locator('.delivery-celebration').count()==0;ev('api.play(false)');wait('.delivery-celebration-3');page.keyboard.press('Escape');assert page.locator('.delivery-celebration').is_visible();page.locator('.delivery-confirm').click();ev('api.page("vault");api.play(null)')
  # Restore parade opt-out mutes prior awards, opt-in repeats them, independent of filters.
  ev('api.state.settings.achievementRestorePopups=false;api.restore()');assert not ev('api.pending().length');ev('api.state.settings.achievementRestorePopups=true;api.restore()');wait('.delivery-celebration-5');page.locator('.delivery-confirm').click();
  # Grade filters, real grid overflow and localized text.
  ev('api.grade(0,false)');page.evaluate('id=>api.add(id,2)',ids[0]);assert not ev('api.pending().length');ev('api.grade(0,true)');ev('MIDIR_I18N.set("ko");document.querySelector("#settings").innerHTML=api.settings()');assert page.locator('#settings h3').inner_text()=='업적 알림';ev('MIDIR_I18N.set("es");document.querySelector("#settings").innerHTML=api.settings()');assert page.locator('#settings h3').inner_text()=='Notificaciones de logros';ev('MIDIR_I18N.set("en")');
  ev('api.defs().filter(k=>k.g===0&&!k.combat&&!k.planned).filter(k=>api.allow(k.id)).slice(0,20).forEach(k=>api.add(k.id))');wait('.delivery-grid');n=page.locator('.delivery-card').count();assert 1<n<20;assert page.locator('.delivery-cards').evaluate('e=>e.scrollWidth<=e.clientWidth+1');finish();wait('.delivery-grid');assert ev('api.pending().length')==20-n;ev('api.reset()')
  assert not errors,errors;print(f'PASS {w}x{h}: Secret, rollback, settings, queue priority, batching, repeat confirmations, pause, restore and locales');page.close()
 b.close()
