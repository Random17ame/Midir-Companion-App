"""Live canvas and DOM behavior: resource gauges and the one-time relic skillbar update."""
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]/'Companion Files'
source=(base/'content-bastion.js').read_text().replace('g.MIDIR_BASTION={','g.runForTest=()=>run;g.MIDIR_BASTION={')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    for w,h in [(1200,850),(390,844)]:
        for kit in ('sg','ev','ag'):
            page=browser.new_page(viewport={'width':w,'height':h},has_touch=w<500,is_mobile=w<500)
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_content('<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="app"><section id="bastion-root" class="card bastion"></section></main></body></html>')
            page.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}})}""")
            page.add_style_tag(content=(base/'styles.css').read_text())
            for f in ('icon-packed-data.js','icon-packed.js','rotation-skill-icons.js','content-movement.js'):
                page.add_script_tag(content=(base/f).read_text())
            page.add_script_tag(content=source)
            page.evaluate('MIDIR_BASTION.mount()')
            page.locator(f'[data-kit="{kit}"]').click();page.locator('[data-start]').click()
            page.evaluate('runForTest().introTime=100');page.wait_for_function('!runForTest().awaitingIntro')
            page.locator('#ba-pause').click()
            if kit=='sg':
                page.evaluate('runForTest().r.virtue=42')
                page.wait_for_function('document.querySelector("#ba-virtue").style.left==="42%"')
                b=page.locator('#ba-virtue')
                assert not b.evaluate('el=>el.classList.contains("full")')
                page.evaluate('runForTest().r.virtue=100')
                page.wait_for_function('document.querySelector("#ba-virtue").classList.contains("full")')
                assert b.get_attribute('aria-valuenow')=='100'
            elif kit=='ev':
                page.evaluate('Object.assign(runForTest().r,{shells:19,pressure:82})')
            else:
                page.evaluate('Object.assign(runForTest().r,{bullets:3,energy:400})')
                page.locator('[data-arc="reload"]').wait_for()
            page.wait_for_timeout(150)
            canvas=page.locator('#ba-canvas')
            if w==1200:canvas.screenshot(path=f'/tmp/arcana0447-{kit}.png')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(kit,w)
            if kit=='ag':
                page.evaluate('let s=runForTest();s.pending=true;MIDIR_BASTION_CORE.rollAutoReload(s,()=>0)')
                page.locator('[data-boon="autoReload"]').click()
                assert page.locator('[data-arc="reload"]').count()==0
                assert page.locator('[data-arc="way"] kbd').inner_text()=='T'
                assert page.locator('[data-arc="shot"] kbd').inner_text()=='1'
                page.evaluate('let s=runForTest();s.r.bullets=1;MIDIR_BASTION_CORE.agAmmoSpend(s,2)')
                assert page.evaluate('runForTest().r.bullets')==18
            assert not errors,errors
            page.close()
        print(f'PASS {w}x{h}: actual browser HUD and Automatic Reload removal',flush=True)
    browser.close()
