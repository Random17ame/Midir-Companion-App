"""Injected Chromium result-screen checks; deterministic completion fixtures, not live-game calibration."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');scripts=[x['src'] for x in soup.find_all('script') if x.get('src')]
for x in list(soup.find_all(['script','link','base'])):x.decompose()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=w!=1200,is_mobile=w!=1200,service_workers='block');page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup));page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in scripts:
   src=(base/f).read_text()
   if f=='content-pizza.js':src=src.replace('g.MIDIR_PIZZA_UI={','g.__pizza={run:()=>r,finish:()=>{r.done=true;r.stats.waves=20;r.stats.phaseResults=[{},{}];r.stats.dodges=12;finish()}};g.MIDIR_PIZZA_UI={')
   if f=='content-rush.js':src=src.replace('g.MIDIR_RUSH_UI={','g.__rush={run:()=>r,finish:()=>{r.done=true;r.result="cleared";r.metrics.completed=5;missionFinish()}};g.MIDIR_RUSH_UI={')
   if f=='content-ddr.js':src=src.replace('g.MIDIR_DDR_UI={','g.__ddr={run:()=>run,finish:()=>{run.done=true;run.result="cleared";run.stats.dodged=20;missionFinish()}};g.MIDIR_DDR_UI={')
   page.add_script_tag(content=src)
  page.locator('nav [data-page=content]').click()
  for mode in ['pizza','rush','ddr']:
   page.locator(f'[data-act="content:{mode}"]').click();page.locator('.content-setup').wait_for()
   page.locator(f'[data-{mode}=start]').click();page.locator(f'#{mode}-canvas').wait_for()
   if mode=='ddr':
    page.locator('[data-ddr=ready]').click();assert 'West moving' in page.locator('#ddr-root').inner_text()
   page.evaluate(f'__{mode}.finish()');result=page.locator('.bri-mission');assert result.is_visible() and 'Mission Clear' in result.inner_text(),result.inner_text();assert 'Training Points' in result.inner_text();assert result.bounding_box()['width']<=w+1
   result.locator(f'[data-{mode}=setup]').click();assert page.locator('.content-setup').is_visible()
   page.locator(f'[data-{mode}=start]').click();page.locator(f'[data-{mode}=quit]').click();assert 'Mission Fail' in page.locator('.bri-mission').inner_text();page.locator(f'[data-{mode}=setup]').click();assert page.locator('.content-setup').is_visible();page.locator('[data-act="page:content"]').click()
  assert not errors,errors
  print(f'PASS {w}x{h}: three clear/fail screens and return to setup, DDR ready instruction')
  page.close()
 browser.close()
