'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),cx={window:{}};
for(const f of ['skill-use-rules.js','analysis.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',f),'utf8'),cx);
const C=cx.window.MIDIR_RUN_COMPARISON,me={entityId:'90071992547409939',name:'Me',skills:[{skillId:'21001',name:'Magnum Shot'}],deathTimes:[],conditions:[]},other={entityId:'90071992547409940',name:'Other'};
const hp=(t,p,maxHp=1000)=>({time:t,currentHp:p*maxHp/100,maxHp});
const make=(id,scale=1,clear=true)=>{
 const boss='boss'+id,pt=[[0,100],[5,95],[10,90],[15,85],[20,80],[25,75],[30,70],[35,65],[40,60],[45,55],[50,50],[55,45],[60,40],[65,35],[70,30],[75,25],[80,20],[85,15],[90,10],[95,5],[100,0]].filter(x=>clear||x[0]<=65);
 const end=pt.at(-1)[0]*scale, a={key:id,group:'canonical:folamh · attempt '+id,name:'Crom Bas Normal — Irusan · Attempt '+id,start:0,end,duration:end,targetIds:[boss],clear};
 const hit=(who,t,damage,targetId=boss,skillId='21001')=>({playerId:who.entityId,relativeMs:t*scale*1000,skillId,targetId,damage});
 const r={id:'r'+id,sessionStart:1800000000+Number(id)*600,playerScope:'all',targetScope:'all-targets',damageHitSchemaVersion:1,players:[me,other],targets:[{entityId:boss,raceId:193364,firstSeen:0,lastSeen:end,hp:pt.map(([t,p])=>hp(t*scale,p))}],damageHitEvents:[
  hit(me,2,100),hit(me,4,200),hit(me,24.9,300),hit(me,25,400),hit(me,38,500),hit(other,12,600/scale),hit(other,32,800/scale),hit(me,10,9999,'not-boss'),hit(me,60,50),...(clear?[hit(me,100,20)]:[])
 ]};
 return {r,a,model:C.analyze(r,me,a)};
};
const one=make('1'),two=make('2',.5),failed=make('3',1,false);
let x=one.model.windows.find(w=>w.id==='193364:100-75'),y=two.model.windows.find(w=>w.id===x.id);
assert.equal(x.complete,true);assert.equal(x.seconds,25);assert.equal(x.damage,600);assert.equal(y.damage,600);assert.equal(y.dps,x.dps*2);assert.equal(y.dpm,x.dpm*2);assert.equal(x.otherDamage,600);assert.equal(y.otherDps,x.otherDps*4);
assert.equal(x.skills.find(s=>s.id==='21001').uses,3);assert.equal(one.model.windows.find(w=>w.id==='193364:75-50').damage,900);
assert.equal(one.model.windows[0].damage,1570);assert.equal(one.model.windows.find(w=>w.id==='193364:25-0').damage,20);
assert(C.matching(one.model,two.model).includes('all'));assert(C.matching(one.model,two.model).includes(x.id));assert(!C.matching(one.model,one.model).length);
assert.equal(C.compare(two.model,one.model,x.id).reference.damage,600);
assert(!C.matching(one.model,failed.model).includes('all'));assert(!C.matching(one.model,failed.model).includes('193364:50-25'));assert(C.matching(one.model,failed.model).includes('193364:75-50'));
assert.equal(failed.model.windows.find(w=>w.id==='193364:50-25').complete,false);
const diff=C.analyze(two.r,me,{...two.a,name:'Crom Bas Hard — Irusan · Attempt 2'});assert.equal(C.matching(one.model,diff).length,0);
const partial=C.analyze({...one.r,playerScope:'single'},me,one.a);assert.equal(partial.windows[0].otherDps,null);assert.equal(partial.windows[0].damage,1570);
assert.equal(C.analyze({...one.r,damageHitSchemaVersion:null},me,one.a).available,false);
assert.equal(C.analyze({...one.r,targetScope:'selected-targets',targetEntityIds:['not-boss']},me,one.a).available,false);
assert.equal(C.analyze({...one.r,damageHitEvents:[]},me,one.a).available,false);
// Delayed damage belongs to the phase that receives it; no new use is counted.
const delayed={...one.r,damageHitEvents:[
 {playerId:me.entityId,relativeMs:24000,targetId:one.a.targetIds[0],skillId:'59063',damage:10},
 {playerId:me.entityId,relativeMs:26000,targetId:one.a.targetIds[0],skillId:'59063',damage:20}
 ],players:[{...me,skills:[{skillId:'59063',name:'Terra Scourge'}]},other]};
