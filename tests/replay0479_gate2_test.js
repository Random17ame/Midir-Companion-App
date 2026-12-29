'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),cx={window:{},safeNum:Number,atob};
for(const f of ['skill-use-rules.js','analysis.js','combat-replay.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',f),'utf8'),cx);
const R=cx.window.MIDIR_COMBAT_REPLAY,arena=R.G2_ARENA;
const hp=(time,currentHp,maxHp=100)=>({time,currentHp,maxHp}),c=(conditionId,start,end,attackerId)=>({conditionId,start,end,attackerId});
const a={group:'bri-g2',start:100,end:360,targetIds:['bron'],clear:true};
const players=['saint','archer','fighter','mage'].map((entityId,i)=>({entityId,name:entityId,skills:[{skillId:'21001',name:'Magnum Shot'}],conditions:i===1?[c(1,120,124)]:[],deathTimes:i===2?[152]:i===3?[247]:[],reviveTimes:i===2?[166]:i===3?[257]:[]}));
const boss={entityId:'bron',raceId:7602,firstSeen:100,lastSeen:360,hp:[hp(100,100),hp(130,90),hp(155,89),hp(173,75),hp(193,74),hp(207,60),hp(227,59),hp(231,52),hp(236,50),hp(257,49),hp(273,40),hp(299,39),hp(319,20),hp(344,19),hp(360,0)],conditions:[]};
for(const [t,parts] of [[130,3],[173,3],[207,3],[236,1],[273,3],[319,3]]){boss.conditions.push(c(277,t,t+2));for(let i=0;i<parts;i++)boss.conditions.push(c(23,t+3+i*4,t+5+i*4+(parts===1?13:0)));}
boss.conditions.push(c(803,119,129,'saint'),c(803,310,320,'saint'),c(1164,103,360,'fighter'));
const report={players,targets:[boss,{entityId:'archer',raceId:9002,hp:[hp(100,100),hp(120,-10),hp(124,25),hp(134,75)]},{entityId:'fighter',raceId:8002,hp:[hp(100,100),hp(150,10),hp(152,0),hp(167,75)]}],damageHitSchemaVersion:1,damageHitEvents:players.map((p,i)=>({playerId:p.entityId,relativeMs:110000+i*100,skillId:21001,targetId:'bron',damage:10})),damageTakenEvents:[{playerId:'fighter',relativeMs:152000,skillId:52351,attackerId:'bron',damage:100},{playerId:'mage',relativeMs:247000,skillId:52362,attackerId:'bron',damage:100},{playerId:'archer',relativeMs:115000,skillId:52356,attackerId:'bron',damage:10}]};
const opts={arcana:(_,p)=>p.entityId==='saint'?'hs':'as'},m=R.build(report,a,opts),at=t=>R.layout(m,t,arena),p=(t,id)=>at(t).people.find(p=>p.id===id);
assert.equal(m.gate,2);assert.deepEqual(Array.from(m.gate2Phases,x=>x.threshold),[90,75,60,50,40,20]);
const rush=m.gate2Phases[0],vortex=m.gate2Phases[3];
assert.equal(rush.deaths[0].player,'fighter');assert.equal(rush.deaths[0].t,52);assert.equal(vortex.deaths[0].player,'mage');assert(vortex.lines.some(x=>x.t===147&&x.death==='mage'));
assert.equal(new Set(Object.values(vortex.assign)).size,4);assert.deepEqual(vortex.assign,R.build(report,a,opts).gate2Phases[3].assign);assert(vortex.prep<vortex.t);
assert(p(52,'fighter').dead);assert(!p(51.9,'fighter').dead);assert.equal(p(52,'fighter').hp,0);assert(!p(66,'fighter').dead);assert.equal(p(66,'fighter').hp,null);assert.equal(p(67,'fighter').hp,75);
assert(p(147,'mage').dead);assert(!p(146.9,'mage').dead);assert(!p(157,'mage').dead);
assert(p(21,'archer').deadly);assert.equal(p(21,'archer').hp,-10);assert(!p(24,'archer').deadly);assert.equal(p(24,'archer').hp,25);assert.equal(p(30,'saint').hp,null);
assert(p(15.1,'archer').crystallized);assert(Math.hypot(p(15.1,'archer').x-at(15.1).boss.x,p(15.1,'archer').y-at(15.1).boss.y)>80);
assert(!p(21,'archer').crystallized);
assert.deepEqual(Array.from(m.people.find(p=>p.id==='saint').spells.filter(e=>e.skillId===59005),e=>e.t),[19,210]);
assert(at(18.5).people[0].queue.some(e=>e.skillId===59005));assert(at(20).debuffIcons.some(c=>c.status===803));
for(let t=0;t<m.duration;t+=.2){const s=at(t),cam=R.frame(s,900,500,arena,80);for(const p of [...s.people,s.boss]){assert(Number.isFinite(p.x)&&Number.isFinite(p.y));assert(Math.abs((p.x-cam.x)*cam.zoom)<=450);assert((p.y-cam.y)*cam.zoom+cam.screenY<420);}}
require('../Companion Files/content-bastion.js');const B=global.MIDIR_BASTION_CORE;
const log=[];const ctx=new Proxy({canvas:{width:900,height:500},scale(x,y){if(x===.25&&y===.25)log.push('native-player-scale')},fillText(text,x,y){log.push(text)}},{get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});
cx.window.MIDIR_GATE2_ARENA={R:904,S:126,rock(i){return {x:Math.cos(i*Math.PI/2)*741,y:Math.sin(i*Math.PI/2)*741}},ground(){log.push('arena')},stripPoints(){return []},RUSH_WIDTH:120};
cx.window.MIDIR_BRONTANAS_ART={paint(_,x,y,z,facing,pose){log.push('horse:'+pose);if(z===.25)log.push('native-horse-scale');return true}};
cx.window.MIDIR_BRONTANAS_VFX={lane(){log.push('lane')},circle(){log.push('circle')},gunk(){log.push('gunk')},burst(){log.push('burst')}};
const actors={ARENA:arena,paintReplayPlayer(){log.push('player')},paintReplayBoss(){throw Error('Gate 1 boss rendered in Gate 2')}};
for(const t of [15,21,35,52,135,147,150,200,240])R.draw(ctx,at(t),900,500,actors,B,80);
assert(log.includes('arena')&&log.some(x=>x.startsWith('horse:'))&&log.includes('lane')&&log.includes('-10% · Deadly')&&log.includes('native-player-scale')&&log.includes('native-horse-scale'));
const app=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8');assert(app.includes("['bri-g1','bri-g2','bri-g3'].includes(selected.group)")&&app.includes('m.rows.pall')&&app.includes("a.group==='bri-g2'?'Bronntanas':'Vertrag'"));
console.log('PASS Gate 2 threshold phases, compact rush, stable cardinal assignments, death/revival and Vortex impact timing, spit separation and crystal, available/unknown/negative player HP, Pall status queue, native arena/horse draw, camera framing and navigation');

