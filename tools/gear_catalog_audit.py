"""January 2027 catalog audit. Manual corrections persist across guide rebuilds.
KR armor and scrolls: https://mabinogi.nexon.com/page/news/notice_view.asp?id=4893828
Twilight Fairy: original 2025-07-10 sale notice.
"""
def apply_audit(items, weapons, ench):
    def add(t,n,av='unknown',**kw):
        items[t+'|'+n]={'name':n,'type':t,'availability':av,'arcana':[],**kw}
    def merge(t, canonical, alternatives, **kw):
        rows=[items.pop(t+'|'+n,None) for n in [canonical,*alternatives]]
        rows=[r for r in rows if r]
        preferred=max(rows,key=lambda r:(bool(r.get('setEffects')),len(r.get('arcana',[])))) if rows else {}
        result={**preferred,'name':canonical,'type':t,'availability':preferred.get('availability','unknown'),'arcana':sorted({a for r in rows for a in r.get('arcana',[])}),'aliases':alternatives,**kw}
        items[t+'|'+canonical]=result
    for t,n in [('Headgear','Stat Roll:'),('Handgear','Loving Bond Stats:'),('Accessory','Pre Enchanted Accessories'),('Robe','Rath Royal Castle Residents Doll Bag')]:
        items.pop(t+'|'+n,None)
    # Copy shared set effects from the combined guide record to both distinct pieces.
    for t,combined,variants in [('Headgear','Hyperion Eclipse Helionic Helm/Selenian Diadema',['Hyperion Eclipse Helionic Helm','Hyperion Eclipse Selenian Diadema']),('Bodywear','Special Hyperion Eclipse Full/Light Chiton',['Special Hyperion Eclipse Full Chiton','Special Hyperion Eclipse Light Chiton'])]:
        source=items.pop(t+'|'+combined,{})
        for n in variants:
            items[t+'|'+n]={**items.get(t+'|'+n,{}),**source,'name':n,'type':t}
    merge('Headgear','Troubadour’s Wig and Chapeau/Hat',["Troubadour's Wig and Chapeau/Hat*",'Troubadour’s Wig and Chapeau','Troubadour’s Wig and Hat'])
    merge('Footwear','Troubadour’s Boots/Heels',["Troubadour's Boots/Heels",'Troubadour’s Boots','Troubadour’s Heels'])
    merge('Handgear',"Troubadour's Gloves",["Troubadour's Gloves*"])
    merge('Handgear','Ceann Bliana Scholar’s Ringband',['Ceann Bliana Scholar’s Ringbands'])
    merge('Bodywear','Special Seraphic Harmony/Symphony Attire',['Special Seraphic Symphony/Harmony Attire'])
    merge('Accessory','Irusan’s Bell',['Irusan’s Bell [PL 1]'],piercing=1)
    merge('Accessory','Unfinished Reverie’s Diadem Halo',['Unfinished Reverie’s Diadem Halo [PL 1]'],piercing=1)
    merge('Robe','Destructive Robe',['Destructive Robe [PL 3]'],piercing=3)
    items['Robe|Abyssal Robe']['piercing']=2
    add('Robe','Void Robe','game',piercing=1)
    add('Accessory','Tricolor Jeweled Ring')
    add('Headgear','Forest Ranger Wig and Hat','game',source='Alby Shineseeker',arcana=['as','support'],setEffects=[{'name':'Attack Delay Reduction','min':10,'max':10,'threshold':10}])
    # One selectable record per original/refined family; points remain editable and variants are aliases.
    for t,n in [('Bodywear','Cressida Wear'),('Handgear','Cressida Gloves'),('Footwear','Cressida Shoes'),('Headgear','Languhiris Chaser Circlet'),('Bodywear','Languhiris Chaser Armor'),('Handgear','Languhiris Chaser Gloves'),('Footwear','Languhiris Chaser Boots')]:
        merge(t,'Refined '+n,[n],displayName=n+' (Refined / Original)',variantFamily=True)
    for t,n in [('Headgear','Trinity Circlet'),('Bodywear','Trinity Wear'),('Handgear','Trinity Gloves (Female Only)'),('Footwear','Trinity Shoes')]:
        merge(t,n,['Refined '+n],displayName=n+' (Refined / Original)',variantFamily=True)
    for t,base,canonical,aliases in [
        ('Headgear','Bohemian Hat','Refined Bohemian Hat',['Bohemian Hat']),
        ('Bodywear','Bohemian Wear','Refined Bohemian Wear',['Bohemian Wear']),
        ('Handgear','Bohemian Band/Flower Band','Refined Bohemian Band',['Bohemian Band/Flower Band','Refined Bohemian Flower Band','Bohemian Band','Bohemian Flower Band']),
        ('Footwear','Bohemian Shoes','Refined Bohemian Shoes',['Bohemian Shoes'])]:
        variants=[items.get(t+'|'+n,{}) for n in [canonical,*aliases]]
        efs={}
        for v in variants:
            for e in v.get('setEffects',[]):
                if e['name'] not in efs:efs[e['name']]=dict(e)
                else:
                    efs[e['name']]['min']=min(efs[e['name']]['min'],e['min'])
                    efs[e['name']]['max']=max(efs[e['name']]['max'],e['max'])
        merge(t,canonical,aliases,displayName=base+' (Refined / Original)',variantFamily=True,setEffects=list(efs.values()))
    def effects(*ns):return [{'name':n,'min':10,'max':10,'threshold':10} for n in ns]
    for t,n,efs in [('Headgear','Twilight Fairy Wig',effects('Mana Shield Enhancement','Battle Astrology MP Recovery Enhancement')),('Bodywear','Twilight Fairy Casual Outfit',[]),('Bodywear','Twilight Fairy Ceremonial Outfit',[]),('Bodywear','Special Twilight Fairy Casual Wear/Dress',effects('Meridian Sweep Enhancement','Nova Blast Enhancement')),('Bodywear','Special Twilight Fairy Ceremonial Wear/Dress',effects('Meridian Sweep Enhancement','Nova Blast Enhancement')),('Handgear','Twilight Fairy Gloves',effects('Battle Astrology Mastery Enhancement','Stellar Surge Enhancement')),('Footwear','Twilight Fairy Shoes',effects('Increased Critical Damage','Orbital Pulse Enhancement'))]:
        add(t,n,'game',source='Alby Shineseeker / Twilight Fairy Box',recommend=True,arcana=['astro'],setEffects=efs)
    # Two existing, explicitly requested lower tier exceptions.
    for t,n in [('Healing Wand','Tikka Wood Healing Wand'),('Instrument','Demonic Gloomy Sunday')]:
        weapons[t].append(n);add(t,n,'game')
    for t,n in [('Healing Wand','Perseus Healing Wand'),('One-handed Axe','Perseus One-handed Axe')]:
        weapons[t].append(n);add(t,n,'unreleased',source='Upcoming KR/NA update; provisional name')
    for group,armor,names in [('Ethereal','Clothing',['Tudor Beret','Suit','Gloves','Shoes']),('Vigorous','Light Armor',['Leather Helmet','Armor','Gloves','Boots']),('Aegis','Heavy Armor',['Helmet','Guard','Gauntlets','Greaves'])]:
        for t,n in zip(['Headgear','Bodywear','Handgear','Footwear'],names):
            add(t,f'Duskbound {group} {n}','unreleased',armorClass=armor,source='KR Gorias / Tala Gach; provisional English name')
    # Material-specific variants. Keep Korean source names and provisional translation together.
    # Columns: prefix/suffix, Korean, provisional English, slot index, primary stat,
    # heavy/standard ranges (body: heavy/light/cloth; accessory: universal), secondary values.
    rows=[
    ('prefix','미련의','Lingering',0,'Max Damage',['37-41','28-32'],['+31 Min Damage, +24-28 Marionette Max Damage, +10 Defense, +50 Max HP','+23 Min Damage, +20-24 Marionette Max Damage, +10 Defense, +50 Max HP']),
    ('prefix','왜곡된','Distorted',1,'Max Damage',['53-57','68-72','51-55'],['+12-16 Marionette Max Damage','+14-18 Marionette Max Damage','+10-14 Marionette Max Damage']),
    ('prefix','과오의','Mistaken',2,'Max Damage',['31-35','23-27'],['+26-30 Marionette Max Damage','+20-24 Marionette Max Damage']),
    ('prefix','황량한','Desolate',3,'Max Damage',['29-33'],['+50 Max MP, +5 Critical']),
    ('prefix','집어삼키는','Devouring',0,'Magic Attack',['25-29','34-37'],[]),
    ('prefix','환각의','Hallucinatory',1,'Magic Attack',['51-55','57-61','66-70'],[]),
    ('prefix','박해의','Persecuting',2,'Magic Attack',['22-26','27-31'],[]),
    ('prefix','추방된','Exiled',3,'Magic Attack',['16-20'],[]),
    ('prefix','집착하는','Obsessive',0,'Alchemy Damage',['27-31','36-40'],[]),
    ('prefix','비틀린','Twisted',1,'Alchemy Damage',['13-17','21-25','30-34'],[]),
    ('prefix','추락하는','Falling',2,'Alchemy Damage',['24-28','34-38'],[]),
    ('prefix','절망의','Despair',3,'Alchemy Damage',['16-20'],[]),
    ('prefix','구휼의','Relief',0,'Healing Effect',['1-4','3-7'],[]),
    ('prefix','감싸는','Enveloping',1,'Healing Effect',['1-4','2-5','3-7'],[]),
    ('prefix','서약의','Vow',2,'Healing Effect',['1-4','3-7'],[]),
    ('prefix','속죄의','Atonement',3,'Healing Effect',['2-6'],[]),
    ('suffix','망집','Obsession',0,'Max Damage',['40-44','31-35'],['+48-52 Marionette Max Damage','+45-49 Marionette Max Damage']),
    ('suffix','기록','Record',1,'Max Damage',['53-57','68-72','51-55'],['+24-28 Marionette Max Damage','+26-30 Marionette Max Damage','+22-26 Marionette Max Damage']),
    # KR live note repeats Marionette damage on this row; avoid inventing a Max Damage roll.
    ('suffix','낙인','Brand',2,'Marionette Max Damage',['26-30','20-24'],[]),
    ('suffix','상흔','Scar',3,'Max Damage',['17-21'],[]),
    ('suffix','과부하','Overload',0,'Magic Attack',['28-32','34-38'],[]),
    ('suffix','재생','Regeneration',1,'Magic Attack',['51-55','57-61','66-70'],[]),
    ('suffix','잔해','Remnant',2,'Magic Attack',['21-25','25-29'],[]),
    ('suffix','이상','Ideal',3,'Magic Attack',['18-22'],[]),
    ('suffix','심층','Depth',0,'Alchemy Damage',['12-16','21-25'],[]),
    ('suffix','금기','Taboo',1,'Alchemy Damage',['11-15','18-22','26-30'],[]),
    ('suffix','멍에','Yoke',2,'Alchemy Damage',['11-15','16-20'],[]),
    ('suffix','구속','Restraint',3,'Alchemy Damage',['21-25'],[]),
    ('suffix','은총','Grace',0,'Healing Effect',['1-4','3-7'],[]),
    ('suffix','안식','Rest',1,'Healing Effect',['1-4','2-5','3-7'],[]),
    ('suffix','염원','Wish',2,'Healing Effect',['1-4','3-7'],[]),
    ('suffix','여정','Journey',3,'Healing Effect',['2-6'],[])]
    fixed={'왜곡된':'+5 Protection, +10 Magic Defense','과오의':'+5 Magic Defense, +50 Max Stamina','집어삼키는':'+50 Max Stamina, +5 Critical','환각의':'+20 Defense, +5 Critical','박해의':'+5 Protection, +25 Max Stamina','추방된':'+10 Magic Defense, +25 Max HP','집착하는':'+10 Magic Defense, +5 Magic Protection','비틀린':'+5 Magic Protection, +10 Balance','추락하는':'+15 Defense, +25 Max HP','절망의':'+5 Magic Protection, +25 Max HP','구휼의':'+15 Defense, +10 Balance','감싸는':'+50 Max HP, +10 Balance','서약의':'+5 Magic Protection, +25 Max Stamina','속죄의':'+25 Max MP','망집':'+5 Protection, +10 Magic Protection','기록':'+10 Defense, +50 Max HP','낙인':'+5 Defense, +5 Magic Protection','상흔':'+10 Balance','과부하':'+10 Defense, +50 Max HP','재생':'+10 Magic Protection, +10 Balance','잔해':'+25 Max MP, +5 Balance','이상':'+25 Max MP','심층':'+10 Balance, +5 Critical','금기':'+10 Protection, +5 Critical','멍에':'+5 Magic Defense, +50 Max MP','구속':'+50 Max Stamina','은총':'+50 Max MP, +10 Critical','안식':'+15 Defense, +10 Magic Defense','염원':'+5 Protection, +25 Max Stamina','여정':'+5 Magic Protection, +25 Max HP'}
    for side,kr,en,slot,stat,ranges,extra in rows:
        mats=[['Heavy Armor','Standard'],['Heavy Armor','Light Armor','Clothing'],['Heavy Armor','Standard'],['Any']][slot]
        types=[['Headgear'],['Bodywear'],['Handgear','Footwear'],['Accessory']][slot]
        for t in types:
            for j,(mat,r) in enumerate(zip(mats,ranges)):
                val='+'+r+(' %' if stat=='Healing Effect' else '')+' '+stat
                if extra:val+=', '+extra[j]
                if kr in fixed:val+=', '+fixed[kr]
                note=('KR note lists another ambiguous damage range: '+('29-33' if j==0 else '21-25')+'; omitted from selectable rolls') if kr=='낙인' else ''
                if t=='Footwear' and kr in ('추락하는','멍에'):val='Footwear roll not specified in KR notes';note=val
                ench.append({'name':en+' ('+kr+')'+(' — '+mat if mat!='Any' else ''),'type':t,'side':side,'stat':stat,'value':val,'availability':'unreleased','rank':1,'restricted':False,'krName':kr,'material':mat,'source':'KR live patch 4893828','note':note})
