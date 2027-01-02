"""Extract structured facts from the supplied 2026-12-30 guide (not shipped with the app).
Usage: python tools/build-gear-catalog.py GUIDE.docx
Only explicitly green entries are eligible as permanent-drop suggestions.
"""
import sys,re,json
from pathlib import Path
from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph
d=Document(sys.argv[1])
colors={'6aa84f':'game','cc0000':'rare','e69138':'seeker','674ea7':'event','1155cc':'recurring','351c75':'event'}
def spans(p):
 out=[]
 for r in p._p.xpath('.//w:r'):
  c=r.xpath('./w:rPr/w:color/@w:val')
  for node in r:
   if node.tag==qn('w:t'): out.extend((x,colors.get((c or [''])[0].lower(),'unknown')) for x in (node.text or ''))
   elif node.tag==qn('w:tab'):out.append(('\t','unknown'))
   elif node.tag==qn('w:br'):out.append(('\n','unknown'))
 return out
def availability(s): 
 c={v for x,v in s if x.strip() and v!='unknown'}
 return next(iter(c)) if len(c)==1 else 'unknown'
def clean(s):return re.sub(r'\s+',' ',s.strip())
slots={'head':'Headgear','body':'Bodywear','hand':'Handgear','feet':'Footwear','accessory':'Accessory','wing':'Wings','instrument':'Instrument','off hand':'Shield'}
sections={'Maximum Damage Enchants':'Max Damage','Maximum Damage Runner Ups':'Max Damage','Magic Attack Enchants':'Magic Attack','Magic Attack Runner Ups':'Magic Attack','Music Buff Effect':'Music Buff Effect','Fire Alchemy Enchants':'Fire Alchemy Damage','Water Alchemy Enchants':'Water Alchemy Damage','Defensive Enchants':'Protection','Attack Speed Enchants':'Attack Speed'}
weapon={'One Handed Melee':'One-handed Melee','Control Bar':'Control Bars','Two Handed Weapons':'Two-handed Melee','Close Combat Weapon Exclusive Section':'Two-handed Close Combat','Knuckle Exclusive Section':'Knuckles','Dual Gun Exclusive Section':'Dual Guns','Shuriken Exclusive Section':'Shuriken','Chain Blade Exclusive Section':'Chain Blade','Lances':'Lance','Shields/Physical Damage Off Hand':'Shield','Bows and Crossbows':'Bow/Crossbow','Wands':'Wand','Staves':'Staff','Scythes':'Scythe','Spellbook/Astrologer Orb/Magic Attack Off Hand':'Spellbook/Orb','Alchemy':'Cylinder'}
arcs={'Close Combat/Elemental Knight':'ek','Sacred Guardian':'sg','Lancer - Explosive Vanguard':'ev','Archery - Alchemic Sharpshooter':'as','Magic/Dark Diviner':'dd','Cleric/Bard - Harmonic Saint':'hs','Alchemy - Forbidden Alchemist':'fa','Gunslinger - Arsenal Gunner':'ag','Fighter - Blazing Brawler (Tifa)':'bb','Puppetry - Melodic Puppeteer (Muppets)':'mp','Archery - Support Shot':'support','Ninja - General Use':'ninja','Ninja - Sakura Abyss':'ninja','Chain Slash - Combat':'chain','Chain Slash - Death Mark':'chain','Astrologer':'astro','Bard - Non-Saint':'bard','Alchemy - Support':'alchemy','Production':'craft'}
ench=[]; titles={}; items={}; priorities={}; secondaryPriorities={}; head='';sub='';typ='';group='';tables={}
for el in d.element.body:
 if el.tag==qn('w:p'):
  p=Paragraph(el,d); t=p.text.strip()
  if p.style.name=='Heading 1':head=t;sub='';typ=''
  if p.style.name=='Heading 2':sub=t;typ=''
  if p.style.name in ['Heading 3','Heading 4'] and head=='Weapon Enchants':sub=t;typ=''
  if head in sections or head=='Weapon Enchants':
   if m:=re.match(r'^(.*?)\s*-\s*Prefix',t):typ=slots.get(m[1].lower().strip(),'')
   elif head=='Weapon Enchants' and sub in weapon:typ=weapon[sub]
   if not typ:continue
   a=spans(p); s=''.join(x for x,c in a)
   matches=list(re.finditer(r'(?:^|\t)[ ]*(\d+):[ ]*',s))
   if not matches:continue
   for j,m in enumerate(matches):
    chunk=s[m.end():matches[j+1].start() if j+1<len(matches) else len(s)].strip()
    nm=re.match(r'([^()]+?)\s*\(([^)]*)',chunk)
    if not nm:continue
    name=nm[1].strip()
    if not name or len(name)>90:continue
    pos=s.find(name,m.end()); av=availability(a[pos:pos+len(name)])
    # Do not recommend partial restricted rows, race or pre-enchanted entries.
    restricted=bool(re.search(r'Pre-Enchanted|\bOnly\b|Heavy Armor|Light Armor|Clothing|exclusive',chunk,re.I))
    if name in ('Vanished','Trajectory','Sunken','Trail','Stabbing','Tournai','Lively','Imp','Otter'):restricted=True
    ench.append({'type':typ,'side':'prefix' if j==0 and m.start()==0 else 'suffix','name':name,'stat':sections.get(head,'Weapon bonus'),'value':clean(nm[2]),'rank':int(m[1]),'availability':av,'restricted':restricted})
 elif el.tag==qn('w:tbl'):
  tb=Table(el,d); rows=tb.rows; hdr=[c.text.strip() for c in rows[0].cells]
  if head=='Titles' and hdr[0]=='Title Name':
   for r in rows[1:]:
    cells=r.cells; name=clean(cells[0].paragraphs[0].text).strip('*')
    if not name or '?' in name:continue
    av=availability(spans(cells[0].paragraphs[0]))
    entry=titles.setdefault(name,{'name':name,'kind':'secondary','availability':av,'bonuses':[]})
    value=clean(hdr[1]+': '+cells[1].text+'; '+cells[2].text)
    if value not in entry['bonuses']:entry['bonuses'].append(value)
  if head=='Gear Suggestions and Reforges' and sub in arcs:
   arc=arcs[sub]
   if 'Priority Reforges' in hdr:
    idx=hdr.index('Priority Reforges'); group=arc
    if arc in ('dd','hs'):
     tables[arc]=tables.get(arc,0)+1;group=arc+(':'+'staff' if arc=='dd' and tables[arc]==1 else ':wand' if arc=='dd' else ':cleric' if tables[arc]==1 else ':bard')
    pmap=priorities.setdefault(group,{})
    smap=secondaryPriorities.setdefault(group,{})
    si=hdr.index('Secondary Reforges') if 'Secondary Reforges' in hdr else None
    for r in rows[1:]:
     slot=clean(r.cells[0].text)
     if not slot:continue
     vals=[clean(x.lstrip('-• ')) for x in r.cells[idx].text.splitlines() if x.strip()]
     if vals:pmap.setdefault(slot,[]).extend(x for x in vals if x not in pmap.get(slot,[]))
     if si is not None:
      vals=[clean(x.lstrip('-• ')) for x in r.cells[si].text.splitlines() if x.strip()]
      if vals:smap.setdefault(slot,[]).extend(x for x in vals if x not in smap.get(slot,[]))
   if hdr[0]=='Set Name':
    for ri,r in enumerate(rows[1:]):
     if r.cells[0].text.startswith('Notes') or any(re.search(r'^\s*\+\d',c.text) for c in r.cells[1:]):continue # skip notes and effect rows
     for i,ctype in enumerate(['Headgear','Bodywear','Handgear','Footwear','Robe','Accessory'],1):
      for p in r.cells[i].paragraphs:
       name=clean(p.text)
       if not name or len(name)>150 or name.startswith('+') or ' > ' in name:continue
       av=availability(spans(p))
       key=ctype+'|'+name
       item=items.setdefault(key,{'name':name,'type':ctype,'availability':av,'arcana':[]})
       if arc not in item['arcana']:item['arcana'].append(arc)
       if ri+2<len(rows) and rows[ri+2].cells[0].text==r.cells[0].text:
        effects=[]
        for line in rows[ri+2].cells[i].text.splitlines():
         m=re.match(r'^\s*\+(\d+)(?:[-–](\d+))?\s+(.+)',line)
         if m:effects.append({'name':clean(m[3]),'min':int(m[1]),'max':int(m[2] or m[1]),'threshold':10})
        if effects:item['setEffects']=effects
