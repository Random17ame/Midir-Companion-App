"""Render the actual Litany module + CSS in Chromium (no full app navigation)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    for width,height in ((1200,850),(390,844),(320,568)):
        page=browser.new_page(viewport={'width':width,'height':height})
        errors=[];page.on('pageerror',lambda ex:errors.append(str(ex)))
        page.set_content('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="labroot"></main></body></html>')
        page.add_style_tag(content=(root/'Companion Files/styles.css').read_text())
        for file in ('reforge-data.js','hs-litany-lab.js'):
            page.add_script_tag(content=(root/'Companion Files'/file).read_text())
        page.evaluate('''()=>{window.lab=window.MIDIR_HS_LITANY;window.s=lab.initial();s.output='dissonance';s.wandType='nightbringer';s.slots.acc1.enabled=true;s.slots.acc1.reforges[0]={key:'heal',level:3};window.locale='en';window.MIDIR_I18N={language:()=>locale};window.draw=()=>document.getElementById('labroot').innerHTML=lab.view(s);lab.init({get:()=>s,update:v=>{s=v;draw();}});draw()}''')
        assert 'Calibration required' in page.locator('.hsl-resultbar + small').inner_text()
        assert page.locator('[data-hsl-calibrate]').is_disabled()
        page.locator('[data-hsl-key="calibrationDefense"]').fill('-8.06');page.locator('[data-hsl-key="calibrationDefense"]').press('Tab')
        page.locator('[data-hsl-key="calibrationProtection"]').fill('-1.61');page.locator('[data-hsl-key="calibrationProtection"]').press('Tab')
        page.locator('[data-hsl-calibrate]').click()
        assert '8.06' in page.locator('.hsl-resultbar').inner_text()
        assert '1.612' in page.locator('.hsl-resultbar').inner_text()
        page.evaluate('()=>{s.slots.acc1.enabled=false;draw()}')
        assert '7.64' in page.locator('.hsl-resultbar').inner_text() or '7.639' in page.locator('.hsl-resultbar').inner_text()
        page.evaluate('()=>{s.wandType="none";draw()}')
        assert 'Calibration required' in page.locator('.hsl-resultbar + small').inner_text()
        assert '—' in page.locator('.hsl-resultbar').inner_text()
        page.locator('.hsl-settings').nth(1).evaluate('(el)=>el.open=true')
        page.locator('[data-hsl-key="mode"]').select_option('tooltip')
        page.locator('[data-hsl-key="protPerStack"]').fill('1.21');page.locator('[data-hsl-key="protPerStack"]').press('Tab')
        page.locator('.hsl-settings').nth(2).evaluate('(el)=>el.open=true')
        assert page.locator('.hsl-break-table').count()==0
        assert '74% → 73%' in page.locator('.hsl-breakpoints').inner_text()
        assert '72% → 70%' in page.locator('.hsl-breakpoints').inner_text()
        assert '1.61' in page.locator('.hsl-breakpoints').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
        for locale,text in [('ko','다음 구간'),('es','Umbrales de Midir')]:
            page.evaluate('(x)=>{window.locale=x;draw()}',locale)
            assert text in page.locator('#hsl').inner_text()
        assert not errors, errors
        print('PASS Litany calibration, tooltip, dynamic breakpoints, locale and layout',width,height,flush=True)
        page.close()
    browser.close()
