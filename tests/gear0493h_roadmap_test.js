'use strict';
const assert=require('node:assert/strict');
global.window=global;
for(const f of ['gear-catalog','reforge-data','echostone-talent-map','gear-loadouts'])require('../Companion Files/'+f+'.js');
const g=MIDIR_GEAR,c=MIDIR_GEAR_CATALOG;
const p=g.normalize();p.base.arcana='as';p.base.role='dps';
function add(type,name,fields={},slot){const i={...g.blankItem(type),name,...fields};p.items.push(i);if(slot)p.base.slots[slot]=i.id;return i;}
const bow=add('Bow','Demolition Breaker Bow',{prefix:null,suffix:'',spiritLevel:70,specialLevel:4,ergRank:'A',ergLevel:40},'main');
const hands=add('Handgear','Forest Ranger Gloves',{reforges:[{name:'Magnum Shot Damage',level:20}],prefix:'Amnesia',suffix:'Ardent'},'hands');
const echo=add('Yellow Echostone','Yellow Echostone',{echoGrade:30},'echo1');
const x=g.goalSuggestions(p);assert.equal(x[0].stage,1);assert(x.some(y=>y.stage===2&&y.slot==='main'));assert(x.some(y=>y.stage===3));assert(x.some(y=>y.stage===5));assert(x.some(y=>y.stage===6));assert(!x.some(y=>y.stage===7));assert(x.some(y=>y.stage===9));assert(x.some(y=>y.stage===11));assert(x.some(y=>y.stage===16&&y.name.includes('Crash Shot Fragment Damage')));assert(!x.some(y=>y.stage===16&&y.name.includes('Magnum Shot Damage')));
assert(x.every((y,i)=>!i||y.stage>=x[i-1].stage));
for(const phase of [13,18]){const rows=x.filter(y=>y.stage===phase),firstArmor=rows.findIndex(y=>y.slot!=='main'&&y.slot!=='off');assert(firstArmor>=0);assert(rows.slice(firstArmor).every(y=>!['main','off'].includes(y.slot)));}
assert(x.filter(y=>y.stage===12||y.stage===15||y.stage===20).every(y=>y.sources[0]==='shine'));
assert(g.roadmapRows(x).every(y=>y.kind===g.stageNames[1]));
const ring=add('Accessory','Ancient Horned Ring');const ranks=g.rankedEnchants(ring,'suffix',p.base);assert(!ranks.some(e=>['Fierce','Avenger'].includes(e.name)));assert(ranks.slice(0,5).some(e=>e.rank>5));
assert(!c.enchants.some(e=>/^\d+:\s*/.test(e.name)));const sides={};for(const e of c.enchants){(sides[e.name]??=new Set()).add(e.side);}assert(Object.values(sides).every(s=>s.size===1));for(const n of ['Cadenza','Clover'])assert(c.enchants.filter(e=>e.name===n).every(e=>e.side==='suffix'));
const migrated=g.cleanItem({...ring,prefix:'3: Cadenza',suffix:null});assert.equal(migrated.prefix,'');assert.equal(migrated.suffix,'Cadenza');
const axe={...g.blankItem('One-handed Axe'),name:'Soul Liberator Axe',prefix:'Amnesia',suffix:'Gamer',spiritLevel:100,blessing:'murias',murias:'Max Damage +25'};
assert.equal(g.displayName(g.cleanItem(axe)),'Imprinted Amnesia Gamer Spirit Soul Liberator Axe');
assert.equal(g.displayName(g.cleanItem({...axe,blessing:'blessed',murias:''})),'Blessed Amnesia Gamer Spirit Soul Liberator Axe');
assert.equal(g.displayName(g.cleanItem({...axe,blessing:'holy',holyFlame:'Max Damage +8',murias:''})),'Holy Amnesia Gamer Spirit Soul Liberator Axe');
assert.equal(g.cleanItem({...axe,blessing:'holy',holyFlame:'Max Damage +99'}).holyFlame,'');
assert.equal(g.holyFlameOptions(axe).length,9);assert.equal(g.holyFlameOptions(ring).length,12);
assert(g.itemEditor(axe,p,null).includes('data-gear-blessing-holy'));assert(g.itemEditor(echo,p,null).includes('name="echoGrade"'));assert(g.itemEditor(axe,p,null).indexOf('name="name"')<g.itemEditor(axe,p,null).indexOf('name="catalogName"'));
assert.equal(g.view(p).match(/data-gear-check="equipped"/g).length,16);assert(g.toggleEquipped(p,'main',false));assert.equal(g.resolve(p).main,null);assert(g.toggleEquipped(p,'main',true));assert.equal(g.resolve(p).main,bow.id);
p.sets[0].arcana='as';p.sets[0].role='dps';g.selectSet(p,p.sets[0].id);const shared=g.goalSuggestions(p,p.sets[0]);assert(!shared.some(y=>y.stage===1&&y.slot==='main'));assert(shared.some(y=>y.stage===4&&y.slot==='main'));const bard={id:'bard',name:'Bard',arcana:'bard',role:'music',slots:{}};p.sets.push(bard);const inst=add('Instrument','Demonic Gloomy Sunday');p.base.slots.main=inst.id;const music=g.goalSuggestions(p,bard);assert(!music.some(y=>y.stage===1&&y.slot==='main'));assert(!music.some(y=>y.stage===2));assert(!music.some(y=>y.stage===4&&y.slot==='main'));assert(music.some(y=>y.stage===21&&y.name==='Soul Liberator Lyre'));
console.log('PASS ordered equipment progression, obtainable enchant ranking, weapon priority, blessings, same-type reforge routes, Echostone grade/awakening, single checkbox, shared Bard gear');

assert.deepEqual(g.futureRoadmap(p,p.base).map(x=>x.stage),[22,23,24]);assert(g.futureRoadmap(p,p.base).every(x=>x.availability==='unreleased'&&x.locked));
p.base.slots.main=axe.id;p.items.push(axe);const future=g.futureRoadmap(p,p.base);assert(!future[2].locked);assert(future[2].items.some(x=>x.includes('Soul Liberator Axe')));
assert.equal(g.cleanItem({...bow,darkErgLevel:50}).darkErgLevel,null);assert.equal(g.cleanItem({...axe,darkErgLevel:50}).darkErgLevel,50);assert(g.itemEditor(axe,p,null).includes('name="darkErgLevel"'));
assert(!g.goalSuggestions(p).some(x=>x.stage>=22));console.log('PASS unreleased post-SL progression and Dark Erg gating');
