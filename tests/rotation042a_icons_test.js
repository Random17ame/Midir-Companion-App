'use strict';
// Exercise the actual presentation functions with the shipped packed assets.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'../Companion Files'),read=f=>fs.readFileSync(path.join(base,f),'utf8');
const app=read('app.js'),cx={window:{},esc:s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
vm.createContext(cx);
for(const f of ['data.js','icon-packed-data.js','icon-packed.js','icons.js','rotation-skill-icons.js'])vm.runInContext(read(f),cx,{filename:f});
vm.runInContext(app.slice(app.indexOf('function rhAbbr('),app.indexOf('// Combine independent player-attributed evidence'))+'\nthis.api={rhRecordedSkillIcon,rhSkillIcon,rhTileInner,rhTrackTitle};',cx);
const {rhRecordedSkillIcon,rhSkillIcon,rhTileInner,rhTrackTitle}=cx.api,w=cx.window,registry=JSON.parse(read('icon-registry.json')).skills;
let covered=0,unavailable=0;
for(const [id,entry] of Object.entries(registry)){
 const expected=entry.icon&&w.MIDIR_ICON_ATLAS.dimensions(entry.icon)?w.MIDIR_ICON_URL(entry.icon):'';
 assert.equal(rhRecordedSkillIcon(id),expected,`${id}: ${entry.name}`);
 assert.equal(rhRecordedSkillIcon(Number(id)),expected,`numeric ${id}`);
 if(expected){covered++;assert(expected.startsWith('data:image/png;base64,'));}else unavailable++;
}
const ranged=w.MIDIR_ICON_URL(registry['21001'].icon);
assert.equal(registry['21001'].name,'Ranged Attack');
assert.equal(rhSkillIcon('Ranged Attack','21001'),ranged);
assert.equal(rhSkillIcon('Ranged Attack',21001),ranged);
assert(rhTileInner({id:'21001',name:'Ranged Attack'}).includes(`src="${ranged}"`));
assert(rhTrackTitle('Ranged Attack','21001').includes(`src="${ranged}"`));
assert(!rhTrackTitle('Other skills','__other').includes('<img'));
for(const id of [null,undefined,'__proto__','constructor','99999999','../assets/icons/skills/gui_icon_skill_000_7_1.png'])assert.equal(rhRecordedSkillIcon(id),'');
assert.equal(rhTileInner({id:'99999999',name:'Unknown Skill'}),'<b>US</b>');
assert.equal(rhSkillIcon('Unmapped Skill','50084'),'');
const alias='Act 7: Climactic Crash';assert.equal(rhSkillIcon(alias+' AI','21001'),w.MIDIR_ROTATION_ICONS[alias]);
assert.equal(rhSkillIcon('Magnum Shot','21001'),w.MIDIR_ROTATION_ICONS['Magnum Shot']);
const fake='test-display-skill';w.MIDIR_DATA={arcana:{test:{skills:[{name:'Test display',id:fake}]}}};w.MIDIR_ICONS.skills[fake]='existing-arcana-icon';assert.equal(rhSkillIcon('Test display','21001'),'existing-arcana-icon');
const atlas=w.MIDIR_ICON_ATLAS;w.MIDIR_ICON_ATLAS={dimensions:()=>null};assert.equal(rhRecordedSkillIcon('21001'),'');w.MIDIR_ICON_ATLAS=atlas;
console.log(`PASS ${covered} registered skill IDs resolve exact packed icons; ${unavailable} unavailable entries retain fallback; both timeline renderers and existing aliases verified`);
