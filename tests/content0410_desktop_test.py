"""Actual injected practice routes with controlled RAF clock. Emulation, not a phone benchmark."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');scripts=[x['src'] for x in soup.find_all('script') if x.get('src')]
for x in list(soup.find_all(['script','link','base'])):x.decompose()

def walk_setup(page,mode,choices):
 step=page.locator('.content-setup');step.wait_for();assert step.get_attribute('data-setup-step')=='single'
 for key,value in choices.items():
  button=page.locator(f'[data-{mode}="wizard:pick:{key}:{value}"]')
  if not button.count():continue
  if not button.is_visible():page.locator('.content-setup details summary').click()
  button.click()
 assert page.locator(f'[data-{mode}=start]').count()==1

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=False,is_mobile=False,service_workers='block');page.set_default_timeout(7000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup));page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in scripts:
   src=(base/f).read_text()
   if f=='content-pizza.js':src=src.replace('g.MIDIR_PIZZA_UI={','g.__pizza={run:()=>r,advance:ms=>{cancelAnimationFrame(raf);frame(last+ms);cancelAnimationFrame(raf)},draw};g.MIDIR_PIZZA_UI={')
   if f=='content-rush.js':src=src.replace('g.MIDIR_RUSH_UI={','g.__rush={run:()=>r,advance:ms=>{cancelAnimationFrame(raf);tick(last+ms);cancelAnimationFrame(raf)},draw};g.MIDIR_RUSH_UI={')
   if f=='content-ddr.js':src=src.replace('g.MIDIR_DDR_UI={','g.__ddr={run:()=>run,advance:ms=>{cancelAnimationFrame(raf);frame(last+ms);cancelAnimationFrame(raf)},draw};g.MIDIR_DDR_UI={')
   page.add_script_tag(content=src)
  page.locator('nav [data-page=content]').click()
  for mode in ['rush','ddr']:
   page.locator(f'[data-act="content:{mode}"]').click();walk_setup(page,mode,{'difficulty':'veteran'} if mode=='rush' else {'audio':'false'})
   page.locator(f'[data-{mode}=start]').click();c=page.locator(f'#{mode}-canvas');c.wait_for()
   page.locator(f'#{mode}-live-camera').select_option('north');assert page.evaluate('document.activeElement.tagName!=="SELECT"')
   b=c.bounding_box();cam=page.locator(f'#{mode}-live-camera').bounding_box();assert cam['y']+cam['height']<=b['y']+1,(mode,cam,b);page.mouse.move(b['x']+b['width']*.4,b['y']+b['height']*.4);page.mouse.down(button='right');page.mouse.move(b['x']+b['width']*.6,b['y']+b['height']*.4,steps=3);page.mouse.up(button='right');assert page.locator(f'#{mode}-live-camera').input_value()=='custom'
   assert not page.evaluate(f'__{mode}.run().paused')
   before=page.evaluate(f'()=>[__{mode}.run().player.x,__{mode}.run().player.y]');page.keyboard.down('w');page.evaluate(f'__{mode}.advance(150)');page.keyboard.up('w');after=page.evaluate(f'()=>[__{mode}.run().player.x,__{mode}.run().player.y]');assert before!=after
   page.locator(f'[data-{mode}=pause]').click();pause=page.locator(f'#{mode}-paused');assert pause.is_visible();assert 'Paused' in pause.inner_text();pause.click();assert not pause.is_visible()
   for id in ['final','dance']:
    page.locator(f'[data-{mode}={id}]').click();badge=page.locator(f'#{mode}-active-skill');assert badge.is_visible();assert badge.get_attribute('data-active-skill')==id;badge.click();assert not badge.is_visible()
   page.locator(f'[data-{mode}=iron]').click();assert not page.locator(f'#{mode}-active-skill').is_visible()
   page.locator('[data-act="page:content"]').click();assert page.evaluate(f'__{mode}.run()===null');assert not errors,errors
   print(f'PASS {mode} desktop camera, WASD, pause overlay, cancellable status icons and technique')
  page.close()
 browser.close()
