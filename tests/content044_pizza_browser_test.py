"""Injected browser route plus controlled engine time; not physical-device timing."""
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
 for w,h in [(1200,850),(390,844),(844,390)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=w==390 or h==390,is_mobile=w==390 or h==390,service_workers='block');page.set_default_timeout(10000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup));page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in scripts:
   src=(base/f).read_text()
   if f=='content-pizza.js':src=src.replace('g.MIDIR_PIZZA_UI={','g.__pizzaTest={run:()=>r,step,hud,draw,finish};g.MIDIR_PIZZA_UI={')
   page.add_script_tag(content=src)
  page.locator('nav [data-page=content]').click();page.locator('[data-act="content:pizza"]').click();walk_setup(page,'pizza',{'count':'1','dead':'1'});page.locator('[data-pizza=start]').click();page.locator('#pizza-canvas').wait_for();page.wait_for_timeout(100)
  assert page.locator('#pizza-hp').inner_text().endswith('%');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
  if w==1200:page.keyboard.press('r')
  else:page.locator('[data-pizza=flag]').tap()
  canvas=page.locator('#pizza-canvas');box=canvas.bounding_box();pos={'x':box['width']*.62,'y':box['height']*.5}
  (canvas.click if w==1200 else canvas.tap)(position=pos);assert page.evaluate('!!__pizzaTest.run().flag')
  if w==1200:page.keyboard.press('q')
  else:page.locator('[data-pizza=anchor]').tap()
  (canvas.click if w==1200 else canvas.tap)(position=pos);assert page.evaluate('__pizzaTest.run().anchor.used===1')
  page.locator('[data-pizza=pause]').click();page.evaluate('''()=>{const r=__pizzaTest.run();r.anchor.flight=null;r.clickTarget=null;r.hp=55;r.boss.mode='chase';r.attackTimer=999;r.player.x=r.center.x+70;r.player.y=r.center.y;__pizzaTest.step(1/60);__pizzaTest.hud();}''');assert page.evaluate('__pizzaTest.run().stage==="select"')
  page.locator('[data-pizza=pause]').click();page.locator('[data-pizza=taunt]').click();assert page.evaluate('__pizzaTest.run().tauntUsed');page.locator('[data-pizza=pause]').click()
  page.evaluate('''()=>{const r=__pizzaTest.run();for(let i=0;i<3700 && r.stage!=='drain';i++)__pizzaTest.step(1/60);__pizzaTest.hud();__pizzaTest.draw();}''');assert page.evaluate('__pizzaTest.run().stage==="drain"&&__pizzaTest.run().stats.waves===10&&__pizzaTest.run().stats.led===10');assert page.locator('#pizza-hp').inner_text().startswith('55.');page.evaluate('''()=>{for(let i=0;i<90;i++)__pizzaTest.step(1/60);__pizzaTest.hud()}''');assert 20<page.evaluate('__pizzaTest.run().hp')<55
  page.evaluate('''()=>{for(let i=0;i<92;i++)__pizzaTest.step(1/60);__pizzaTest.hud()}''');assert page.evaluate('__pizzaTest.run().stage==="prep"&&__pizzaTest.run().phase===1&&!__pizzaTest.run().tauntUsed');assert page.locator('#pizza-phase').inner_text().startswith('15%')
  page.locator('[data-act="page:content"]').click();assert page.locator('#pizza-root').count()==0;assert page.locator('[data-act="content:vertrag"]').count()==1;assert page.evaluate('__pizzaTest.run()===null')
  assert not errors,errors;print(f'PASS {w}x{h}: content route, controls, Taunt, full wave sequence, animated center HP drain and back navigation',flush=True);page.close()
 browser.close()

