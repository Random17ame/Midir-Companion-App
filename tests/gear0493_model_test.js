'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../Companion Files/gear-catalog.js');
require('../Companion Files/reforge-data.js');
require('../Companion Files/echostone-talent-map.js');
require('../Companion Files/gear-loadouts.js');
require('../Companion Files/gear-item-icons.js');
require('../Companion Files/equipment-icons.js');
const g=MIDIR_GEAR,c=MIDIR_GEAR_CATALOG,p=g.normalize();
assert.equal(p.sets.length,1);assert.equal(p.active,'base');
const eq=(name,type,fields={})=>{const i={...g.blankItem(type),name,...fields};p.items.push(i);return i;};
const base=eq('Test Base Hat','Headgear',{setEffects:[{name:'Smash Enhancement',points:5,threshold:10}]});
const swap=eq('Test Swap Hat','Headgear');
const secondary=eq('Test Utility Chain','Chain Blade');
assert(g.setSlot(p,'head',base.id));assert(g.setSlot(p,'secondaryMain',secondary.id));
p.sets[0].arcana='ag';assert(g.selectSet(p,p.sets[0].id));
assert.deepEqual(g.itemTypeForSlot('main',p),['Dual Guns']);assert.equal(g.resolve(p).head,base.id);
assert.equal(g.resolve(p).secondaryMain,secondary.id);assert(g.setSlot(p,'head',swap.id));
const guns=eq('Perseus Thundering Dual Guns','Dual Guns',{suffix:'',reforges:[]});
assert(g.setSlot(p,'main',guns.id));assert(!g.setSlot(p,'main',base.id));assert.equal(g.resolve(p).head,swap.id);
assert(g.enchantOptions(guns,'suffix').some(x=>x.name==='Impact'));
const spec=g.rollSpecs(g.enchantOptions(guns,'suffix').find(x=>x.name==='Impact'));
assert.deepEqual(spec,[{label:'Max Damage',min:60,max:80},{label:'Piercing Level',min:2,max:3}]);
assert(g.advice(p).some(x=>x.kind==='Missing enchant'));
p.sets.push({id:'other-set',name:'Other',arcana:'ek',role:'dps',slots:{head:null}});g.selectSet(p,'other-set');assert.equal(g.resolve(p).head,null);assert(g.itemTypeForSlot('main',p).includes('Two-handed Sword'));assert(!g.itemTypeForSlot('main',p).includes('Dual Guns'));assert.equal(g.resolve(p).secondaryMain,secondary.id);
g.selectSet(p,'base');assert.equal(g.resolve(p).head,base.id);
assert.equal(g.effectTotals(p,g.resolve(p))[0].points,5);
assert(g.setSlot(p,'head',undefined));assert.equal(g.resolve(p).head,undefined);
g.removeItem(p,swap.id);assert(!g.references(p,swap.id).length);
assert.equal(g.normalize(JSON.parse(JSON.stringify(p))).items.length,p.items.length);
assert(Object.values(c.weapons).flat().every(n=>/Perseus|Demolition|Ruination|Nightbringer|Soul Liberator/.test(n)||['Tikka Wood Healing Wand','Demonic Gloomy Sunday'].includes(n)));
assert(c.items.some(i=>i.name==='Refined Cressida Wear'));assert(c.items.some(i=>i.name==='Refined Dustin Silver Knight Armor'));assert(c.items.some(i=>i.name==='Forest Ranger Boots'&&i.availability==='game'));assert(c.murias.length===40);
assert(g.view(p).includes('Equipment sets'));assert.equal(g.itemTypeForSlot(null,p).length,g.types.length);
console.log('PASS gear: shared items, retained/unequipped slots, talent weapons, permanent secondary, catalog cutoff, roll parsing, advice, normalization');

assert.equal(c.items.filter(i=>i.name.startsWith('Duskbound')).length,12);
assert.equal(new Set(c.enchants.filter(e=>e.availability==='unreleased').map(e=>e.krName)).size,32);
assert(c.items.filter(i=>i.name.includes('Twilight Fairy')).every(i=>i.availability==='game'&&i.recommend!==false));
assert(!c.items.some(i=>/Stat Roll:|Loving Bond Stats:|Doll Bag|Pre Enchanted Accessories/.test(i.name)));
assert.equal(c.items.filter(i=>i.type==='Headgear'&&i.name.includes('Hyperion Eclipse')).length,2);
assert.equal(c.items.filter(i=>i.type==='Headgear'&&i.name.includes('Troubadour')).length,1);
for(const [n,v] of [['Void Robe',1],['Abyssal Robe',2],['Destructive Robe',3]])assert.equal(c.items.find(i=>i.name===n).piercing,v);
assert(c.items.some(i=>i.name==='Perseus Healing Wand'&&i.availability==='unreleased'));

