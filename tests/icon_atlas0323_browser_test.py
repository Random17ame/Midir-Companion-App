"""Browser verifies decoded icons and real feature UI with no loose icon files.
Uses injected local scripts because the test runner blocks file:// and loopback navigation.
"""
from pathlib import Path
import base64,sys,os
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
base=root/'Companion Files'
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.select('script[src]') if e['src']!='pwa.js']
for e in soup.find_all(['script','link','base']):e.decompose()
assert not (base/'assets/icons').exists()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in [(1200,850),(390,844),(320,700)]:
  if os.getenv("ATLAS_TEST_WIDTH") and width!=int(os.environ["ATLAS_TEST_WIDTH"]):continue
  page=b.new_page(viewport={'width':width,'height':height},has_touch=width<500)
  page.set_default_timeout(6000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup))
  for file in ['styles.css','theta-rhythm.css','vertrag-survival.css']:page.add_style_tag(content=(base/file).read_text())
  page.evaluate('''sources=>{for(const [name,code] of sources){const script=document.createElement('script');script.textContent=code+'\\n//# sourceURL='+name;document.head.append(script)}}''',[(file,(base/file).read_text()) for file in scripts])
  if width==1200:
   result=page.evaluate('''async()=>{let count=0;for(const k of MIDIR_ICON_ATLAS.keys()){const d=MIDIR_ICON_ATLAS.dimensions(k),im=new Image();im.src=MIDIR_ICON_URL(k);await im.decode();if(im.naturalWidth!==d.width||im.naturalHeight!==d.height)throw Error(k);count++}return count}''')
   assert result==1089
   print('PASS Chromium decoded all 1089 icons at exact dimensions',flush=True)
   if len(sys.argv)>1:
    original=Path(sys.argv[1]); items=[('assets/icons/'+x.relative_to(original).as_posix(),'data:image/png;base64,'+base64.b64encode(x.read_bytes()).decode()) for x in sorted(original.rglob('*.png'))];assert len(items) in (1085,1086,1087,1089)
    for start in range(0,len(items),40):
     bad=page.evaluate('''async pairs=>{const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});for(const [key,oldSrc] of pairs){const before=new Image(),after=new Image();before.src=oldSrc;after.src=MIDIR_ICON_URL(key);await Promise.all([before.decode(),after.decode()]);for(const [w,h] of [[before.naturalWidth,before.naturalHeight],[24,24],[48,48]]){canvas.width=w;canvas.height=h;ctx.clearRect(0,0,w,h);ctx.drawImage(before,0,0,w,h);const a=ctx.getImageData(0,0,w,h).data;ctx.clearRect(0,0,w,h);ctx.drawImage(after,0,0,w,h);const b=ctx.getImageData(0,0,w,h).data;if(a.some((v,i)=>v!==b[i]))return [key,w,h]}}return null}''',items[start:start+40]);assert not bad,bad
    print('PASS original versus atlas Chromium pixels for every icon at native, 24px and 48px',flush=True)
  def check(label,minimum=1):
   result=page.evaluate('''async()=>{const images=[...document.querySelectorAll('#app img')].filter(i=>i.src.startsWith('data:image/png;base64,'));await Promise.all(images.map(i=>i.decode()));return {count:images.length,broken:images.filter(i=>!i.naturalWidth||!i.naturalHeight).length,loose:[...document.querySelectorAll('#app img')].filter(i=>i.getAttribute('src')?.includes('assets/icons/')).length}}''')
   assert result['count']>=minimum and not result['broken'] and not result['loose'],(label,result)
   print('PASS',width,label,result['count'],'atlas icons',flush=True)
  page.locator('nav [data-page="debuff"]').click();check('Academy')
  page.locator('[data-act="acad-mode:rotation"]').click();check('Debuff opening')
  page.locator('nav [data-page="rotation"]').click();page.locator('#rotation-lab-arcana').select_option('as')
  page.locator('[data-act="hub:craft"]').click();page.locator('#craft-drawer-toggle').click();check('Rotation Crafter')
  page.locator('[data-act="hub:home"]').click();page.locator('#rotation-lab-arcana').select_option('sg');page.locator('[data-act="hub:oath"]').click()
  # SG checklist may start on the snapshot or planning page. Inspect existing DOM for atlas URLs.
  if page.locator('[data-act="sg-stats-later"]').count():page.locator('[data-act="sg-stats-later"]').click()
  page.locator('[data-act="sg-page:checklist"]').click();check('Oath checklist')
  page.locator('[data-act="hub:home"]').click();page.locator('#rotation-lab-arcana').select_option('dd');page.locator('[data-act="hub:theta"]').click();check('Theta menu',0)
  page.locator('[data-act="hub:home"]').click();page.locator('#rotation-lab-arcana').select_option('ev');page.locator('[data-act="hub:ev-defense"]').click();check('Tower Range Lab')
  assert not errors,errors
  page.close()
 b.close()
