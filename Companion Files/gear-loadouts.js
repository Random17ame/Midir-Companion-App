/* Owned equipment planner. No simulator inventory or market access. */
(function(g){'use strict';
const C=g.MIDIR_GEAR_CATALOG||{items:[],enchants:[],titles:[],priorities:{},weapons:{}};
const A={ek:'Elemental Knight',hs:'Harmonic Saint',dd:'Dark Diviner',as:'Alchemic Sharpshooter',sg:'Sacred Guardian',ev:'Explosive Vanguard',ag:'Arsenal Gunner',fa:'Forbidden Alchemist',mp:'Melodic Puppeteer',bb:'Blazing Brawler',ninja:'Ninja',chain:'Chain Slash',astro:'Astrology',support:'Support Shot',bard:'Music',alchemy:'Alchemy Support',craft:'Crafting',melee:'Close Combat',archery:'Archery',magic:'Magic',dualgun:'Dual Guns',fighter:'Fighter',puppet:'Puppetry',lancer:'Lance',cleric:'Healing',other:'Other'};
const talentBase={melee:'ek',archery:'as',magic:'dd',dualgun:'ag',fighter:'bb',puppet:'mp',lancer:'ev',cleric:'hs'};
const melee=['One-handed Sword','One-handed Axe','One-handed Blunt Weapon','Two-handed Sword','Two-handed Axe','Two-handed Blunt Weapon'];
const loadoutWeapons={ek:melee,sg:melee,as:['Bow','Crossbow'],dd:['Staff','Wand'],hs:['Healing Wand','Instrument'],ev:['Lance'],ag:['Dual Guns'],fa:['Cylinder'],mp:['Control Bars'],bb:['Knuckles'],ninja:['Shuriken'],chain:['Chain Blade'],astro:['Scythe'],support:['Bow','Crossbow'],bard:['Instrument'],alchemy:['Cylinder'],cleric:['Healing Wand']};
const skillIcons={ek:'Dynavolt Smash',sg:'Divine Retribution',as:'Ignis Plume',dd:'Shadow Flare',hs:'Pulse of Purification',ev:'Dreadnought Burst',ag:'Bullet Barrage',fa:'Fangs of Stone',mp:'Cutting Chorus',bb:'Earthshaker',melee:'Smash',archery:'Magnum Shot',magic:'Fireball',dualgun:'Shooting Rush',fighter:'Charging Strike',puppet:'Act 7: Climactic Crash',lancer:'Lance Charge',cleric:'Healing',bard:'Playing Instrument',alchemy:'Water Cannon',chain:'Death Mark',support:'Support Shot',astro:'Fateweaver'};
function setIcon(x){const k=x.arcana||'other',extra={ninja:'assets/icons/skills/gui_icon_skill_003_3_4.png',craft:'assets/icons/skills/gui_icon_skill_000_1_9.png'},src=g.MIDIR_ROTATION_ICONS?.[oathSet(x)?'Virtuous Oath':fighterDebuff(x)?'Spinning Uppercut':musicRole(x.role)||k==='bard'?musicSkill(x)||skillIcons[k]:skillIcons[k]]||g.MIDIR_ROTATION_ICONS?.[skillIcons[k]]||(extra[k]&&g.MIDIR_ICON_URL?.(extra[k]));return src?'<img src="'+esc(src)+'" alt="">':art(k==='other'?'Bodywear':loadoutWeapons[talentBase[k]||k]?.[0]||'Title');}
const musicRole=r=>['music','musicNormal','musicInspiring','musicExcellent'].includes(r);
const musicSkill=s=>['Battlefield Overture','Vivace','Enduring Melody','March Song','Harvest Song','Lullaby'].find(n=>canon(s.skill).includes(canon(n)));
const oathSet=s=>s.arcana==='sg'&&s.role==='oath';
const fighterDebuff=s=>['bb','fighter'].includes(s.arcana)&&s.role==='debuff';
const defensiveStats=['Protection','Defense','Magic Defense','Magic Protection','Max HP'];
const R={general:'General',dps:'Damage',tank:'Defense',oath:'Virtuous Oath',music:'Music buffs (general)',musicNormal:'Music buffs · Normal',musicInspiring:'Music buffs · Inspiring',musicExcellent:'Music buffs · Excellent',heal:'Healing',debuff:'Debuff',utility:'Utility',craft:'Crafting'};
const types=['Headgear','Bodywear','Handgear','Footwear','Accessory','Robe','Wings','One-handed Sword','Two-handed Sword','One-handed Axe','Two-handed Axe','One-handed Blunt Weapon','Two-handed Blunt Weapon','Shield','Bow','Crossbow','Arrows','Bolts','Lance','Staff','Wand','Healing Wand','Spellbook','Instrument','Cylinder','Guard Cylinder','Knuckles','Dual Guns','Control Bars','Marionette','Shuriken','Chain Blade','Scythe','Astrology Orb','Other Weapon','Other Offhand','Red Echostone','Blue Echostone','Yellow Echostone','Silver Echostone','Black Echostone','Other Equipment'];
const armor={head:'Headgear',body:'Bodywear',hands:'Handgear',feet:'Footwear',accessory1:'Accessory',accessory2:'Accessory',robe:'Robe',wings:'Wings'};
const S=[['head','Headgear','Hat'],['body','Bodywear','Body'],['hands','Gloves','Glove'],['feet','Footwear','Boots'],['accessory1','Accessory 1','Accessory'],['accessory2','Accessory 2','Accessory'],['robe','Robe / Wings','Robe'],['main','Mainhand','One-handed Sword'],['off','Offhand','Shield'],['secondaryMain','Secondary Mainhand','Chain Blade'],['secondaryOff','Secondary Offhand','Shield'],['echo1','Echostone 1','Red Echostone'],['echo2','Echostone 2','Blue Echostone'],['echo3','Echostone 3','Yellow Echostone'],['title','Main Title','Title'],['title2','Secondary Title','Title']];
const slotMap=Object.fromEntries(S.map(s=>[s[0],s]));
const baseOnly=k=>k==='secondaryMain'||k==='secondaryOff';
const isTitle=k=>k==='title'||k==='title2';
const echo=t=>t.endsWith(' Echostone');
const offTypes=['Shield','Guard Cylinder','Spellbook','Arrows','Bolts','Marionette','Astrology Orb','One-handed Sword','One-handed Axe','One-handed Blunt Weapon','Other Offhand'];
const mainTypes=types.filter(t=>!Object.values(armor).includes(t)&&!echo(t)&&(!offTypes.includes(t)||t.startsWith('One-handed'))&&t!=='Other Equipment');
const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const str=(x,n=160)=>typeof x==='string'?x.trim().slice(0,n):'';
const num=(v,min=0,max=1e8)=>v===null||v===undefined||v===''?null:Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=x=>g.MIDIR_I18N?.t(x)||x, tr=x=>esc(T(x));
const clone=x=>JSON.parse(JSON.stringify(x));
const uid=()=> 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const validType=(slot,type)=>slot==='robe'?['Robe','Wings'].includes(type):armor[slot]?armor[slot]===type:slot.startsWith('echo')?echo(type):slot==='main'||slot==='secondaryMain'?mainTypes.includes(type):slot==='off'||slot==='secondaryOff'?offTypes.includes(type):false;
function itemTypeForSlot(slot,p){if(!slot)return types.slice();let avail=types.filter(t=>validType(slot,t));if(!p||slot==='secondaryMain')return avail;const s=activeSet(p),key=talentBase[s.arcana]||s.arcana;
 if(slot==='main'&&loadoutWeapons[key]){const w=key==='hs'&&s.arcana!=='cleric'?(s.role==='music'?['Instrument']:s.role==='heal'?['Healing Wand']:loadoutWeapons[key]):s.arcana==='cleric'?['Healing Wand']:loadoutWeapons[key];return avail.filter(t=>w.includes(t));}
 if(slot==='off'||slot==='secondaryOff'){const t=p.items.find(i=>i.id===resolve(p)[slot==='off'?'main':'secondaryMain'])?.type;const map={Cylinder:['Guard Cylinder'],Bow:['Arrows'],Crossbow:['Bolts'],Wand:['Spellbook','Shield','Other Offhand'],'Healing Wand':['Spellbook','Shield','Other Offhand'],Scythe:['Astrology Orb'],'Control Bars':['Marionette'],Staff:[],Knuckles:[],'Dual Guns':[],'Chain Blade':[],Instrument:[],Shuriken:[]};if(Object.hasOwn(map,t))return avail.filter(x=>map[t].includes(x));if(t?.startsWith('Two-handed'))return [];if(slot==='off'&&(key==='ag'||key==='bb'))return [];}
 return avail;
}
const grades=['','Common','Sturdy','Fine','Exquisite','Masterwork'];
const legacyGrade={Normal:'Common',Superior:'Fine',Excellent:'Exquisite'};
const normalizeGrade=v=>grades.includes(v)?v:legacyGrade[v]||'';
const catalogEntry=i=>C.items.find(x=>x.type===i.type&&(x.name===i.name||x.aliases?.includes(i.name)));
const enchantable=i=>i.type!=='Robe'&&!echo(i.type)&&catalogEntry(i)?.enchantable!==false;
const gradeTier=i=>/Soul Liberator/i.test(i.name)?'soul':/Nightbringer|Ruination/i.test(i.name)?'night':/Perseus|Demolition/i.test(i.name)?'perseus':'';
const halfGradeTypes=new Set(['One-handed Sword','One-handed Axe','One-handed Blunt Weapon','Bow','Arrows','Crossbow','Bolts','Control Bars','Marionette','Wand','Spellbook','Shield','Cylinder','Guard Cylinder','Scythe','Astrology Orb']);
const nightGradeRanges={Common:[12,12],Sturdy:[13.8,30],Fine:[31.8,48],Exquisite:[49.8,66],Masterwork:[67.8,84]};
function gradeSpec(i,grade=i.grade){
 const tier=gradeTier(i),weapon=mainTypes.includes(i.type)||offTypes.includes(i.type),factor=halfGradeTypes.has(i.type)?0.5:1;
 if(!weapon||!tier)return {min:0,max:null,exact:false,unit:weapon?'%':''};
 if(tier==='soul')return {min:112*factor,max:112*factor,exact:true,unit:'%',fixedGrade:'Masterwork'};
 const cap=(tier==='night'?84:56)*factor,r=tier==='night'?nightGradeRanges[grade]:null;
 return {min:r?r[0]*factor:0,max:r?r[1]*factor:cap,exact:!!r,unit:'%'};
}
function knownSetEffects(i){
 const entry=catalogEntry(i);if(!entry)return null;return entry.setEffects||[];
}
function normalizedEffects(i,old){
 const known=knownSetEffects(i);
 if(known===null)return (old||[]).slice(0,12).filter(x=>x.name&&x.points!==null).map(x=>({...x,points:Math.min(10,x.points)}));
 const entry=catalogEntry(i);
 return known.flatMap(e=>{const previous=(old||[]).find(x=>canon(x.name)===canon(e.name)),min=entry.variantFamily?0:e.min;
 const points=previous?.points===null||previous?.points===undefined?(!entry.variantFamily&&e.min===e.max?e.min:null):num(previous.points,min,10);
 return points===null?[]:[{name:e.name,points,threshold:e.threshold??10}];});
}
const holyFlameWeapon=['Min Damage +3','Min Damage +8','Max Damage +3','Max Damage +5','Max Damage +8','Critical +2','Critical +4','Min Damage +5, Critical +2','Max Damage +5, Critical +2'];
const holyFlameArmor=['Strength','Intelligence','Dexterity','Will','Luck'].flatMap(x=>[x+' +3',x+' +5']).concat(['Defense +1','Protection +1']);
function holyFlameOptions(i){return mainTypes.includes(i.type)?holyFlameWeapon:holyFlameArmor;}
function displayName(i){if(!i)return '';if(!i.type||echo(i.type))return i.name;
 const bless=i.blessing==='holy'?'Holy':i.blessing==='blessed'?'Blessed':i.blessing==='murias'||i.murias?'Imprinted':'';
 return [bless,i.prefix,i.suffix,mainTypes.includes(i.type)&&i.spiritLevel?'Spirit':'',i.name].filter(Boolean).join(' ');}
const blankItem=(type='Headgear')=>({id:uid(),name:'',type,grade:'',gradeBonus:null,quality:null,armorClass:'',prefix:null,suffix:null,enchantRolls:{},reforges:null,ergRank:'',ergLevel:null,darkErgLevel:null,specialType:'',specialLevel:null,spiritLevel:null,blessing:'',holyFlame:'',murias:'',setEffects:[],echoGrade:null,echoStat:null,stats:{},notes:''});
function cleanItem(x){
 if(!obj(x)||!safeId(x.id)||!types.includes(x.type)||(!echo(x.type)&&!str(x.name)))return null;
 if(x.type==='Robe'&&C.items.some(i=>i.type==='Wings'&&(i.name===x.name||i.aliases?.includes(x.name))))x={...x,type:'Wings'};
 const entry=catalogEntry(x),name=echo(x.type)?x.type:entry?.name||str(x.name),base={...x,name},grade=gradeTier(base)==='soul'?'Masterwork':normalizeGrade(x.grade),spec=gradeSpec(base,grade);
 // Migrate the old parser's displaced suffixes only if the target field is vacant.
 let prefix=x.prefix==='Conqueror +'?'Conqueror':x.prefix,suffix=x.suffix,enchantRolls={...(x.enchantRolls||{})};
 const artifact=v=>typeof v==='string'&&/^\d+:\s*/.test(v);
 if(artifact(prefix)){const fixed=prefix.replace(/^\d+:\s*/,'');if(!suffix&&enchantOptions(base,'suffix').some(e=>e.name===fixed)){suffix=fixed;prefix='';enchantRolls.suffix=enchantRolls.prefix;delete enchantRolls.prefix;}else prefix=fixed;}
 if(artifact(suffix))suffix=suffix.replace(/^\d+:\s*/,'');
 const blessing=!enchantable(base)?'':(['holy','blessed','murias'].includes(x.blessing)?x.blessing:(x.murias?'murias':''));
 const refs=Array.isArray(x.reforges)?x.reforges.slice(0,echo(x.type)?1:3).filter(obj).map(r=>({name:str(r.name),level:num(r.level,0,100)===null?null:Math.min(echo(x.type)&&/^Musical Knowledge (?:Excellent|Inspiring) Performance Rate$/.test(r.name)?6:25,Number(r.level))})).filter(r=>r.name):null;
 const effects=Array.isArray(x.setEffects)?x.setEffects.slice(0,12).filter(obj).map(r=>({name:str(r.name),points:num(r.points,0,100),threshold:num(r.threshold,1,100)})).filter(r=>r.name&&r.points!==null):[];
 return {id:x.id,name,type:x.type,grade,gradeBonus:spec.fixedGrade?spec.max:num(x.gradeBonus,spec.min,spec.max??10000),quality:num(x.quality,0,1000),armorClass:x.type==='Bodywear'?(['Clothing','Light Armor','Heavy Armor'].includes(x.armorClass)?x.armorClass:entry?.armorClass||'Light Armor'):str(x.armorClass,40),prefix:!enchantable(base)?null:prefix===null||prefix===undefined?null:str(prefix),suffix:!enchantable(base)?null:suffix===null||suffix===undefined?null:str(suffix),enchantRolls:Object.fromEntries(['prefix','suffix'].filter(k=>enchantable(base)&&Array.isArray(enchantRolls?.[k])).map(k=>[k,enchantRolls[k].slice(0,12).filter(obj).map(r=>({label:str(r.label,120),value:num(r.value,-100000,100000)})).filter(r=>r.label&&r.value!==null)])),reforges:refs,ergRank:['B','A','S'].includes(x.ergRank)?x.ergRank:'',ergLevel:num(x.ergLevel,0,50),darkErgLevel:mainTypes.includes(x.type)&&/Soul Liberator/i.test(name)&&x.type!=='Instrument'?num(x.darkErgLevel,0,50):null,specialType:['R','S'].includes(x.specialType)?x.specialType:'',specialLevel:num(x.specialLevel,0,8),spiritLevel:num(x.spiritLevel,1,100),blessing,holyFlame:blessing==='holy'&&holyFlameOptions(base).includes(x.holyFlame)?x.holyFlame:'',murias:blessing==='murias'?str(x.murias,200):'',setEffects:normalizedEffects(base,effects),echoGrade:echo(x.type)?num(x.echoGrade,1,30):null,echoStat:num(x.echoStat),stats:Object.fromEntries(['hp','def','prot','mdef','mprot','str','will','int','dex','maxDamage','magicAttack','alchemyDamage','musicBuff','healingEffect','piercing'].map(k=>[k,num(x.stats?.[k]??entry?.baseStats?.[k])]).filter(([,v])=>v!==null)),notes:str(x.notes,1000)};
}
function cleanSet(x,id,items,titles,base=false){
 const slots={};
 if(obj(x?.slots)){const old=x.slots;const shared=old.robe||old.wings|| (Object.hasOwn(old,'robe')?old.robe:old.wings);x={...x,slots:{...old}};if(shared!==undefined)x.slots.robe=shared;delete x.slots.wings;}
 for(const [k] of S){if(!base&&baseOnly(k))continue;if(!obj(x?.slots)||!Object.hasOwn(x.slots,k))continue;
 const v=x.slots[k];if(v===null){slots[k]=null;continue;}
 if(isTitle(k)){if(titles.some(t=>t.id===v&&t.kind===(k==='title'?'main':'secondary')))slots[k]=v;}
 else if(items.some(i=>i.id===v&&validType(k,i.type)))slots[k]=v;
 }
 const previous=Object.fromEntries(Object.entries(x?.previous||{}).filter(([k,v])=>slotMap[k]&&(isTitle(k)?titles.some(t=>t.id===v):items.some(i=>i.id===v&&validType(k,i.type)))));
 return {previous,id,name:base?'Base equipment':str(x?.name,80)||'Equipment set',arcana:Object.hasOwn(A,x?.arcana)?x.arcana:'other',role:Object.hasOwn(R,x?.role)?x.role:'general',skill:str(x?.skill,100),slots};
}
function normalize(x){
 const items=[],ids=new Set();for(const row of (Array.isArray(x?.items)?x.items:[]).slice(0,1500)){const i=cleanItem(row);if(i&&!ids.has(i.id)){ids.add(i.id);items.push(i);}}
 const titles=[];for(const row of (Array.isArray(x?.titles)?x.titles:[]).slice(0,1500)){if(!obj(row)||!safeId(row.id)||ids.has(row.id)||!['main','secondary'].includes(row.kind)||!str(row.name))continue;ids.add(row.id);const c=C.titles.find(t=>t.kind===row.kind&&(t.name.toLowerCase()===row.name.toLowerCase()||t.legacyNames?.some(n=>n.toLowerCase()===row.name.toLowerCase())));const old=str(row.bonuses,500);titles.push({id:row.id,name:c?.name||str(row.name),kind:row.kind,bonuses:c&&(!old||c.legacyBonuses?.includes(old))?str(c.bonuses.join("; "),500):old});}
 const base=cleanSet(x?.base,'base',items,titles,true),sets=[];const seen=new Set(['base']);
 for(const row of (Array.isArray(x?.sets)?x.sets:[]).slice(0,20)){if(!obj(row)||!safeId(row.id)||seen.has(row.id))continue;seen.add(row.id);sets.push(cleanSet(row,row.id,items,titles));}
 if(!sets.length&&!x?.initialized){sets.push(cleanSet({name:'Equipment set 1',arcana:'other',slots:{}},'set-1',items,titles));seen.add('set-1');}
 const active=seen.has(x?.active)?x.active:'base';
 const retained=cleanSet({slots:x?.retained},'base',items,titles,true).slots;
 const favorites=Array.isArray(x?.favorites)?[...new Set(x.favorites.filter(v=>typeof v==='string'&&v.length<=220).map(v=>{const c=C.titles.find(t=>t.legacyNames?.some(n=>t.kind+'|'+n.toLowerCase()===v));return c?c.kind+'|'+c.name.toLowerCase():v;}))].slice(0,1500):[];
 return {version:1,initialized:true,items,titles,base,sets,active,retained,favorites,goals:normalizeGoals(x?.goals),dismissed:Array.isArray(x?.dismissed)?x.dismissed.filter(v=>typeof v==='string').slice(0,2000):[]};
}
const activeSet=p=>p.sets.find(s=>s.id===p.active)||p.base;
function resolve(p,set=activeSet(p)){
 const out=set.id==='base'?{...p.base.slots}:{...p.retained,...set.slots};
 for(const k of ['secondaryMain','secondaryOff']){delete out[k];if(Object.hasOwn(p.base.slots,k))out[k]=p.base.slots[k];}
 return out;
}
function selectSet(p,id){if(![p.base,...p.sets].some(s=>s.id===id))return false;if(p.active!==id){p.retained=resolve(p);p.active=id;}return true;}
function removeItem(p,id){p.items=p.items.filter(x=>x.id!==id);for(const s of [p.base,...p.sets])for(const k of Object.keys(s.slots))if(s.slots[k]===id)delete s.slots[k];for(const k of Object.keys(p.retained))if(p.retained[k]===id)delete p.retained[k];}
function conflicts(p,slots){
 const used=new Set(),errs=[],colors=new Set();for(const [k,id] of Object.entries(slots)){if(!id||isTitle(k))continue;const i=p.items.find(x=>x.id===id);if(!i)continue;if(used.has(id))errs.push('Same physical item is assigned more than once: '+i.name);used.add(id);if(echo(i.type)){if(colors.has(i.type))errs.push('Only one Echostone of each color can be equipped: '+i.type);colors.add(i.type);}}
 for(const [m,o] of [['main','off'],['secondaryMain','secondaryOff']]){const a=p.items.find(i=>i.id===slots[m]),b=p.items.find(i=>i.id===slots[o]);if(!a||!b)continue;const pairs={Cylinder:['Guard Cylinder'],Bow:['Arrows'],Crossbow:['Bolts'],Wand:['Spellbook','Shield','Other Offhand'],Staff:[], 'Healing Wand':['Spellbook','Shield','Other Offhand'],Scythe:['Astrology Orb'], 'Control Bars':['Marionette'],Knuckles:[], 'Dual Guns':[], 'Chain Blade':[],Shuriken:[],Instrument:[]};if(a.type.startsWith('Two-handed')||Object.hasOwn(pairs,a.type)&&!pairs[a.type].includes(b.type))errs.push('Check weapon pairing: '+a.name+' / '+b.name);}
 return [...new Set(errs)];
}
function setSlot(p,k,val){const s=baseOnly(k)?p.base:activeSet(p);if(!slotMap[k])return false;const old=Object.hasOwn(s.slots,k)?s.slots[k]:undefined;if(val===undefined)delete s.slots[k];else if(val===null)s.slots[k]=null;else if(isTitle(k)?p.titles.some(t=>t.id===val&&t.kind===(k==='title'?'main':'secondary')):p.items.some(i=>i.id===val&&itemTypeForSlot(k,p).includes(i.type)))s.slots[k]=val;else return false;
 if(val&&(!isTitle(k))){const actual=resolve(p);if(Object.entries(actual).some(([kk,v])=>kk!==k&&v===val)){if(old===undefined)delete s.slots[k];else s.slots[k]=old;return false;}}
 return true;}
function references(p,id){return [p.base,...p.sets].filter(s=>Object.values(s.slots).includes(id));}
function enchantType(i){const t=i.type;if(/^One-handed/.test(t))return 'One-handed Melee';if(/^Two-handed/.test(t))return 'Two-handed Melee';if(t==='Bow'||t==='Crossbow')return 'Bow/Crossbow';if(t==='Spellbook'||t==='Astrology Orb')return 'Spellbook/Orb';if(t==='Healing Wand')return 'Wand';return t;}
function statsFor(set){if(musicRole(set.role)||set.arcana==='bard')return ['Music Buff Effect'];if(oathSet(set)||fighterDebuff(set)||set.arcana==='sg'&&set.role==='tank')return defensiveStats;if(set.role==='tank'||set.role==='oath'||set.role==='heal'||set.arcana==='hs')return ['Protection'];if((talentBase[set.arcana]||set.arcana)==='dd')return ['Magic Attack'];if(set.arcana==='fa'||set.arcana==='alchemy')return ['Water Alchemy Damage','Fire Alchemy Damage'];if(['ek','sg','ev','as','ag','mp','bb','chain','ninja','support','astro'].includes(talentBase[set.arcana]||set.arcana))return ['Max Damage'];return [];}
function enchantOptions(i,side,stats=[]){if(!enchantable(i))return [];const t=enchantType(i);const compatible=[t];if(['Lance','Knuckles','Dual Guns','Shuriken','Chain Blade','Scythe'].includes(i.type))compatible.push('Two-handed Melee');if(/^Two-handed/.test(i.type))compatible.push('Two-handed Close Combat');if(['Control Bars','Bow','Crossbow'].includes(i.type))compatible.push('One-handed Melee');return C.enchants.filter(e=>compatible.includes(e.type)&&e.side===side&&(!e.itemOnly||e.itemOnly===i.name)&&(!stats.length||stats.includes(e.stat)||e.stat==='Weapon bonus'));}
const canon=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function reforgeRows(i){const all=g.MIDIR_REFORGE_TABLE?.reforge||[],ex=g.MIDIR_REFORGE_TABLE?.exclusive||[];let t=i.type;if(echo(t)){const color=t.split(' ')[0];return g.MIDIR_ECHOSTONE_TALENTS?.pool(color,all,ex)||[];}
 let ct=({Accessory:'Accessories','Bow':'Bows and Crossbows',Crossbow:'Bows and Crossbows',Staff:'Wands and Staves',Wand:'Wands and Staves','Healing Wand':'Wands and Staves',Shield:'Shields',Cylinder:'Cylinders and Tower Cylinders','Guard Cylinder':'',Instrument:'Instruments','Chain Blade':'Chain Blades','Control Bars':'Control Bars','Dual Guns':'Dual Guns',Lance:'Lances',Knuckles:'Knuckles',Shuriken:'Shurikens',Scythe:'Scythes','Astrology Orb':'Orbs',Spellbook:'Spell Books'})[t]||t;if(/^One-handed/.test(t))ct='One-handed Melee Weapons';if(/^Two-handed/.test(t))ct='Two-handed Melee Weapons';
 return all.filter(x=>x.type.split(',').map(v=>v.trim()).includes(ct)).filter((r,n,a)=>a.findIndex(x=>x.name===r.name)===n);}
function priorityNames(set,slot,i,p,secondary=false){
 const eligible=reforgeRows(i),pick=names=>names.filter(n=>eligible.some(r=>r.name===n));
 const k=talentBase[set.arcana]||set.arcana;
 if(oathSet(set))return pick(secondary?['Protection','Defense','Max HP']:['Max HP','Defense','Protection']);
 if(k==='sg'&&set.role==='tank')return pick(secondary?['Defense','Max HP']:['Protection','Defense','Max HP']);
 if(k==='sg'){
  const sg={head:['Magic Shield Duration','Stampede Cooldown'],body:['Gen 2 Transformation: Duration'],hands:['Windmill Range','Combat Mastery Max Damage'],feet:['Minimum Charge Distance'],accessory1:['Windmill Damage','Max Attack Power'],accessory2:['Windmill Damage','Max Attack Power'],main:['Windmill Damage','Max Attack Power','Charge Damage'],off:['Protection','Defense']};
  const list=sg[slot]||[];const found=pick(list);if(found.length)return secondary?found.slice(1):found;
 }
 if(k==='bb'){
  const debuff={head:['Combo: Spinning Uppercut Cooldown','Combo: Charging Strike Cooldown','Combo: Somersault Kick Daze Success Rate'],body:['Combo: Spinning Uppercut Defense/Protection Reduction Rate','Combo: Somersault Kick Cooldown'],hands:['Combo: Spinning Uppercut Protection Reduction','Combo: Focused Fist Cooldown'],feet:['Combo: Spinning Uppercut Defense Reduction','Combo: Charging Strike Strike Distance'],main:['Combo: Somersault Kick Daze Duration'],accessory1:[],accessory2:[]};
  const damage={head:['Combo: Charging Strike Cooldown','Combo: Spinning Uppercut Cooldown','Combo: Drop Kick Cooldown','Combo: Focused Fist Full Charge Time Reduction'],body:['Combo: Spinning Uppercut Damage','Combo: Focused Fist Damage'],hands:['Combo Mastery Damage','Knuckle Mastery Max Damage','Combat Mastery Max Attack Power'],feet:['Combo: Drop Kick Damage','Combo: Somersault Kick Damage'],main:['Combo: Charging Strike Damage','Combo: Pummel Damage','Max Attack Power'],accessory1:['Max Attack Power'],accessory2:['Max Attack Power']};
  const map=fighterDebuff(set)?debuff:damage;const list=slot.startsWith('echo')?Object.values(map).flat():map[slot]||[];
  return pick(secondary?list.slice(1):list);
 }
 if(bardSet(set)&&(set.skill||set.role!=='music'&&musicRole(set.role))){
  const skill=musicSkill(set);
  const perf={musicNormal:'Normal',musicInspiring:'Inspiring',musicExcellent:'Excellent'}[set.role];
  const effects=perf?['Musical Knowledge '+perf+' Performance Effect',...(perf==='Normal'?[]:['Musical Knowledge '+perf+' Performance Rate'])]:[];
  const general=['Playing Instrument Music Buff Effect'];
  const skillLines=skill?eligible.filter(r=>r.name.startsWith(skill+' ')).map(r=>r.name):[];
  const list=[...new Set(slot==='main'||slot.startsWith('echo')?[...general,...effects,...skillLines]:slot.startsWith('accessory')?[...effects,...skillLines]:skillLines)];
  if(list.length||skill||perf)return pick(secondary?list.slice(1):list);
 }
 const main=p.items.find(x=>x.id===resolve(p,set).main);
 let key=talentBase[set.arcana]||set.arcana;if(key==='dd')key+=':'+(main?.type==='Wand'?'wand':'staff');if(key==='hs')key+=':'+(musicRole(set.role)||main?.type==='Instrument'?'bard':'cleric');
 const m=(secondary?C.secondaryPriorities:C.priorities)?.[key]||{}, target=({head:'Head',body:'Body',hands:'Hands',feet:'Feet',accessory1:'Accessories',accessory2:'Accessories',main:'Weapon',off:'Offhand',secondaryMain:'Weapon',secondaryOff:'Offhand',echo1:'Echostone',echo2:'Echostone',echo3:'Echostone'})[slot];
 if(!target)return [];let names=Object.entries(m).filter(([k])=>canon(k)===canon(target)||canon(k).startsWith(canon(target))).flatMap(([,v])=>v);
 // Only exact eligible matches, allowing a guide's trailing qualification/asterisk.
 const rows=reforgeRows(i);if(key==='sg'&&!['oath','tank'].includes(set.role))names=names.filter(n=>!/(Virtuous Oath|Tank)/i.test(n));return [...new Set(names.flatMap(n=>{const c=canon(n.replace(/\([^)]*\)|\[[^\]]*\]|\*/g,''));return rows.filter(r=>c===canon(r.name)).map(r=>r.name);}))];
}
function effectTotals(p,slots){const totals=new Map(),ids=new Set();for(const [k,id] of Object.entries(slots)){if(!id||baseOnly(k)||isTitle(k)||ids.has(id))continue;ids.add(id);const i=p.items.find(x=>x.id===id);for(const e of i?.setEffects||[]){const key=canon(e.name);if(!key)continue;const v=totals.get(key)||{name:e.name,points:0,threshold:e.threshold,ambiguous:false};v.points+=e.points;if(v.threshold!==e.threshold)v.ambiguous=true;totals.set(key,v);}}
 // Set points still combine to unlock a bonus. Activated strength variants never stack.
 const rows=[...totals.values()],group=e=>canon(e.name.replace(/\s*\(\+?\d+%?\)\*?$/,'')),strength=e=>Number(e.name.match(/\(\+?(\d+)%?\)\*?$/)?.[1]||0),active=e=>!e.ambiguous&&e.threshold!==null&&e.points>=e.threshold;
 const winners=new Map();for(const e of rows.filter(active)){const key=group(e),prev=winners.get(key);if(!prev||strength(e)>strength(prev))winners.set(key,e);}
 return rows.filter(e=>!winners.has(group(e))||winners.get(group(e))===e).map(e=>active(e)?{...e,points:e.threshold}:e);}