const fs=require('node:fs'),path=require('node:path'),icons=MIDIR_GEAR_ITEM_ICONS;
assert.equal(Object.keys(icons).length,232);
assert.equal(new Set(Object.values(icons).map(x=>x.id)).size,232);
for(const [name,x] of Object.entries(icons)){
 assert(c.items.some(i=>i.name===name&&i.type===x.type&&i.availability!=='unreleased'));
 assert(/^assets\/equipment\/items\/(?:\d+|weaving-gloves)\.png$/.test(x.path));
 const b=Buffer.from(MIDIR_GEAR_SHARE_ICONS[x.path].split(',')[1],'base64');
 assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
}
const testProfile=g.normalize();
const iconItem={...g.blankItem('Dual Guns'),name:'Perseus Thundering Dual Guns'};
testProfile.items.push(iconItem);
g.setSlot(testProfile,'main',iconItem.id);
assert(g.view(testProfile).includes(MIDIR_GEAR_SHARE_ICONS[icons[iconItem.name].path]));
const custom={...g.blankItem('Dual Guns'),name:'My custom guns'};
testProfile.items.push(custom);g.setSlot(testProfile,'main',custom.id);
assert(g.view(testProfile).includes(MIDIR_EQUIPMENT_ICON('Dual Guns')));
assert(!g.view(testProfile).includes(MIDIR_GEAR_SHARE_ICONS[icons[iconItem.name].path]));
assert.equal(c.items.filter(x=>x.availability==='unreleased'&&icons[x.name]).length,0);
console.log('PASS item icons: 232 catalog identities, local PNG signatures, exact render and generic fallback');

assert.equal(icons['Weaving Gloves*'].path,'assets/equipment/items/weaving-gloves.png');
assert.equal(icons['Weaving Gloves*'].id,null);

for(const x of Object.values(icons))assert.deepEqual(Object.keys(x).sort(),["id","path","type"]);
for(const name of ["index.html","Arcana Companion.html","Midir Companion.html"]){const html=fs.readFileSync(path.join(__dirname,"..",name),"utf8");assert.equal((html.match(/id="app-attribution"/g)||[]).length,1);assert.match(html,/<footer id="app-attribution">[^<]*NEXON[^<]*<\/footer>/);}

const item=(name,type,grade)=>({...g.blankItem(type),name,grade});
for(const type of ['Bow','Arrows','Scythe','Astrology Orb','Wand','Spellbook','Cylinder','Guard Cylinder','Crossbow','Bolts','Control Bars','Marionette','Shield','One-handed Sword']) {
 assert.equal(g.gradeSpec(item('Nightbringer test',type,'Masterwork')).max,42);
 assert.equal(g.gradeSpec(item('Ruination test',type,'Masterwork')).max,42);
 assert.equal(g.gradeSpec(item('Demolition test',type,'Masterwork')).max,28);
 assert.equal(g.gradeSpec(item('Soul Liberator test',type,'Fine')).max,56);
}
assert.equal(g.gradeSpec(item('Nightbringer test','Dual Guns','Exquisite')).max,66);
assert.equal(g.gradeSpec(item('Perseus test','Healing Wand','Masterwork')).max,56);
assert.equal(g.cleanItem(item('Soul Liberator test','Dual Guns','Fine')).grade,'Masterwork');
assert.equal(g.cleanItem(item('Soul Liberator test','Dual Guns','Fine')).gradeBonus,112);
const forest=item('Forest Ranger Hat and Wig','Headgear','');
const forestName=c.items.find(e=>e.type==='Headgear'&&e.name.includes('Forest Ranger')).name;
forest.name=forestName;
assert.deepEqual(g.normalizedEffects(forest,[{name:'Bulwark Enhancement',points:8}]),[{name:'Attack Delay Reduction',points:10,threshold:10}]);
assert.equal(c.items.filter(e=>/Bohemian/.test(e.name)).length,4);
assert(!g.itemEditor(item('Perseus test','Dual Guns',''),g.normalize(),null).includes('Reforge Status'));
console.log('PASS grade tiers, weapon splits, Soul Liberator, combined Bohemian, and Forest Ranger effect reset');
