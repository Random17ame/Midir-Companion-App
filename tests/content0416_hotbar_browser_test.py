"""Real module/CSS and keyboard/pointer events; isolated Chromium, not full app navigation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]/'Companion Files'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  for mode in ('pizza','vt','rush','ddr'):
   page=browser.new_page(viewport={'width':w,'height':h},has_touch=w!=1200,is_mobile=w!=1200,service_workers='block');page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content(f'<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="app"><div id="{mode}-root"></div></main></body></html>')
   page.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}''')
   page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
   for f in ['content-movement.js','mobile-movement.js','content-gate2-arena.js','content-brontanas.js','vertrag-survival.js','content-pizza.js','content-rush.js','content-ddr.js']:
    page.add_script_tag(content=(base/f).read_text())
   ui='MIDIR_VERTRAG' if mode=='vt' else f'MIDIR_{mode.upper()}_UI'
   if mode=='rush': page.evaluate("MIDIR_RUSH_UI.importState({config:{difficulty:'hs',party:2}})")
   page.evaluate(f'{ui}.mount()')
   if mode=='vt':
    page.locator('[data-vt="endless"]').click();page.locator('[data-vt="defense:standard"]').click()
   else:
    page.locator(f'[data-{mode}="start"]').click()
    if mode=='pizza':page.locator('[data-pizza="confirm-start"]').click()
   bar=page.locator('.content-skillbar');canvas=page.locator(f'#{mode}-canvas');canvas.wait_for();anchor=bar.locator(f'[data-{mode}="anchor"]');assert anchor.locator('.content-skill-key').inner_text()=='Q';barbox=bar.bounding_box();canbox=canvas.bounding_box()
   if w==1200:
    assert barbox['y']+barbox['height']<=canbox['y']+1,(mode,barbox,canbox)
    assert page.evaluate("new Set([...document.querySelectorAll('.content-skillbar .content-skill')].map(b=>Math.round(b.getBoundingClientRect().top))).size===1")
    # Actual native mouse right-click, including the disabled skill case after pausing.
    page.locator(f'[data-{mode}="pause"]').click();assert anchor.is_disabled()
    anchor.scroll_into_view_if_needed();bb=anchor.bounding_box();page.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2,button='right')
    dlg=page.locator('.content-key-dialog');assert dlg.is_visible(),mode
    page.keyboard.press('w');assert 'reserved' in dlg.locator('[role=status]').inner_text();page.keyboard.press('Tab');dlg.wait_for(state='detached');assert anchor.locator('.content-skill-key').inner_text()=='TAB';assert page.evaluate(f'{ui}.exportState().keys.anchor').lower()=='tab';assert page.locator(f'[data-{mode}="pause"]').inner_text()=='Resume'
    page.locator(f'[data-{mode}="pause"]').click();page.keyboard.press('Tab');assert anchor.get_attribute('aria-pressed')=='true';page.keyboard.press('Tab');assert anchor.get_attribute('aria-pressed')=='false'
    # Capture while running, confirm no new run, cancel restores running state and key.
    anchor.click(button='right');assert dlg.is_visible();assert page.locator(f'[data-{mode}="pause"]').inner_text()=='Resume';page.keyboard.press('Escape');dlg.wait_for(state='detached');assert anchor.locator('.content-skill-key').inner_text()=='TAB';assert page.locator(f'[data-{mode}="pause"]').inner_text()=='Pause'
    anchor.click(button='right');page.keyboard.press('9');dlg.wait_for(state='detached');assert anchor.locator('.content-skill-key').inner_text()=='9';page.keyboard.press('9');assert anchor.get_attribute('aria-pressed')=='true';page.keyboard.press('9');assert anchor.get_attribute('aria-pressed')=='false'
   else:
    # No overlay on canvas; skill bar stays in a separate touch area.
    assert barbox['y']>=canbox['y']+canbox['height']-1 or barbox['x']+barbox['width']<=canbox['x']+1,(mode,w,barbox,canbox)
    assert anchor.is_visible() and page.locator('.midir-analog-pad').is_visible() and page.locator('.content-camera-pad').is_visible()
    anchor.click();assert anchor.get_attribute('aria-pressed')=='true';anchor.click();assert anchor.get_attribute('aria-pressed')=='false'
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(mode,w,page.evaluate('[document.documentElement.scrollWidth,innerWidth]'));assert not errors,errors
   page.close()
  print(f'PASS {w}x{h}: all four skillbars, separate arena geometry, '+('right-click disabled skill, conflict, Tab and 9, cancel/pause restoration' if w==1200 else 'touch skill activation and separate movement controls'),flush=True)
 browser.close()
