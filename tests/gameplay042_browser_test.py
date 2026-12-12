"""Controlled Chromium tests: wave lifecycle, skill bindings, standardized party records.
Test-only hooks expose existing module state; no physical-device timing claims.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
def hook(file,marker,extra):
 s=(base/file).read_text();assert s.count(marker)==1;return s.replace(marker,extra+';'+marker)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in ((390,844),(1200,800)):
  pg=browser.new_page(viewport={'width':width,'height':height},has_touch=width<1000,is_mobile=width<1000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div>');pg.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  pg.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)},configurable:true});let id=0;window.requestAnimationFrame=f=>++id;window.cancelAnimationFrame=i=>{};}''')
  for f in ['hotkeys.js','mobile-movement.js']:pg.add_script_tag(content=(base/f).read_text())
  pg.add_script_tag(content=hook('ev-defense.js','window.MIDIR_EV_DEFENSE={','''window.evTest={profile:()=>profile,beginWave,advance,frame,evSlot,evKeyLabel,active:()=>waveActive,paused:()=>manualPause,progress:()=>({spawned,remaining:enemies.length,clock,plan:wavePlan?.count}),killSpawned(){for(const e of enemies)e.hp=0;},setPaused(){manualPause=true;},enemies:()=>enemies}'''))
  pg.evaluate('''()=>{const p=evTest.profile();p.tutorialStage=4;p.gold=10000;document.getElementById('root').innerHTML=MIDIR_EV_DEFENSE.view();MIDIR_EV_DEFENSE.bind();p.hotbar[10]='thrust';document.querySelector('[data-evtd-key-bindings]').click();}''')
  pg.locator('#companion-hotkey-dialog select[data-slot="-"]').select_option('e');pg.locator('#companion-hotkey-dialog').get_by_role('button',name='Apply',exact=True).click();pg.locator('#companion-hotkey-dialog').wait_for(state='detached')
  assert pg.evaluate('evTest.evSlot("E")==="-" && evTest.evSlot("-")===null && evTest.profile().hotbar[10]==="thrust"')
  assert pg.locator('[data-evtd-hotbar-slot="10"] kbd').inner_text()=='E'
  # Real spawn/advance path through 12 waves, including a stale manual pause and a mid-wave weapon upgrade.
  result=pg.evaluate('''()=>{const p=evTest.profile();p.guided=false;p.autoCircuit=false;for(let w=1;w<=12;w++){evTest.setPaused();evTest.beginWave();if(evTest.paused())throw Error('stale pause');let i=0;while(evTest.active()&&i++<2000){if(w===10&&i===55){p.weapon=1;p.tierStartWave=10;}evTest.advance(.05);evTest.killSpawned();}if(evTest.active()||p.wave!==w||p.challengeRecords.maps.classic!==w)throw Error('wave '+w+' '+JSON.stringify(evTest.progress()));}evTest.beginWave();for(let i=0;i<40;i++)evTest.advance(.05);window.dispatchEvent(new Event('pagehide'));const old=evTest.progress(),snapshot=MIDIR_EV_DEFENSE.exportState();MIDIR_EV_DEFENSE.importState(snapshot);const after=evTest.progress();return {old,after,paused:evTest.paused(),wave:p.wave,life:p.life,cleared:p.challengeRecords.maps.classic};}''')
  assert result['old']==result['after'] and result['paused'] and result['cleared']==12 and result['life']==20,result
  # Navigation away pauses without skipping the current wave.
  pg.evaluate('''()=>{document.getElementById('root').innerHTML='';evTest.frame(performance.now());document.getElementById('root').innerHTML=MIDIR_EV_DEFENSE.view();MIDIR_EV_DEFENSE.bind();}''')
  assert pg.evaluate('evTest.active()&&evTest.paused()')
  pg.add_script_tag(content=hook('as-chicken-invaders.js','window.MIDIR_AS_INVADERS={','window.asTest={profile:()=>profile,skillByKey,assignedKey,hotbarEditorHtml}'))
  pg.evaluate('''()=>{const p=asTest.profile();p.skills.urgent=true;p.hotbar[0]='urgent';document.getElementById('root').innerHTML='<div class="asci-wrap">'+asTest.hotbarEditorHtml()+'</div>';MIDIR_AS_INVADERS.bind();document.querySelector('[data-asci-key-bindings]').click();}''')
  assert pg.locator('#companion-hotkey-dialog select[data-slot="1"] option[value="w"]').evaluate("el=>el.disabled"),errors
  pg.locator('#companion-hotkey-dialog select[data-slot="1"]').select_option('q');pg.locator('#companion-hotkey-dialog').get_by_role('button',name='Apply',exact=True).click();pg.locator('#companion-hotkey-dialog').wait_for(state='detached')
  assert pg.evaluate('asTest.skillByKey("Q")==="urgent"&&asTest.skillByKey("1")===null&&asTest.assignedKey("urgent")==="Q"')
  # Generic stable-slot mapper retains assignments, rejects conflicts, removes F keys from physical dispatch.
  assert pg.evaluate('''()=>{const p={slots:{F1:'x','-':'y'},sequence:['F1','-'],keyBindings:{F1:'j','-':'e'}};const ids=['-','F1'],defs=['-',null],h=MIDIR_HOTKEYS;return h.slot(p,ids,defs,[],'J')==='F1'&&h.slot(p,ids,defs,[],'F1')===null&&h.slot(p,ids,defs,[],'E')==='-'&&p.sequence.join(',')==='F1,-'&&h.layout({keyBindings:{F1:'e','-':'e'}},ids,defs).F1===null;}''')
  pg.add_script_tag(content=hook('vertrag-survival.js','window.MIDIR_VERTRAG={','window.vtTest={data:()=>data,run:()=>run,recordResult,init,challengeConfigMatches}'))
  pg.evaluate('''()=>{document.getElementById('root').innerHTML=MIDIR_VERTRAG.view();MIDIR_VERTRAG.mount();vtTest.data().config.warning=1.5;document.querySelector('[data-vt="party:endless"]').click();}''')
  assert pg.evaluate('vtTest.run().partyChallenge&&vtTest.data().config.warning===1&&MIDIR_VERTRAG.exportState().config.warning===1.5')
  pg.evaluate('''()=>{vtTest.run().elapsed=301;vtTest.run().avoided=99;vtTest.recordResult(false);}''')
  assert pg.locator('.vt-party-records').inner_text().find('5:01')>=0
  assert pg.evaluate('MIDIR_VERTRAG.exportState().challengeBests.endless.time===301&&MIDIR_VERTRAG.exportState().config.warning===1.5')
  pg.evaluate('''()=>{document.querySelector('[data-vt="party:trial"]').click();vtTest.run().elapsed=70;vtTest.run().damageTaken=true;vtTest.recordResult(true);}''')
  assert pg.evaluate('MIDIR_VERTRAG.exportState().challengeBests.trial.time===70&&!MIDIR_VERTRAG.exportState().challengeBests.clean')
  pg.evaluate('''()=>{document.querySelector('[data-vt="party:trial"]').click();vtTest.run().elapsed=80;vtTest.recordResult(true);const b=MIDIR_VERTRAG.exportState();MIDIR_VERTRAG.importState(b);}''')
  assert pg.evaluate('MIDIR_VERTRAG.exportState().challengeBests.trial.time===70&&MIDIR_VERTRAG.exportState().challengeBests.clean')
  # Custom tuning cannot overwrite standardized records.
  pg.evaluate('''()=>{vtTest.init('endless');vtTest.run().elapsed=1000;vtTest.recordResult(false)}''')
  assert pg.evaluate('MIDIR_VERTRAG.exportState().challengeBests.endless.time===301')
  assert not errors,errors
  print(f'PASS {width}×{height}: bindings, reserved controls, 12 real spawn loops, paused checkpoint restore, standardized Veteran records and custom-tuning separation',flush=True)
  pg.close()
 browser.close()
