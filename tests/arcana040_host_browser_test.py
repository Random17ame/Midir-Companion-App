"""Injected install UI with simulated file/HTTPS origins and native-prompt doubles."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'Companion Files'
code='(function(location,history){'+(root/'pwa.js').read_text()+'})(window.testLocation,{replaceState(){}});'
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (390,1200):
  for configured in (False,True):
   pg=b.new_page(viewport={'width':width,'height':844});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content('<button id="midir-desktop-install">Install Companion</button>');pg.add_style_tag(content=(root/'styles.css').read_text())
   pg.evaluate('''configured=>{window.ARCANA_HOST_URL=configured?'https://arcana.example.invalid/':'';window.testLocation={protocol:'file:',origin:'null',pathname:'/Arcana Companion.html',hash:'',search:''};window.opens=[];window.messages=[];const peer={postMessage:(msg,target)=>messages.push({msg,target})};window.open=(url,...args)=>{opens.push({url,args});return peer};window.peer=peer;window.MIDIR_DESKTOP_PROFILE={prepare:async()=>new Blob(['fixture']),releaseMigration:()=>{}};const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});window.emit=(msg,origin,source)=>{const e=new Event('message');Object.defineProperties(e,{data:{value:msg},origin:{value:origin},source:{value:source}});window.dispatchEvent(e);};}''',configured)
   pg.add_script_tag(content=(root/'i18n.js').read_text());pg.add_script_tag(content=code);pg.locator('#midir-desktop-install').click();dlg=pg.locator('#midir-desktop-migration')
   if configured:
    dlg.locator('[data-prepare]').click();pg.wait_for_selector('[data-download]:not([hidden])');pg.evaluate("document.querySelector('[data-download]').dispatchEvent(new MouseEvent('click',{cancelable:true}))");dlg.locator('[data-transfer]').click();url=pg.evaluate('opens[0].url');assert url.startswith('https://arcana.example.invalid/#desktop-migration=');token=url.split('=')[-1];assert len(token)==32
    pg.evaluate('''token=>{const msg={type:'midir-desktop-migration-v1',token,step:'ready'};emit(msg,'https://wrong.invalid',peer);if(messages.length)throw Error('Untrusted origin');emit(msg,'https://arcana.example.invalid',peer);emit(msg,'https://arcana.example.invalid',peer)}''',token);assert pg.evaluate("messages.length===1&&messages[0].target==='https://arcana.example.invalid'&&messages[0].msg.blob instanceof Blob")
   else:
    assert dlg.locator('[data-transfer]').is_hidden() and dlg.locator('[data-skip]').is_hidden()
    for url in ('http://insecure.invalid/','https://user:pass@example.invalid/','javascript:alert(1)'):
     dlg.locator('#arcana-host-url').fill(url);dlg.locator('[data-open-host]').click();assert pg.evaluate('opens.length')==0
    dlg.locator('#arcana-host-url').fill('https://arcana.example.invalid/');dlg.locator('[data-open-host]').click();assert pg.evaluate('opens[0].args.includes("noopener,noreferrer")&&messages.length===0')
    for lang in ('ko','es','en'):
     pg.evaluate('(l)=>MIDIR_I18N.set(l)',lang);assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   assert not errors,errors;pg.close()
  pg=b.new_page(viewport={'width':width,'height':844});pg.set_content('<button id="midir-desktop-install">Install Companion</button>');pg.evaluate('''()=>{window.ARCANA_HOST_URL='';window.testLocation={protocol:'https:',origin:'https://unrelated-host.invalid',pathname:'/',hash:'',search:''};Object.defineProperty(window,'isSecureContext',{value:true});}''');pg.add_script_tag(content=code);pg.locator('#midir-desktop-install').click();assert pg.locator('#midir-desktop-migration').is_visible();pg.close()
  print(f'PASS {width}px configured-origin migration, safe manual URL fallback, independent hosted installation',flush=True)
 b.close()
