"""Isolated setup controls, actual scripts and CSS, in-memory storage. Not full app navigation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]/'Companion Files'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  for mode in ('pizza','rush','ddr'):
   page=browser.new_page(viewport={'width':w,'height':h},has_touch=w!=1200,is_mobile=w==390,service_workers='block');page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content(f'<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="app"><div id="{mode}-root"></div></main></body></html>')
   page.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}''')
   page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
   for f in ['content-movement.js','content-gate2-arena.js','content-brontanas.js','vertrag-survival.js',f'content-{mode}.js']:
    page.add_script_tag(content=(base/f).read_text())
   ui=f'MIDIR_{mode.upper()}_UI';page.evaluate(f'{ui}.mount()');page.locator('.content-setup details summary').click()
   slider=page.locator(f'[data-{mode}-config="march"]');toggle=page.locator(f'[data-{mode}-config="marchEnabled"]');assert slider.input_value()=='65';assert toggle.input_value()=='true'
   slider.fill('99');assert page.locator('[data-march-value]').inner_text()=='99%';assert page.evaluate(f'{ui}.exportState().config.march')==99
   toggle.select_option('false');assert slider.is_disabled();assert page.evaluate(f'{ui}.exportState().config.marchEnabled') is False
   toggle.select_option('true');assert slider.is_enabled();assert slider.input_value()=='99';slider.fill('30');assert page.evaluate(f'{ui}.exportState().config.march')==30
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2');assert not errors,errors
   page.close()
  print(f'PASS {w}x{h}: all three Advanced March controls, persisted value, toggle, retained slider and horizontal fit',flush=True)
 browser.close()
