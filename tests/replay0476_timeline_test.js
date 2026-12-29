'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),cx={window:{}};
for(const f of ['skill-use-rules.js','combat-replay.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',f),'utf8'),cx);
const R=cx.window.MIDIR_COMBAT_REPLAY,me={entityId:'90071992547409931',name:'One',skills:[{skillId:'21001',name:'Magnum Shot'},{skillId:'59060',name:'Aqua Volley'}],deathTimes:[13],reviveTimes:[16]},other={entityId:'90071992547409932',name:'Two',skills:[{skillId:'21001',name:'Magnum Shot'}]},a={group:'bri-g1',start:10,end:30,targetIds:['boss','form2'],clear:true};
const hit=(p,t,skillId='21001',targetId='boss',extra={})=>({playerId:p.entityId,relativeMs:t*1000,skillId,targetId,damage:10,...extra});
const taken=(p,t,skillId=52306,attackerId='boss')=>({playerId:p.entityId,relativeMs:t*1000,skillId,attackerId,damage:0,manaDamage:10,skillName:'Incoming'});
const hp=(time,currentHp)=>({time,currentHp,maxHp:100});
const r={players:[me,other],targets:[{entityId:'boss',raceId:7600,firstSeen:10,hp:[hp(10,100),hp(12,85)]},{entityId:'form2',raceId:7601,firstSeen:20,hp:[hp(20,50),hp(30,0)]}],damageHitSchemaVersion:1,damageHitEvents:[hit(me,11,'21001'),hit(me,11.4,'59060'),hit(other,11.2),hit(other,11.2,'99999','boss',{petName:'Pet'}),hit(me,9),hit(other,21,'21001','form2')],damageTakenEvents:[taken(me,13),taken(other,13.04),taken(other,14,52303),taken(other,14.1,52303,'other-boss')],skillUseEvents:[]};
const model=R.build(r,a,{me:me.entityId,arcana:()=> 'as',icon:()=> 'icon.png'});
assert.equal(model.people.length,2);assert.equal(model.groups.length,2);assert.equal(model.groups[0].players.length,2);assert.equal(model.groups[0].kind,'uppercut');assert.equal(model.groups[1].kind,'stomp');assert.equal(model.people[1].spells.length,2,'pet damage excluded');
const arena={x:425,y:270,radius:226},at=t=>R.layout(model,t,arena);
assert.deepEqual(Array.from(at(.5).people[0].queue,e=>e.name),['Magnum Shot','Aqua Volley']);assert.equal(at(1).people[0].queue.length,1);assert.equal(at(1).people[0].impacts.length,1);assert.equal(at(2).hp,.85);
assert.equal(at(3).people[0].dead,true);assert.equal(at(3).people[0].hurt.length,1);assert.equal(at(6).people[0].dead,false);assert.equal(at(11).form,'knuckle');assert.equal(at(20).hp,0);
assert.equal(at(8).attack,null);assert.equal(at(8).boss.x,at(9).boss.x);assert.equal(at(8).boss.y,at(9).boss.y);assert.notEqual(at(8).boss.y,arena.y);
assert.equal(JSON.stringify(at(3)),JSON.stringify(at(3)),'deterministic seek');
for(let t=0;t<=20;t+=.05){const s=at(t),f=R.frame(s,900,500,arena);for(const p of [...s.people,s.boss]){assert(Math.abs((p.x-f.x)*f.zoom)<=450);assert(Math.abs((p.y-f.y)*f.zoom)<=250);}}
assert.equal(R.build(r,{...a,group:'bri-g2'}),null);
const app=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8'),vt=fs.readFileSync(path.join(root,'Companion Files/vertrag-survival.js'),'utf8'),bast=fs.readFileSync(path.join(root,'Companion Files/content-bastion.js'),'utf8');
assert(app.includes("['vertrag','bastion','pizza']")&&app.includes("stopPersonalReplay();")&&app.includes("['bri-g1','bri-g2','bri-g3'].includes(selected.group)"));assert(vt.includes('paintReplayBoss,paintReplayPlayer'));assert(bast.includes('replayHitbox,skillMovementLocked'));
console.log('PASS Gate 1 replay timeline, synchronized damage and deaths, queued skills, pet filtering, form transition, deterministic framing and guarded integration');
// Exercise the real arena/sprite painter and Dungeon geometry in a canvas double.
require('../Companion Files/content-bastion.js');const B=global.MIDIR_BASTION_CORE;
assert.equal(B.replayHitbox('mp','Act 7: Climactic Crash').length,B.MP.sevenLength);
assert.equal(B.replayHitbox('fa','Fangs of Stone').radius,B.FA.fangsRadius);
assert.equal(B.replayHitbox('as','unmapped'),null);
const vc={window:{addEventListener(){}},document:{getElementById:()=>null,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},Image:function(){this.complete=true;this.naturalWidth=100;this.naturalHeight=100;},console};
vm.createContext(vc);vm.runInContext(vt,vc);
const A=vc.window.MIDIR_VERTRAG_ARENA,drawn=[],ctx=new Proxy({drawImage(im){drawn.push(im.src);}}, {get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});
cx.Image=vc.Image;
for(const kind of Object.values(R.attacks)){
 drawn.length=0;
 R.draw(ctx,{...at(3),attack:{kind,age:0,angle:0,strikeIndex:0,center:{x:450,y:270}}},900,500,A,B);
 assert(drawn.some(p=>p.includes('giant-phase-arena.png')));assert(drawn.some(p=>p.includes('assets/vertrag/v1/')));assert(drawn.some(p=>p.includes('assets/vertrag-players/')));
}
console.log('PASS actual Gate 1 atlas adapter and shared Dungeon hitbox renderer on canvas double');
