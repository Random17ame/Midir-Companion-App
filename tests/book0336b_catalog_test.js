'use strict';
// The Book presentation is independent of award rules. Every stable definition has a deliberate grade.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const app=fs.readFileSync(path.join(__dirname,'../Companion Files/app.js'),'utf8');
const start=app.indexOf('const achievementKinds='),end=app.indexOf('\n];',start)+3;
const ctx={state:{metricMilestones:[],archiveLedger:{awards:{}},minigameUnlocked:[]},advanced:false};vm.createContext(ctx);
vm.runInContext(app.slice(start,end)+'\n'+app.slice(app.indexOf('const ACH_BOOK_GROUPS='),app.indexOf('let achievementBookModel'))+`\nconst companionPrefs=()=>({secretSauce:advanced});this.api={achievementKinds,achBookCombat,achBookSection,achBookGrade,visibleAchievementKinds,achievementBookPages,achBookTags,achBookShelfVolumes,ACH_BOOK_SHARED,ACH_BOOK_GRADE_BY_ID,ACH_BOOK_GRADES,ACH_COMBAT_GRADES};`,ctx);
const a=ctx.api,all=a.achievementKinds,ids=new Set(all.map(k=>k.id));assert.equal(ids.size,all.length);assert(all.every(k=>k.hidden||a.ACH_BOOK_GRADE_BY_ID.has(k.id)),'New definitions require explicit prestige assignment');assert([...a.ACH_BOOK_GRADE_BY_ID.keys()].every(id=>ids.has(id)),'Remove stale metadata');
assert.deepEqual(Array.from(a.ACH_BOOK_GRADES),['Achievement','Noble','Heroic','Legendary','Mythic','Secret']);assert.deepEqual(Array.from(a.ACH_COMBAT_GRADES),['Frontline','Wartorn','Conqueror','Immortal','Mythic','Secret']);
for(const advanced of [false,true])for(const discovered of [false,true]){
 ctx.advanced=advanced;ctx.state.minigameUnlocked=discovered?all.filter(k=>k.hidden).map(k=>({type:k.id})):[];
 const visible=a.visibleAchievementKinds(),pages=a.achievementBookPages(),entries=pages.flatMap(p=>p.entries);assert.equal(entries.length,visible.length);assert.equal(new Set(entries.map(k=>k.id)).size,entries.length);assert(entries.every(k=>visible.some(v=>v.id===k.id)));assert.equal(pages.some(p=>p.section==='combat'),advanced);
 assert(entries.every(k=>advanced||!a.achBookCombat(k)));assert(pages.every(p=>p.entries.length<=12));assert(pages.every(p=>p.entries.every(k=>a.achBookSection(k)===p.section&&a.achBookGrade(k)===p.grade)));assert(entries.every(k=>!k.hidden||discovered));
 for(const section of new Set(pages.map(p=>p.section))){const rows=pages.filter(p=>p.section===section);assert(rows[0].index);assert.equal(rows.filter(p=>p.index).length,1);for(let i=2;i<rows.length;i++)assert(rows[i].grade>=rows[i-1].grade);assert(rows.filter(p=>p.grade===5).every(p=>p.entries.every(k=>k.hidden)));}
}
console.log(`PASS ${all.length} stable definitions, explicit grades, complete/unique chapter partition, hidden discovery, ordinary/Combat isolation and chapter order`);

for(const advanced of [false,true]){ctx.advanced=advanced;ctx.state.minigameUnlocked=[];const visible=a.visibleAchievementKinds(),volumes=a.achBookShelfVolumes(visible);assert.equal(volumes.some(v=>v.id==='combat'),advanced);for(const v of volumes){assert.equal(new Set(v.entries.map(k=>k.id)).size,v.entries.length);assert(v.entries.every(k=>visible.includes(k)));assert(v.entries.every(k=>advanced||!a.achBookCombat(k)));assert(!v.entries.some(k=>k.hidden));}for(const [id,tags] of Object.entries(a.ACH_BOOK_SHARED)){const k=visible.find(k=>k.id===id);if(k)for(const tag of tags.split(' '))assert(volumes.find(v=>v.id===tag)?.entries.includes(k),id+' '+tag);}assert.equal(volumes.filter(v=>v.id.startsWith('arcana-')).length,10);}
console.log('PASS bookshelf multi-feature membership, Arcana volumes, no duplicate or hidden records and mode isolation');
