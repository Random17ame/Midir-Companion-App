"""Actual injected practice routes with controlled RAF clock. Emulation, not a phone benchmark."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');scripts=[x['src'] for x in soup.find_all('script') if x.get('src')]
for x in list(soup.find_all(['script','link','base'])):x.decompose()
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
   page.locator(f'[data-act="content:{mode}"]').click();page.locator(f'[data-{mode}=start]').wait_for()
   if mode=='ddr':page.locator('[data-ddr-config=audio]').select_option('false')
   if mode=='rush':page.locator('[data-rush-config=difficulty]').select_option('hs')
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
   page.locator(f'[data-{mode}=out]').tap();page.locator(f'[data-{mode}=in]').tap()
   if mode=='rush':page.locator('[data-rush=pulse]').tap();assert page.evaluate('__rush.run().buffs.pulseUntil>0')
   page.locator(f'[data-{mode}=anchor]').tap();c=page.locator(f'#{mode}-canvas');b=c.bounding_box();c.tap(position={'x':b['width']*.62,'y':b['height']*.47});assert page.evaluate(f'__{mode}.run().'+('player.anchor.used' if mode=='ddr' else 'anchor.used')+'===1')
   page.locator(f'[data-{mode}=pause]').tap();assert page.evaluate(f'__{mode}.run().paused');assert page.evaluate(f'()=>{{let a=__{mode},t=a.run().elapsed;a.advance(300);return a.run().elapsed===t}}')
   if w>h:
    a=c.bounding_box();pad=stick.bounding_box();assert pad['x']>=a['x']+a['width']-2,(mode,a,pad)
   page.locator('[data-act="page:content"]').click();assert page.evaluate(f'__{mode}.run()===null')
   assert not errors,errors
   print(f'PASS {mode} {w}x{h}: 30/60/120 Hz, 300ms recovery, joystick/D-pad cancel, zoom, Anchor, pause, route lifecycle',flush=True)
  page.close()
 browser.close()