# Curated primary titles; facts from supplied guide and user's footage; no visual effects.
main=[
('Who Silenced all Doubts','Max Damage +38; Magic Attack +60; Alchemy Damage +45','game'),
('the Agony and the Ecstasy','Max Damage +33; Magic Attack +55; Defense +30; Magic Defense +30; Protection +15; Magic Protection +15; Movement Speed +2%','game'),
('Whose Memories Shall Never Fade','Max Damage +33; Magic Attack +55','game'),
('the Uniter of Dusk and Dawn','Max Damage +27; Magic Attack +50; Protection +15; Magic Protection +15; Movement Speed +2%','game'),
('the Phantasmic Dreamer','Max Damage +25; Magic Attack +25; Alchemy Damage +40','game'),
('the Maestro','Battlefield Overture Buff Effect +8; Vivace Buff Effect +8; March Song Buff Effect +8; Enduring Melody Buff Effect +10; Harvest Song Buff Effect +10','game'),
('Star of the Dawn','Max Damage +20','game'),
('the Master of Meteor Strike','Magic Attack +50','game'),
('the Master of Battle Astrology','Magic Attack +50','game'),
('the Light in the Abyss','Max Damage +25; Max HP +200; Protection +15; Magic Protection +15','game'),
('the Flame of the Icebound Reverie','Max Damage +25; Magic Attack +45; Protection +15; Magic Protection +15','game'),
('the Usurper of the Abyssal Throne','Max Damage +20; Magic Attack +40','game'),
('the Master of Party Healing','Healing +20%; Wound Cure +10%','game')]
for x in ['Battlefield Overture','Vivace','March Song','Enduring Melody','Harvest Song','Golden Time','Crisis','Shields','Fragmentation','Synthesis','Charging Strike','Drop Kick','Shadow Bind','Hydra Transmutation','Elemental Wave','Chain Cylinder','Carpentry']:
 main.append(('the Master of '+x,x+' skill bonus','game'))
