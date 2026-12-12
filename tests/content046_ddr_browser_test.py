"""Injected actual application routes; no external navigation or physical-device claims."""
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
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=w!=1200,is_mobile=w==390,service_workers='block');page.set_default_timeout(7000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup));page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in scripts:
   src=(base/f).read_text()
   if f=='content-ddr.js':src=src.replace('g.MIDIR_DDR_UI={','g.__ddrTest={run:()=>run,project,unproject,draw,hud,command,frame};g.MIDIR_DDR_UI={')
   page.add_script_tag(content=src)
  page.locator('nav [data-page=content]').click();page.locator('[data-act="content:ddr"]').click();walk_setup(page,'ddr',{'party':'2','audio':'false'});page.locator('[data-ddr=start]').click();page.locator('#ddr-canvas').wait_for()
  assert page.locator('#ddr-hp').inner_text().endswith('%');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2');assert page.evaluate('__ddrTest.run().rocks.length===0')
  pad=page.locator('.content-camera-pad');pad.scroll_into_view_if_needed();b=pad.bounding_box();before=page.evaluate('__ddrTest.run().camera.zoom');page.mouse.move(b['x']+b['width']/2,b['y']+b['height']*.93);page.mouse.down();page.wait_for_timeout(200);page.mouse.up();assert page.evaluate('__ddrTest.run().camera.zoom')<before
  page.mouse.move(b['x']+b['width']*.93,b['y']+b['height']/2);page.mouse.down();page.wait_for_timeout(200);page.mouse.up();assert page.evaluate('__ddrTest.run().camera.angle>0')
  if w==1200:page.keyboard.press('q')
  else:page.locator('[data-ddr=anchor]').tap()
  assert page.evaluate('__ddrTest.run().player.anchor.loaded');c=page.locator('#ddr-canvas');b=c.bounding_box();(c.click if w==1200 else c.tap)(position={'x':b['width']*.62,'y':b['height']*.47});assert page.evaluate('__ddrTest.run().player.anchor.used===1')
  page.locator('[data-ddr=pause]').click();page.evaluate('''()=>{let r=__ddrTest.run();r.paused=false;r.player.anchor.flight=null;r.player.x=0;r.player.y=0;r.hp=50;MIDIR_CONTENT_DDR.step(r);r.paused=true;__ddrTest.hud();__ddrTest.draw()}''');assert page.evaluate('__ddrTest.run().rocks.length===2');assert page.locator('#ddr-status').inner_text()==''
  page.locator('[data-act="page:content"]').click();assert page.locator('#ddr-root').count()==0;assert page.evaluate('__ddrTest.run()===null')
  page.locator('[data-act="content:ddr"]').click();assert page.locator('[data-ddr="wizard:pick:2"]').get_attribute('aria-pressed')=='true';assert not errors,errors
  print(f'PASS {w}x{h}: actual route, setup persistence, canvas/Anchor, zoom/rotate, random spawn, no standard guidance, lifecycle',flush=True);page.close()
 browser.close()
