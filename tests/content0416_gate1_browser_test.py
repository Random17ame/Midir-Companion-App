"""Gate 1 actual module controls with Chromium; separate from full-app routing."""
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]/'Companion Files'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  for mode in ('pizza','vt'):
   page=browser.new_page(viewport={'width':w,'height':h},has_touch=w!=1200,is_mobile=w!=1200,service_workers='block');page.set_default_timeout(7000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content(f'<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="app"><div id="{mode}-root"></div></main></body></html>')
   page.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}});const old=CanvasRenderingContext2D.prototype.setTransform;window.matrices={};CanvasRenderingContext2D.prototype.setTransform=function(...v){if(v.length===6&&(v[0]!==1||v[1]!==0||v[4]!==0))matrices[this.canvas.id]=v;return old.apply(this,v)}}''')
   page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
   for f in ['content-movement.js','mobile-movement.js','vertrag-survival.js','content-pizza.js']:
    page.add_script_tag(content=(base/f).read_text())
   if mode=='pizza':
    page.evaluate('MIDIR_PIZZA_UI.mount()');page.locator('.content-setup details summary').click()
    page.locator('[data-pizza="key:anchor"]').click();page.keyboard.press('1');assert page.evaluate('MIDIR_PIZZA_UI.exportState().keys.anchor')=='1'
    page.locator('[data-pizza="key:flag"]').click();page.keyboard.press('1');assert 'conflict' in page.locator('#pizza-key-note').inner_text();page.keyboard.press('Tab');assert page.evaluate('MIDIR_PIZZA_UI.exportState().keys.flag')=='Tab'
    page.locator('[data-pizza="start"]').click();assert page.locator('#pizza-rally-confirm').is_visible();assert 'TAB' in page.locator('#pizza-rally-confirm').inner_text();assert not page.locator('#pizza-canvas').count()
    page.locator('[data-pizza="cancel-start"]').click();assert not page.locator('#pizza-canvas').count();page.locator('[data-pizza="start"]').click();page.locator('[data-pizza="confirm-start"]').click()
   else:
    page.evaluate('MIDIR_VERTRAG.mount()');page.locator('[data-vt="tab:settings"]').first.click();page.locator('[data-vt="bind:anchor"]').click();page.keyboard.press('Tab');assert page.evaluate('MIDIR_VERTRAG.exportState().keys.anchor')=='Tab'
    page.locator('[data-vt="tab:menu"]').first.click();page.locator('[data-vt="endless"]').click();page.locator('[data-vt="defense:standard"]').click()
   canvas=page.locator(f'#{mode}-canvas');canvas.wait_for();page.wait_for_timeout(100)
   selector=page.locator(f'#{mode}-live-camera');selector.select_option('east');page.wait_for_timeout(50)
   mat=lambda:page.evaluate(f'matrices["{mode}-canvas"]')
   m=mat();assert abs(m[0])<1e-6 and m[1]<0,m
   page.keyboard.press('1' if mode=='pizza' else 'Tab');assert page.locator(f'[data-{mode}="anchor"]').get_attribute('aria-pressed')=='true';page.keyboard.press('1' if mode=='pizza' else 'Tab');assert page.locator(f'[data-{mode}="anchor"]').get_attribute('aria-pressed')=='false'
   page.locator(f'[data-{mode}="pause"]').click();selector.select_option('north');m=mat();assert m[0]>0 and abs(m[1])<1e-6,m
   if w==1200:
    box=canvas.bounding_box();x=box['x']+box['width']*.5;y=box['y']+box['height']*.5
    page.mouse.move(x,y);page.mouse.down(button='right');page.mouse.move(x+60,y,steps=5);page.mouse.up(button='right');assert selector.input_value()=='custom';assert mat()[1]<0,mat()
   else:
    stick=page.locator('.content-camera-pad');assert stick.is_visible();stick.scroll_into_view_if_needed();bb=stick.bounding_box();x=bb['x']+bb['width']*.84;y=bb['y']+bb['height']*.5
    page.mouse.move(x,y);page.mouse.down();page.wait_for_timeout(250);page.mouse.up();assert selector.input_value()=='custom';assert mat()[1]<0,mat()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),page.evaluate('[document.documentElement.scrollWidth,innerWidth]');assert not errors,errors
   page.close()
  print(f'PASS {w}x{h}: both Gate 1 views, remapping, duplicate refusal, rally confirm/cancel, preset, rotation and no horizontal overflow',flush=True)
 browser.close()