for name,bonus,av in main:titles['main:'+name]={'name':name,'kind':'main','availability':av,'bonuses':[bonus]}
# Weapon lists use explicit exact class categories; ordering is context only.
weapons={
'One-handed Sword':['Soul Liberator Sword','Nightbringer Assault','Perseus Steeled Sword','Divine Bastard Sword','Celtic Royal Knight Sword','Pilgrim Sword','Demonic Death Knight Sword'],
'Two-handed Sword':['Soul Liberator Greatsword','Soluna Blade','Nightbringer Warlord','Perseus Monumental Blade','Celtic Errant Blade','Divine Blade','Frosted Borealis Blade','Fanatic Greatsword'],
'One-handed Axe':['Soul Liberator Axe','Nightbringer Raider Axe','Celtic Royal Battle Axe','Celtic Battle Axe'],
'Two-handed Axe':['Soul Liberator Greataxe','Nightbringer Berserker','Perseus Cleaving Warrior Axe','Celtic Royal Warrior Axe'],
'One-handed Blunt Weapon':['Soul Liberator Hammer','Nightbringer Enforcer','Perseus Brutal Warhammer','Frosted Borealis Hammer'],
'Two-handed Blunt Weapon':['Soul Liberator Greathammer','Celtic Royal Warrior Hammer'],
'Shield':['Soul Liberator Shield','Soul Liberator Greatshield','Nightbringer Vanguard','Perseus Vigilant Shield','Divine Shield','Demonic Fear Shield','Massive Despair Shield'],
'Lance':['Soul Liberator Lance','Nightbringer Spearhead','Perseus Tempestuous Lance','Celtic Clashing Lance','Divine Short Lance','Lance of Blossoming Memories'],
'Bow':['Soul Liberator Bow','Bow of Ruination','Nightbringer Predator','Demolition Breaker Bow','Perseus Voiceless Bow','Celtic Ancient Bow'],
'Crossbow':['Soul Liberator Crossbow','Nightbringer Rogue','Perseus Dynamic Crossbow','Divine Crossbow','Celtic Royal Crossbow','Crossbow of Blooming Memories'],
'Arrows':['Soul Liberator Arrow','Arrow of Ruination','Nightbringer Huntsman','Demolition Breaker Arrow','Perseus Voiceless Arrow','Bhafel Huntress','Piercing Forest Arrows'],
'Bolts':['Soul Liberator Bolt','Nightbringer Hawkeye Bolts','Perseus Dynamic Bolts','Sharp Bolts'],
'Staff':['Soul Liberator Staff','Lord of Ruination Staff','Nightbringer Inquisitor','Demolition Deepglow Staff','Perseus Mystic Staff','Celtic Druid Staff'],
'Wand':['Soul Liberator Wand','Nightbringer Elementalist','Perseus Arcane Wand','Divine Tribolt Wand','Celtic Tribolt Wand','Tribolt Wand of Blossoming Memories'],
'Spellbook':['Soul Liberator Grimore','Nightbringer Prophet','Perseus Forbidden Spellbook','Divine Spellbook','Holy Eagle Mask'],
'Healing Wand':['Soul Liberator Healing Wand','Nightbringer Savior Healing Wand','Tikka Wood Healing Wand'],
'Instrument':['Soul Liberator Lyre','Demonic Gloomy Sunday','Lute of Blossoming Memories'],
'Cylinder':['Soul Liberator Cylinder','Nightbringer Technician','Perseus Tyrannus Cylinder','Revenant Insight Cylinder','Celtic Tetra Cylinder','Cylinder of Blossoming Memories'],
'Guard Cylinder':['Soul Liberator Guard Cylinder','Nightbringer Moderato Guard Cylinder','Perseus Tyrannus Guard Cylinder','Revenant Insight Guard Cylinder','Guard Cylinder'],
'Dual Guns':['Soul Liberator Dual Guns','Nightbringer Vanquisher','Perseus Thundering Dual Guns','Divine Cinnsealach L2','Celtic Dowra Ace','Dual Guns of Blossoming Memories'],
'Knuckles':['Soul Liberator Knuckles','Nightbringer Vagabond','Perseus Tormented Knuckle','Revenant Splinter Knuckle','Celtic Edge Knuckles','Knuckles of Blossoming Memories'],
'Control Bars':['Soul Liberator Control Bars','Nightbringer Trickster','Perseus Conflict Control Bar','Revenant Lunatic Control Bar','Celtic Control Bar','Control Bar of Blossoming Memories'],
'Marionette':['Soul Liberator Marionette','Nightbringer Iris Tear Marionette','Fallen Pierrot Figure'],
'Shuriken':['Soul Liberator Shuriken','Nightbringer Infiltrator','Perseus Swift Shuriken','Celtic Throwing Star','Anju’s Shuriken'],
'Chain Blade':['Soul Liberator Chain Blade','Nightbringer Wraith','Perseus Rending Chain Blade','Celtic Howling Chain Blade','Cutthroat Chain Blade'],
'Scythe':['Soul Liberator Scythe','Nightbringer Observer','Perseus Peregrine Scythe','Celtic Triplicity Scythe','Scythe of Blossoming Memories'],
'Astrology Orb':['Soul Liberator Orb','Nightbringer Vega','Perseus Arcturus Orb','Canopus Orb']}
# Only the five supported tiers; older or exceptional pieces remain manual.
for ty in weapons:weapons[ty]=[n for n in weapons[ty] if re.search(r'Perseus|Demolition|Ruination|Nightbringer|Soul Liberator',n,re.I)]
# Common guide accessories and individual variants, kept selectable even when acquisition is not established.
extras={'Accessory':['Ancient Horned Ring','Drosera','Irusan’s Bell','Unfinished Reverie’s Diadem Halo'],'Footwear':['Forest Ranger Boots','Troubadour’s Boots','Troubadour’s Heels'],'Headgear':['Hyperion Eclipse Helionic Helm','Hyperion Eclipse Selenian Diadema','Troubadour’s Wig and Chapeau','Troubadour’s Wig and Hat','Saint Guardian Helmet'],'Bodywear':['Special Hyperion Eclipse Full Chiton','Special Hyperion Eclipse Light Chiton'],'Handgear':['Forest Ranger Gloves'],'Robe':['Destructive Robe','Abyssal Robe']}
for ty,ww in extras.items():
 for n in ww:items.setdefault(ty+'|'+n,{'name':n,'type':ty,'availability':'unknown','arcana':[]})