const d=C.analyze(delayed,delayed.players[0],one.a);assert.equal(d.windows[1].skills[0].uses,1);assert.equal(d.windows[2].skills[0].uses,0);assert.equal(d.windows[2].skills[0].damage,20);
// Large telemetry gaps and mid-window healing must not be treated as full matching HP bands.
const skipped={...one.r.targets[0],hp:[hp(0,100),hp(10,62),hp(20,50),hp(40,25),hp(100,0)]};
assert(!C.targetWindows(skipped,one.a,false).find(w=>w.id==='193364:75-50').complete);
const recovered={...one.r.targets[0],hp:[hp(0,100),hp(10,90),hp(15,95),hp(25,75),hp(50,50),hp(75,25),hp(100,0)]};
assert(!C.targetWindows(recovered,one.a,false)[0].complete);
// Two Vertrag forms: health windows begin at 100% and 50%, not an artificial reset to 100%.
const a={start:0,end:60,clear:true,targetIds:['f1','f2'],name:'Gate 1 — Vertrag · Attempt 1'};
const f1={entityId:'f1',raceId:7600,name:'Vertrag',firstSeen:0,lastSeen:30,hp:[hp(0,100),hp(5,85),hp(10,70),hp(20,55),hp(30,50)]};
const f2={entityId:'f2',raceId:7601,name:'Vertrag',firstSeen:33,lastSeen:60,hp:[hp(31,100),hp(33,50),hp(40,35),hp(47,25),hp(54,15),hp(60,0)]};
assert.deepEqual(Array.from(C.targetWindows(f1,a,true),w=>w.id),['7600:100-85','7600:85-70','7600:70-55','7600:55-50']);
assert.deepEqual(Array.from(C.targetWindows(f2,a,true),w=>w.id),['7601:50-35','7601:35-25','7601:25-15','7601:15-0']);
assert.equal(C.targetWindows(f2,a,true)[0].start,33);
assert.equal(C.targetWindows(f1,a,true)[1].mechanic,'Minerals');
assert.equal(C.mapFor({raceId:7602},{targetIds:['b']}).levels.join(','),'100,90,75,60,50,40,20,0');
assert.equal(C.mapFor({raceId:7603},{targetIds:['b'],name:'Gate 3'}).levels.join(','),'100,80,60,40,30,25,15,0');
assert.equal(C.mapFor({raceId:7603},{targetIds:['b'],name:'Gate 3'}).labels[30],'Hit Check and Storm Burst');
assert.equal(C.mapFor({raceId:7603},{targetIds:['b'],name:'Gate 3'}).labels[25],'Combat Resumes');
const unknown=C.analyze({...one.r,damageHitEvents:[...one.r.damageHitEvents,{playerId:me.entityId,skillId:'9999',targetId:one.a.targetIds[0],relativeMs:5000,damage:123}]},me,one.a);
assert.equal(unknown.windows[1].skills.find(s=>s.id==='__other').damage,123);
assert.equal(unknown.windows[1].skills.find(s=>s.id==='__other').uses,null);
assert.equal(C.mapFor({raceId:9999,name:'Midir the Lost'},{targetIds:['b'],name:'Gate 4'}).levels.join(','),'100,80,65,50,35,15,0');
assert.equal(C.mapFor({raceId:193810},{targetIds:['b']}).levels.join(','),'100,90,75,60,50,35,25,20,0');
const g4={name:'Gate 4 — Midir the Lost',targetIds:['g4'],start:0,end:60,clear:true};
const lost={entityId:'g4',raceId:7603,name:'Midir the Lost',firstSeen:0,lastSeen:60,hp:[hp(0,100),hp(10,80),hp(20,65),hp(30,50),hp(40,35),hp(50,15),hp(60,0)]};
assert.deepEqual(Array.from(C.targetWindows(lost,g4,false),w=>w.mechanic),['Opening','Double Halos','Divided Energy','Feather Rush','Favoritism','Swords']);
assert.notEqual(C.group(g4,[lost]),C.group({...g4,name:'Gate 3 — Midir the Beloved'},[lost]));
const source=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8');
const ui={window:cx.window,personalLabel:s=>s,personalTimingClock:t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),esc:s=>String(s).replaceAll('<','&lt;'),rhTrackTitle:n=>n};
vm.runInNewContext(source.slice(source.indexOf('function runComparisonOptions('),source.indexOf('function personalTimingContent('))+';this.markup=runComparisonMarkup;this.selection=runComparisonSelection;',ui);
const m={selected:0,attempts:[{comparison:two.model,date:2,label:'New'},{comparison:one.model,date:1,label:'Old'},{comparison:one.model,date:1,label:'Duplicate'}]};
const html=ui.markup(m);assert.equal(m.compareWith,1);assert.equal(m.comparisonWindow,x.id);assert.match(html,/Comparison run/);assert.match(html,/Other party damage \/ min/);assert.match(html,/Magnum Shot/);assert.match(html,/3 Uses/);assert.match(html,/per min/);assert.doesNotMatch(html,/Duplicate|\b(observed|verified|assumed)\b/i);
console.log('PASS HP-window run comparison: exact target hits, per-minute usage and damage normalization, party context, delayed damage, same-boss matching, repeat-import exclusion, form boundaries, incomplete/partial/legacy scope, healing and gap guards, and compact UI.');
