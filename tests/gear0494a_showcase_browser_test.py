"""Real Chromium offline (file://) downloads, modal and layout checks."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp, sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1320,'height':900},accept_downloads=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((ROOT/'Arcana Companion.html').as_uri(),wait_until='domcontentloaded')
 page.wait_for_function('window.MIDIR_GEAR && window.MIDIR_GEAR_SHARE_ICONS')
 page.evaluate("""() => {
  const g=MIDIR_GEAR,p=g.normalize();p.base.arcana='sg';p.base.role='oath';p.sets[0].name='Sacred Guardian · Combat';p.sets[0].arcana='sg';p.sets[0].role='dps';
  const add=(type,name,slot,set,props={})=>{const i={...g.blankItem(type),name,...props};p.items.push(i);set.slots[slot]=i.id;return i;};
  const roles=[['Headgear','Ceann Bliana Bulwark Circlet','head'],['Bodywear','Ceann Bliana Bulwark Armor','body'],['Handgear','Forest Ranger Gloves','hands'],['Footwear','Forest Ranger Boots','feet'],['Accessory','Ancient Horned Ring','accessory1'],['Accessory','Ancient Horned Ring','accessory2'],['Wings','Other (Enchantable) Wings','robe'],['One-handed Axe','Nightbringer Raider Axe','main'],['Shield','Nightbringer Vanguard','off'],['Chain Blade','Nightbringer Infiltrator','secondaryMain'],['Red Echostone','Red Echostone','echo1'],['Blue Echostone','Blue Echostone','echo2'],['Silver Echostone','Silver Echostone','echo3']];
  for(const [type,name,slot] of roles)add(type,name,slot,p.base,{prefix:'Custom prefix',suffix:'Custom suffix',reforges:[{name:'Maximum HP or Magic Defense for Virtuous Oath',level:20},{name:'Protection',level:5}],stats:{hp:100,def:25,prot:12},echoGrade:30,echoStat:125});
  add('One-handed Axe','Soul Liberator Axe','main',p.sets[0],{prefix:'Amnesia',suffix:'Gamer',spiritLevel:100,grade:'Masterwork',gradeBonus:56,specialType:'R',specialLevel:7,ergRank:'S',ergLevel:50,reforges:[{name:'Windmill Damage',level:20},{name:'Max Attack Power',level:18}],murias:'Max Damage +30'});
  p.sets[0].slots.robe=null;p.titles.push({id:'t1',name:'Champion of Fahmes Ruin',kind:'secondary',bonuses:'Defense +12, Protection +11, Magic Defense +14, Magic Protection +8, Movement Speed +3%'});
  p.base.slots.title2='t1';window.fixtureGear=g.normalize(p);
  const root=document.createElement('div');root.id='export-test-root';root.style.margin='12px';root.innerHTML=g.previewView(window.fixtureGear);document.body.prepend(root);
  g.mountPreview(root.querySelector('#gear-vault-preview'),window.fixtureGear,next=>{window.fixtureGear=next;return true;},()=>window.fixtureGear);
 }""")
 root=page.locator('#export-test-root')
 # Exercise actual delegated UI button. No active-tab change for comparison.
 for format,compare in [('vertical',False),('horizontal',False),('square',False),('vertical',True),('horizontal',True),('square',True)]:
  root.locator('[data-gear-share="set"]').click()
  dlg=page.locator('[data-showcase-dialog]')
  assert dlg.is_visible()
  dlg.locator(f'input[name=format][value={format}]').check()
  if compare:dlg.locator('select[name=second]').select_option('set-1')
  with page.expect_download(timeout=30000) as event:dlg.get_by_role('button',name='Download PNG').click()
  download=event.value
  out=Path(tmp)/download.suggested_filename
  download.save_as(out)
  assert not dlg.count()
  with Image.open(out) as im:
   assert im.format=='PNG'
   w,h=im.size
   if format=='square':assert w==h
   elif format=='horizontal':assert w*9==h*16
   else:assert h>w
   print(format,'comparison' if compare else 'single',w,h,out.stat().st_size)
   if compare and format=='horizontal':
    # Optional visual QA artifact, not part of application release.
    if __import__('os').environ.get('SHOWCASE_PREVIEW'):im.thumbnail((1500,950));im.save(__import__('os').environ['SHOWCASE_PREVIEW'])
  assert page.evaluate('fixtureGear.active')=='base'
 # Preference remembered, second options cannot equal first, modal Escape dismiss.
 root.locator('[data-gear-share="set"]').click()
 dlg=page.locator('[data-showcase-dialog]')
 assert dlg.locator('input[value=square]').is_checked()
 assert dlg.locator('select[name=second] option[value=base]').is_disabled()
 page.screenshot(path='/tmp/arcana-export-dialog.png')
 page.keyboard.press('Escape');assert not dlg.count()
 # Single-item dialog does not expose comparison fields.
 root.locator('[data-gear-preview-slot="main"]').click()
 root.locator('[data-gear-share="main"]').click()
 dlg=page.locator('[data-showcase-dialog]');assert not dlg.locator('select[name=second]').count()
 with page.expect_download(timeout=30000) as event:dlg.get_by_role('button',name='Download PNG').click()
 event.value.save_as(Path(tmp)/'item.png')
 with Image.open(Path(tmp)/'item.png') as im:assert im.width==im.height
 assert not errors,errors
 browser.close()
print('PASS real offline Chromium modal, 6 set PNGs plus item PNG, format persistence, comparison and no page errors')
