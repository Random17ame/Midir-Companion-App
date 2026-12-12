"""Actual injected practice routes with controlled RAF clock. Emulation, not a phone benchmark."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');scripts=[x['src'] for x in soup.find_all('script') if x.get('src')]
for x in list(soup.find_all(['script','link','base'])):x.decompose()

def walk_setup(page,mode,choices):
 for _ in range(20):
  step=page.locator('.content-setup');step.wait_for();key=step.get_attribute('data-setup-step')
  if key=='review':return
  if key in choices: page.locator(f'[data-{mode}="wizard:pick:{choices[key]}"]').click()
  else:
   choice=page.locator(f'[data-{mode}^="wizard:pick:"][aria-pressed="true"]')
   if choice.count(): choice.click()
   else: page.locator(f'[data-{mode}="wizard:next"]').click()
 raise AssertionError('Wizard did not reach review')

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(390,844),(844,390)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,service_workers='block');page.set_default_timeout(7000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup));page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in scripts:
   src=(base/f).read_text()
   if f=='content-pizza.js':src=src.replace('g.MIDIR_PIZZA_UI={','g.__pizza={run:()=>r,advance:ms=>{cancelAnimationFrame(raf);frame(last+ms);cancelAnimationFrame(raf)},draw};g.MIDIR_PIZZA_UI={')
   if f=='content-rush.js':src=src.replace('g.MIDIR_RUSH_UI={','g.__rush={run:()=>r,advance:ms=>{cancelAnimationFrame(raf);tick(last+ms);cancelAnimationFrame(raf)},draw};g.MIDIR_RUSH_UI={')
   if f=='content-ddr.js':src=src.replace('g.MIDIR_DDR_UI={','g.__ddr={run:()=>run,advance:ms=>{cancelAnimationFrame(raf);frame(last+ms);cancelAnimationFrame(raf)},draw};g.MIDIR_DDR_UI={')
   page.add_script_tag(content=src)
  page.locator('nav [data-page=content]').click()
  for mode in ['pizza','rush','ddr']:
   page.locator(f'[data-act="content:{mode}"]').click();walk_setup(page,mode,{'difficulty':'hs'} if mode=='rush' else {'audio':'false'} if mode=='ddr' else {})
   page.locator(f'[data-{mode}=start]').tap();page.locator(f'#{mode}-canvas').wait_for()
   # test slow frames and refresh-rate independence, preserving fixed collision step
   result=page.evaluate(f'''()=>{{let api=__{mode},r=api.run();let results=[];for(let fps of [30,60,120]){{let before=r.elapsed;for(let i=0;i<fps/2;i++)api.advance(1000/fps);results.push(r.elapsed-before)}}let t=r.elapsed;api.advance(300);return [...results,r.elapsed-t]}}''')
   assert all(abs(x-.5)<.035 for x in result[:3]),(mode,result)
   assert abs(result[3]-.3)<.035,(mode,result)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
   stick=page.locator(f'#{mode}-root .midir-analog-pad');assert stick.is_visible()
   # controlled touch pointer, move, release: no physical-device claims
   moved=page.evaluate(f'''()=>{{let api=__{mode},r=api.run(),p=r.player,ox=p.x,oy=p.y;let pad=document.querySelector('#{mode}-root .midir-analog-pad'),b=pad.getBoundingClientRect();pad.dispatchEvent(new PointerEvent('pointerdown',{{pointerId:91,pointerType:'touch',bubbles:true,clientX:b.right-2,clientY:b.top+b.height/2}}));api.advance(120);pad.dispatchEvent(new PointerEvent('pointerup',{{pointerId:91,pointerType:'touch',bubbles:true}}));return Math.hypot(p.x-ox,p.y-oy)}}''')
   assert moved>4,(mode,moved)
   page.locator(f'#{mode}-root [data-midir-move-toggle]').tap();assert page.locator(f'#{mode}-root .midir-dpad').is_visible()
   moved=page.evaluate(f'''()=>{{let api=__{mode},r=api.run(),p=r.player,ox=p.x,oy=p.y;let btn=document.querySelector('#{mode}-root [data-midir-dir=left]');btn.dispatchEvent(new PointerEvent('pointerdown',{{pointerId:92,pointerType:'touch',bubbles:true}}));api.advance(120);btn.dispatchEvent(new PointerEvent('pointercancel',{{pointerId:92,pointerType:'touch',bubbles:true}}));let x=p.x,y=p.y;api.advance(120);return [Math.hypot(x-ox,y-oy),Math.hypot(p.x-x,p.y-y)]}}''')
   assert moved[0]>4 and moved[1]<.05,(mode,moved)
   page.locator(f'#{mode}-root [data-midir-move-toggle]').tap()
   if mode=='pizza':
    page.locator('[data-pizza=out]').tap();page.locator('[data-pizza=in]').tap()
   if mode in ['rush','ddr']:
    pad=page.locator(f'#{mode}-root .content-camera-pad');assert pad.is_visible()
    assert pad.bounding_box()['width']<stick.bounding_box()['width']*.85
    assert page.locator(f'[data-{mode}=out]').count()==0
    result=page.evaluate(f'''()=>{{let api=__{mode},r=api.run(),p=r.player,c=document.querySelector('#{mode}-root .content-camera-pad'),m=document.querySelector('#{mode}-root .midir-analog-pad'),b=c.getBoundingClientRect(),mb=m.getBoundingClientRect(),z=()=>r.camera.zoom??r.config.zoom,a=()=>r.camera.angle,fire=(el,t,id,x,y)=>el.dispatchEvent(new PointerEvent(t,{{pointerId:id,pointerType:'touch',bubbles:true,clientX:x,clientY:y}})),sample=(x,y)=>fire(c,'pointermove',93,b.x+b.width*(.5+x*.48),b.y+b.height*(.5+y*.48));let z0=z(),a0=a();fire(c,'pointerdown',93,b.right-1,b.top+1);api.advance(120);let corner=[a()-a0,z()-z0];let a1=a();sample(0,-1);api.advance(120);let up=[a()-a1,z()-z0];let z1=z();sample(0,1);api.advance(120);let down=z()-z1;let ox=p.x,oy=p.y;sample(-1,1);fire(m,'pointerdown',94,mb.right-2,mb.y+mb.height/2);api.advance(120);let both=[Math.hypot(p.x-ox,p.y-oy),a()-a1,z()-z1-down];fire(m,'pointerup',94,0,0);fire(c,'pointercancel',93,0,0);let a2=a(),z2=z();api.advance(120);return [corner,up,down,both,a()-a2,z()-z2]}}''')
    assert result[0][0]>.1 and abs(result[0][1])<1e-8,(mode,result)
    assert abs(result[1][0])<1e-8 and result[1][1]>0,(mode,result)
    assert result[2]<0 and result[3][0]>4 and result[3][1]<-.1 and abs(result[3][2])<1e-8,(mode,result)
    assert abs(result[4])+abs(result[5])<1e-8,(mode,result)
    assert page.locator(f'#{mode}-live-camera').input_value()=='custom'
    page.locator(f'#{mode}-live-camera').select_option('north')
    c=page.locator(f'#{mode}-canvas');c.scroll_into_view_if_needed();b=c.bounding_box();page.mouse.move(b['x']+b['width']*.4,b['y']+b['height']*.4);page.mouse.down(button='right');page.mouse.move(b['x']+b['width']*.6,b['y']+b['height']*.4,steps=3);page.mouse.up(button='right');assert page.locator(f'#{mode}-live-camera').input_value()=='custom'
    page.locator(f'#{mode}-live-camera').select_option('north')
   if mode=='rush':
    page.locator('[data-rush=pulse]').tap();assert page.evaluate("__rush.run().action.mode==='pulse'")
    c=page.locator('#rush-canvas');b=c.bounding_box();c.tap(position={'x':b['width']*.62,'y':b['height']*.63});assert page.evaluate('__rush.run().supportZones.length===1')
    page.locator('[data-rush=echoes]').tap();assert page.evaluate("__rush.run().action.mode==='echoes'");c.tap(position={'x':b['width']*.5,'y':b['height']*.63});assert page.evaluate('__rush.run().player.shield>0')
   page.locator(f'[data-{mode}=anchor]').tap()
   locked=page.evaluate(f'''()=>{{let api=__{mode},r=api.run(),p=r.player,ox=p.x,oy=p.y,pad=document.querySelector('#{mode}-root .midir-analog-pad'),b=pad.getBoundingClientRect();document.body.dispatchEvent(new KeyboardEvent('keydown',{{key:'d',bubbles:true}}));pad.dispatchEvent(new PointerEvent('pointerdown',{{pointerId:95,pointerType:'touch',bubbles:true,clientX:b.right-2,clientY:b.top+b.height/2}}));api.advance(120);document.body.dispatchEvent(new KeyboardEvent('keyup',{{key:'d',bubbles:true}}));pad.dispatchEvent(new PointerEvent('pointerup',{{pointerId:95,pointerType:'touch',bubbles:true}}));return Math.hypot(p.x-ox,p.y-oy)}}''')
   assert locked<.05,(mode,locked)
   c=page.locator(f'#{mode}-canvas');b=c.bounding_box();c.tap(position={'x':b['width']*.62,'y':b['height']*.47});assert page.evaluate(f'__{mode}.run().'+('player.anchor.used' if mode=='ddr' else 'anchor.used')+'===1')
   page.locator(f'[data-{mode}=pause]').tap();assert page.evaluate(f'__{mode}.run().paused');assert page.evaluate(f'()=>{{let a=__{mode},t=a.run().elapsed;a.advance(300);return a.run().elapsed===t}}')
   if w>h:
    a=c.bounding_box();pad=stick.bounding_box();assert pad['x']>=a['x']+a['width']-2,(mode,a,pad)
   skill=page.locator(f'[data-{mode}=anchor]');assert skill.locator('img').count()==1
   sb=skill.bounding_box();mb=stick.bounding_box();assert sb['x']+sb['width']<=mb['x']+2,(mode,sb,mb)
   if w>h: assert sb['x']+sb['width']<=a['x']+2,(mode,sb,a)
   assert skill.locator('.content-skill-name').inner_text()=='Anchor Rush'
   assert page.evaluate(f'''()=>{{const b=document.querySelector('[data-{mode}=anchor] img');return b.complete&&b.naturalWidth>0}}'''),mode
   page.locator('[data-act="page:content"]').click();assert page.evaluate(f'__{mode}.run()===null')
   assert not errors,errors
   print(f'PASS {mode} {w}x{h}: 30/60/120 Hz, 300ms recovery, joystick/D-pad cancel, zoom, Anchor, pause, route lifecycle',flush=True)
  page.close()
 browser.close()
