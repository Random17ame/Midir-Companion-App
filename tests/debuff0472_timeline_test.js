'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),cx={window:{}};
for(const f of ['skill-use-rules.js','analysis.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',f),'utf8'),cx);
const D=cx.window.MIDIR_DEBUFF_TIMELINE,me={entityId:'90071992547409939',name:'Me'},party={entityId:'90071992547409940',name:'Party'};
const meta=(skill,p=me)=>'MCDCASI:2:'+skill+';MCDCTROID:8:'+p.entityId+';';
const c=(conditionId,start,end,attackerId,metadata)=>({conditionId,start,end,attackerId,metadata});
const a={start:10,end:60,targetIds:['boss','form']};
const r={players:[me,party],playerScope:'all',damageHitSchemaVersion:1,targets:[
 {entityId:'boss',firstSeen:0,lastSeen:40,conditions:[
  c(1166,5,20,me.entityId,meta(21006)),c(1166,20,35,party.entityId,meta(27010,party)),c(426,20,35,party.entityId,meta(27010,party)),
  c(1164,12,28,me.entityId,meta(26006)),c(1165,12,28,me.entityId,meta(26006)),c(1165,20,30,null,meta(-30512,party)),
  c(1093,12,34,me.entityId,meta(58018)),c(1094,13,27,me.entityId,meta(58018)),
  c(211,9,10,me.entityId),c(912,19,25,null),c(1138,22,null,null),c(598,25,25,null),
  c(1164,35,39,null),c(1165,36,39,'pet',meta(26006))
 ]},
 {entityId:'form',firstSeen:40,lastSeen:60,conditions:[c(1094,40,60,me.entityId,meta(58018)),c(1166,30,50,me.entityId,meta(21006)),c(1165,49,58,null,meta(-30512,party))]},
 {entityId:'other',conditions:[c(515,0,60,me.entityId)]}
],damageHitEvents:[{relativeMs:35000,skillId:26006,targetId:'boss',playerId:me.entityId,damage:1},{relativeMs:35000,skillId:24201,targetId:'boss',playerId:party.entityId,damage:1}]};
let model=D.analyze(r,a,me),lane=id=>model.lanes.find(l=>l.id===id);
assert.equal(model.lanes.length,9);assert.equal(lane('amplification').covered,35);assert.equal(lane('amplification').applications,1);assert.equal(lane('amplification').events[1].kind,'refresh');assert.equal(lane('amplification').events[1].statuses.length,2);
assert.equal(lane('peel').covered,14);assert.equal(lane('peel').events[0].statuses.length,2);assert.equal(lane('fate').covered,0);
assert.equal(lane('physical').events[1].actor,null);assert.equal(lane('magical').events.find(x=>x.start===20).actor,party.entityId);assert.equal(lane('magical').events.find(x=>x.start===20).skillId,35024);assert.equal(lane('magical').events.find(x=>x.start===36).actor,null);
assert.equal(lane('pet1').events.length,1);assert.equal(lane('petamp').incomplete,true);assert.equal(lane('kart').covered,0);assert.equal(lane('kart').events.length,1);
assert.equal(lane('amplification').events.find(e=>e.target==='form').time,30);
const partial={...r,playerScope:'single',targets:[{entityId:'boss',conditions:[c(1164,35,39,null),c(1165,20,25,null,meta(-30512,party))]}],damageHitEvents:[r.damageHitEvents[0]]};
model=D.analyze(partial,{...a,targetIds:['boss']},me);assert.equal(lane('physical').events[0].actor,null);assert.equal(lane('magical').events[0].actor,party.entityId);
const conflict={...partial,targets:[{entityId:'boss',conditions:[c(1165,20,25,me.entityId,meta(-30512,party)),c(1165,27,30,null,meta(-30512,party))]}]};
model=D.analyze(conflict,{...a,targetIds:['boss']},me);assert.equal(lane('magical').events[0].actor,me.entityId);assert.equal(lane('magical').events[1].actor,null);
const src=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8');
const ui={personalLabel:s=>s,personalTimingClock:t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),esc:s=>String(s).replaceAll('<','&lt;')};
vm.runInNewContext(src.slice(src.indexOf('function debuffTimelineMarkup('),src.indexOf('function personalTimingContent('))+';this.markup=debuffTimelineMarkup;',ui);
const html=ui.markup(D.analyze(r,a,me));
assert.equal((html.match(/<details class="debuff-lane">/g)||[]).length,9);assert.match(html,/Support Shot/);assert.match(html,/Unknown source/);assert.match(html,/Refreshed/);assert.match(html,/Hydra Transmutation/);assert.doesNotMatch(html,/\b(observed|verified|assumed)\b/i);
console.log('PASS nine compact category lanes: overlapping coverage, exact target/form, companion status pairing, carry-in exclusion, refreshes, signed metadata, exact actor IDs, conflicting and partial sources, unknown end, and expandable markup');
