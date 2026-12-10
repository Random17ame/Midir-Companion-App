"""Controlled browser regressions for tower progression, guided rotation, pig fatigue and Glas gate."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
def hook(file,marker,extra):
 s=(base/file).read_text();assert s.count(marker)==1;return s.replace(marker,extra+';'+marker)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in ((390,844),(1200,800)):
  pg=browser.new_page(viewport={'width':width,'height':height},has_touch=width<1000,is_mobile=width<1000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div>');pg.add_style_tag(content=(base/'styles.css').read_text())
  pg.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)},configurable:true});let id=0;window.requestAnimationFrame=f=>++id;window.cancelAnimationFrame=i=>{};}''')
  pg.add_script_tag(content=(base/'mobile-movement.js').read_text())
  pg.add_script_tag(content=hook('ev-defense.js','window.MIDIR_EV_DEFENSE={', '''window.evTest={profile:()=>profile,beginWave,advance,enemyCount,plan:()=>wavePlan,active:()=>waveActive,progress:()=>({spawned,remaining:enemies.length}),forceComplete(){spawned=wavePlan.count;enemies=[];advance(.01)},guidedCast,setupCast(){profile.towers=[{id:'thrust',x:200,y:200,angle:0}];enemies=[{x:210,y:200,hp:100}];profile.shells=100;profile.sharedCooldowns={};profile.thrustFollowup=false;profile.thrustStreak=0},hp:()=>enemies[0]?.hp}'''))
  pg.evaluate('''()=>{const p=evTest.profile();p.gold=10000;p.tutorialStage=4;document.getElementById('root').innerHTML=MIDIR_EV_DEFENSE.view();MIDIR_EV_DEFENSE.bind();document.querySelector('[data-evtd="open-shop"]').click();document.querySelector('[data-evtd-page="upgrades"]').click()}''')
  assert pg.locator('#evtd-gold').inner_text()=='10000'
  pg.locator('.evtd-ticket-balance').focus();assert pg.locator('#evtd-ticket-help').is_visible()
  pg.evaluate('''()=>{const btn=document.querySelector('[data-evtd="link-up"]');for(let n=1;n<=10;n++){btn.click();if(evTest.profile().linkLevel!==n)throw Error('link '+n);if(btn!==document.querySelector('[data-evtd="link-up"]'))throw Error('replaced');}if(!btn.disabled)throw Error('not capped');if(evTest.profile().gold!==7200)throw Error('cost '+evTest.profile().gold);}''')
  # Wave 10: start at beginner tier, buy next weapon after all original enemies have spawned.
  # New tier has a smaller count, which previously made spawned===count impossible.
  state=pg.evaluate('''()=>{document.querySelector('[data-evtd="close-drawer"]').click();const p=evTest.profile();p.wave=9;p.weapon=0;p.tierStartWave=1;p.guided=false;p.autoCircuit=false;evTest.beginWave();const old=evTest.plan().count;document.querySelector('[data-evtd="open-shop"]').click();document.querySelector('[data-evtd-page="weapons"]').click();document.querySelector('[data-evtd-weapon-action="buy"]').click();const changed=evTest.enemyCount();document.querySelector('[data-evtd="close-drawer"]').click();const frozen=evTest.plan().count;evTest.forceComplete();return {old,changed,frozen,active:evTest.active(),wave:p.wave,cleared:p.challengeRecords.maps.classic};}''')
  assert state['old']>state['changed'] and state['old']==state['frozen'] and not state['active'] and state['cleared']==10,state
  assert pg.evaluate('''()=>{evTest.setupCast();const before=evTest.hp();return evTest.guidedCast()&&evTest.hp()<before}''')
  pg.add_script_tag(content=hook('ek-pig-pursuit.js','window.MIDIR_PIG={','window.pigTest={updateRouteFatigue}'))
  results=pg.evaluate('''()=>{function sim(fn,hard=false,t=60){const g={life:5,hard};for(let i=0;i<=t*2;i++){g.elapsed=i/2;[g.x,g.y]=fn(g.elapsed);pigTest.updateRouteFatigue(g);}return g.life}return {circle:sim(t=>[140*Math.cos(t*2),140*Math.sin(t*2)]),eight:sim(t=>[180*Math.sin(t*2),140*Math.sin(t*4)]),idle:sim(t=>[0,0]),explore:sim(t=>[t*150,Math.sin(t)*100]),mazeBacktrack:sim(t=>[t<6?t*100:(12-t)*100,0],true,12)}}''')
  assert results==dict(circle=0,eight=0,idle=0,explore=5,mazeBacktrack=5),results
  pg.add_script_tag(content=hook('as-chicken-invaders.js','window.MIDIR_AS_INVADERS={','window.cromTest={start,waveStart,world:()=>world,profile:()=>profile,phase:()=>phase}'))
  state=pg.evaluate('''()=>{document.getElementById('root').innerHTML=MIDIR_AS_INVADERS.view();MIDIR_AS_INVADERS.bind();cromTest.start();const p=cromTest.profile(),w=cromTest.world();p.skills={ignis:true,aqua:true,terra:true};w.wave=19;w.fragments=9;const old=p.fragments;cromTest.waveStart();const warning=cromTest.phase();const preserved=p.fragments===old+9;let dialog=[];for(let i=0;i<3;i++){dialog.push(document.querySelector('.asci-glas-dialogue').textContent);document.querySelector('[data-asci="glas-next"]').click()}const back=cromTest.phase();const clears=p.waveClears;p.skills.ventus=true;cromTest.start();cromTest.world().wave=19;cromTest.waveStart();const allowed=cromTest.phase(),orbs=cromTest.world().enemies.filter(e=>e.glasOrb).length;MIDIR_AS_INVADERS.leave();return {warning,preserved,back,clears,allowed,orbs,dialog}}''')
  assert state['warning']=='glas-warning' and state['preserved'] and state['back']=='menu' and state['allowed']=='run' and state['orbs']==4 and state['clears']==0,state
  assert 'Ventus Howl' in state['dialog'][1] and 'Ha ha ha' in state['dialog'][0],state
  # Purchase via actual camp shop button both with the lazy Tower Lab API loaded and absent.
  ticket=pg.evaluate('''()=>{const api=window.MIDIR_EV_DEFENSE;document.getElementById('root').innerHTML=api.view();const start=api.exportState().tickets;document.getElementById('root').innerHTML=MIDIR_AS_INVADERS.view();MIDIR_AS_INVADERS.bind();document.querySelector('[data-asci="quit"]').click();document.querySelector('[data-asci="close"]').click();cromTest.profile().chunks=100;document.querySelector('[data-asci="shop"]').click();document.querySelector('[data-asci-buy="tickets"]').click();const loaded=api.exportState().tickets;delete window.MIDIR_EV_DEFENSE;document.querySelector('[data-asci-buy="tickets"]').click();const unloaded=JSON.parse(localStorage.getItem('midir-ev-tower-lab-v1')).tickets;return {start,loaded,unloaded}}''')
  assert ticket['loaded']==ticket['start']+2 and ticket['unloaded']==ticket['start']+4,ticket
  assert not errors,errors
  print(f'PASS {width}×{height}: link I–X, frozen Wave 10 spawn plan, guided cast, ticket tooltip, circle/figure-eight fatigue, legitimate exploration, Glas warning and return, all-four entry',flush=True)
  pg.close()
 browser.close()
