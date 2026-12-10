from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
src=(root/'Companion Files/ek-pig-pursuit.js').read_text().replace('window.MIDIR_PIG={','window.pigTest={game:()=>game,step,paint,drawHud,drawPig,phase:()=>phase,keys,mobilePig};window.MIDIR_PIG={')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for width,height,touch in [(320,760,True),(390,844,True),(844,390,True),(1200,850,False)]:
  page=b.new_page(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div>')
  page.add_style_tag(content=(root/'Companion Files/styles.css').read_text())
  # deterministic animation clock; advance individual real game frames ourselves
  page.evaluate('window.requestAnimationFrame=()=>1;window.cancelAnimationFrame=()=>{}')
  page.add_script_tag(content=src)
  page.evaluate("document.querySelector('#root').innerHTML=MIDIR_PIG.view();MIDIR_PIG.bind();document.querySelector('#ek-pig-start').click()")
  page.evaluate('''()=>{let g=pigTest.game();g.balanceDirection=0;g.balancePressure=60;g.balance=0.4;g.offsetX=60;g.offsetY=0;g.obstacles=[];g.pickups=[];pigTest.drawHud();pigTest.paint()}''')
  assert page.locator('#ek-pig-balance-text').inner_text()=='← A'
  # cue stays in its meter, even on narrow mobile screens
  assert page.evaluate('''()=>{let a=document.querySelector('#ek-pig-balance-text').getBoundingClientRect(),b=document.querySelector('.ek-pig-meter').getBoundingClientRect();return a.right<=b.right+1&&a.left>=b.left-1}''')
  page.keyboard.down('ArrowLeft');page.evaluate('pigTest.step(pigTest.game().last+50)');page.keyboard.up('ArrowLeft')
  assert page.evaluate('pigTest.game().balancePressure')<60
  # same screen direction, irrespective of pig heading
  page.evaluate('''()=>{let g=pigTest.game();g.heading=Math.PI;g.balanceDirection=2;g.balancePressure=60;g.balance=0.4;pigTest.drawHud()}''')
  assert page.locator('#ek-pig-balance-text').inner_text()=='↑ W'
  page.keyboard.down('w');page.evaluate('pigTest.step(pigTest.game().last+50)');page.keyboard.up('w')
  assert page.evaluate('pigTest.game().balancePressure')<60
  if touch:
   page.evaluate('''()=>{let g=pigTest.game();g.balanceDirection=0;g.balancePressure=60;let el=document.querySelector('[data-ek-stick=balance]'),r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',pointerId:72,clientX:r.left+2,clientY:(r.top+r.bottom)/2}));pigTest.step(g.last+50);el.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',pointerId:72}));}''')
   assert page.evaluate('pigTest.game().balancePressure')<60
  # Trace canvas affine transform to confirm no translation in the lean itself and a fixed saddle pivot.
  transform=page.evaluate('''()=>{let c=document.querySelector('canvas').getContext('2d'),calls=[],old=c.transform;c.transform=function(...args){calls.push(args);return old.apply(this,args)};pigTest.drawPig(380,260,0,0,false,95,0);c.transform=old;return calls}''')
  assert len(transform)==1 and transform[0][4:]==[0,0] and transform[0][3]!=1,transform
  # A fall ends the run through a live shield/invulnerability and with all hearts intact.
  page.evaluate('''()=>{let g=pigTest.game();g.balancePressure=99.9;g.balanceDirection=0;g.life=5;g.shield=5;g.invuln=3;g.obstacles=[];g.pickups=[];pigTest.step(g.last+50)}''')
  assert page.evaluate('pigTest.phase()')=='results'
  assert page.evaluate('pigTest.game().life')==5
  assert 'You lost your balance and fell!' in page.locator('#ek-pig-overlay').inner_text()
  assert page.evaluate('MIDIR_PIG.exportState().completed')==1
  assert not errors,errors
  print(f'PASS {width}x{height}: visible screen-relative cues, keyboard/touch correction, anchored lean, shield-independent fall, saved survival result',flush=True)
  page.close()
 b.close()