# Named armor families from official Dungeon RE:Fine and New Rise patch notes.
# Gender variants are tracked under a common model name; the user may edit the name.
refined={
'Headgear':['Refined Dustin Silver Knight Helm','Refined Hebona Circlet','Refined Bohemian Hat','Refined Languhiris Chaser Circlet'],
'Bodywear':['Refined Dustin Silver Knight Armor','Refined Royal Knight Armor','Refined Northern Lights Armor','Refined Hebona Wear','Refined Bohemian Wear','Refined Languhiris Chaser Armor'],
'Handgear':['Refined Dustin Silver Knight Vambraces','Refined Royal Knight Gauntlets','Refined Northern Lights Gauntlets','Refined Bohemian Band','Refined Bohemian Flower Band','Refined Languhiris Chaser Gloves'],
'Footwear':['Refined Dustin Silver Knight Greaves','Refined Royal Knight Boots','Refined Northern Lights Greaves','Refined Bohemian Shoes','Refined Languhiris Chaser Boots']}
for ty,ww in refined.items():
 for n in ww:items.setdefault(ty+'|'+n,{'name':n,'type':ty,'availability':'game','arcana':[],'source':'Uladh dungeons / crafting'})
# Specific documented Shineseeker pieces; permanent source announced by Nexon Jan 2026.
for ty,n,efs in [('Footwear','Forest Ranger Boots',[('Eweca Movement Speed Boost',10)]),('Handgear','Forest Ranger Gloves',[('Effective Range Boost',10)]),('Bodywear','Special Forest Ranger Hooded Outfit',[('Max Damage Increase',10),('Attack Speed Increase',10)])]:
 items[ty+'|'+n]={'name':n,'type':ty,'availability':'game','arcana':['as','support'],'source':'Alby Shineseeker','setEffects':[{'name':k,'min':v,'max':v,'threshold':10} for k,v in efs]}