function advice(p,set=activeSet(p)){
 const slots=resolve(p,set),rows=[],ids=new Set(),stat=statsFor(set);
 for(const [k,id] of Object.entries(slots)){if(!id||isTitle(k)||ids.has(id))continue;ids.add(id);const i=p.items.find(x=>x.id===id);if(!i)continue;
 for(const side of ['prefix','suffix'])if(i[side]===''&&stat.length&&!echo(i.type)){
  const opts=enchantOptions(i,side,stat).filter(e=>e.availability==='game'&&!e.restricted&&(!/\bPL\b/i.test(e.value)||i.type==='Lance'||(i.stats.piercing||0)>0)).sort((a,b)=>b.rank-a.rank),distinct=opts.filter((e,n,a)=>a.findIndex(x=>x.name===e.name)===n);
  if(distinct.length){const choices=distinct.slice(0,3),goal=distinct[distinct.length-1];rows.push({id:i.id+':'+side,kind:'Missing enchant',item:i.name,slot:k,shared:references(p,id).length,detail:'Consider '+choices.map(e=>e.name+' ('+(e.stat==='Weapon bonus'?'Weapon':e.stat)+' '+e.value+')').join(', ')+'.',goal:'Higher listed option: '+goal.name+' ('+goal.value+'). Check item restrictions and actual drop source before acquiring.'});}
 }
 if(Array.isArray(i.reforges)&&!i.reforges.length){const priorities=priorityNames(set,k,i,p);if(priorities.length)rows.push({id:i.id+':reforge',kind:'Missing reforge',item:i.name,slot:k,shared:references(p,id).length,detail:'Consider '+priorities.slice(0,4).join(', ')+'.',goal:'Choose a line suited to how you use this set.'});}
 }
 for(const e of effectTotals(p,slots))if(!e.ambiguous&&e.threshold!==null&&e.points<e.threshold&&e.threshold-e.points<=3)rows.push({id:set.id+':effect:'+canon(e.name),kind:'Near set effect',item:e.name,detail:e.points+'/'+e.threshold+' points. Add '+(e.threshold-e.points)+' more without losing existing active effects.',goal:(()=>{const candidates=C.items.filter(i=>i.availability==='game'&&i.recommend!==false&&i.setEffects?.some(x=>canon(x.name)===canon(e.name)&&x.max>=e.threshold-e.points)&&!Object.values(slots).some(id=>p.items.find(x=>x.id===id)?.name===i.name));return candidates.length?'Compare '+candidates.slice(0,3).map(i=>i.name+(i.source?' ('+i.source+')':'')).join(', ')+'.':'Compare eligible owned pieces or permanent-source upgrades.';})()});
 // An empty slot is actionable only if the player explicitly marked it empty.
 for(const [k,t] of Object.entries(armor)){if(slots[k]!==null)continue;const key=talentBase[set.arcana]||set.arcana;
 const candidates=C.items.filter(i=>i.type===t&&i.availability==='game'&&i.recommend!==false&&i.arcana?.includes(key)&&i.setEffects?.length);
 if(candidates.length)rows.push({id:set.id+':empty:'+k,kind:'Empty equipment slot',item:slotMap[k][1],detail:'Consider '+candidates.slice(0,4).map(i=>i.name).join(', ')+'.',goal:'Check which set effects complement your other pieces.'});}
 // Detect overlap only for same skill effect; no claim about net values or additive accessory behavior.
 const ref=new Map();for(const [k,id] of Object.entries(slots)){if(!id||baseOnly(k)||isTitle(k))continue;const i=p.items.find(x=>x.id===id);for(const r of i?.reforges||[]){if(!r.name||!r.level)continue;const key=canon(r.name);const entries=ref.get(key)||[];entries.push({i,k,r});ref.set(key,entries);}}
 for(const [key,entries] of ref){if(entries.length<2||!entries.some(e=>echo(e.i.type))||!entries.some(e=>!echo(e.i.type)))continue;rows.push({id:set.id+':overlap:'+key,kind:'Check overlapping reforges',item:entries[0].r.name,detail:'Appears on '+entries.map(e=>e.i.name+' Lv '+e.r.level).join(' and ')+'. Skill-based Echostone and equipment reforges generally do not stack.',goal:'Compare the effective roll before replacing either item.'});}
 return rows.filter(r=>!p.dismissed.includes(r.id)).sort((a,b)=>(b.shared||0)-(a.shared||0));
}
// Offline, manually maintained equipment goals. All counters use the NA server week.
const goalDungeons={
 shine:{label:'Shineseekers',name:'Alby Shineseeker',weekly:21,daily:3},
 glenn:{label:'Glenn Bearna',name:'Glenn Bearna',weekly:3},
 crom:{label:'Crom Bás',name:'Crom Bás',weekly:10},
 purification:{label:'Purification',name:'Purification',weekly:10},
 chronicle:{label:'Chronicle',name:'Chronicle missions',weekly:5},
 bri:{label:'Brí Leith',name:'Brí Leith',weekly:5},
};
const briCosts=[100000,200000,400000,700000,1000000,2000000,3000000,5000000,7000000,10000000,50000000],briReward=1300000;
function briPass(runs){
 const n=runNumber(runs),next=briCosts[Math.min(n,briCosts.length-1)];
 const spent=briCosts.slice(0,n).reduce((a,b)=>a+b,0)+Math.max(0,n-briCosts.length)*briCosts[briCosts.length-1];
 return {next,nextNet:briReward-next,net:n*briReward-spent};
}
const briRunTarget=v=>Number.isInteger(Number(v))&&Number(v)>=1&&Number(v)<=9999?Number(v):5;
const goalGoldLimit=Number.MAX_SAFE_INTEGER;
const serverCalendar=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
function goalPeriod(now=Date.now()){
 const parts=Object.fromEntries(serverCalendar.formatToParts(new Date(now)).map(x=>[x.type,x.value]));
 const d=new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day));if(+parts.hour<7)d.setUTCDate(d.getUTCDate()-1);
 const day=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+3)%7);
 return {day,week:d.toISOString().slice(0,10)};
}
function parseGoalGold(value){
 if(typeof value==='number')return Number.isSafeInteger(value)&&value>=0?value:null;
 const s=String(value??'').trim().replaceAll(',','').replaceAll(' ','').toLowerCase(),m=s.match(/^(\d+(?:\.\d+)?)([kmb])?$/);
 if(!m)return null;const n=Number(m[1])*({k:1000,m:1000000,b:1000000000}[m[2]]||1),rounded=Math.round(n);
 return Number.isSafeInteger(rounded)&&n>=0&&Math.abs(n-rounded)<0.00001?rounded:null;
}
const runNumber=v=>Number.isSafeInteger(v)&&v>=0?Math.min(999999,v):0;
const robePlans={
 'Void Robe':{target:49,base:70,crests:0},
 'Abyssal Robe':{target:94,base:115,crests:1},
 'Destructive Robe':{target:139,base:160,crests:2}
};
function robePlan(name){const k=canon(name);return Object.entries(robePlans).find(([n])=>canon(n)===k||(n==='Destructive Robe'&&k==='drobe')||(n==='Abyssal Robe'&&k==='abyssrobe'))?.[1]||null;}
const robeCount=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Math.min(999999999,Number(v)):0;
function normalizeRobe(raw){const total=robeCount(raw?.total),drops=robeCount(raw?.drops);return {total,since:Math.min(total,robeCount(raw?.since)),drops,bme:robeCount(raw?.bme),priorSince:Math.min(total,robeCount(raw?.priorSince)),canUndoDrop:raw?.canUndoDrop===true&&drops>0};}
function goalList(state){return [...(state.active?[state.active]:[]),...(state.additional||[])];}
function setGoalList(state,list){state.active=list[0]||null;state.additional=list.slice(1);return state;}
function goalAt(state,index=0){return goalList(state)[index]||null;}
function goalSave(raw,goal,index=-1,now=Date.now()){const state=normalizeGoals(raw,now),list=goalList(state);if(index>=0&&index<list.length)list[index]=goal;else list.push(goal);return normalizeGoals(setGoalList(state,list),now);}
function normalizeGoal(a){
 const targetGold=parseGoalGold(a?.targetGold),savedGold=parseGoalGold(a?.savedGold),customDungeon=str(a?.customDungeon,100),customWeekly=num(a?.customWeekly,1,9999),plan=robePlan(a?.name),bmeTarget=num(a?.bmeTarget,0,999999999);
 return a&&str(a.name)&&targetGold!==null&&savedGold!==null?{name:str(a.name),type:str(a.type,80),kind:str(a.kind,50),detail:str(a.detail,400),drop:str(a.drop,200),source:Object.hasOwn(goalDungeons,a.source)?a.source:a.source==='custom'&&canon(customDungeon)&&Number.isInteger(customWeekly)?'custom':'',customDungeon,customWeekly,briWeekly:briRunTarget(a.briWeekly),sourceLabel:str(a.sourceLabel,200),targetGold,savedGold,...(plan?{bmeTarget:Number.isInteger(bmeTarget)?bmeTarget:plan.target}:{})}:null;
}
function normalizeGoals(raw,now=Date.now()){
 const period=goalPeriod(now),ledger=raw?.runs,counts={},days={},custom={};
 if(ledger?.week===period.week){for(const id of Object.keys(goalDungeons))counts[id]=runNumber(ledger.counts?.[id]);
  for(const [k,v] of Object.entries(ledger.custom||{}).slice(0,80))if(/^custom:[a-z0-9]{1,120}$/.test(k))custom[k]=runNumber(v);
  for(const [k,v] of Object.entries(ledger.days||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&k>=period.week&&k<=period.day)days[k]=runNumber(v);
 }else for(const id of Object.keys(goalDungeons))counts[id]=0;
 const list=[normalizeGoal(raw?.active),...(Array.isArray(raw?.additional)?raw.additional.map(normalizeGoal):[])].filter(Boolean);
 return setGoalList({robe:normalizeRobe(raw?.robe),runs:{week:period.week,counts,days,custom}},list);
}
function goalAdjust(raw,action,now=Date.now(),index=0){
 const next=normalizeGoals(raw,now),list=goalList(next),a=list[index],period=goalPeriod(now),r=next.robe;
 if(action==='robe-run-plus'){r.total=robeCount(r.total+1);r.since=robeCount(r.since+1);r.canUndoDrop=false;return next;}
 if(action==='robe-run-minus'){if(r.total&&r.since){r.total--;r.since--;}r.canUndoDrop=false;return next;}
 if(action==='robe-drop'){r.priorSince=r.since;r.since=0;r.drops=robeCount(r.drops+1);r.bme=robeCount(r.bme+1);r.canUndoDrop=true;return next;}
 if(action==='robe-undo-drop'&&r.canUndoDrop){r.since=r.priorSince;r.drops--;r.bme=Math.max(0,r.bme-1);r.canUndoDrop=false;return next;}
 if(action==='robe-bme-plus'){r.bme=robeCount(r.bme+1);r.canUndoDrop=false;return next;}
 if(action==='robe-bme-minus'){r.bme=Math.max(0,r.bme-1);r.canUndoDrop=false;return next;}
 if(action==='complete'||action==='remove'){if(a)list.splice(index,1);return setGoalList(next,list);}
 if(!a)return next;
 if(action==='gold-plus')a.savedGold=Math.min(goalGoldLimit,a.savedGold+1000000);
 if(action==='gold-minus')a.savedGold=Math.max(0,a.savedGold-1000000);
 if((action==='run-plus'||action==='run-minus')&&a.source){
  const id=a.source,counts=id==='custom'?next.runs.custom:next.runs.counts,k=id==='custom'?'custom:'+canon(a.customDungeon):id,current=counts[k]||0;
  const delta=action==='run-plus'?(current<999999?1:0):current>0?-1:0;
  counts[k]=current+delta;
  if(id==='shine'&&delta){if(delta>0)next.runs.days[period.day]=(next.runs.days[period.day]||0)+1;
   else{const dates=Object.keys(next.runs.days).sort().reverse(),key=dates.find(d=>next.runs.days[d]>0);if(key)next.runs.days[key]--;}
  }
 }
 return next;
}
// Official April 2026 reward additions; names are game identifiers, not a claim that other sources do not exist.
const trackedEnchantSources={crom:new Set('Awakened|Dawn|Enigmatic|Heroic|Long-lasting|Nightmare|Owl|Sonata|Ambush|Amnesia|Backbreaking|Brainstorm|Coma|Constricting|Cresting|Daunting|Dazed|Dreamy|Eroding|Fury|Inferno|Meteoroid|Midnight|Nocturne|Resistance|Resolution|Resonant|Reunion|Spiraling|Stabbing|Stellar|Supernova|Target|Thoughtful|Tournai|Watchful|Welcome|Yearning'.split('|').map(canon)),glenn:new Set('Awakened|Enigmatic|Long-lasting|Pouring|Sonata|Backbreaking|Brainstorm|Challenger|Clashing|Conqueror|Corrib|Created|Disaster|Downburst|Dreamy|Fury|Glowing Sky|Heavy Rain|Inferno|Lancia|Marksman|Meteoroid|Midnight|Nightfall|Nocturne|Pallid|Resistance|Resolution|Reunion|Sharpshooter|Spiraling|Stellar|Stellar Shard|Sunshower|Supernova|Whirlwind'.split('|').map(canon))};
function goalSource(entry,kind){
 const name=entry.name||'',source=entry.source||'',sources=[];
 if(kind==='Enchant'){if(seekerCrom.has(canon(name)))sources.push('crom');for(const id of ['crom','glenn'])if(trackedEnchantSources[id].has(canon(name)))sources.push(id);return {sources:[...new Set(sources)],drop:name+' Enchant Scroll',sourceLabel:seekerWings.has(canon(name))?'Rabbie Phantasm: Temptation’s Path':''};}
 if(kind==='Erg'&&entry.ergRank==='A')return {sources,drop:'',sourceLabel:'Erg advancement'};
 if(kind==='Erg')return {sources:['purification'],drop:'S Erg materials',sourceLabel:''};
 if(kind==='Special upgrade'&&entry.step===5)return {sources,drop:'',sourceLabel:'Special upgrade stones'};
 if(kind==='Special upgrade')return {sources:['chronicle'],drop:'Protective special upgrade stone crafting materials',sourceLabel:''};
 if(kind==='Reforge')return {sources:['shine'],drop:'Same-type equipment with the desired reforge',sourceLabel:'Inheritance / reforging (match weapon or armor class)'};
 if(kind==='Echostone'||kind==='Awakening')return {sources,drop:'',sourceLabel:'Sidhe Finnachaid / Ancient Music Box'};
 if(kind==='Murias')return {sources,drop:'Holy Water of Murias',sourceLabel:''};
 if(kind==='Spirit')return {sources,drop:'',sourceLabel:'Spirit growth'};
 if(/Irusan.s Bell/i.test(name))return {sources:['crom'],drop:'Grumpy Cat’s Marble',sourceLabel:''};
 if(robePlan(name))return {sources,drop:'Broken Magic Essence'+(robePlan(name).crests?' / Destructive Crest':''),sourceLabel:'Uladh Advanced Hardmode · BME; Rundal / Peaca Intermediate · patterns'};
 if(/Alby Shineseeker/i.test(source)||/Nightbringer|Ruination/i.test(name)||name==='Void Robe')sources.push('shine');
 if(/Glenn Bearna/i.test(source)||/^Ceann Bliana/i.test(name))sources.push('glenn');
 if(/Crom B[aá]s/i.test(source))sources.push('crom');
 if(/^Soul Liberator/i.test(name))sources.push('bri');
 let drop=/^Soul Liberator/i.test(name)?'Crafting materials':/^Ceann Bliana/i.test(name)?'Crafting materials and manuals':'';
 const families=[[ /Troubadour/i,'Troubadour Outfit Set Piece Box'],[/Hyperion Eclipse/i,'Hyperion Eclipse Outfit Set Piece Box'],[/Forest Ranger/i,'Forest Ranger Outfit Set Piece Box'],[/Elemental Harmony/i,'Elemental Harmony Outfit Set Piece Box'],[/Twilight Fairy/i,'Twilight Fairy Box']];
 if(sources.includes('shine'))drop=families.find(([re])=>re.test(name))?.[1]||'';
 return {sources:[...new Set(sources)],drop,sourceLabel:/^Soul Liberator/i.test(name)?'Brí Leith crafting materials':source&&!sources.length?source:''};
}
const gearTierWeight=i=>/Soul Liberator/i.test(i.name)?3:/Nightbringer|Ruination/i.test(i.name)?2:/Perseus|Demolition|Demonic Gloomy Sunday|Tikka Wood Healing Wand/i.test(i.name)?1:0;
const armorTier=i=>/Ceann Bliana|Hyperion Eclipse|Troubadour|Forest Ranger|Elemental Harmony|Saint Guardian|Twilight Fairy|Seraphic|Colossal Valiance/i.test(i.name)?2:/Geas|Refined|Trinity|Bohemian|Languhiris Chaser|Cressida/i.test(i.name)?1:0;
const stageNames=['','Fill empty equipment slots','Fill empty enchant slots','Spirit weapon level 100','Perseus / Demolition / Geas equipment','Special upgrade step 5','A50 Erg','First Grade 30 Echostone','Nightbringer / Glenn / set-effect gear','Second Grade 30 Echostone','Special upgrade step 6','Third Grade 30 Echostone','Best reforge · 75% or better','Top five obtainable enchants','Relevant Murias roll','Best reforge · 18+','Dedicated Echostones and awakenings','S50 Erg','Top three obtainable enchants','Strong Murias roll','Best reforge + secondary line','Soul Liberator and premium equipment','Gorias armor (Unreleased)','Gorias enchants (Unreleased)','Dark Erg 50 (Unreleased)'];
const seekerCrom=new Set('Cucullati|Honest|Pure|Technical|Thunderbird|Barbegazi|Ifrit|Maestro|Radiant|Saving|Sparkling|Whisperer'.split('|').map(canon));
const seekerWings=new Set('Aello|Icarus|Celaeno|Ocypete|Diana|Selene|Stork’s|Crest|Crow’s|Osprey’s|Tail Feather|Parrotbill’s'.split('|').map(canon));
const bardSet=set=>set.arcana==='bard'||musicRole(set.role);
const permanentEnchant=e=>e.availability==='game'||e.availability==='seeker'&&(seekerCrom.has(canon(e.name))||seekerWings.has(canon(e.name)));
function rankedEnchants(i,side,set,initial=false){
 const stat=statsFor(set),rows=!initial&&!stat.length?[]:enchantOptions(i,side,initial?[]:stat);
 const allowed=e=>{
  if(!permanentEnchant(e))return false;
  if(!initial&&(oathSet(set)||fighterDebuff(set))&&!defensiveStats.includes(e.stat))return false;
  // An asterisk in the guide often indicates commentary, not availability; preserve explicit restrictions conservatively.
  if(e.restricted&&!['Vanished','Trajectory','Sunken','Trail'].includes(e.name))return false;
  if(['Vanished','Trajectory'].includes(e.name)&&!['Clothing','Light Armor'].includes(i.armorClass))return false;
  if(['Sunken','Trail'].includes(e.name)&&i.armorClass!=='Heavy Armor')return false;
  if(/\bPL\b/i.test(e.value)&&i.type!=='Lance'&&!(i.stats?.piercing||catalogEntry(i)?.piercing))return false;
  return true;
 };
 const specific=enchantType(i),sorted=rows.filter(allowed).sort((a,b)=>Number(!initial&&!stat.includes(a.stat)&&a.stat!=='Weapon bonus')-Number(!initial&&!stat.includes(b.stat)&&b.stat!=='Weapon bonus')||Number(b.type===specific)-Number(a.type===specific)||a.rank-b.rank);
 const unique=new Map();for(const e of sorted){const key=e.rankGroup?e.type+'|'+e.stat+'|'+e.rankGroup:canon(e.name);if(!unique.has(key)||canon(e.name)===canon(i[side]))unique.set(key,e);}return [...unique.values()];
}
function plannedSlots(p,set){
 if(set.id==='base')return {...p.base.slots};
 // A combat set can reuse the main gear, but don't treat a previously visited unrelated set as its intended build.
 return {...p.base.slots,...set.slots};
}
function expectedTypes(p,set,k,slots){
 if(k==='main'){const key=talentBase[set.arcana]||set.arcana;if(key==='hs')return musicRole(set.role)?['Instrument']:set.role==='heal'||set.arcana==='cleric'?['Healing Wand']:loadoutWeapons.hs;return loadoutWeapons[key]||mainTypes;}
 if(k==='off'){const main=p.items.find(x=>x.id===slots.main);if(!main||!expectedTypes(p,set,'main',slots).includes(main.type))return [];const t=main.type,map={Bow:['Arrows'],Crossbow:['Bolts'],Cylinder:['Guard Cylinder'],Scythe:['Astrology Orb'],'Control Bars':['Marionette'],Wand:['Spellbook'],'Healing Wand':[],Staff:[],Knuckles:[],'Dual Guns':[],Instrument:[],Lance:[],'Chain Blade':[],Shuriken:[]};if(Object.hasOwn(map,t))return map[t];if(t.startsWith('One-handed'))return ['Shield','One-handed Sword','One-handed Axe','One-handed Blunt Weapon'];return [];}
 return k==='robe'?['Robe','Wings']:armor[k]?[armor[k]]:[];
}
const coreSlots=['main','off','head','body','hands','feet','accessory1','accessory2','robe'];
const isPrimaryWeapon=k=>k==='main'||k==='off';
function relevantMurias(set){
 const stat=statsFor(set),key=talentBase[set.arcana]||set.arcana;
 let names=bardSet(set)?['Music Buff Effect']:stat.includes('Magic Attack')?['Magic Attack','Critical Damage','Critical Rate']:stat.includes('Max Damage')?['Max Damage','Critical Damage','Critical Rate']:stat.includes('Protection')?(oathSet(set)?['Max HP','Protection','Magic Protection','Defense','Magic Defense']:['Protection','Magic Protection','Defense','Magic Defense','Piercing Resistance']):stat.includes('Water Alchemy Damage')?['Total Alchemic Element Damage','Critical Damage','Critical Rate']:[]; 
 if(set.role==='heal'||key==='hs'&&!bardSet(set))names=['Healing Effect','Healing Enhancement',...names];
 const extra={as:['Magnum Shot Enhancement'],support:['Support Shot Enhancement'],ek:['Smash Enhancement','Bash Enhancement','Windmill Enhancement'],sg:['Charge Enhancement','Absorption Enhancement'],dd:['Firebolt Enhancement','Ice Bolt Enhancement'],fa:['Flame Burst Enhancement','Water Cannon Enhancement','Life Drain Enhancement'],mp:['Marionette - Max Damage']};
 if(!bardSet(set)&&!oathSet(set)&&!fighterDebuff(set))names.push(...(extra[key]||[]));return (C.murias||[]).filter(e=>names.includes(e.name));
}
function goalSuggestions(p,selectedSet){
 const results=[],seen=new Set(),active=activeSet(p);
 const sets=selectedSet?[selectedSet]:[active,...[p.base,...p.sets].filter(s=>s.id!==active.id&&s.arcana!=='other')];
 const add=(stage,kind,entry,k,set,detail='',row='',order=0)=>{
  const id=[set.id,stage,kind,k,entry.name,detail].join('|');if(seen.has(id))return;seen.add(id);
  const meta=goalSource(entry,kind);
  results.push({id,name:entry.name,type:entry.type||'',kind,slot:k,stage,order,setId:set.id,group:stage+'. '+stageNames[stage],detail:(set.id==='base'?'Main gear':set.name)+' · '+detail,row:row||[set.id,stage,k,kind].join(':'),...meta});
 };
 const gameItems=C.items.filter(e=>e.availability==='game'&&e.recommend!==false);
 const bestGrade=s=>p.items.find(x=>x.id===s)?.echoGrade||0;
 for(const set of sets){
  const slots=plannedSlots(p,set),stat=statsFor(set),key=talentBase[set.arcana]||set.arcana,isBard=bardSet(set),supportOnly=oathSet(set)||fighterDebuff(set);
  const context={...p,active:set.id,retained:{...p.base.slots}}, usedEcho=['echo1','echo2','echo3'].map(k=>p.items.find(i=>i.id===slots[k])).filter(Boolean);
  const itemsBySlot={};
  for(const k of coreSlots){
   const allowed=expectedTypes(p,set,k,slots);if(!allowed.length)continue;
   let item=p.items.find(i=>i.id===slots[k]);if(item&&!allowed.includes(item.type))item=null;itemsBySlot[k]=item;
   const shared=item&&set.id!=='base'&&(p.base.slots[k]===item.id||references(p,item.id).some(s=>s.id!==set.id));
   const sameBardShared=shared&&isBard&&(item.type==='Instrument'&&/Demonic Gloomy Sunday|Soul Liberator Lyre/i.test(item.name)||[p.base,...p.sets].some(s=>s.id!==set.id&&bardSet(s)&&plannedSlots(p,s)[k]===item.id));
   const commonDamage=shared&&p.base.slots[k]===item.id&&stat.includes('Max Damage')&&['head','body','hands','feet','accessory1','accessory2'].includes(k)&&['prefix','suffix'].some(side=>enchantOptions(item,side,['Max Damage']).some(e=>e.name===item[side]));
   const needDedicated=shared&&!sameBardShared;
   const targetMusic=isBard&&musicSkill(set),musicKey=targetMusic==='Battlefield Overture'?'Battlefield':targetMusic,hasMusicEffect=e=>!!(musicKey&&e?.setEffects?.some(f=>f.name.toLowerCase().startsWith(musicKey.toLowerCase())));
   const candidates=gameItems.filter(e=>allowed.includes(e.type)&&(!item||e.type===item.type)&&(!armor[k]||e.arcana?.includes(key)||(isBard&&e.arcana?.includes('hs'))||!e.arcana?.length));
   if(!item){
    const available=p.items.find(i=>allowed.includes(i.type)&&!Object.values(slots).includes(i.id));
    add(1,'Equipment',{name:available?available.name:'Any suitable '+slotMap[k][1],type:available?.type||allowed[0]},k,set,available?'Equip an owned piece before buying an upgrade':'Fill '+slotMap[k][1]+' with any compatible piece; use inventory or basic gear first');
   }
   if(item&&!/Blossoming Memory/i.test(item.name)&&item.type!=='Robe'){
    if(!isBard)for(const side of ['prefix','suffix'])if(!item[side]){
     const relevant=supportOnly?rankedEnchants(item,side,set):[];const options=relevant.length?relevant:rankedEnchants(item,side,set,true);
     for(const [n,e] of options.slice().reverse().entries())add(2,'Enchant',e,k,set,'Fill '+side+' on '+item.name+' · '+e.value,item.id+':'+side,n);
     if(!options.length&&enchantOptions(item,side).length)add(2,'Enchant',{name:'Any compatible '+side+' enchant',type:item.type},k,set,'Fill '+side+' on '+item.name,item.id+':'+side);
    }
    if(!supportOnly&&mainTypes.includes(item.type)&&item.spiritLevel&&item.spiritLevel<100)add(3,'Spirit',{name:'Level 100 Spirit · '+item.name,type:item.type},k,set,'Current spirit level '+item.spiritLevel);
   }
   const tier=item?(isPrimaryWeapon(k)?gearTierWeight(item):armorTier(item)):0;
   const isArmor=['head','body','hands','feet'].includes(k);
   if(isPrimaryWeapon(k)||isArmor){
    const weight=isPrimaryWeapon(k)?gearTierWeight:armorTier,minimum=candidates.filter(e=>weight(e)===1);
    // When a particular weapon class has no released tier-1 item, use the first available non-SL tier as the baseline.
    const targets=needDedicated&&tier>=1?candidates.filter(e=>weight(e)===tier):minimum.length?minimum:candidates.filter(e=>weight(e)===2);
    if((!supportOnly&&tier<1)||needDedicated&&!commonDamage){
     for(const e of targets)add(4,'Equipment',e,k,set,(needDedicated?'Dedicated set piece instead of shared equipment':'Baseline gear for '+slotMap[k][1])+(item?' · replace '+item.name:''),set.id+':baseline:'+k);
     if(!targets.length&&item&&needDedicated)add(4,'Equipment',{name:'Dedicated '+item.name,type:item.type},k,set,'Obtain a dedicated piece of the same kind');
    }
    if(!supportOnly&&tier<2)for(const e of candidates.filter(e=>weight(e)===2&&(isPrimaryWeapon(k)||e.setEffects?.length)&&(!targetMusic||isPrimaryWeapon(k)||hasMusicEffect(e))))add(8,'Equipment',e,k,set,'Upgrade to advanced gear'+(item?' from '+item.name:''),set.id+':advanced:'+k);
    if(targetMusic&&isArmor&&!hasMusicEffect(item))for(const e of [...candidates,...C.items.filter(e=>e.name==='Seraphic Cantabile Bangle'&&allowed.includes(e.type))].filter((e,n,a)=>a.findIndex(x=>x.name===e.name)===n&&hasMusicEffect(e)))add(8,'Equipment',e,k,set,'Set effect for '+targetMusic,set.id+':music-skill:'+k);
    if(!supportOnly&&isPrimaryWeapon(k)&&tier<3)for(const e of candidates.filter(e=>weight(e)===3))add(21,'Equipment',e,k,set,'Final weapon-tier upgrade'+(item?' from '+item.name:''),set.id+':luxury:'+k);
   }
   if(!item||!enchantable(item))continue;
   if((k==='accessory1'||k==='accessory2')&&needDedicated&&!commonDamage)add(4,'Equipment',{name:'Dedicated '+item.name,type:item.type},k,set,'Acquire a separate compatible accessory for this set');
   const upgradeable=mainTypes.includes(item.type)&&!/Blossoming Memory|Beginner/i.test(item.name),canErg=upgradeable&&item.type!=='Instrument',canSpecial=upgradeable&&(item.type!=='Healing Wand'||/Nightbringer|Soul Liberator|Perseus/i.test(item.name)||item.specialLevel!==null);
   if(upgradeable&&!supportOnly){
    if(canSpecial&&(item.specialLevel??0)<5)add(5,'Special upgrade',{name:'Special upgrade step 5 · '+item.name,type:item.type,step:5},k,set,'Upgrade to step 5');
    if(canErg&&item.ergRank!=='S'&&(item.ergRank!=='A'||item.ergLevel!==50))add(6,'Erg',{name:'A50 Erg · '+item.name,type:item.type,ergRank:'A'},k,set,'Reach A Erg level 50');
    if(canSpecial&&(item.specialLevel??0)<6)add(10,'Special upgrade',{name:'Protective step 6 stone · '+item.name,type:item.type,step:6},k,set,'Upgrade to step 6');
    if(canSpecial&&item.specialLevel===6)add(21,'Special upgrade',{name:'Protective step 7 stone · '+item.name,type:item.type,step:7},k,set,'Optional final upgrade to step 7');
    if(canErg&&(item.ergRank!=='S'||item.ergLevel!==50))add(17,'Erg',{name:'S50 Erg · '+item.name,type:item.type},k,set,'Reach S Erg level 50');
   }
   const priorities=priorityNames(set,k,item,context),best=priorities[0],row=reforgeRows(item).find(r=>r.name===best),max=Number(row?.max)||0,existing=item.reforges?.find(r=>r.name===best),level=existing?.level||0;
   if(best&&max>0&&!/Blossoming Memory/i.test(item.name)){
    const mid=max===3?2:Math.ceil(max*.75),high=max===20?18:Math.ceil(max*.9),secondary=[...new Set([...priorities.slice(1),...priorityNames(set,k,item,context,true)])].filter(x=>x!==best);
    const dedicatedText=needDedicated&&commonDamage?' · acquire a dedicated '+item.type+' for this set':'';
    if(level<Math.max(1,mid)||dedicatedText)add(12,'Reforge',{name:best+' Lv '+Math.max(1,mid),type:item.type},k,set,'Best line for '+item.name+' · '+Math.max(1,mid)+'/'+max+dedicatedText,item.id+':rf75:'+set.id+':'+k);
    if(max>=4&&(level<high||dedicatedText))add(15,'Reforge',{name:best+' Lv '+high+'+',type:item.type},k,set,'Best line for '+item.name+' · '+high+'/'+max+dedicatedText,item.id+':rf90:'+set.id+':'+k);
    if(secondary.length&&(level<(max>=4?high:Math.max(1,mid))||!item.reforges?.some(r=>secondary.includes(r.name))||dedicatedText))for(const [n,second] of secondary.entries())add(20,'Reforge',{name:best+' + '+second,type:item.type},k,set,'Strong primary and a relevant secondary line on '+item.name+dedicatedText,item.id+':dual:'+set.id+':'+k,n);
   }
   if(!/Blossoming Memory/i.test(item.name)){
    for(const side of ['prefix','suffix']){
     const ranks=rankedEnchants(item,side,set),current=ranks.findIndex(e=>canon(e.name)===canon(item[side]));
     for(const [stage,count] of [[13,5],[18,3]]){
      if(!ranks.length||current>=0&&current<count)continue;
      // Prefer the runner-up over the generally much more expensive #1 at the near-BiS stage.
      const targets=ranks.slice(0,stage===18?2:count);const sorted=stage===18?targets.slice().reverse():targets.slice().reverse();
      for(const [n,e] of sorted.entries())add(stage,'Enchant',e,k,set,(side==='prefix'?'Prefix':'Suffix')+' for '+item.name+' · obtainable rank '+(ranks.indexOf(e)+1)+' · '+e.value,item.id+':'+side+':'+stage,isPrimaryWeapon(k)?n:100+n);
     }
    }
    const relevant=relevantMurias(set),m=relevant.find(e=>item.murias?.startsWith(e.name+' +')),roll=m?Number(item.murias.slice(m.name.length+2)):0;
    for(const e of relevant){
     const high=e.max===30?25:Math.ceil(e.max*.8);
     if(!m)add(14,'Murias',{name:e.name+' · '+item.name,type:item.type},k,set,'Any relevant Holy Water of Murias roll');
     if(!m||roll<(m.max===30?25:Math.ceil(m.max*.8)))add(19,'Murias',{name:e.name+' '+high+'/'+e.max+' · '+item.name,type:item.type},k,set,'Strong relevant Murias roll');
    }
   }
  }
  // Grade checkpoints depend on the number of distinct equipped grade-30 stones, not their ordering.
  const stones=usedEcho.filter((i,n,a)=>a.findIndex(j=>j.type===i.type)===n),graded=stones.filter(i=>bestGrade(i.id)===30).length;
  for(const [n,stage] of [[1,7],[2,9],[3,11]])if(graded<n){
   const pending=['echo1','echo2','echo3'].filter(k=>!slots[k]||bestGrade(slots[k])<30),k=pending[Math.max(0,n-graded-1)]||'echo'+n;
   const i=p.items.find(i=>i.id===slots[k]);add(stage,'Echostone',{name:'Grade 30 Echostone #'+n,type:i?.type||''},k,set,'Advance or acquire the '+n+' grade-30 Echostone',set.id+':echo-grade:'+n);
  }
  const covered=new Set(Object.values(itemsBySlot).filter(Boolean).flatMap(i=>(i.reforges||[]).filter(r=>r.level).map(r=>canon(r.name))));
  const echoCovered=new Set(stones.flatMap(i=>(i.reforges||[]).filter(r=>r.level).map(r=>canon(r.name))));
  for(const k of ['echo1','echo2','echo3']){
   const i=p.items.find(x=>x.id===slots[k]);if(!i)continue;
   if(set.id!=='base'&&(p.base.slots[k]===i.id||references(p,i.id).some(s=>s.id!==set.id))&&!isBard)add(16,'Echostone',{name:'Dedicated '+i.type,type:i.type},k,set,'Create a dedicated Grade 30 Echostone for this build');
   const desired=[...new Set([...priorityNames(set,k,i,context),...Object.entries(itemsBySlot).flatMap(([slot,gear])=>gear?priorityNames(set,slot,gear,context):[])])];
   for(const name of desired.filter(n=>!covered.has(canon(n))&&!echoCovered.has(canon(n))&&reforgeRows(i).some(r=>r.name===n)))add(16,'Awakening',{name:name+' · '+i.type,type:i.type},k,set,'Awaken to cover a missing, non-overlapping reforge line',set.id+':awake:'+k);
  }
  const robe=p.items.find(i=>i.id===slots.robe),pierce=robe?.stats?.piercing||catalogEntry(robe||{})?.piercing||0;
  if(!isBard&&!supportOnly)for(const e of C.items.filter(e=>e.type==='Robe'&&e.piercing>pierce&&/Void Robe|Abyssal Robe|Destructive Robe/.test(e.name)))add(21,'Equipment',e,'robe',set,'Final piercing robe upgrade');
  if(!supportOnly&&(!robe||robe.type!=='Wings'||!enchantable(robe))){const name=isBard?'Special Ethereal Chiffon Wings (Enchantable)':(set.arcana==='fa'?'Special Harmonious Yantra of Clarity (Enchantable)':set.arcana==='dd'?'Special Infernal Yantra of Clarity (Enchantable)':'Special Ethereal Split Wings (Enchantable)');const wing=C.items.find(i=>i.name===name);if(wing)add(21,'Equipment',wing,'robe',set,'Final enchantable wing alternative');}
  for(const k of ['accessory1','accessory2'])if(!isBard&&!supportOnly&&!/Irusan.s Bell/i.test(itemsBySlot[k]?.name||''))add(21,'Equipment',{name:'Irusan’s Bell',type:'Accessory',source:'Crom Bás'},k,set,'Final piercing accessory upgrade');
 }
 return results.filter(x=>!p.dismissed.includes(x.row)).sort((a,b)=>a.stage-b.stage||a.order-b.order||Number(b.setId===active.id)-Number(a.setId===active.id)||a.slot.localeCompare(b.slot));
}
function allGoalChoices(p){
 const choices=goalSuggestions(p),names=new Set(choices.filter(x=>x.kind==='Equipment').map(x=>x.name));
 for(const entry of C.items.filter(x=>x.availability!=='unreleased'&&!names.has(x.name)))choices.push({id:'catalog|'+entry.name,name:entry.name,type:entry.type,kind:'Equipment',group:'All supported equipment',detail:'',...goalSource(entry,'Equipment')});
 return choices;
}
function futureRoadmap(p,set=activeSet(p)){
 const actual=plannedSlots(p,set),hasSL=['main','off'].some(k=>p.items.some(i=>i.id===actual[k]&&/Soul Liberator/i.test(i.name))),weapons=['main','off'].map(k=>p.items.find(i=>i.id===actual[k])).filter(i=>i&&mainTypes.includes(i.type)&&i.type!=='Instrument'&&/Soul Liberator/i.test(i.name));
 return [{stage:22,name:'Gorias armor',availability:'unreleased',locked:!hasSL,items:C.items.filter(i=>i.availability==='unreleased'&&/Duskbound|Gorias/i.test(i.name)).map(i=>i.name)},
 {stage:23,name:'Gorias enchants',availability:'unreleased',locked:!hasSL,items:[...new Set(C.enchants.filter(i=>i.availability==='unreleased').map(i=>i.name.split(' — ')[0]))]},
 {stage:24,name:'Dark Erg 50',availability:'unreleased',locked:!weapons.length,items:weapons.filter(i=>i.darkErgLevel!==50).map(i=>i.name+' · '+(i.darkErgLevel||0)+'/50'+(i.ergRank!=='S'||i.ergLevel!==50?' · requires S50 Erg':''))}];
}
function futureRoadmapMarkup(p,set){
 if(oathSet(set)||fighterDebuff(set))return '';
 return '<details class="gear-future-roadmap"><summary>'+tr('After Soul Liberator · Unreleased')+'</summary>'+futureRoadmap(p,set).map(x=>'<div class="gear-future-stage"><strong>'+x.stage+'. '+esc(x.name)+'</strong><small>'+tr(x.locked?'After Soul Liberator · Unreleased':'Unreleased')+'</small>'+(x.items.length?'<p class="hint">'+esc(x.items.join(' · '))+'</p>':'')+'</div>').join('')+'</details>';
}
function roadmapRows(goals){
 // Show the earliest outstanding stage, one recommendation per slot and objective. All later stages remain selectable.
 const first=goals[0]?.stage,rows=new Map();
 for(const x of goals.filter(x=>x.stage===first)){if(rows.has(x.row))continue;rows.set(x.row,{id:x.row,kind:stageNames[x.stage],item:x.name,detail:x.detail,goal:x.sources.length?'Source: '+x.sources.map(id=>goalDungeons[id].label).join(' / '):x.sourceLabel||'',shared:0});}
 return [...rows.values()];
}
const goldText=n=>n.toLocaleString('en-US');
function goalOptionLabel(x){return x.name+(x.detail?' · '+x.detail.split(' · ')[0]:'')+(x.sources.length?' · '+x.sources.map(id=>goalDungeons[id].label).join(' / '):x.sourceLabel?' · '+x.sourceLabel:'');}
function goalSelectMarkup(candidates,selected){
 const groups=new Map();for(const x of candidates){if(!groups.has(x.group))groups.set(x.group,[]);groups.get(x.group).push([x.id,goalOptionLabel(x)]);}
 return '<select name="goal-choice">'+options([['','Choose an upgrade'],['__custom__','Custom goal']],selected)+[...groups].map(([k,items])=>'<optgroup label="'+esc(k)+'">'+options(items,selected)+'</optgroup>').join('')+'</select>';
}
function goalAlternatives(goals){
 const grouped=new Map();for(const x of goals.filter(x=>x.kind==='Equipment')){if(!grouped.has(x.slot))grouped.set(x.slot,[]);grouped.get(x.slot).push(x);}
 if(!grouped.size)return '';
 return '<details class="gear-goal-alternatives"><summary>'+tr('Equipment alternatives')+'</summary>'+[...grouped].map(([slot,items])=>'<div class="gear-goal-alternative-row">'+label(slotMap[slot][1],selectField('alternative-'+slot,items.map(x=>[x.id,stageNames[x.stage]+' · '+goalOptionLabel(x)]),items[0].id))+'<button type="button" data-gear-goal-alternative>'+tr('Set goal')+'</button></div>').join('')+'</details>';
}
function goalForm(p,candidates,chosen='',editing=false,index=0){
 const a=editing?goalAt(normalizeGoals(p.goals),index):null,selected=candidates.find(x=>x.id===chosen),custom=chosen==='__custom__',plan=robePlan(a?.name||selected?.name);
 const defaultSource=editing?a?.source||'':selected?.sources[0]||'';
 return '<form data-goal-form class="gear-goal-form">'+(editing?'<input type="hidden" name="goal-index" value="'+index+'"><input type="hidden" name="goal-choice" value="__edit__"><strong>'+esc(a.name)+'</strong>':label('Goal',goalSelectMarkup(candidates,chosen)))+
 '<div data-goal-choice-details class="gear-goal-choice-details">'+(selected?esc(selected.detail+(selected.drop?' · '+selected.drop:'')):'')+'</div>'+
 '<div data-goal-custom '+(custom?'':'hidden')+'>'+label('Custom goal name',textField('goal-custom','','maxlength="160"'))+'</div>'+
 '<div class="gear-form-cols">'+label('Target price (gold)',textField('goal-price',editing?a.targetGold:a?.targetGold??'','required inputmode="decimal" placeholder="e.g. 80m"'))+label('Gold allocated to this goal',textField('goal-saved',a?.savedGold??0,'required inputmode="decimal" placeholder="e.g. 20m"'))+'</div>'+
 label('Run tracker',selectField('goal-source',[['','No tracked dungeon'],...Object.entries(goalDungeons).map(([id,d])=>[id,d.name]),['custom','Other dungeon / custom weekly target']],defaultSource))+
 '<div data-goal-custom-source class="gear-form-cols" '+(defaultSource==='custom'?'':'hidden')+'>'+label('Dungeon name',textField('goal-custom-dungeon',editing?a?.customDungeon||'':defaultSource==='custom'?'Brí Leith':'','maxlength="100"'))+label('Weekly run target',textField('goal-custom-weekly',editing?a?.customWeekly??'':'','type="number" min="1" max="9999" step="1"'))+'</div>'+
 '<div data-goal-bri-source '+(defaultSource==='bri'?'':'hidden')+'>'+label('Weekly Brí Leith run target',textField('goal-bri-weekly',editing?a?.briWeekly??5:5,'type="number" min="1" max="9999" step="1"'))+'<p class="hint">'+tr('5 runs through the 1m pass; 6 through the 2m pass. Full clear check: 1.3m G.')+'</p></div>'+
 '<div data-robe-target '+(plan?'':'hidden')+'>'+label('BME collection target',textField('goal-bme-target',editing?a.bmeTarget:plan?.target??'','type="number" min="0" max="999999999" step="1"'))+'<p class="hint">Estimate: 7 BME per Void Robe attempt (7 crafting attempts assumed), plus 45 per Destructive Crest. Crafting bonuses, failures, refunds, and owned robes change the requirement. Use the upgradeable crafted Void Robe, not the bound reward variant.</p></div>'+
 '<p class="hint" data-goal-source-note>'+tr('Choose the dungeon to track if the drop source is not listed.')+'</p><p class="gear-error" data-goal-error role="status"></p><div class="gear-dialog-actions"><button type="submit" class="primary">'+tr(editing?'Save goal':'Set goal')+'</button><button type="button" data-goal-cancel>'+tr('Cancel')+'</button></div></form>';
}
function goalFormSelection(form,candidates){
 const selected=form.elements['goal-choice'].value,candidate=candidates.find(x=>x.id===selected);
 const custom=form.querySelector('[data-goal-custom]');custom.hidden=selected!=='__custom__';
 form.querySelector('[data-goal-choice-details]').textContent=candidate?(candidate.detail+(candidate.drop?' · '+candidate.drop:'')):'';
 form.elements['goal-source'].value=candidate?.sources[0]||'';
 updateRobeTarget(form,candidate?.name||form.elements['goal-custom']?.value);goalSourceSelection(form);
}
function updateRobeTarget(form,name){const el=form.querySelector('[data-robe-target]'),input=form.elements['goal-bme-target'],plan=robePlan(name);if(!el||!input)return;el.hidden=!plan;input.disabled=!plan;if(plan&&input.dataset.plan!==String(plan.target)){input.value=plan.target;input.dataset.plan=String(plan.target);}}
function goalSourceSelection(form){const hidden=form.elements['goal-source'].value!=='custom',el=form.querySelector('[data-goal-custom-source]');el.hidden=hidden;for(const input of el.querySelectorAll('input'))input.disabled=hidden;const bri=form.querySelector('[data-goal-bri-source]');bri.hidden=form.elements['goal-source'].value!=='bri';for(const input of bri.querySelectorAll('input'))input.disabled=bri.hidden;}
function readGoalForm(form,p,candidates){
 const fd=new FormData(form),choice=fd.get('goal-choice'),candidate=candidates.find(x=>x.id===choice),old=goalAt(normalizeGoals(p.goals),Number(fd.get('goal-index')||0));
 const data=choice==='__edit__'?old:choice==='__custom__'?{name:str(fd.get('goal-custom')),kind:'Custom',type:'',detail:'',drop:'',sourceLabel:''}:candidate;
 const targetGold=parseGoalGold(fd.get('goal-price')),savedGold=parseGoalGold(fd.get('goal-saved')),source=fd.get('goal-source');
 const customDungeon=str(fd.get('goal-custom-dungeon'),100),customWeekly=num(fd.get('goal-custom-weekly'),1,9999),briWeekly=num(fd.get('goal-bri-weekly'),1,9999);
 if(!data?.name||targetGold===null||savedGold===null||(source==='custom'&&(!canon(customDungeon)||!Number.isInteger(customWeekly)))||(source==='bri'&&!Number.isInteger(briWeekly)))return null;
 const plan=robePlan(data.name),bmeTarget=num(fd.get('goal-bme-target'),0,999999999);if(plan&&fd.get('goal-bme-target')!==null&&fd.get('goal-bme-target')!==''&&!Number.isInteger(bmeTarget))return null;return {name:data.name,type:data.type||'',kind:data.kind||'',detail:data.detail||'',drop:data.drop||'',sourceLabel:data.sourceLabel||'',source:Object.hasOwn(goalDungeons,source)||source==='custom'?source:'',customDungeon,customWeekly,briWeekly:briRunTarget(briWeekly),targetGold,savedGold,...(plan?{bmeTarget:Number.isInteger(bmeTarget)?bmeTarget:plan.target}:{})};
}
function goalContents(p,now=Date.now(),completedName=''){
 const state=normalizeGoals(p.goals,now),list=goalList(state),r=state.robe;
 const head='<div class="gear-preview-heading"><h2 id="gear-goal-heading">Equipment goals</h2><button type="button" class="primary" data-goal-action="setup">'+tr(list.length?'Add goal':'Set goal')+'</button></div>';
 const celebration=completedName?'<div class="gear-goal-celebration" role="status"><div class="gear-goal-confetti" aria-hidden="true">'+Array.from({length:28},(_,n)=>'<i style="--x:'+((n*37)%101)+'%;--r:'+((n*47)%360)+'deg;--delay:'+((n*17)%60)/100+'s;--h:'+((n*71)%360)+'"></i>').join('')+'</div><div class="gear-goal-medal" aria-hidden="true">✦</div><strong>'+tr('Goal complete!')+'</strong><span>'+esc(completedName)+'</span><button type="button" data-goal-action="setup">'+tr('Set a new goal')+'</button></div>': '';

 const cards=list.map((a,i)=>goalCard(a,state,now,i)).join('');
 const journey=list.some(a=>robePlan(a.name))?'<section class="gear-robe-journey"><h3>Robe journey · shared</h3><p class="hint">Track eligible Uladh Advanced Hardmode runs (Alby, Ciar, Rundal). Approx. 1 BME per 70 runs is a player estimate, not a guarantee.</p><div class="gear-goal-bars"><div class="gear-goal-progress"><div class="gear-goal-line"><strong>Total logged runs</strong><span>'+r.total+'</span></div><div class="gear-goal-line"><strong>Since last BME drop</strong><span>'+r.since+'/70</span></div><progress aria-label="Runs since last BME" max="70" value="'+Math.min(r.since,70)+'"></progress><div class="gear-goal-line gear-goal-controls"><small>Resets on recorded drop, not on Thursday.</small><div><button data-goal-action="robe-run-minus" type="button" '+(!r.since?'disabled':'')+'>−1</button><button class="primary" data-goal-action="robe-run-plus" type="button">+1 run</button></div></div></div><div class="gear-goal-progress"><div class="gear-goal-line"><strong>BME collected</strong><span>'+r.bme+'</span></div><small>Logged drops: '+r.drops+(r.drops&&r.total?' · Personal rate: 1 per '+(r.total/r.drops).toFixed(1)+' runs':'')+'</small><div class="gear-goal-line gear-goal-controls"><div><button data-goal-action="robe-bme-minus" type="button" '+(!r.bme?'disabled':'')+'>−1 BME</button><button data-goal-action="robe-bme-plus" type="button">+1 BME</button></div><div><button data-goal-action="robe-drop" class="primary" type="button">Record BME drop</button><button data-goal-action="robe-undo-drop" type="button" '+(!r.canUndoDrop?'disabled':'')+'>Undo drop</button></div></div><small class="hint">Log the run first; record its drop separately. Use +1 BME for bought or already-owned essence.</small></div></div><button type="button" data-goal-action="robe-edit">Edit journey totals</button></section>':'';
 return head+celebration+(cards||'<p class="hint">Choose an equipment upgrade to save for and track your dungeon runs.</p>')+journey+'<p class="gear-error" data-goal-status role="status"></p><div data-goal-form-host></div>';
}
function goalCard(a,state,now,index){
 const d=a.source==='custom'?{label:a.customDungeon,name:a.customDungeon,weekly:a.customWeekly}:a.source==='bri'?{...goalDungeons.bri,weekly:a.briWeekly}:goalDungeons[a.source],runs=(a.source==='custom'?state.runs.custom['custom:'+canon(a.customDungeon)]:state.runs.counts[a.source])||0,period=goalPeriod(now),today=state.runs.days[period.day]||0;
 const bri=a.source==='bri'?briPass(runs):null,netLabel=n=>(n>=0?'+':'−')+goldText(Math.abs(n))+' G';
 const briDetails=bri?'<div class="gear-goal-bri"><small>'+tr('Next pass')+' <strong>'+goldText(bri.next)+' G</strong> · '+tr('Net from next full clear')+' <strong>'+netLabel(bri.nextNet)+'</strong></small><small>'+tr('Estimated net from logged full clears')+' <strong>'+netLabel(bri.net)+'</strong> · '+tr('Assumes one NPC pass purchased per logged clear')+'</small></div>':'';
 const progress=a.targetGold?Math.min(a.savedGold,a.targetGold):1,max=a.targetGold||1;
 const plan=robePlan(a.name),r=state.robe,goalTarget=a.bmeTarget??plan?.target;
 return '<article class="gear-goal-card" data-goal-index="'+index+'"><div class="gear-goal-target">'+(a.kind==='Equipment'?art(a.type,a.name):'<span class="gear-goal-glyph" aria-hidden="true">✦</span>')+'<div><strong>'+esc(a.name)+'</strong>'+(a.detail?'<small>'+esc(a.detail)+'</small>':'')+(a.drop&&a.drop!==a.name?'<small>'+esc(a.drop)+'</small>':'')+(d?'<small>'+esc(d.name)+'</small>':a.sourceLabel?'<small>'+esc(a.sourceLabel)+'</small>':'')+'</div></div>'+
 '<div class="gear-goal-bars"><div class="gear-goal-progress"><div class="gear-goal-line"><strong>'+tr('Gold saved')+'</strong><span>'+goldText(a.savedGold)+' / '+goldText(a.targetGold)+' G</span></div><progress aria-label="'+tr('Gold saving progress')+'" max="'+max+'" value="'+progress+'"></progress><div class="gear-goal-line gear-goal-controls"><small>'+esc(a.savedGold>=a.targetGold?T('Gold target reached'):goldText(a.targetGold-a.savedGold)+' G '+T('remaining'))+'</small><div><button type="button" data-goal-action="gold-minus" aria-label="'+tr('Subtract 1 million gold')+'">−1m</button><button type="button" data-goal-action="gold-plus" class="primary">+1m</button></div></div></div>'+
 (d?'<div class="gear-goal-progress"><div class="gear-goal-line"><strong>'+runs+'/'+d.weekly+' '+esc(d.label)+'</strong><span>'+tr('This week')+'</span></div><progress aria-label="'+esc(d.label)+'" max="'+d.weekly+'" value="'+Math.min(runs,d.weekly)+'"></progress>'+briDetails+'<div class="gear-goal-line gear-goal-controls"><small>'+(d.daily?today+'/'+d.daily+' '+tr('today')+' · ':'')+tr('Resets Thursday, 7 am PT')+'</small><div><button type="button" data-goal-action="run-minus" aria-label="'+tr('Undo one run')+'" '+(runs?'':'disabled')+'>−1</button><button type="button" data-goal-action="run-plus" class="primary">+1</button></div></div></div>':'')+'</div>'+
 (plan?'<div class="gear-goal-progress"><div class="gear-goal-line"><strong>Broken Magic Essence</strong><span>'+r.bme+'/'+goalTarget+' BME</span></div><progress aria-label="BME collection" max="'+(goalTarget||1)+'" value="'+(goalTarget?Math.min(r.bme,goalTarget):1)+'"></progress><small class="hint">Collection estimate · editable for existing materials or crafting progress.</small></div>':'')+
 '<div class="gear-goal-footer"><button type="button" data-goal-action="edit">'+tr('Edit amounts / source')+'</button><button type="button" data-goal-action="share">Share recommendation (PNG)</button><button type="button" data-goal-action="complete" class="primary">'+tr('Goal complete')+'</button><button type="button" data-goal-action="remove">Remove goal</button></div></article>';
}
function goalView(p,now=Date.now()){return '<section id="gear-vault-goal" class="card gear-vault-goal" aria-labelledby="gear-goal-heading">'+goalContents(p,now)+'</section>';}
let goalsCleanup=null;
function unmountGoals(){goalsCleanup?.();goalsCleanup=null;}
function mountGoals(root,getProfile,commit){
 unmountGoals();if(!root)return;
 const ctrl=new AbortController(),on=(event,fn)=>root.addEventListener(event,fn,{signal:ctrl.signal});let candidates=[],completed='',period=goalPeriod(),formOpen=false,formRequest=0;
 function refresh(){formRequest++;root.innerHTML=goalContents(getProfile(),Date.now(),completed);g.MIDIR_I18N?.apply(root);formOpen=false;}
 function error(msg){const el=root.querySelector('[data-goal-error]')||root.querySelector('[data-goal-status]');if(el)el.textContent=T(msg);}
 function save(next){if(!commit(normalize(next))){error('Could not save goal.');return false;}return true;}
 async function openForm(editing=false,index=0){const request=++formRequest,host=root.querySelector('[data-goal-form-host]');formOpen=true;
  if(!editing&&getProfile().items.length&&!g.MIDIR_REFORGE_TABLE&&g.MIDIR_LAZY_FEATURES?.ensure){
   host.textContent=T('Loading upgrade choices…');try{await g.MIDIR_LAZY_FEATURES.ensure(['reforgeData','echoData']);}catch{}
   if(ctrl.signal.aborted||request!==formRequest)return;
  }
  const p=getProfile();candidates=allGoalChoices(p);host.innerHTML=goalForm(p,candidates,editing?'':candidates[0]?.id||'',editing,index);goalSourceSelection(host.querySelector('form'));g.MIDIR_I18N?.apply(host);host.querySelector('select,input:not([type=hidden])')?.focus();
 }
 on('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.goalAction;
  if(b.hasAttribute('data-goal-cancel')){formRequest++;root.querySelector('[data-goal-form-host]').innerHTML='';formOpen=false;return;}
  const index=Number(b.closest('[data-goal-index]')?.dataset.goalIndex||0);if(a==='share'){const goal=goalAt(normalizeGoals(getProfile().goals),index);if(goal)openShowcaseExport(null,null,null,goal,b);return;}if(!a)return;if(a==='setup'||a==='change'||a==='edit'){openForm(a==='edit',index);return;}
  const p=getProfile(),state=normalizeGoals(p.goals),old=goalAt(state,index);
  if(a==='robe-edit'){formRequest++;const host=root.querySelector('[data-goal-form-host]'),r=state.robe;host.innerHTML='<form data-robe-form class="gear-goal-form"><div class="gear-form-cols">'+[['total','Total runs'],['since','Runs since drop'],['drops','Drops recorded'],['bme','BME collected']].map(([k,n])=>label(n,textField('robe-'+k,r[k],'required type="number" min="0" max="999999999" step="1"'))).join('')+'</div><div class="gear-dialog-actions"><button type="submit" class="primary">Save</button><button type="button" data-goal-cancel>Cancel</button></div></form>';formOpen=true;return;}
  if(a==='remove'&&!g.confirm(T('Remove this goal? Shared run counters will be kept.')))return;
  if(!old&&!a.startsWith('robe-'))return;
  p.goals=goalAdjust(state,a,Date.now(),index);if(save(p)){completed=a==='complete'?old.name:'';refresh();}
 });
 on('input',e=>{if(e.target.name==='goal-custom')updateRobeTarget(e.target.form,e.target.value);});
 on('change',e=>{if(e.target.name==='goal-choice')goalFormSelection(e.target.form,candidates);else if(e.target.name==='goal-source')goalSourceSelection(e.target.form);});
 on('submit',e=>{const form=e.target;if(form.matches('[data-robe-form]')){e.preventDefault();const p=getProfile(),state=normalizeGoals(p.goals),fd=new FormData(form),r={};for(const k of ['total','since','drops','bme'])r[k]=Number(fd.get('robe-'+k));if(Object.values(r).some(x=>!Number.isSafeInteger(x)||x<0||x>999999999)||r.since>r.total){error('Enter valid totals; runs since a drop cannot exceed total runs.');return;}state.robe=normalizeRobe(r);p.goals=state;if(save(p)){completed='';refresh();}return;}if(!form.matches('[data-goal-form]'))return;e.preventDefault();const p=getProfile(),active=readGoalForm(form,p,candidates);if(!active){error('Choose a goal, enter valid gold amounts, and fill any custom run target.');return;}p.goals=goalSave(p.goals,active,form.elements['goal-index']?Number(form.elements['goal-index'].value):-1);if(save(p)){completed='';refresh();}});
 const timer=setInterval(()=>{const current=goalPeriod();if(current.week!==period.week||current.day!==period.day){period=current;if(!formOpen){completed='';refresh();}}},15000);
 goalsCleanup=()=>{ctrl.abort();clearInterval(timer);};
}

