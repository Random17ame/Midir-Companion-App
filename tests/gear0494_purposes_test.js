'use strict';const a=require('node:assert/strict');global.window=global;
for(const f of ['gear-catalog','reforge-data','echostone-talent-map','gear-loadouts'])require('../Companion Files/'+f+'.js');
const g=MIDIR_GEAR,p=g.normalize(),set=p.base;
function item(type,name,slot,props={}){const i={...g.blankItem(type),name,...props};p.items.push(i);set.slots[slot]=i.id;return i;}
let body=item('Bodywear','Ultimate Geas Edge Cuirass','body'),hands=item('Handgear','Forest Ranger Gloves','hands'),feet=item('Footwear','Forest Ranger Boots','feet'),axe=item('One-handed Axe','Nightbringer Raider Axe','main',{specialLevel:2,spiritLevel:50}),shield=item('Shield','Nightbringer Vanguard','off');
set.arcana='sg';set.role='oath';let x=g.goalSuggestions(p,set);
a(x.some(r=>r.kind==='Reforge'&&r.slot==='body'&&r.name.startsWith('Max HP')));a(x.some(r=>r.kind==='Murias'&&r.name.startsWith('Max HP')));a(!x.some(r=>['Spirit','Special upgrade','Erg'].includes(r.kind)||r.name.includes('Destructive Robe')));
set.role='dps';x=g.goalSuggestions(p,set);a(x.some(r=>r.kind==='Special upgrade'));a(!x.some(r=>r.kind==='Reforge'&&r.name.startsWith('Max HP')));
set.arcana='fighter';set.role='debuff';x=g.goalSuggestions(p,set);a(x.some(r=>r.name.startsWith('Combo: Spinning Uppercut Protection Reduction')));a(x.some(r=>r.name.startsWith('Combo: Spinning Uppercut Defense Reduction')));a(x.some(r=>r.name.startsWith('Combo: Spinning Uppercut Defense/Protection Reduction Rate')));
set.role='dps';x=g.goalSuggestions(p,set);a(x.some(r=>r.name.startsWith('Combo: Spinning Uppercut Damage')));a(!x.some(r=>r.name.startsWith('Combo: Spinning Uppercut Protection Reduction')));
const inst=item('Instrument','Demonic Gloomy Sunday','main'),acc=item('Accessory','Ancient Horned Ring','accessory1');set.arcana='hs';set.role='musicNormal';set.skill='Battlefield Overture';x=g.goalSuggestions(p,set);
a(x.some(r=>r.name.startsWith('Musical Knowledge Normal Performance Effect')));a(!x.some(r=>r.name.startsWith('Musical Knowledge Inspiring Performance Effect')));a(x.some(r=>r.name.includes('Troubadour')&&r.detail.includes('Battlefield Overture')));a(!x.some(r=>r.name.startsWith('Vivace ')));
set.role='musicInspiring';set.skill='Vivace';x=g.goalSuggestions(p,set);a(x.some(r=>r.name.startsWith('Musical Knowledge Inspiring Performance Effect')));a(x.some(r=>r.kind==='Reforge'&&r.name.includes('Vivace')));a(!x.some(r=>r.name.startsWith('Musical Knowledge Normal Performance Effect')));
a.equal(g.normalize(p).base.role,'musicInspiring');console.log('PASS Oath vs DPS, Fighter debuff vs DPS, skill-specific Normal/Inspiring Bard advice');
