'use strict';
const a=require('node:assert/strict');global.window=global;
for(const f of ['gear-catalog','gear-item-icons','equipment-icons','reforge-data','echostone-talent-map','gear-loadouts'])require('../Companion Files/'+f+'.js');
const g=MIDIR_GEAR,c=MIDIR_GEAR_CATALOG,p=g.normalize();
const names=['Cowenna','Eochaid','Rowan','Loiscneach','Iolar','Matthias','Micheil','Taise','Glora','Ater'];
for(const name of names){const t=c.titles.find(t=>t.name===name);a(t&&t.kind==='secondary'&&t.arcanaBonuses&&t.effectiveBonuses);}
a.equal(new Set(c.titles.map(t=>t.kind+'|'+t.name.toLowerCase())).size,c.titles.length);
a(c.titles.some(t=>t.name==='Champion of Fahmes Ruin'));a(!c.titles.some(t=>t.name==='who Took the First Step to the Stage'));
for(const [type,side,name] of [['Shield','prefix','Guardian'],['Shield','suffix',"Professor's"],['Accessory','suffix','Hyacinth']])a(g.enchantOptions(g.blankItem(type),side).some(x=>x.name===name));
const echo=MIDIR_ECHOSTONE_TALENTS.pool('Silver',MIDIR_REFORGE_TABLE.reforge,MIDIR_REFORGE_TABLE.exclusive).find(x=>/Awakening of Light.*Cooldown/i.test(x.name));a(echo);a.equal(echo.max,20);
const eo=c.titles.find(t=>t.name==='Eochaid');p.titles=[{id:'eochaid',name:'Eochaid',kind:'secondary',bonuses:eo.bonuses.join('; ')}];p.base.slots.title2='eochaid';p.base.arcana='hs';a.match(g.loadoutSnapshot(p,'base').items.title2.bonuses,/Music Buff Effect \+13/);p.base.arcana='ek';a.match(g.loadoutSnapshot(p,'base').items.title2.bonuses,/Music Buff Effect \+11/);
const i=c.titles.find(t=>t.name==='Iolar');a.match(i.arcanaBonuses,/Radius \+0\.5m/);
console.log('PASS stat titles, Arcana conditional imports, missing enchants, silver cooldown');