const stateLabel=k=>k===null?'Unequipped':k===undefined?'Not entered':'Equipped';
const iconType=t=>({Headgear:'Hat',Bodywear:'Body',Handgear:'Glove',Footwear:'Boots',Arrows:'Bow',Bolts:'Crossbow',Marionette:'Control Bars'})[t]||t;
function art(t,name){const generic=g.MIDIR_EQUIPMENT_ICON?.(iconType(t))||(t==='Wings'&&!catalogEntry({type:t,name})?g.MIDIR_GEAR_ITEM_ICONS?.['Other (Enchantable) Wings']?.path:''),entry=Object.hasOwn(g.MIDIR_GEAR_ITEM_ICONS||{},name||'')?g.MIDIR_GEAR_ITEM_ICONS[name]:null,exact=entry?.type===t&&/^assets\/equipment\/items\/(?:\d+|weaving-gloves)\.png$/.test(entry.path)?entry.path:'';const key=exact||generic,src=g.MIDIR_GEAR_ICON_URL?.(key)||key;return src?'<img src="'+esc(src)+'" alt="" loading="lazy"'+(exact&&generic?' data-gear-icon-fallback="'+esc(g.MIDIR_GEAR_ICON_URL?.(generic)||generic)+'"':'')+'>':'<span class="gear-symbol" aria-hidden="true">'+(t==='Title'?'★':t==='Accessory'?'◇':t==='Robe'||t==='Wings'?'♧':'＋')+'</span>';}
const options=(entries,value)=>entries.map(([k,v])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('');
const label=(name,markup)=>'<label class="gear-field"><span>'+tr(name)+'</span>'+markup+'</label>';
const textField=(name,value,extra='')=>'<input name="'+name+'" value="'+esc(value??'')+'" '+extra+'>';
const selectField=(name,vals,value)=>'<select name="'+name+'">'+options(vals,value)+'</select>';
// Keep the native select as the form's canonical value. Enhance only text-heavy
// equipment choices; numeric levels and rolls retain their ordinary selectors.
const searchableEquipmentField=name=>['catalogName','prefix','suffix','muriasEffect','holyFlame','type','armorClass','blessing','role','grade','ergRank','specialType'].includes(name)||/^reforge-\d+$/.test(name);
function equipmentMatches(entries,query){
 const q=String(query||'').trim(),key=canon(q);if(!q)return entries.slice();
 const normalized=q.toLocaleLowerCase(),words=q.toLocaleLowerCase().split(/\s+/);
 const scored=entries.map((entry,index)=>{
  const value=String(entry.value||''),label=String(entry.label||''),v=canon(value),l=canon(label),lower=label.toLocaleLowerCase();
  let score=9;
  if(value.toLocaleLowerCase()===normalized||lower===normalized)score=0;
  else if(key&&(v.startsWith(key)||l.startsWith(key)))score=1;
  else if(key&&(v.includes(key)||l.includes(key)))score=2;
  else if(words.every(w=>lower.includes(w)))score=3;
  return {entry,index,score};
 }).filter(x=>x.score<9).sort((a,b)=>a.score-b.score||a.index-b.index);
 return scored.map(x=>x.entry);
}
function enhanceEquipmentSelects(root){
 for(const select of root.querySelectorAll('select[name]')){
  if(!searchableEquipmentField(select.name)||select.disabled||select.dataset.gearSearchEnhanced)continue;
  select.dataset.gearSearchEnhanced='1';select.hidden=true;select.tabIndex=-1;
  const doc=select.ownerDocument,wrap=doc.createElement('span'),field=doc.createElement('span'),input=doc.createElement('input'),toggle=doc.createElement('button'),list=doc.createElement('span'),id='gear-options-'+uid();
  wrap.className='gear-combobox';field.className='gear-combobox-field';input.type='text';input.autocomplete='off';input.spellcheck=false;input.dataset.gearSearch=select.name;
  input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','both');input.setAttribute('aria-haspopup','listbox');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls',id);input.setAttribute('aria-label',select.closest('.gear-field')?.querySelector('span')?.textContent||select.name);
  input.title='Type to search. Tab or Enter accepts the highlighted option.';
  toggle.className='gear-combobox-arrow';toggle.type='button';toggle.textContent='▾';toggle.tabIndex=-1;toggle.setAttribute('aria-label','Show choices');toggle.setAttribute('aria-controls',id);toggle.setAttribute('aria-expanded','false');
  list.className='gear-combobox-list';list.id=id;list.hidden=true;list.setAttribute('role','listbox');field.append(input,toggle);wrap.append(field,list);select.after(wrap);
  let open=false,rows=[],active=-1,query='',composing=false;
  const selectedLabel=()=>select.selectedOptions[0]?.textContent||'';
  const entries=()=>Array.from(select.options).filter(o=>!o.disabled).map(o=>({value:o.value,label:o.textContent}));
  function reset(){open=false;list.hidden=true;input.setAttribute('aria-expanded','false');toggle.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');input.value=selectedLabel();query='';rows=[];active=-1;}
  function highlight(n,scroll=true){
   active=rows.length?Math.max(0,Math.min(rows.length-1,n)):-1;
   for(const [i,node] of Array.from(list.children).entries())if(node.getAttribute('role')==='option')node.setAttribute('aria-selected',String(i===active));
   const row=list.children[active];
   if(active>=0&&row){input.setAttribute('aria-activedescendant',row.id);
    if(scroll){if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight;}
   }else input.removeAttribute('aria-activedescendant');
  }
  function show(q,inline=false,preferCurrent=false){
   query=q;open=true;list.hidden=false;input.setAttribute('aria-expanded','true');toggle.setAttribute('aria-expanded','true');
   rows=equipmentMatches(entries(),q);list.replaceChildren();
   if(!rows.length){const empty=doc.createElement('span');empty.className='gear-combobox-empty';empty.textContent='No matches. Clear the search to browse or choose custom.';list.append(empty);}
   for(const [i,r] of rows.entries()){const el=doc.createElement('span');el.id=id+'-'+i;el.className='gear-combobox-option';el.setAttribute('role','option');el.setAttribute('aria-selected','false');el.dataset.gearOption=String(i);el.textContent=r.label;list.append(el);}
   const current=preferCurrent?rows.findIndex(r=>r.value===select.value):-1;highlight(current>=0?current:0); 
   if(inline&&q&&active>=0&&rows[active].label.toLocaleLowerCase().startsWith(q.toLocaleLowerCase())&&rows[active].label.length>q.length){input.value=q+rows[active].label.slice(q.length);input.setSelectionRange(q.length,input.value.length);}
  }
  function accept(){
   const row=rows[active];if(!row){reset();return false;}
   const changed=select.value!==row.value;select.value=row.value;reset();
   if(changed)select.dispatchEvent(new Event('change',{bubbles:true}));return true;
  }
  input.value=selectedLabel();
  input.addEventListener('focus',()=>input.select());
  input.addEventListener('click',()=>{if(!open){show('',false,true);input.select();}});
  input.addEventListener('input',e=>{if(!composing&&!e.isComposing)show(input.value,!String(e.inputType||'').startsWith('delete'));});
  input.addEventListener('compositionstart',()=>{composing=true;});
  input.addEventListener('compositionend',()=>{composing=false;show(input.value,true);});
  input.addEventListener('keydown',e=>{
   if(composing||e.isComposing)return;
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!open)show('',false,true);else highlight(active+(e.key==='ArrowDown'?1:-1));return;}
   if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();reset();input.select();return;}
   if(e.key==='Enter'){e.preventDefault();if(open)accept();else show('',false,true);return;}
   // Tab accepts without trapping focus; Shift+Tab cancels and navigates backward.
   if(e.key==='Tab'&&open){if(e.shiftKey){reset();return;}const form=select.form,name=select.name;accept();
    // A category change may reconstruct the dialog. Restore sequential keyboard
    // navigation from the replacement control rather than losing focus.
    if(!input.isConnected){const next=form?.isConnected?form:root.closest?.('.gear-dialog')?.querySelector('form[data-gear-form="item"]')||root.querySelector('form[data-gear-form="item"]'),replacement=Array.from(next?.querySelectorAll('[data-gear-search]')||[]).find(el=>el.dataset.gearSearch===name);
     if(replacement){e.preventDefault();const sequence=Array.from(next.querySelectorAll('input,select,textarea,button,[tabindex]')).filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);const following=sequence[sequence.indexOf(replacement)+1];(following||replacement).focus();}
    }else if(doc.activeElement&&doc.activeElement!==input){e.preventDefault();}
   }
  });
  toggle.addEventListener('pointerdown',e=>e.preventDefault());
  toggle.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();input.focus();if(open)reset();else{show('',false,true);input.select();}});
  list.addEventListener('pointerdown',e=>e.preventDefault());
  list.addEventListener('click',e=>{const row=e.target.closest('[data-gear-option]');if(!row)return;e.preventDefault();e.stopPropagation();highlight(Number(row.dataset.gearOption),false);accept();});
  input.addEventListener('blur',()=>{if(open)reset();});
  select.addEventListener('change',reset);
 }
}
const search=(q,items,fn)=>{const keys=canon(q);return keys?items.filter(i=>canon(fn(i)).includes(keys)):items;};
function toggleEquipped(p,k,checked){const set=baseOnly(k)?p.base:activeSet(p),actual=resolve(p)[k];set.previous ||= {};
 if(!checked){if(actual)set.previous[k]=actual;return setSlot(p,k,null);}
 const restore=set.previous[k]||actual||p.base.slots[k]||p.retained[k];return restore?setSlot(p,k,restore):false;
}
function slotCard(p,k,actual){
 const set=baseOnly(k)?p.base:activeSet(p),v=actual[k],explicit=Object.hasOwn(set.slots,k),item=isTitle(k)?p.titles.find(x=>x.id===v):p.items.find(x=>x.id===v),name=displayName(item);
 return '<div class="gear-slot-wrap gear-slot-'+k+'"><button type="button" class="gear-slot gear-slot-'+k+' '+(!explicit&&set.id!=='base'?'gear-retain':'')+'" data-gear-slot="'+k+'" title="'+esc(slotMap[k][1]+(item?' · '+name:''))+'" aria-label="'+esc(slotMap[k][1]+(item?' · '+name:''))+'">'+art(item?.type||slotMap[k][2],item?.name)+'<span class="gear-slot-text"><small>'+tr(slotMap[k][1])+'</small><strong>'+esc(name||T(stateLabel(v)))+(item&&C.items.some(x=>x.type===item.type&&x.name===item.name&&x.availability==='unreleased')?' (Unreleased)':'')+'</strong></span></button><div class="gear-slot-checks"><input type="checkbox" data-gear-check="equipped" data-slot="'+k+'" aria-label="Equipped: '+esc(slotMap[k][1])+'" title="Equipped" '+(item?'checked':'')+'></div></div>';
}
function view(p){const s=activeSet(p),v=resolve(p),warnings=conflicts(p,v),effects=effectTotals(p,v),goals=goalSuggestions(p),rows=roadmapRows(goals);
 return '<section id="gear-workspace" class="gear-workspace"><div class="gear-heading"><div><h2>'+tr('Equipment')+'</h2><small>'+tr('Owned equipment and loadouts')+'</small></div><button type="button" data-act="gear-vault-close">← '+tr('The Vault')+'</button></div><div class="gear-layout"><section class="card gear-sets"><div class="gear-set-list" role="tablist" aria-label="'+tr('Equipment sets')+'">'+[p.base,...p.sets].map(x=>'<button class="gear-set '+(s.id===x.id?'primary':'')+'" type="button" role="tab" aria-selected="'+(s.id===x.id)+'" aria-label="'+esc(x.id==='base'?'Base equipment':x.name+' · '+A[x.arcana]+(x.role!=='general'?' · '+R[x.role]:'')+(x.skill?' · '+x.skill:''))+'" title="'+esc(x.id==='base'?'Base equipment':x.name+' · '+A[x.arcana]+(x.role!=='general'?' · '+R[x.role]:'')+(x.skill?' · '+x.skill:''))+'" data-gear-set="'+esc(x.id)+'">'+setIcon(x)+'</button>').join('')+'<button data-gear-action="new-set" class="gear-add-tab" type="button" title="'+tr('Add set')+'" aria-label="'+tr('Add set')+'" '+(p.sets.length>=20?'disabled':'')+'>＋</button></div><div class="gear-toolbar"><div class="gear-subheading"><h3>'+tr('Inventory')+' <small>'+p.items.length+'</small></h3><button type="button" data-gear-action="inventory">＋ '+tr('Manage')+'</button></div><button type="button" data-gear-action="title-inventory">'+tr('Title collection')+' · '+p.titles.length+'</button></div></section><section class="card gear-main"><div class="gear-subheading"><div><h3>'+esc(s.name)+'</h3><small>'+esc(A[s.arcana]+(s.role!=='general'?' · '+R[s.role]:'')+(s.skill?' · '+s.skill:''))+' · '+esc(R[s.role])+(s.skill?' · '+esc(s.skill):'')+'</small></div><button type="button" data-gear-action="edit-set">'+tr('Edit set')+'</button></div>'+(s.id!=='base'?'<p class="hint">'+tr('Retained slots keep the equipment from the previous set. The secondary weapon pair does not swap.')+'</p>':'')+'<div class="gear-paperdoll">'+['accessory1','head','accessory2','main','body','off','hands','feet','robe'].map(k=>slotCard(p,k,v)).join('')+'</div><h4>'+tr('Secondary weapon pair')+'</h4><div class="gear-slot-grid gear-weapon-pair">'+['secondaryMain','secondaryOff'].map(k=>slotCard(p,k,v)).join('')+'</div><h4>'+tr('Echostones')+'</h4><div class="gear-slot-grid gear-three">'+['echo1','echo2','echo3'].map(k=>slotCard(p,k,v)).join('')+'</div><h4>'+tr('Titles')+'</h4><div class="gear-slot-grid">'+['title','title2'].map(k=>slotCard(p,k,v)).join('')+'</div>'+warnings.map(w=>'<p class="gear-warning" role="status">'+esc(w)+'</p>').join('')+'<div class="gear-subheading"><h4>'+tr('Set effects')+'</h4></div>'+ (effects.length?effects.map(e=>'<div class="gear-effect"><strong>'+esc(e.name)+'</strong><span>'+e.points+'/'+(e.ambiguous||e.threshold===null?'?':e.threshold)+(e.threshold!==null&&!e.ambiguous&&e.points>=e.threshold?' · '+tr('Active'):'')+'</span></div>').join(''):'<p class="hint">'+tr('No active equipment set effects recorded.')+'</p>')+'</section><section class="card gear-advice"><div class="gear-subheading"><h3>'+tr('Upgrade opportunities')+'</h3><button type="button" class="primary" data-gear-action="choose-goal">'+tr('Set goal')+'</button><button type="button" data-gear-action="reset-dismissed">'+tr('Restore hidden')+'</button></div>'+(p.goals?.active?'<p class="gear-current-goal"><strong>'+tr('Current goal')+':</strong> '+esc(p.goals.active.name)+'</p>':'')+ (rows.length?rows.map(r=>'<article class="gear-advice-row"><small>'+tr(r.kind)+'</small><div class="gear-advice-title">'+(C.items.some(x=>x.name===r.item)?art(C.items.find(x=>x.name===r.item).type,r.item):'')+'<strong>'+esc(r.item)+'</strong></div><p>'+esc(r.detail)+'</p><p class="hint">'+esc(r.goal)+'</p>'+(r.shared>1?'<small>'+r.shared+' '+tr('sets share this item')+'</small>':'')+(goals.some(x=>x.row===r.id)?'<button type="button" class="primary" data-gear-goal-row="'+esc(r.id)+'">'+tr('Set goal')+'</button>':'')+'<button data-gear-dismiss="'+esc(r.id)+'" type="button">'+tr('Hide')+'</button></article>').join(''):'<p class="hint">'+tr('Add your equipment, choose a build purpose and explicitly mark missing enhancements to discover opportunities.')+'</p>')+goalAlternatives(goals.filter(x=>x.setId===s.id))+futureRoadmapMarkup(p,s)+'<details><summary>'+tr('Weapon reference')+'</summary>'+Object.entries(C.weapons).filter(([t])=>t===p.items.find(i=>i.id===v.main)?.type).map(([t,names])=>'<p class="hint">'+esc(t)+' · '+esc(names.filter(n=>C.items.some(i=>i.name===n&&i.type===t&&i.availability==='game')).reverse().join(' → '))+'</p>').join('')+'<p class="hint">'+tr('Comparison reference only; weapon performance depends on the build.')+'</p></details></section></div></section>';
}
// A read-only Vault surface for the same equipment model and active loadout.
function previewItem(p,k,actual){return (isTitle(k)?p.titles:p.items).find(i=>i.id===actual[k]);}
function previewSlot(p,k,actual){
 const i=previewItem(p,k,actual),s=baseOnly(k)?p.base:activeSet(p),retained=s.id!=='base'&&!Object.hasOwn(s.slots,k),label=slotMap[k][1],name=displayName(i)||T('Empty');
 return '<button type="button" class="gear-slot gear-slot-'+k+(retained?' gear-retain':'')+(i?'':' gear-preview-empty')+'" data-gear-preview-slot="'+k+'" '+(i?'aria-controls="gear-preview-details" aria-expanded="false"':'aria-disabled="true"')+' aria-label="'+esc(T(label)+': '+name)+'">'+art(i?.type||slotMap[k][2],i?.name)+'<span class="gear-slot-text"><small>'+tr(label)+'</small><strong>'+esc(name)+'</strong></span></button>';
}
function loadoutSnapshot(profile,id,planned=false){const p=normalize(profile),set=[p.base,...p.sets].find(x=>x.id===id)||activeSet(p),slots=!planned&&set.id===p.active?resolve(p,set):{...p.base.slots,...set.slots},items={};for(const [k] of S){const i=previewItem(p,k,slots);if(i){items[k]=clone(i);if(isTitle(k)){const t=C.titles.find(t=>t.kind===i.kind&&t.name===i.name);if(t?.arcana===set.arcana&&i.bonuses===t.bonuses.join('; '))items[k].bonuses=t.effectiveBonuses;}}}return {name:set.name,arcana:set.arcana,role:set.role,skill:set.skill,id:set.id,items,effects:effectTotals(p,slots)};}
function gearImportOptions(profile){const p=normalize(profile);return [p.base,...p.sets].filter(s=>Object.values(s.id===p.active?resolve(p,s):{...p.base.slots,...s.slots}).some(Boolean)).map(s=>({id:s.id,name:s.name+(s.role!=='general'?' · '+R[s.role]:'')+(s.skill?' · '+s.skill:'')}));}
// Title records have no equipment type. Only a validated item record can supply a path.
function showcaseIcon(i){const map=g.MIDIR_GEAR_ITEM_ICONS||{},entry=Object.hasOwn(map,i?.name||'')?map[i.name]:null;return entry&&i?.type&&entry.type===i.type&&typeof entry.path==='string'?entry.path:'';}
function showcaseSymbol(type){return type==='Title'?'★':type==='Accessory'?'◇':type==='Wings'||type==='Robe'?'♧':'＋';}
function enchantDetails(i,side){const name=i[side];if(!name)return name||'';const rows=enchantOptions(i,side).filter(e=>e.name===name),saved=i.enchantRolls?.[side]||[],parts=[],seen=new Set();for(const e of rows){for(const part of e.value.split(/[,;]/)){const value=part.trim();if(!value)continue;const m=value.match(/([+-]?\s*\d+)\s*[-–]\s*([+-]?\s*\d+)/),simple=value.match(/^([+-]?\s*\d+(?:\.\d+)?%?)\s*(.*)$/),fallback=e.stat==='Weapon bonus'?'Max Damage':e.stat;let label=m?value.replace(m[0],'').trim()||fallback:simple?simple[2].trim()||fallback:fallback;label=label==='PL'?'Piercing Level':label==='Music Buff'?'Music Buff Effect':label;const key=canon(label);const actual=saved.find(r=>canon(r.label)===key||key==='musicbuffeffect'&&canon(r.label)==='musicbuff');const line=actual?label+' '+actual.value:label+' '+(m?m[0]+(value.includes('%')?'%':''):simple?simple[1]:value)+(m?' (range)':'');if(!seen.has(key)){seen.add(key);if(actual)seen.add(canon(actual.label));parts.push(line);}}}for(const r of saved){if(!seen.has(canon(r.label))){parts.push(r.label+' '+r.value);seen.add(canon(r.label));}}return name+(parts.length?' · '+parts.join(' · '):'');}
function showcaseData(profile,id,only,planned=false){const snap=loadoutSnapshot(profile,id,planned);const entries=[];for(const [k,label] of S){const i=snap.items[k];if(!i||(only&&only!==k))continue;const lines=[],add=(label,value)=>{if(value!==null&&value!==undefined&&value!=='')lines.push(label+': '+value);};if(isTitle(k))add('Bonuses',i.bonuses);else{add('Grade',[i.grade,i.gradeBonus==null?'':i.gradeBonus+'%'].filter(Boolean).join(' · '));for(const side of ['prefix','suffix'])if(i[side])add(side==='prefix'?'Prefix':'Suffix',enchantDetails(i,side));for(const r of i.reforges||[])add('Reforge',r.name+(r.level==null?'':' Lv '+r.level));if(i.ergRank)add('Erg',i.ergRank+' '+(i.ergLevel??''));if(i.specialType)add('Special upgrade',i.specialType+(i.specialLevel??''));if(i.spiritLevel)add('Spirit','Lv '+i.spiritLevel);if(i.darkErgLevel!=null)add('Dark Erg',i.darkErgLevel);if(i.murias)add('Murias',i.murias);if(i.holyFlame)add('Holy Flame',i.holyFlame);if(i.echoGrade)add('Echostone','Grade '+i.echoGrade+(i.echoStat==null?'':' · +'+i.echoStat));for(const e of i.setEffects||[])add(e.name,e.points+'/'+(e.threshold??10));for(const [k,v] of Object.entries(i.stats||{}))add(statFields[k]||k,v);}const type=isTitle(k)?'Title':i.type;const icon=isTitle(k)?'':showcaseIcon(i)||(g.MIDIR_EQUIPMENT_KEY||g.MIDIR_EQUIPMENT_ICON)?.(iconType(type))||(type==='Wings'?showcaseIcon({type,name:'Other (Enchantable) Wings'}):'');entries.push({key:k,slot:label,name:displayName(i),icon,symbol:showcaseSymbol(type),lines});}return {title:only?(entries[0]?.name||'Equipment'):snap.name,subtitle:(A[snap.arcana]||'Equipment')+(snap.role!=='general'?' · '+R[snap.role]:'')+(snap.skill?' · '+snap.skill:''),entries,effects:only?[]:snap.effects.filter(e=>!e.ambiguous&&e.threshold!==null&&e.points>=e.threshold)};}
const showcaseFormats={vertical:'Vertical',horizontal:'Horizontal · 16:9',square:'Square · 1:1'};
const showcaseFormatKey='arcana-equipment-export-format';
function exportFormat(v){return Object.hasOwn(showcaseFormats,v)?v:'vertical';}
function exportPreference(){try{return exportFormat(g.localStorage?.getItem(showcaseFormatKey));}catch{return 'vertical';}}
function rememberFormat(v){try{g.localStorage?.setItem(showcaseFormatKey,exportFormat(v));}catch{}}
function showcaseRecommendation(goal){const map=g.MIDIR_GEAR_ITEM_ICONS||{};return {title:goal.name,subtitle:'Equipment upgrade recommendation',entries:[{key:'recommendation',slot:goal.kind||'Upgrade',name:goal.name,icon:Object.hasOwn(map,goal.name)?map[goal.name]?.path:'',symbol:'★',lines:[goal.detail,goal.drop&&goal.drop!==goal.name?'Drop: '+goal.drop:'',goal.sourceLabel?'Source: '+goal.sourceLabel:''].filter(Boolean)}],effects:[]};}
function showcaseEntries(data){return [...data.entries,...(data.effects?.length?[{key:'effects',slot:'Active set effects',name:'Applied bonuses',symbol:'★',lines:data.effects.map(e=>e.name+' · Active')}]:[])];}
// Planning runs before drawing so long rolls and names reflow without truncating any fields.
// Both halves of a comparison use the same rows, slot order and card widths.
function showcaseLayout(ctx,sets,format='vertical'){
 format=exportFormat(format);const compare=sets.length===2,pad=28,gap=14,divider=compare?32:0,footer=38;
 const fonts={title:'bold 30px sans-serif',subtitle:'18px sans-serif',slot:'bold 15px sans-serif',name:'bold 21px sans-serif',line:'17px sans-serif'};
 const wrap=(v,font,max)=>{ctx.font=font;const lines=[];for(const para of String(v??'').split(/\n/)){let line='';for(const word of para.split(/\s+/).filter(Boolean)){const t=line?line+' '+word:word;if(line&&ctx.measureText(t).width>max){lines.push(line);line=word;}else line=t;while(line.length>1&&ctx.measureText(line).width>max){let n=line.length-1;while(n>1&&ctx.measureText(line.slice(0,n)).width>max)n--;lines.push(line.slice(0,n));line=line.slice(n);}}if(line)lines.push(line);}return lines;};
 const expanded=sets.map(showcaseEntries),keys=compare?[...new Set([...S.map(s=>s[0]),'effects',...expanded.flatMap(rows=>rows.map(e=>e.key||e.slot))])].filter(k=>expanded.some(rows=>rows.some(e=>(e.key||e.slot)===k))):expanded[0].map(e=>e.key||e.slot);
 const build=(width,columns)=>{
  const panelW=(width-pad*2-divider)/(compare?2:1),cw=(panelW-gap*(columns-1))/columns;if(cw<300)return null;
  const headers=sets.map(d=>({title:wrap(d.title,fonts.title,panelW-28),subtitle:wrap(d.subtitle,fonts.subtitle,panelW-28)}));
  const header=pad+Math.max(...headers.map(h=>h.title.length*35+h.subtitle.length*23))+29;
  const measured=expanded.map(entries=>new Map(entries.map(e=>{const name=wrap(e.name,fonts.name,cw-88),slot=wrap(e.slot,fonts.slot,cw-28),lines=e.lines.flatMap(v=>wrap(v,fonts.line,cw-28)),head=slot.length*19+12,body=Math.max(52,name.length*25)+head+14;return [e.key||e.slot,{...e,nameLines:name,slotLines:slot,body,lines,height:body+lines.length*23+15}];})));
  const rows=[];for(let i=0;i<keys.length;i+=columns){const rowKeys=keys.slice(i,i+columns),cards=measured.map(map=>rowKeys.map(key=>map.get(key)||(compare?{empty:true,slot:S.find(s=>s[0]===key)?.[1]||'Active set effects',height:78}:null)));if(compare)for(let j=0;j<rowKeys.length;j++){const a=cards[0][j],b=cards[1][j],changed=a.empty!==b.empty||a.name!==b.name||JSON.stringify(a.lines)!==JSON.stringify(b.lines);if(changed){cards[0][j]={...a,changed:true};cards[1][j]={...b,changed:true};}}rows.push({cards,height:Math.max(...cards.flat().filter(Boolean).map(c=>c.height),78)});}
  const usedHeight=header+rows.reduce((n,r)=>n+r.height+gap,0)+footer;
  const height=format==='square'?width:format==='horizontal'?width*9/16:Math.max(usedHeight,Math.ceil(width*1.08));if(height<usedHeight)return null;
  return {width,height,header,panelW,cw,columns,rows,headers,fonts,pad,gap,divider,footer,usedHeight,compare,format};
 };
 if(format==='vertical'){
  const columns=compare?1:keys.length>1?2:1;
  return build(compare?1248:columns===2?1080:640,columns);
 }
 // Exact aspect ratios: each candidate is divisible by 16, then choose the smallest
 // image that preserves a comfortable minimum card width and accommodates every line.
 const candidates=[];const maxUnits=6144/32;
 // The required height for a fixed column count is non-increasing as width
 // grows, so binary search avoids repeated thousands of Canvas text measurements.
 for(let c=1;c<=Math.min(compare?4:6,keys.length);c++){
  let lo=Math.ceil(Math.max(compare?768:480,pad*2+divider+(compare?2:1)*(c*300+(c-1)*gap))/32),hi=maxUnits,best=null;
  while(lo<=hi){const mid=Math.floor((lo+hi)/2),v=build(mid*32,c);if(v){best=v;hi=mid-1;}else lo=mid+1;}
  if(best)candidates.push(best);
 }
 if(candidates.length)return candidates.sort((a,b)=>a.width-b.width||(a.height-a.usedHeight)-(b.height-b.usedHeight)||a.columns-b.columns)[0];
 throw Error('This loadout has too much detail for that format. Try Vertical or export the sets separately.');
}
async function renderShowcase(sets,format='vertical'){
 if(!sets.length||sets.some(d=>!d.entries.length))throw Error('No equipment to share.');const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)throw Error('Image export is not supported in this browser.');
 const css=typeof g.getComputedStyle==='function'&&document.documentElement?g.getComputedStyle(document.documentElement):null,color=(name,fallback)=>css?.getPropertyValue(name)?.trim()||fallback,theme={bg:color('--bg','#101925'),panel:color('--panel2','#1b2a3b'),line:color('--line','#46566b'),accent:color('--accent','#d6b77c'),text:color('--text','#f0f4fb'),muted:color('--muted','#b2c2d4')};
 const l=showcaseLayout(ctx,sets,format),{pad,gap,fonts,compare}=l;
 if(l.width>8192||l.height>12000||l.width*l.height>30000000)throw Error('The image would be too large. Try another format or export fewer items.');canvas.width=l.width;canvas.height=l.height;
 ctx.fillStyle=theme.bg;ctx.fillRect(0,0,l.width,l.height);
 const txt=(v,x,y,font,tone)=>{ctx.font=font;ctx.fillStyle=tone;ctx.fillText(v,x,y);};
 const panelX=i=>pad+i*(l.panelW+l.divider);
 const atlas=g.MIDIR_GEAR_SHARE_ICONS||{},images=new Map();
 await Promise.all([...new Set(l.rows.flatMap(r=>r.cards.flat().map(c=>c?.icon)).filter(Boolean))].map(async key=>{const src=Object.hasOwn(atlas,key)?atlas[key]:null;if(typeof src==='string'&&src.startsWith('data:image/png;base64,')){try{const img=new Image();img.src=src;await img.decode();if(img.width&&img.height)images.set(key,img);}catch{}}}));
 // Headers, accent stripe and center separator keep the two builds visually distinct.
 for(const [i,h] of l.headers.entries()){const x=panelX(i);ctx.fillStyle=theme.accent;ctx.fillRect(x,pad,l.panelW,3);let y=pad+38;for(const line of h.title){txt(line,x+12,y,fonts.title,theme.text);y+=35;}for(const line of h.subtitle){txt(line,x+12,y,fonts.subtitle,theme.muted);y+=23;}}
 if(compare){ctx.fillStyle=theme.line;ctx.fillRect(pad+l.panelW+l.divider/2-1,pad,2,l.height-2*pad-l.footer+12);}
 // Spread modest extra space across rows, avoiding a large blank footer strip.
 const slack=Math.max(0,l.height-l.usedHeight),extra=Math.min(24,Math.floor(slack/Math.max(1,l.rows.length))),start=l.header+Math.floor((slack-extra*l.rows.length)/2);let y=start;
 for(const row of l.rows){const height=row.height+extra;for(const [side,cards] of row.cards.entries())for(const [col,c] of cards.entries()){if(!c)continue;const x=panelX(side)+col*(l.cw+gap);ctx.fillStyle=theme.panel;ctx.fillRect(x,y,l.cw,height);ctx.strokeStyle=c.changed?theme.accent:theme.line;ctx.lineWidth=c.changed?2:1;ctx.strokeRect(x+.5,y+.5,l.cw-1,height-1);ctx.lineWidth=1;if(c.empty){txt(c.slot,x+14,y+23,fonts.slot,theme.muted);txt('Not equipped',x+14,y+49,fonts.line,theme.muted);continue;}
  c.slotLines.forEach((line,i)=>txt(line,x+14,y+23+i*19,fonts.slot,theme.accent));
  const top=y+c.slotLines.length*19+12,img=images.get(c.icon);if(img){const scale=Math.min(48/img.width,48/img.height,2);ctx.drawImage(img,x+14+(48-img.width*scale)/2,top+(48-img.height*scale)/2,img.width*scale,img.height*scale);}else txt(c.symbol||'＋',x+23,top+32,'bold 28px sans-serif',theme.accent);
  c.nameLines.forEach((line,i)=>txt(line,x+70,top+22+i*25,fonts.name,theme.text));let ly=y+c.body+8;for(const line of c.lines){txt(line,x+14,ly,fonts.line,theme.text);ly+=23;}
 }y+=height+gap;}
 txt(l.width<580?'Arcana Companion · Game assets © Nexon':'Arcana Companion · '+(compare?'Differences outlined':'Equipment showcase')+' · Game assets © Nexon',pad,l.height-15,'14px sans-serif',theme.muted);
 const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('Could not generate image.');return {blob,layout:l};
}
async function exportShowcase(profile,id,only,recommendation,options={}){
 const format=exportFormat(options.format),compare=!!options.compareId&&!only&&!recommendation;
 if(compare&&options.compareId===id)throw Error('Select two different equipment sets.');
 if(compare){const p=normalize(profile),ids=[p.base,...p.sets].map(s=>s.id);if(!ids.includes(id)||!ids.includes(options.compareId))throw Error('Select two existing equipment sets.');}
 const sets=recommendation?[showcaseRecommendation(recommendation)]:[showcaseData(profile,id,only,compare),...(compare?[showcaseData(profile,options.compareId,null,true)]:[])];
 const {blob}=await renderShowcase(sets,format),url=URL.createObjectURL(blob),a=document.createElement('a');
 const safe=s=>String(s).replace(/[^a-z0-9_-]+/gi,'-').slice(0,50),filename=sets.map(d=>safe(d.title)).join('-vs-');a.href=url;a.download='Arcana-'+filename+'-'+format+'.png';document.body.append(a);try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}return blob;
}
function openShowcaseExport(profile,id,only,recommendation,trigger){
 const p=profile?normalize(profile):null,full=!!p&&!only&&!recommendation,sets=full?[p.base,...p.sets].filter(s=>Object.values({...p.base.slots,...s.slots}).some(Boolean)||s.id===p.active&&Object.values(resolve(p,s)).some(Boolean)):[],existing=document.querySelector('[data-showcase-dialog]');if(existing){existing.close();existing.remove();}
 const dlg=document.createElement('dialog');dlg.className='gear-dialog gear-showcase-dialog';dlg.dataset.showcaseDialog='';const chosen=sets.some(s=>s.id===id)?id:sets[0]?.id||id;
 const setLabel=s=>s.name+' · '+A[s.arcana]+(s.role!=='general'?' · '+R[s.role]:'')+(s.skill?' · '+s.skill:'');
 const options=sets.map(s=>'<option value="'+esc(s.id)+'">'+esc(setLabel(s))+'</option>').join('');
 dlg.innerHTML='<div class="gear-dialog-head"><h3>Export equipment PNG</h3><button type="button" data-showcase-close aria-label="Close">×</button></div><form class="gear-dialog-content" data-showcase-form>'+
  (full?'<div class="gear-form-cols"><label class="gear-field"><span>First set</span><select name="first">'+options+'</select></label><label class="gear-field"><span>Compare with</span><select name="second"><option value="">None (single set)</option>'+options+'</select></label></div><p class="hint" data-showcase-compare-note hidden>Both sets use main gear for retained slots. Matching slots align side by side; differences are outlined.</p>':'')+
  '<fieldset class="gear-showcase-formats"><legend>Image format</legend>'+Object.entries(showcaseFormats).map(([key,title])=>'<label class="gear-showcase-choice"><input type="radio" name="format" value="'+key+'" '+(exportPreference()===key?'checked':'')+'><span class="gear-showcase-format-icon '+key+'" aria-hidden="true"><i></i><i></i><i></i><i></i></span><strong>'+esc(title)+'</strong></label>').join('')+'</fieldset><p class="gear-error" data-showcase-status role="status"></p><div class="gear-dialog-actions"><button type="button" data-showcase-close>Cancel</button><button type="submit" class="primary">Download PNG</button></div></form>';
 document.body.append(dlg);const form=dlg.querySelector('form'),status=dlg.querySelector('[data-showcase-status]'),download=form.querySelector('[type=submit]'),first=form.elements.first,second=form.elements.second;let busy=false;
 function sync(){if(!full)return;if(second.value===first.value)second.value='';for(const opt of second.options)opt.disabled=opt.value!==''&&opt.value===first.value;dlg.querySelector('[data-showcase-compare-note]').hidden=!second.value;download.disabled=busy||!first.value;}
 if(full){first.value=chosen;form.addEventListener('change',sync);sync();if(!sets.length)status.textContent='Equip at least one item in a loadout first.';}
 dlg.addEventListener('click',e=>{if(!busy&&e.target.closest('[data-showcase-close]'))dlg.close();});
 dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 dlg.addEventListener('close',()=>{dlg.remove();trigger?.focus?.({preventScroll:true});},{once:true});
 form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;const format=exportFormat(form.elements.format.value);rememberFormat(format);download.disabled=true;status.textContent='Generating image…';try{await exportShowcase(p,full?first.value:id,only,recommendation,{format,compareId:full?second.value:''});dlg.close();}catch(err){status.textContent=err.message;busy=false;download.disabled=false;}});
 dlg.showModal();g.MIDIR_I18N?.apply(dlg);return dlg;
}
function previewContents(p){
 const s=activeSet(p),actual=resolve(p),effects=effectTotals(p,actual),ready=p.items.length||p.titles.length;
 const slots=ks=>ks.map(k=>previewSlot(p,k,actual)).join('');
 return '<div class="gear-preview-heading"><h2 id="gear-preview-heading">'+tr('Equipment')+'</h2><div class="gear-share-actions"><button type="button" class="primary" data-act="gear-vault-open">'+tr(ready?'Edit equipment':'Set up equipment')+'</button>'+(ready?'<button type="button" data-gear-share="set">Share set (PNG)</button>':'')+'</div></div>'+
 '<div class="gear-set-list gear-preview-tabs" role="tablist" aria-label="'+tr('Equipment sets')+'">'+[p.base,...p.sets].map(x=>'<button type="button" class="gear-set '+(s.id===x.id?'primary':'')+'" role="tab" tabindex="'+(s.id===x.id?0:-1)+'" aria-selected="'+(s.id===x.id)+'" aria-label="'+esc(x.id==='base'?T('Base equipment'):x.name+' · '+A[x.arcana]+(x.role!=='general'?' · '+R[x.role]:'')+(x.skill?' · '+x.skill:''))+'" title="'+esc(x.id==='base'?T('Base equipment'):x.name+' · '+A[x.arcana]+(x.role!=='general'?' · '+R[x.role]:'')+(x.skill?' · '+x.skill:''))+'" data-gear-preview-set="'+esc(x.id)+'">'+setIcon(x)+'</button>').join('')+'</div>'+
 '<div class="gear-preview-active"><strong>'+esc(s.name)+'</strong><small>'+esc(A[s.arcana]+(s.role!=='general'?' · '+R[s.role]:'')+(s.skill?' · '+s.skill:''))+'</small></div>'+
 '<div class="gear-preview-layout"><div class="gear-paperdoll">'+slots(['accessory1','head','accessory2','main','body','off','hands','feet','robe'])+'</div><div class="gear-preview-extras"><h3>'+tr('Secondary weapon pair')+'</h3><div class="gear-slot-grid gear-weapon-pair">'+slots(['secondaryMain','secondaryOff'])+'</div><h3>'+tr('Echostones')+'</h3><div class="gear-slot-grid gear-three">'+slots(['echo1','echo2','echo3'])+'</div><h3>'+tr('Titles')+'</h3><div class="gear-slot-grid">'+slots(['title','title2'])+'</div></div></div>'+
 (effects.length?'<div class="gear-preview-effects"><strong>'+tr('Set effects')+'</strong>'+effects.map(e=>'<span class="'+(!e.ambiguous&&e.threshold!==null&&e.points>=e.threshold?'gear-preview-effect-active':'')+'">'+esc(e.name)+' '+e.points+'/'+(e.ambiguous||e.threshold===null?'?':e.threshold)+'</span>').join('')+'</div>':'')+
 '<div id="gear-preview-details" class="gear-preview-popover" role="region" aria-label="'+tr('Equipment details')+'" hidden></div>';
}
function previewView(p){return '<section id="gear-vault-preview" class="card gear-vault-preview" aria-labelledby="gear-preview-heading">'+previewContents(p)+'</section>';}
function previewItemDetails(i,isTitleItem=false){
 if(!i)return '';
 const fields=[],field=(k,v)=>{if(v!==null&&v!==undefined&&v!=='')fields.push('<div><dt>'+tr(k)+'</dt><dd>'+esc(v)+'</dd></div>');};
 if(isTitleItem){field('Stat bonuses',i.bonuses);}
 else{
  if(mainTypes.includes(i.type)||offTypes.includes(i.type)){field('Equipment grade',i.grade||T('None'));if(i.gradeBonus!==null&&i.gradeBonus!==undefined)field('Grade bonus','+'+i.gradeBonus+'%');}
  field('Armor type',i.armorClass);
  if(enchantable(i))for(const side of ['prefix','suffix']){
   field(side==='prefix'?'Prefix enchant':'Suffix enchant',i[side]===null||i[side]===undefined?null:i[side]?enchantDetails(i,side):T('No enchant'));
  }
  if(echo(i.type)){field('Echostone grade',i.echoGrade);field('Echostone stat roll',i.echoStat);}
  if(i.reforges?.length)field('Reforges',i.reforges.map(r=>r.name+(r.level!==null&&r.level!==undefined?' · Lv '+r.level:'')).join('\n'));
  else if(Array.isArray(i.reforges))field('Reforges',T('None'));
  field('Erg',i.ergRank?i.ergRank+(i.ergLevel!==null&&i.ergLevel!==undefined?' '+i.ergLevel:''):null);
  if(i.darkErgLevel!==null&&i.darkErgLevel!==undefined)field('Dark Erg (Unreleased)','Lv '+i.darkErgLevel);
  field('Special upgrade',i.specialType?i.specialType+(i.specialLevel!==null&&i.specialLevel!==undefined?' '+i.specialLevel:''):null);
  field('Spirit weapon',i.spiritLevel?'Lv '+i.spiritLevel:null);
  field('Holy Water of Murias',i.murias);if(i.blessing==='holy')field('Holy Flame',i.holyFlame||T('Unknown roll'));if(i.blessing==='blessed')field('Holy Water',T('Durability loss prevention'));
  if(i.setEffects?.length)field('Set effects',i.setEffects.map(e=>e.name+' '+e.points+'/'+(e.threshold??10)).join('\n'));
  for(const [k,v] of Object.entries(i.stats||{}))if(Object.hasOwn(statFields,k))field(statFields[k],v);
  field('Notes',i.notes);
 }
 return '<div class="gear-preview-detail-head">'+art(isTitleItem?'Title':i.type,i.name)+'<div><strong>'+esc(displayName(i))+'</strong><small>'+tr(isTitleItem?(i.kind==='main'?'Main Title':'Secondary Title'):i.type)+'</small></div><button type="button" data-gear-preview-dismiss aria-label="'+tr('Close details')+'">×</button></div>'+(fields.length?'<dl>'+fields.join('')+'</dl>':'<p class="hint">'+tr('No additional details entered.')+'</p>');
}
let previewCleanup=null;
function unmountPreview(){previewCleanup?.();previewCleanup=null;}
function mountPreview(root,p,commit,getProfile=()=>p){
 unmountPreview();
 if(!root)return;
 const ctrl=new AbortController(),on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal:ctrl.signal});
 let anchor=null,pinned=false,timer=null;
 const popup=()=>root.querySelector('#gear-preview-details');
 function close(){clearTimeout(timer);timer=null;anchor?.setAttribute('aria-expanded','false');anchor=null;pinned=false;const el=popup();if(el)el.hidden=true;}
 function place(){const el=popup();if(!anchor||!el||el.hidden)return;const r=anchor.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;if(r.bottom<0||r.top>h){close();return;}const box=el.getBoundingClientRect(),margin=10;
  const right=r.right+margin,left=r.left-box.width-margin,below=r.bottom+margin,above=r.top-box.height-margin;
  el.style.left=Math.max(margin,Math.min(w-box.width-margin,right+box.width<=w-margin?right:left>=margin?left:r.left))+'px';
  el.style.top=Math.max(margin,Math.min(h-box.height-margin,(right+box.width<=w-margin||left>=margin)?r.top:below+box.height<=h-margin?below:above>=margin?above:r.top))+'px';
 }
 function show(b,pin=false){clearTimeout(timer);const k=b.dataset.gearPreviewSlot,i=previewItem(p,k,resolve(p));if(!i){close();return;}const el=popup();if(anchor!==b){anchor?.setAttribute('aria-expanded','false');anchor=b;el.innerHTML=previewItemDetails(i,isTitle(k))+'<button type="button" data-gear-share="'+esc(k)+'">Share item (PNG)</button>';pinned=false;}pinned=pinned||pin;b.setAttribute('aria-expanded','true');el.hidden=false;place();}
 function delayedClose(){clearTimeout(timer);if(!pinned)timer=setTimeout(()=>{if(!pinned)close();},130);}
 function slot(target){return target?.closest?.('[data-gear-preview-slot]');}
 function revealTab(b){const bar=root.querySelector('.gear-preview-tabs');if(!b||!bar)return;const r=b.getBoundingClientRect(),a=bar.getBoundingClientRect();if(r.right>a.right)bar.scrollLeft+=r.right-a.right+5;else if(r.left<a.left)bar.scrollLeft-=a.left-r.left+5;}
 function refresh(focusId){const left=root.querySelector('.gear-preview-tabs')?.scrollLeft||0;close();root.innerHTML=previewContents(p);g.MIDIR_I18N?.apply(root);root.querySelector('.gear-preview-tabs').scrollLeft=left;const b=[...root.querySelectorAll('[data-gear-preview-set]')].find(x=>x.dataset.gearPreviewSet===focusId);b?.focus({preventScroll:true});revealTab(b);}
 revealTab(root.querySelector('[data-gear-preview-set][aria-selected="true"]'));
 on(root,'error',e=>{const img=e.target;if(img?.tagName==='IMG'&&img.dataset.gearIconFallback){const fallback=img.dataset.gearIconFallback;delete img.dataset.gearIconFallback;img.src=fallback;}},{capture:true});
 on(root,'pointerover',e=>{if(e.pointerType==='touch')return;if(popup()?.contains(e.target)){clearTimeout(timer);return;}const b=slot(e.target);if(b&&!b.contains(e.relatedTarget)&&(!pinned||anchor===b))show(b);});
 on(root,'pointerout',e=>{if(e.pointerType==='touch'||pinned)return;const b=slot(e.target);if(b&&b===anchor&&!b.contains(e.relatedTarget)&&!popup()?.contains(e.relatedTarget))delayedClose();else if(popup()?.contains(e.target)&&!popup()?.contains(e.relatedTarget)&&!anchor?.contains(e.relatedTarget))delayedClose();});
 on(root,'focusin',e=>{const b=slot(e.target);if(b&&(!pinned||anchor===b))show(b);});
 on(root,'focusout',e=>{if(!pinned&&!root.contains(e.relatedTarget))delayedClose();else if(!pinned&&slot(e.target)&&!slot(e.relatedTarget)&&!popup()?.contains(e.relatedTarget))delayedClose();});
 on(root,'keydown',e=>{const tab=e.target.closest('[data-gear-preview-set]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const tabs=[...root.querySelectorAll('[data-gear-preview-set]')],n=tabs.indexOf(tab),next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(n+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length;e.preventDefault();tabs[next].click();});
 on(root,'click',e=>{const share=e.target.closest('[data-gear-share]');if(share){const profile=getProfile(),only=share.dataset.gearShare==='set'?null:share.dataset.gearShare,focusTarget=only?anchor:share;close();openShowcaseExport(profile,p.active,only,null,focusTarget);return;}const tab=e.target.closest('[data-gear-preview-set]');if(tab){p=getProfile();const id=tab.dataset.gearPreviewSet;if(id===p.active)return;const next=clone(p);if(selectSet(next,id)&&commit(normalize(next))){p=next;refresh(id);}return;}
  if(e.target.closest('[data-gear-preview-dismiss]')){const previous=anchor;close();previous?.focus({preventScroll:true});close();return;}
  const b=slot(e.target);if(b){if(anchor===b&&pinned)close();else{show(b,true);if(e.detail===0)popup()?.querySelector('[data-gear-preview-dismiss]')?.focus();}}
 });
 on(document,'pointerdown',e=>{if(anchor&&!anchor.contains(e.target)&&!popup()?.contains(e.target))close();},{capture:true});
 on(document,'keydown',e=>{if(e.key==='Escape'&&anchor){const previous=anchor,inside=popup()?.contains(document.activeElement);close();if(inside){previous?.focus({preventScroll:true});close();}e.preventDefault();}});
 on(window,'resize',place);on(window,'scroll',e=>{if(anchor&&(e.target===window||!popup()?.contains(e.target)))place();},{capture:true,passive:true});
 previewCleanup=()=>{ctrl.abort();close();};
}
const statFields={hp:'Max HP',def:'Defense',prot:'Protection',mdef:'Magic Defense',mprot:'Magic Protection',str:'Strength',will:'Will',int:'Intelligence',dex:'Dexterity',maxDamage:'Max Damage',magicAttack:'Magic Attack',alchemyDamage:'Alchemy Damage',musicBuff:'Music Buff Effect',healingEffect:'Healing Effect',piercing:'Piercing'};
const availabilityNames={game:'In-game source',rare:'Rare / exclusive',event:'Event',recurring:'Recurring event',seeker:'Seeker / check source',unknown:'Source not listed',unreleased:'Unreleased'};
function catalogFor(type,arcana){const key=talentBase[arcana]||arcana;return C.items.filter(i=>i.type===type).sort((a,b)=>Number(b.arcana?.includes(key))-Number(a.arcana?.includes(key))||a.name.localeCompare(b.name));}
const ARCANA_TITLE_NAMES={ek:'Elemental Knight',hs:'Harmonic Saint',dd:'Dark Diviner',as:'Alchemic Sharpshooter',sg:'Sacred Guardian',ev:'Explosive Vanguard',ag:'Arsenal Gunner',fa:'Forbidden Alchemist',mp:'Melodic Puppeteer',bb:'Blazing Brawler'};
function titleKey(t){return t.kind+'|'+t.name.toLowerCase();}
function titleEntries(p,kind,q=''){
 const owned=p.titles.filter(x=>x.kind===kind),rows=owned.map(t=>({...t,owned:true})),known=new Set(rows.map(titleKey));
 for(const t of C.titles)if(t.kind===kind&&!known.has(titleKey(t)))rows.push({...t,owned:false,bonuses:t.bonuses.join('; ')});
 for(const t of rows){const c=C.titles.find(x=>x.kind===t.kind&&x.name===t.name);if(c?.arcanaBonuses)t.conditional='Only while '+(ARCANA_TITLE_NAMES[c.arcana]||c.arcana)+' is active: '+c.arcanaBonuses;}
 return search(q,rows,t=>t.name+' '+t.bonuses+' '+(t.conditional||'')).sort((a,b)=>Number(p.favorites.includes(titleKey(b)))-Number(p.favorites.includes(titleKey(a)))||Number(b.owned)-Number(a.owned)||a.name.localeCompare(b.name));
}
function titleRows(p,kind,q){return titleEntries(p,kind,q).map(t=>'<div class="gear-title-row"><button type="button" class="gear-title-star" data-gear-favorite="'+esc(titleKey(t))+'" aria-label="'+tr('Favorite')+'" aria-pressed="'+p.favorites.includes(titleKey(t))+'">'+(p.favorites.includes(titleKey(t))?'★':'☆')+'</button><button type="button" class="gear-title-choice" data-gear-choose-title="'+esc(t.name)+'" data-gear-kind="'+kind+'" title="'+esc(t.bonuses)+'"><strong>'+esc(t.name)+'</strong><small>'+esc(t.bonuses)+'</small>'+(t.conditional?'<small>'+esc(t.conditional)+'</small>':'')+(t.owned?'<small>'+tr('Owned')+'</small>':'')+'</button></div>').join('')||'<p class="hint">'+tr('No matching titles')+'</p>';}
function enchantPick(i,side,context){
 const optionsList=enchantOptions(i,side),map=new Map(),score=e=>Number(statsFor(context).includes(e.stat))*4+Number(!e.restricted)*2+Number(e.availability==='game');
 for(const e of optionsList){if(!map.has(e.name)||score(e)>score(map.get(e.name)))map.set(e.name,e);}
 const out=[...map.values()].sort((a,b)=>Number(b.availability==='game')-Number(a.availability==='game')||Number(statsFor(context).includes(b.stat))-Number(statsFor(context).includes(a.stat))||a.rank-b.rank||a.name.localeCompare(b.name));
 return out;
}
function rollSpecs(e){if(!e)return [];
 let defaultStat=e.stat==='Weapon bonus'?'Max Damage':e.stat;
 // The guide uses commas for distinct effects. Preserve its descriptive labels.
 return e.value.split(/[,;]/).flatMap(part=>{
 const matches=[...part.matchAll(/([+-]?\s*\d+)\s*[-–]\s*([+-]?\s*\d+)/g)];return matches.map(m=>{
 const lo=Number(m[1].replace(/\s/g,'')),hi=Number(m[2].replace(/\s/g,''));const label=part.replace(m[0],'').replace(/^\s*\+?\s*|\s*\+?\s*$/g,'').trim()||defaultStat;
 return {label:label==='PL'?'Piercing Level':label,min:Math.min(lo,hi),max:Math.max(lo,hi)};
 }).filter(r=>Number.isSafeInteger(r.min)&&Number.isSafeInteger(r.max)&&r.max-r.min<=500);
 });
}
function combo(name,values,value,placeholder=''){
 const known=values.some(([v])=>v===value),custom=!!value&&!known;return selectField(name,[...(name.startsWith('reforge-')?[['','None']]:[]),...values.map(([v,h])=>[v,h===v?v:v+' · '+h]),['__custom__','Custom override']],custom?'__custom__':value||'')+'<input name="'+name+'-custom" value="'+esc(custom?value:'')+'" placeholder="Custom override" maxlength="160" '+(custom?'':'hidden disabled')+'>';
}
function rollSelect(side,e,item,manual=false){
 const specs=rollSpecs(e);
 if(!specs.length)return manual?label('Stat Roll',textField(side+'-roll-0',item.enchantRolls?.[side]?.find(x=>x.label==='Stat Roll')?.value,'type="number" step="any" placeholder="Optional"')):'<span class="gear-no-roll">'+tr('No variable roll')+'</span>';
 return specs.map((r,i)=>label(specs.length===1?'Stat Roll':'Stat Roll · '+r.label,selectField(side+'-roll-'+i,[['','Unknown'],...Array.from({length:r.max-r.min+1},(_,n)=>[String(n+r.min),String(n+r.min)])],String(item.enchantRolls?.[side]?.find(x=>x.label===r.label)?.value??'')))).join('');
}
function enchantMarkup(i,side,context){
 const list=enchantPick(i,side,context),name=i[side],chosen=list.find(e=>e.name===name),manual=!!name&&!chosen;
 return '<div class="gear-enchant-block gear-enchant-pair">'+label(side==='prefix'?'Prefix enchant':'Suffix enchant',combo(side,[['Unknown','Unknown'],['No enchant','No enchant'],...list.map(e=>[e.name,e.value+(e.availability==='unreleased'?' (Unreleased)':e.availability==='recurring'?' (Recurring event)':'')])],name===null?'Unknown':name===''?'No enchant':name,'Choose or type enchant'))+'<div class="gear-enchant-rolls" data-gear-rolls="'+side+'">'+rollSelect(side,chosen,i,manual)+'</div></div>';
}
function refMarkup(i){const rows=reforgeRows(i),lines=i.reforges||[];
 return '<div data-gear-reforge-lines>'+Array.from({length:echo(i.type)?1:3},(_,n)=>{
 const ref=lines[n]||{},row=rows.find(r=>r.name===ref.name),limit=echo(i.type)?Number(row?.max)||20:Number(row?.limitMax)||Number(row?.max)||20;
 return '<div class="gear-reforge-row">'+label('Reforge '+(n+1),combo('reforge-'+n,rows.map(r=>[r.name,r.name]),ref.name||'','Choose or type reforge'))+label('Level',selectField('level-'+n,[['','Unknown'],...Array.from({length:Math.min(25,Math.max(row?limit:25,ref.level||0))},(_,v)=>[String(v+1),String(v+1)])],String(ref.level??'')))+'</div>';
 }).join('')+'</div>';}
function effectsMarkup(i){
 const known=knownSetEffects(i),entry=catalogEntry(i);
 if(known===null)return (i.setEffects||[]).map(e=>'<div class="gear-effect"><strong>'+esc(e.name)+'</strong><span>'+e.points+'/'+(e.threshold??10)+'</span></div>').join('')||'<p class="hint">'+tr('No set effects listed for this equipment.')+'</p>';
 if(!known.length)return '<p class="hint">'+tr('No set effects listed for this equipment.')+'</p>';
 const old=i.setEffects||[];
 return known.map((e,n)=>{
 const prev=old.find(x=>canon(x.name)===canon(e.name)),min=entry.variantFamily?0:e.min,value=prev?.points??(!entry.variantFamily&&e.min===e.max?e.min:'');
 return '<div class="gear-effect-edit">'+label(e.name,selectField('setpoints-'+n,[['','Unknown'],...Array.from({length:11-min},(_,v)=>[String(v+min),String(v+min)])],String(value)))+'<span class="hint">'+tr('Activates at')+' '+(e.threshold??10)+'</span></div>';
 }).join('');
}
function gradeMarkup(i){
 if(!mainTypes.includes(i.type)&&!offTypes.includes(i.type))return '';
 const spec=gradeSpec(i),grade=spec.fixedGrade||i.grade||'',v=spec.fixedGrade?spec.max:i.gradeBonus;
 const limits=spec.max===null?'':spec.exact&&spec.min===spec.max?String(spec.max)+spec.unit:spec.exact?spec.min+'–'+spec.max+spec.unit:tr('Up to')+' '+spec.max+spec.unit;
 return '<div class="gear-form-cols">'+label('Equipment grade',selectField('grade',(spec.fixedGrade?[spec.fixedGrade]:grades).map(x=>[x,x||'None']),grade))+label('Grade bonus'+(spec.unit?' (%)':''),textField('gradeBonus',v,'type="number" min="'+spec.min+'" '+(spec.max!==null?'max="'+spec.max+'" ':'')+'step="any" '+(spec.fixedGrade?'readonly ':'')+'placeholder="'+esc(limits||'Enter bonus')+'"')+(limits?'<small>'+esc(limits)+'</small>':''))+'</div>';
}
function darkErgMarkup(i){return mainTypes.includes(i.type)&&i.type!=='Instrument'&&/Soul Liberator/i.test(i.name)?label('Dark Erg (Unreleased)',selectField('darkErgLevel',[['','None'],...Array.from({length:50},(_,n)=>[String(n+1),String(n+1)])],String(i.darkErgLevel||''))):'';}
function muriasMarkup(i){const effects=g.MIDIR_REFORGE?.muriasEffects||C.murias||[],m=effects.find(x=>i.murias?.startsWith(x.name+' +')),mode=i.blessing||(i.murias?'murias':'');
 return '<div class="gear-form-cols">'+label('Blessing',selectField('blessing',[['','None'],['holy','Holy Flame'],['blessed','Holy Water'],['murias','Holy Water of Murias']],mode))+'<div data-gear-blessing-holy '+(mode==='holy'?'':'hidden')+'>'+label('Holy Flame roll',selectField('holyFlame',[['','Unknown roll'],...holyFlameOptions(i).map(x=>[x,x])],i.holyFlame||''))+'</div></div><div class="gear-form-cols" data-gear-blessing-murias '+(mode==='murias'?'':'hidden')+'>'+label('Murias effect',selectField('muriasEffect',[['','Unknown / none'],...effects.map(e=>[e.name,e.name]),...(!m&&i.murias?[['legacy',i.murias]]:[])],m?m.name:i.murias?'legacy':''))+label('Value',selectField('muriasValue',[['','Unknown'],...Array.from({length:m?.max||1},(_,n)=>[String(n+1),String(n+1)])],m?String(parseInt(i.murias.slice(m.name.length+2),10)):''))+'</div>';
}
function currentDisplayName(form,draft){const f=form.elements,get=k=>f[k]?.value||'',v=k=>get(k)==='__custom__'?get(k+'-custom'):['No enchant','Unknown'].includes(get(k))?'':get(k);
 const n=displayName({...draft,name:get('name'),prefix:v('prefix'),suffix:v('suffix'),blessing:get('blessing'),murias:'',spiritLevel:num(get('spiritLevel'),1,100)});
 const el=form.querySelector('[data-gear-full-name]');if(el)el.textContent=n;
}
function itemEditor(i,p,slot){
 const context=activeSet(p),cat=catalogFor(i.type,context.arcana),names=echo(i.type)?[i.type]:cat.map(x=>x.name),weapon=mainTypes.includes(i.type),existing=p.items.some(x=>x.id===i.id);
 return '<form data-gear-form="item"><div class="gear-catalog-preview"><div data-gear-catalog-preview>'+art(i.type,i.name)+'</div><strong data-gear-full-name>'+esc(displayName(i))+'</strong></div><div class="gear-form-cols gear-item-identity">'+label(echo(i.type)?'Echostone color':'Item type','<select name="type" '+(existing?'disabled':'')+'>'+options((slot?itemTypeForSlot(slot,p):types).map(t=>[t,t]),i.type)+'</select>')+(echo(i.type)?'<input type="hidden" name="name" value="'+esc(i.type)+'">':label('Name',textField('name',i.name,'maxlength="160" required placeholder="Choose equipment or enter a name"'))+'</div><div class="gear-equipment-selection">'+label('Equipment',selectField('catalogName',[['','Choose equipment'],...names.map(n=>{const x=cat.find(y=>y.name===n);return [n,(x?.displayName||n)+(x?.availability==='unreleased'?' (Unreleased)':x?.availability==='recurring'?' (Recurring event)':'')];}),['custom','Custom equipment']],names.includes(i.name)?i.name:i.name?'custom':'')))+'</div><div data-gear-grade>'+gradeMarkup(i)+'</div>'+(i.type==='Bodywear'?label('Armor type',selectField('armorClass',[['','Unknown'],['Clothing','Clothing'],['Light Armor','Light Armor'],['Heavy Armor','Heavy Armor']],i.armorClass||catalogEntry(i)?.armorClass||'Light Armor')):'')+
 (echo(i.type)?'<div class="gear-form-cols">'+label('Echostone grade',selectField('echoGrade',[['','Unknown'],...Array.from({length:30},(_,n)=>[String(n+1),String(n+1)])],String(i.echoGrade??'')))+label('Echostone stat roll',textField('echoStat',i.echoStat,'type="number" min="0" max="10000"'))+'</div>':!enchantable(i)?'':enchantMarkup(i,'prefix',context)+enchantMarkup(i,'suffix',context))+
 '<h4>'+tr('Reforges')+'</h4>'+refMarkup(i)+
 (weapon?'<h4>'+tr('Weapon upgrades')+'</h4><div class="gear-form-cols">'+label('Erg rank',selectField('ergRank',[['','Unknown / none'],['B','B'],['A','A'],['S','S']],i.ergRank))+label('Erg level',selectField('ergLevel',[['','Unknown'],...Array.from({length:51},(_,v)=>[String(v),String(v)])],String(i.ergLevel??'')))+label('Special upgrade',selectField('specialType',[['','Unknown / none'],['R','R (Red)'],['S','S (Blue)']],i.specialType))+label('Special upgrade level',selectField('specialLevel',[['','Unknown'],...Array.from({length:9},(_,v)=>[String(v),String(v)])],String(i.specialLevel??'')))+label('Spirit weapon',selectField('spiritLevel',[['','Not a Spirit Weapon'],...Array.from({length:100},(_,v)=>[String(v+1),String(v+1)])],String(i.spiritLevel||'')))+'<div data-gear-dark-erg>'+darkErgMarkup(i)+'</div></div>':'')+
 (!echo(i.type)?'<h4>'+tr(!enchantable(i)?'Set effects':'Blessing and set effects')+'</h4>'+(!enchantable(i)?'':muriasMarkup(i))+'<div data-gear-effects>'+effectsMarkup(i)+'</div>':'')+
 '<details><summary>'+tr('Item stats and notes')+'</summary><div class="gear-form-cols">'+Object.entries(statFields).map(([k,v])=>label(v,textField('stat-'+k,i.stats[k],'type="number" min="0" max="100000000" step="any"'))).join('')+'</div>'+label('Notes','<textarea name="notes" maxlength="1000">'+esc(i.notes)+'</textarea>')+'</details><div class="gear-dialog-actions"><button type="submit" class="primary">'+tr('Save equipment')+'</button><button type="button" data-gear-close>'+tr('Cancel')+'</button></div></form>';
}
function readItem(form,i,p){const fd=new FormData(form),get=k=>fd.get(k);const out={...i,name:echo(get('type')||i.type)?get('type')||i.type:str(get('name')),type:get('type')||i.type,grade:form.elements.grade?get('grade')||'':i.grade,gradeBonus:form.elements.gradeBonus?num(get('gradeBonus')):i.gradeBonus,quality:i.quality,armorClass:get('armorClass')||'',echoGrade:num(get('echoGrade'),1,30),echoStat:num(get('echoStat')),ergRank:get('ergRank')||'',ergLevel:num(get('ergLevel')),darkErgLevel:num(get('darkErgLevel'),0,50),specialType:get('specialType')||'',specialLevel:num(get('specialLevel')),spiritLevel:num(get('spiritLevel'),1,100),notes:str(get('notes'),1000),stats:Object.fromEntries(Object.keys(statFields).map(k=>[k,num(get('stat-'+k))])),enchantRolls:{}};
 for(const side of ['prefix','suffix']){
  const v=str(get(side)==='__custom__'?get(side+'-custom'):get(side));out[side]=v==='Unknown'||!v?null:v==='No enchant'?'':v;
  const e=enchantPick(out,side,activeSet(p)).find(e=>e.name===out[side]);out.enchantRolls[side]=rollSpecs(e).map((s,n)=>({label:s.label,value:num(get(side+'-roll-'+n),s.min,s.max)})).filter(s=>s.value!==null);
  if(out[side]&&!e){const value=num(get(side+'-roll-0'),-100000,100000);if(value!==null)out.enchantRolls[side]=[{label:'Stat Roll',value}];}
 }
 out.reforges=Array.from({length:echo(out.type)?1:3},(_,n)=>({name:str(get('reforge-'+n)==='__custom__'?get('reforge-'+n+'-custom'):get('reforge-'+n)),level:num(get('level-'+n),1,25)})).filter(r=>r.name);
 const blessing=get('muriasEffect'),v=get('muriasValue');out.blessing=get('blessing')||'';out.holyFlame=out.blessing==='holy'?get('holyFlame')||'':'';out.murias=out.blessing==='murias'?(blessing==='legacy'?i.murias:blessing&&v?blessing+' +'+v:''):'';
 const known=knownSetEffects(out);out.setEffects=known===null?(i.name===out.name?i.setEffects:[]):known.flatMap((e,n)=>{const val=num(get('setpoints-'+n),catalogEntry(out).variantFamily?0:e.min,10);return val===null?[]:[{name:e.name,points:val,threshold:e.threshold??10}];});
 return cleanItem(out);
}
function talentPicker(s){
 return '<div class="gear-field"><span>'+tr('Talent or Arcana')+'</span><input type="hidden" name="arcana" value="'+esc(s.arcana)+'"><details class="gear-talent-picker"><summary data-gear-talent-current>'+setIcon(s)+'<span>'+tr(A[s.arcana]||A.other)+'</span></summary><div class="gear-talent-menu">'+Object.entries(A).map(([k,n])=>'<button type="button" data-gear-talent="'+k+'" aria-pressed="'+(k===s.arcana)+'">'+setIcon({arcana:k})+'<span>'+tr(n)+'</span></button>').join('')+'</div></details></div>';
}
function setEditor(s,p){return '<form data-gear-form="set">'+(s.id==='base'?'':label('Set name',textField('name',s.name,'maxlength="80" placeholder="Optional custom name"')))+talentPicker(s)+label('Purpose',selectField('role',Object.entries(R),s.role))+label('Skill (optional)',textField('skill',s.skill,'maxlength="100" list="gear-skill-purpose" placeholder="Choose or type a skill"')+'<datalist id="gear-skill-purpose">'+['Battlefield Overture','Vivace','Enduring Melody','March Song','Harvest Song','Lullaby','Spinning Uppercut','Virtuous Oath'].map(n=>'<option value="'+esc(n)+'"></option>').join('')+'</datalist>')+'<div class="gear-dialog-actions"><button type="submit" class="primary">'+tr('Save set')+'</button><button type="button" data-gear-close>'+tr('Cancel')+'</button>'+(s.id!=='base'&&p.sets.some(x=>x.id===s.id)?'<button type="button" class="danger" data-gear-delete-set="'+esc(s.id)+'">'+tr('Delete set')+'</button>':'')+'</div></form>';}
function ownedRows(p,slot,q){let list=p.items.filter(i=>!slot||itemTypeForSlot(slot,p).includes(i.type));return search(q,list,i=>i.name+' '+i.type+' '+(i.prefix||'')+' '+(i.suffix||'')+' '+(i.reforges||[]).map(r=>r.name).join(' ')).map(i=>'<div class="gear-owned-row">'+art(i.type,i.name)+'<button type="button" data-gear-'+(slot?'assign':'edit')+'="'+esc(i.id)+'"><strong>'+esc(displayName(i))+'</strong><small>'+esc(i.type)+' · '+(mainTypes.includes(i.type)||offTypes.includes(i.type)?tr(i.grade||'None')+' · ':'')+references(p,i.id).length+' '+tr('sets')+'</small></button>'+(slot?'<button type="button" data-gear-edit="'+esc(i.id)+'">'+tr('Edit')+'</button>':'<button type="button" data-gear-delete="'+esc(i.id)+'" class="danger">'+tr('Remove')+'</button>')+'</div>').join('')||'<p class="hint">'+tr('No matching owned equipment')+'</p>';}
function categoryButtons(p,slot){const list=itemTypeForSlot(slot,p);if(slot?.startsWith('echo'))return '<button type="button" data-gear-new-item="Red Echostone">'+tr('Add Echostone')+'</button>';const groups=[['One-handed',list.filter(t=>t.startsWith('One-handed'))],['Two-handed',list.filter(t=>t.startsWith('Two-handed'))],['Equipment',list.filter(t=>!t.startsWith('One-handed')&&!t.startsWith('Two-handed'))]];return groups.filter(([,ts])=>ts.length).map(([name,ts])=>'<div class="gear-category"><small>'+tr(name)+'</small><div class="gear-category-grid">'+ts.map(type=>'<button type="button" data-gear-new-item="'+esc(type)+'">'+art(type)+'<span>'+tr(type)+'</span></button>').join('')+'</div></div>').join('');}
function mount(root,p,commit,rerender){
 if(!root||root.dataset.gearMounted)return;root.dataset.gearMounted='1';
 root.addEventListener('error',e=>{const img=e.target;if(img?.tagName==='IMG'&&img.dataset.gearIconFallback){const fallback=img.dataset.gearIconFallback;delete img.dataset.gearIconFallback;img.src=fallback;}},true);
 let dlg=null,slot=null,draft=null,dialogMode='',goalChoices=[],titleQueries={main:'',secondary:''},itemSearch='';
 const notify=m=>{const status=dlg?.querySelector('[data-gear-status]');if(status)status.textContent=T(m);};
 function close(){if(dlg){dlg.close?.();dlg.remove();dlg=null;}slot=null;draft=null;dialogMode='';}
 function change(fn){const next=clone(p);if(fn(next)===false){notify('This item cannot be assigned here.');return false;}if(!commit(normalize(next))){notify('Could not save equipment.');return false;}close();rerender();return true;}
 function dialog(title,body,mode){if(!dlg){dlg=document.createElement('dialog');dlg.className='gear-dialog';root.append(dlg);dlg.addEventListener('cancel',e=>{e.preventDefault();close();});}dialogMode=mode;dlg.innerHTML='<div class="gear-dialog-head"><h3>'+tr(title)+'</h3><button type="button" data-gear-close aria-label="'+tr('Close')+'">×</button></div><p class="gear-error" data-gear-status role="status"></p><div class="gear-dialog-content">'+body+'</div>';if(!dlg.open)dlg.showModal?.();g.MIDIR_I18N?.apply(dlg);enhanceEquipmentSelects(dlg);}
 function itemDialog(i,k){draft=i;slot=k;dialog('Edit equipment',itemEditor(i,p,k),'item');}
 function titlePicker(k){slot=k;const kinds=k?[k==='title'?'main':'secondary']:['main','secondary'];dialog(k?slotMap[k][1]:'Title collection',''+kinds.map(kind=>'<section class="gear-title-pane"><h4>'+tr(kind==='main'?'Main Title':'Secondary Title')+'</h4><input type="search" aria-label="'+tr('Search title name or stat')+'" data-gear-title-query="'+kind+'" value="'+esc(titleQueries[kind])+'" placeholder="'+tr('Search title name or stat')+'"><div class="gear-title-list" data-gear-title-list="'+kind+'">'+titleRows(p,kind,titleQueries[kind])+'</div><button type="button" data-gear-custom-title="'+kind+'">'+tr('Add custom title')+'</button></section>').join(''),'titles');}
 function picker(k){if(isTitle(k))return titlePicker(k);slot=k;const s=baseOnly(k)?p.base:activeSet(p),id=resolve(p)[k],i=p.items.find(x=>x.id===id);
 dialog(slotMap[k][1],'<div class="gear-mode-actions">'+(i?'<button data-gear-edit="'+esc(i.id)+'" type="button">'+tr('Edit current')+'</button>':'')+'</div><h4>'+tr('Select owned equipment')+'</h4><input type="search" data-gear-item-query value="'+esc(itemSearch)+'" placeholder="'+tr('Search equipment')+'"><div data-gear-item-list class="gear-item-list">'+ownedRows(p,k,itemSearch)+'</div><h4>'+tr('Add equipment by category')+'</h4>'+categoryButtons(p,k),'picker');}
 function inventory(){slot=null;dialog('Equipment inventory','<input type="search" data-gear-item-query placeholder="'+tr('Search equipment')+'" value="'+esc(itemSearch)+'"><div data-gear-item-list class="gear-item-list">'+ownedRows(p,null,itemSearch)+'</div><h4>'+tr('Add equipment')+'</h4>'+categoryButtons(p,null),'inventory');}
 function customTitle(kind){dialog('Add custom title','<form data-gear-form="title"><input type="hidden" name="kind" value="'+kind+'">'+label('Title name',textField('name','','required maxlength="160"'))+label('Stat bonuses',textField('bonuses','','maxlength="500"'))+'<div class="gear-dialog-actions"><button type="submit" class="primary">'+tr('Save title')+'</button><button data-gear-close type="button">'+tr('Cancel')+'</button></div></form>','title-custom');}
 const favorite=key=>{const next=clone(p);next.favorites=next.favorites.includes(key)?next.favorites.filter(x=>x!==key):[...next.favorites,key];if(commit(next)){p=next;for(const kind of ['main','secondary']){const el=dlg?.querySelector('[data-gear-title-list="'+kind+'"]');if(el)el.innerHTML=titleRows(p,kind,titleQueries[kind]);}}else notify('Could not save favorite.');};
 function assignTitle(name,kind,bonuses=''){change(next=>{let t=next.titles.find(x=>x.name.toLowerCase()===name.toLowerCase()&&x.kind===kind);if(!t){const c=C.titles.find(x=>x.name===name&&x.kind===kind);t={id:uid(),name:str(name),kind,bonuses:bonuses||c?.bonuses?.join('; ')||''};next.titles.push(t);}return slot?setSlot(next,slot,t.id):true;});}
 root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!root.contains(b))return;const d=b.dataset;
 if(d.gearClose!==undefined){close();return;}
 if(d.gearTalent&&Object.hasOwn(A,d.gearTalent)){const f=b.closest('form');if(!f)return;f.elements.arcana.value=d.gearTalent;const picker=b.closest('details');picker.querySelector('[data-gear-talent-current]').innerHTML=setIcon({arcana:d.gearTalent})+'<span>'+tr(A[d.gearTalent])+'</span>';for(const opt of picker.querySelectorAll('[data-gear-talent]'))opt.setAttribute('aria-pressed',String(opt.dataset.gearTalent===d.gearTalent));picker.open=false;picker.querySelector('summary').focus();return;}

 if(d.gearSet){change(n=>selectSet(n,d.gearSet));return;}
 if(d.gearSlot){itemSearch='';picker(d.gearSlot);return;}
 if(d.gearAction==='new-set'){if(p.sets.length>=20)return;draft={id:uid(),name:'',arcana:'other',role:'general',skill:'',slots:{}};dialog('New equipment set',setEditor(draft,p),'set');return;}
 if(d.gearAction==='edit-set'){draft=clone(activeSet(p));dialog('Edit equipment set',setEditor(draft,p),'set');return;}
 if(d.gearAction==='inventory'){itemSearch='';inventory();return;}
 if(d.gearAction==='title-inventory'){titlePicker(null);return;}
 if(b.hasAttribute('data-gear-goal-alternative')){const selected=b.closest('.gear-goal-alternative-row').querySelector('select').value;goalChoices=goalSuggestions(p);dialog('Set equipment goal',goalForm(p,goalChoices,selected),'goal');return;}
 if(d.gearAction==='choose-goal'||d.gearGoalRow){goalChoices=d.gearGoalRow?goalSuggestions(p).filter(x=>x.row===d.gearGoalRow):allGoalChoices(p);dialog('Set equipment goal',goalForm(p,goalChoices,goalChoices[0]?.id||''),'goal');return;}
 if(b.hasAttribute('data-goal-cancel')){close();return;}
 if(d.gearAction==='reset-dismissed'){change(n=>{n.dismissed=[];});return;}
 if(d.gearDismiss){change(n=>{n.dismissed.push(d.gearDismiss);});return;}
 if(d.gearMode){change(n=>setSlot(n,slot,d.gearMode==='empty'?null:undefined));return;}
 if(d.gearAssign){change(n=>setSlot(n,slot,d.gearAssign));return;}
 if(d.gearNewItem){itemDialog(blankItem(d.gearNewItem),slot);return;}
 if(d.gearEdit){const i=p.items.find(x=>x.id===d.gearEdit);if(i)itemDialog(clone(i),slot);return;}
 if(d.gearDelete){const i=p.items.find(x=>x.id===d.gearDelete);if(i&&confirm('Remove '+i.name+' from your inventory and all sets?'))change(n=>removeItem(n,i.id));return;}
 if(d.gearDeleteSet){if(confirm('Delete this equipment set? Items will remain in your inventory.'))change(n=>{n.sets=n.sets.filter(x=>x.id!==d.gearDeleteSet);if(n.active===d.gearDeleteSet)n.active='base';if(!n.sets.length)n.sets.push({id:uid(),name:'Equipment set 1',arcana:'other',role:'general',skill:'',slots:{}});});return;}
 if(d.gearFavorite){favorite(d.gearFavorite);return;}
 if(d.gearChooseTitle){assignTitle(d.gearChooseTitle,d.gearKind);return;}
 if(d.gearCustomTitle){customTitle(d.gearCustomTitle);return;}
 });
 root.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-gear-choose-title]');if(!b)return;e.preventDefault();favorite(titleKey({kind:b.dataset.gearKind,name:b.dataset.gearChooseTitle}));});
 root.addEventListener('input',e=>{const t=e.target,form=t.closest?.('form[data-gear-form="item"]');if(form)currentDisplayName(form,draft);if(t.matches('[data-gear-item-query]')){itemSearch=t.value;const el=dlg.querySelector('[data-gear-item-list]');if(el)el.innerHTML=ownedRows(p,slot,itemSearch);}else if(t.matches('[data-gear-title-query]')){const k=t.dataset.gearTitleQuery;titleQueries[k]=t.value;dlg.querySelector('[data-gear-title-list="'+k+'"]').innerHTML=titleRows(p,k,t.value);}});
 root.addEventListener('input',e=>{if(e.target.name==='goal-custom')updateRobeTarget(e.target.form,e.target.value);});
 root.addEventListener('change',e=>{const t=e.target;if(t.name==='goal-choice'){goalFormSelection(t.form,goalChoices);return;}if(t.name==='goal-source'){goalSourceSelection(t.form);return;}if(t.dataset.gearCheck){const k=t.dataset.slot,next=clone(p);if(t.checked&&!toggleEquipped(next,k,true)){t.checked=false;picker(k);return;}change(n=>toggleEquipped(n,k,t.checked));return;}const form=t.closest('form[data-gear-form="item"]');if(!form)return;
 currentDisplayName(form,draft);
 if(t.name==='blessing'){form.querySelector('[data-gear-blessing-holy]').hidden=t.value!=='holy';form.querySelector('[data-gear-blessing-murias]').hidden=t.value!=='murias';return;}
 if(t.name==='type'){draft=blankItem(t.value);if(echo(t.value))draft.name=t.value;itemDialog(draft,slot);return;}
 if(t.name==='catalogName'){
  const previousName=form.elements.name.value,n=t.value&&t.value!=='custom'?t.value:'',changed=n!==previousName;form.elements.name.value=n;currentDisplayName(form,draft);
  form.querySelector('[data-gear-catalog-preview]').innerHTML=art(draft.type,n);
  const entry=catalogEntry({type:draft.type,name:n});
  if(draft.type==='Wings'&&enchantable(draft)!==enchantable({...draft,name:n})){itemDialog({...draft,name:n,setEffects:[]},slot);return;}
  if(form.elements['stat-piercing'])form.elements['stat-piercing'].value=entry?.piercing??'';
  if(form.elements.armorClass)form.elements.armorClass.value=entry?.armorClass||'Light Armor';
  const next={...draft,name:n,grade:changed?'':form.elements.grade?.value||draft.grade,gradeBonus:changed?null:num(form.elements.gradeBonus?.value),setEffects:changed?[]:draft.setEffects};
  if(changed&&enchantable(next)){for(const side of ['prefix','suffix']){
   const old=form.elements[side];if(!old)continue;
   const selected=old.value==='__custom__'?form.elements[side+'-custom']?.value:old.value,oldRolls=enchantPick({...draft,name:previousName},side,activeSet(p)).find(x=>x.name===selected);
   const rolls=rollSpecs(oldRolls).map((r,j)=>({label:r.label,value:num(form.elements[side+'-roll-'+j]?.value,-100000,100000)})).filter(x=>x.value!==null);if(!oldRolls&&old.value==='__custom__'){const customValue=num(form.elements[side+'-roll-0']?.value,-100000,100000);if(customValue!==null)rolls.push({label:'Stat Roll',value:customValue});}
   const adjusted={...next,[side]:selected==='Unknown'?null:selected==='No enchant'?'':selected,enchantRolls:{...next.enchantRolls,[side]:rolls.length?rolls:draft.enchantRolls?.[side]||[]}};
   old.closest('.gear-enchant-block').outerHTML=enchantMarkup(adjusted,side,activeSet(p));
  }}
  form.querySelector('[data-gear-grade]').innerHTML=gradeMarkup(next);const dark=form.querySelector('[data-gear-dark-erg]');if(dark)dark.innerHTML=darkErgMarkup({...next,darkErgLevel:changed?null:draft.darkErgLevel});
  const effects=form.querySelector('[data-gear-effects]');if(effects)effects.innerHTML=effectsMarkup(next);
  enhanceEquipmentSelects(form);
  if(t.value==='custom')form.elements.name.focus();return;
 }
 if(t.name==='name'&&form.elements.catalogName?.value==='custom'){
  const next={...draft,name:t.value,grade:form.elements.grade?.value||'',gradeBonus:null,setEffects:[]};form.querySelector('[data-gear-grade]').innerHTML=gradeMarkup(next);const dark=form.querySelector('[data-gear-dark-erg]');if(dark)dark.innerHTML=darkErgMarkup({...next,darkErgLevel:null});const effects=form.querySelector('[data-gear-effects]');if(effects)effects.innerHTML=effectsMarkup(next);enhanceEquipmentSelects(form);return;
 }
 if(t.name==='grade'){const next={...draft,name:form.elements.name.value,grade:t.value,gradeBonus:null};form.querySelector('[data-gear-grade]').innerHTML=gradeMarkup(next);enhanceEquipmentSelects(form);return;}
 if(t.name==='prefix'||t.name==='suffix'){const custom=form.elements[t.name+'-custom'];custom.hidden=custom.disabled=t.value!=='__custom__';const selected=str(t.value),chosen=enchantPick({...draft,name:form.elements.name.value,armorClass:form.elements.armorClass?.value||''},t.name,activeSet(p)).find(x=>x.name===selected);form.querySelector('[data-gear-rolls="'+t.name+'"]').innerHTML=rollSelect(t.name,chosen,draft,!!selected&&!['Unknown','No enchant'].includes(selected)&&!chosen);return;}
 if(/^reforge-\d+$/.test(t.name)){const custom=form.elements[t.name+'-custom'];custom.hidden=custom.disabled=t.value!=='__custom__';const n=t.name.slice(8),r=reforgeRows(draft).find(r=>r.name===t.value),limit=r?(echo(draft.type)?Number(r.max)||20:Number(r.limitMax)||Number(r.max)||20):25;form.elements['level-'+n].innerHTML=options([['','Unknown'],...Array.from({length:Math.min(25,limit)},(_,v)=>[String(v+1),String(v+1)])],'');return;}
 if(t.name==='muriasEffect'){const r=(g.MIDIR_REFORGE?.muriasEffects||C.murias||[]).find(r=>r.name===t.value);form.elements.muriasValue.innerHTML=options([['','Unknown'],...Array.from({length:r?.max||1},(_,n)=>[String(n+1),String(n+1)])],'');}
 });
 root.addEventListener('submit',e=>{const f=e.target;if(f.matches('[data-goal-form]')){e.preventDefault();const a=readGoalForm(f,p,goalChoices);if(!a){f.querySelector('[data-goal-error]').textContent=T('Choose a goal, enter valid gold amounts, and fill any custom run target.');return;}change(n=>{n.goals=goalSave(n.goals,a);});return;}if(!f.matches('[data-gear-form]'))return;e.preventDefault();const fd=new FormData(f),kind=f.dataset.gearForm;
 if(kind==='item'){const item=readItem(f,draft,p);if(!item)return notify('Enter a valid equipment name.');change(n=>{const idx=n.items.findIndex(x=>x.id===item.id);if(idx>=0)n.items[idx]=item;else n.items.push(item);return slot?setSlot(n,slot,item.id):true;});}
 if(kind==='set'){const arc=fd.get('arcana'),name=(/^Equipment set \d+$/.test(str(fd.get('name'),80))&&arc!=='other'?A[arc]:str(fd.get('name'),80))||A[arc]||'Equipment set',s={...draft,name,arcana:arc,role:fd.get('role'),skill:str(fd.get('skill'),100)};change(n=>{if(s.id==='base'){n.base=s;return true;}const idx=n.sets.findIndex(x=>x.id===s.id);if(idx===-1){if(n.sets.length>=20)return false;n.sets.push(s);selectSet(n,s.id);}else n.sets[idx]=s;return true;});}
 if(kind==='title')assignTitle(str(fd.get('name')),fd.get('kind'),str(fd.get('bonuses'),500));
 });
}
g.MIDIR_GEAR=Object.freeze({normalize,view,mount,loadoutSnapshot,gearImportOptions,showcaseData,showcaseLayout,renderShowcase,exportShowcase,openShowcaseExport,previewView,previewItemDetails,mountPreview,unmountPreview,goalView,mountGoals,unmountGoals,goalSuggestions,allGoalChoices,goalSource,goalSave,goalList,goalAt,robePlan,normalizeRobe,rankedEnchants,stageNames,futureRoadmap,roadmapRows,displayName,holyFlameOptions,toggleEquipped,normalizeGoals,goalPeriod,goalAdjust,briPass,parseGoalGold,goalContents,goalForm,readGoalForm,resolve,selectSet,setSlot,removeItem,references,conflicts,effectTotals,advice,itemTypeForSlot,blankItem,cleanItem,rollSpecs,enchantOptions,equipmentMatches,enhanceEquipmentSelects,searchableEquipmentField,titleEntries,priorityNames,types,gradeSpec,knownSetEffects,normalizedEffects,itemEditor,readItem,ARCANA:A});
})(typeof window==='object'?window:globalThis);