for item in items.values():
 if any(n in item['name'] for n in ('Hyperion Eclipse','Troubadour','Elemental Harmony','Forest Ranger')):
  item['availability']='game';item['source']='Alby Shineseeker'
# Documented individual rolls; unknown ranges deliberately not invented.
for n,efs in {'Refined Bohemian Hat':[('Magnum Shot Enhancement',2,4),('Support Shot Enhancement',2,4),('Max Damage Boost',2,2),('Critical Damage Boost',3,3)],'Refined Hebona Circlet':[('Icebolt Enhancement',2,4),('Firebolt Enhancement',1,4),('Critical Damage Boost',2,2),('Magic Element Mastery Damage Increase',3,3)],'Refined Languhiris Chaser Circlet':[('Max Damage Boost',3,3),('Critical Damage Boost',2,2),('Attack Speed Increase',1,4),('Stamina Usage Reduction',2,4)]}.items():
 items['Headgear|'+n]['setEffects']=[{'name':name,'min':lo,'max':hi,'threshold':10} for name,lo,hi in efs]
for ty,ww in weapons.items():
 for n in ww:items[ty+'|'+n]={'name':n,'type':ty,'availability':'unknown' if n=='Soluna Blade' else 'game','arcana':[]}
# Unnumbered weapon-exclusive entries in the guide are not parsed by the ranked table reader.
exclusive=[
('Knuckles','prefix','Menacing','+50-60'),('Knuckles','prefix','Speedy','+17-25'),('Knuckles','suffix','Reenactment','+60-80, +2-3 PL'),
('Dual Guns','prefix','Crucial','+50-60, +4-6 Attack Speed'),('Dual Guns','prefix','Whirlwind','+18-25, +3-6 Attack Speed'),('Dual Guns','suffix','Impact','+60-80, +2-3 PL'),('Dual Guns','suffix','Fury','+20-45, +1-3 PL'),('Dual Guns','suffix','Sharpshooter','+20-35, +3-6 Attack Speed'),
('Shuriken','prefix','Shackled','+50-60, +100 HP'),('Shuriken','prefix','Stellar','+20-50, +1-3 PL'),('Shuriken','suffix','Remnant','+60-80, +2-3 PL'),
('Chain Blade','prefix','Dark','+50-60'),('Chain Blade','suffix','Afterimage','+60-80, +2-3 PL'),('Chain Blade','suffix','Inferno','+20-50, +1-3 PL')]
for ty,side,n,val in exclusive:
 av='unknown'
 for para in d.paragraphs:
  sp=spans(para);txt=''.join(x for x,c in sp);match=re.search(r'-\s*'+re.escape(n)+r'\s*\(',txt)
  if match:
   pos=txt.find(n,match.start());av=availability(sp[pos:pos+len(n)]);break
 ench.append({'type':ty,'side':side,'name':n,'stat':'Weapon bonus','value':val,'rank':1,'availability':av,'restricted':False})