// Persistent compact strategy and shared world geometry.
const rushes=m.gate2Phases.filter(q=>q.kind==='rush'),final=at(259.9);
assert.equal(R.g2Hazards(m,vortex.t+1).filter(h=>h.kind==='rush').length,9);
assert.equal(R.g2Hazards(m,final.t).filter(h=>h.kind==='rush').length,15);
assert.equal(R.g2Hazards(m,final.t).filter(h=>h.kind==='breath').length,2);
for(const q of rushes)for(const h of q.rushes){const scene=at(h.t);for(const p of scene.people.filter(p=>!p.dead&&!q.deaths.some(d=>d.player===p.id&&Math.abs(d.t-h.t)<1)))assert(!R.g2Contains(h,p,2),'surviving actor inside rush at impact');}
let free=0,total=0;for(let x=-225;x<=225;x+=4)for(let y=-225;y<=225;y+=4){if(Math.hypot(x,y)>226)continue;total++;if(!R.g2Hazards(m,final.t).some(h=>R.g2Contains(h,{x,y})))free++;}
assert(free/total>.35&&free/total<.45,'remaining arena '+free/total);
for(const q of rushes.filter(q=>q.breath)){const h=q.breathHazard;assert(h.spread<h.tellSpread);assert(R.g2Hazards(m,q.end+3).includes(h));for(const p of at(h.t).people.filter(p=>!p.dead))assert(!R.g2Contains(h,p,2));}
for(const q of m.gate2Phases){const t=Math.min(m.duration,q.end+3),s=at(t);for(const p of s.people.filter(p=>!p.dead))assert(!R.g2Hazards(m,t).some(h=>R.g2Contains(h,p)),'post-phase party on corruption');}
const after90=at(rushes[0].end+3),after75=at(rushes[1].end+3),after60=at(rushes[2].end+3);
assert(Math.atan2(after90.boss.y,after90.boss.x)>rushes[0].rushes.at(-1).angle);
assert(Math.atan2(after75.boss.y,after75.boss.x)>Math.atan2(after90.boss.y,after90.boss.x));
assert(Math.hypot(after60.boss.x-172.5,after60.boss.y+122.5)<15);
assert(R.frame(at(rush.t+1),900,500,arena,80).zoom<1);
assert(R.frame(at(10),900,500,arena,80).zoom>3);
console.log('PASS persistent 15 rush strips and two narrower breath pools, compact safe clockwise progression, East staging, aligned dodges, ~40% free arena, and mechanic overview camera');
// Optional user-supplied exports: sample the actual encounter clocks without
// including any private report in the distributed package.
if(process.argv.length>2){
 const worker=fs.readFileSync(path.join(root,'Companion Files/import-worker.js'),'utf8'),parser=vm.createContext({safeNum:n=>Number.isFinite(Number(n))?Number(n):null,atob});vm.runInContext(worker.slice(worker.indexOf('function decodeObservationFieldTypes('),worker.indexOf('// Worker protocol'))+'\nthis.parse=parseReport;',parser);
 for(const file of process.argv.slice(2)){const r=parser.parse(fs.readFileSync(file,'utf8'),file);for(const a of cx.window.MIDIR_ANALYSIS.encounters(r).filter(a=>a.group==='bri-g2')){
  const M=R.build(r,a,opts);let frames=0;
  for(let t=0;t<M.duration;t+=.5){const s=R.layout(M,t,arena),cam=R.frame(s,900,500,arena,80);for(const p of s.people){assert(Number.isFinite(p.x)&&Number.isFinite(p.y));assert(Math.abs((p.x-cam.x)*cam.zoom)<=450.01);assert((p.y-cam.y)*cam.zoom+cam.screenY<=420.01);if(!p.dead&&!s.g2?.deaths.some(d=>d.player===p.id&&t>=d.t-1&&t<=d.t))assert(!R.g2Hazards(M,t).some(h=>R.g2Contains(h,p)),'living player on gunk at '+t);}frames++;}
  console.log(path.basename(file),a.start,'phases',M.gate2Phases.map(p=>p.threshold).join('/'),'frames',frames);
 }}
}
