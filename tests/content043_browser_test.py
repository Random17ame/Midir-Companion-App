"""Controlled browser checks for dedicated content navigation and Anchor Rush targeting."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');scripts=[x['src'] for x in soup.find_all('script') if x.get('src')]
for x in list(soup.find_all(['script','link','base'])):x.decompose()
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  pg=browser.new_page(viewport={'width':w,'height':h},has_touch=w==390 or h==390,is_mobile=w==390 or h==390);pg.set_default_timeout(6000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in scripts:
   s=(base/f).read_text()
   if f=='vertrag-survival.js':s=s.replace('window.MIDIR_VERTRAG={','window.vtTest={run:()=>run,update,damage,drawUI,recordResult,data:()=>data};window.MIDIR_VERTRAG={')
   pg.add_script_tag(content=s)
  pg.locator('nav [data-page=content]').click();pg.locator('[data-act="content:vertrag"]').click();pg.locator('[data-vt="endless"]').wait_for();pg.locator('[data-vt="endless"]').click();pg.locator('[data-vt="defense:standard"]').click()
  pg.locator('#vt-canvas').wait_for();pg.evaluate('''()=>{const r=vtTest.run();r.stompTimer=1e6;r.attackTimer=1e6;r.boss.x=425;r.boss.y=50;r.boss.mode='chargeWindup';r.boss.until=1e6;r.auraTimer=0;}''')
  if w==1200:pg.keyboard.press('q')
  else:pg.locator('[data-vt=anchor]').tap()
  assert pg.locator('#vt-canvas').evaluate("e=>e.classList.contains('vt-anchor-aim')")
  assert pg.evaluate('vtTest.run().anchor.loaded&&!vtTest.run().anchor.flight')
  # Browser click/touch chooses a world-space destination through current camera.
  canvas=pg.locator('#vt-canvas');box=canvas.bounding_box();pos={'x':box['width']*.73,'y':box['height']*.55}
  if w==1200:canvas.click(position=pos)
  else:canvas.tap(position=pos)
  assert pg.evaluate('vtTest.run().anchor.used===1&&vtTest.run().anchorPractice')
  assert pg.evaluate('''()=>{const r=vtTest.run();const hp=r.hp;vtTest.damage('stomp');return hp===r.hp}''')
  pg.wait_for_function('!vtTest.run().anchor.flight');assert pg.evaluate('''()=>{const r=vtTest.run();const hp=r.hp;vtTest.damage('aura');return hp-r.hp===500}''')
  pg.locator('[data-vt=quit]').click();assert 'Unranked' in pg.locator('#vt-root').inner_text()
  pg.locator('[data-vt="tab:menu"]').first.click();pg.locator('[data-vt="party:endless"]').click();assert pg.locator('[data-vt=anchor]').is_disabled();pg.keyboard.press('q');assert pg.evaluate('!vtTest.run().anchor.loaded');pg.locator('[data-vt=quit]').click()
  pg.locator('[data-act="page:content"]').click();assert pg.locator('#vt-root').count()==0;assert pg.locator('[data-act="content:vertrag"]').count()==1
  assert not errors,errors
  print(f'PASS {w}x{h}: Content Simulation route, key/tap targeting, travel immunity, landing, unranked result, party lock, back navigation',flush=True);pg.close()
 browser.close()