from gear_catalog_audit import apply_audit
apply_audit(items,weapons,ench)
# 493i audited body classes and verified wing records. Preserve the guide's other fields.
overlay=Path('tools/gear-body-wings-overlay.json')
if overlay.exists():
 for entry in json.loads(overlay.read_text()):
  key=entry['type']+'|'+entry['name']
  if entry['type']=='Wings':
   items.pop('Robe|'+entry['name'],None)
   items[key]=entry
  elif key in items:items[key]['armorClass']=entry['armorClass']
  else:items[key]=entry

# Recurring event equipment: select existing owned pieces without acquisition advice.
event_overlay=Path('tools/gear-event-overlay.json')
if event_overlay.exists():
 data=json.loads(event_overlay.read_text())
 for entry in data['items']: items[entry['type']+'|'+entry['name']]=entry
 ench.extend(data['enchants'])

# No automatic advice for unknown or restricted names. De-duplicate exact facts.
ench=list({(e['type'],e['side'],e['name'],e['stat']):e for e in ench}.values())
# Guide alternatives are distinct names at a shared rank.
ench=[out for e in ench for out in ([dict(e,name=n,rankGroup=e['name']) for n in e['name'].split('/')] if e['name'] in ('Maddening/Edgy','Dusky/Unflagging') else [dict(e,name='Conqueror',value='+'+e['value'])] if e['name']=='Conqueror +' else [e])]
murias=[]
src=Path('Companion Files/reforge-simulator.js').read_text()
import ast
for row in ast.literal_eval(src[src.index('[',src.index('const MURIAS_EFFECTS=')):src.index('].map',src.index('const MURIAS_EFFECTS='))+1]):
 murias.append({'name':row[0],'max':row[1]})
# Curated post-guide corrections, including current in-game Arcana title bonuses.
overlay=Path(__file__).with_name('gear-title-enchant-overlay.json')
if overlay.exists():
 edits=json.loads(overlay.read_text())
 for entry in edits.get('titles',[]):
  names={entry['name'].casefold(),*(n.casefold() for n in entry.get('legacyNames',[]))}
  for key in list(titles):
   if titles[key]['kind']==entry['kind'] and titles[key]['name'].casefold() in names: del titles[key]
  titles[entry['kind']+':'+entry['name']]=entry
 for entry in edits.get('enchants',[]):
  ench[:]=[x for x in ench if (x['type'],x['side'],x['name'])!=(entry['type'],entry['side'],entry['name'])]
  ench.append(entry)
out={'murias':murias,'version':1,'date':'2026-12-30','items':list(items.values()),'enchants':ench,'titles':list(titles.values()),'priorities':priorities,'secondaryPriorities':secondaryPriorities,'weapons':weapons}
Path('Companion Files/gear-catalog.js').write_text('/* Structured game facts from Cryozen7, supplied BiS guide 2026-12-30; availability is conservative. */\nwindow.MIDIR_GEAR_CATALOG='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(items),len(ench),sum(e['availability']=='game' and not e['restricted'] for e in ench),len(titles),list(priorities))
