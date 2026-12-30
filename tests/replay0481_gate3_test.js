'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),cx={window:{},safeNum:Number,atob,Image:class{constructor(){this.complete=false}}};
for(const f of ['skill-use-rules.js','analysis.js','combat-replay.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',f),'utf8'),cx);
const R=cx.window.MIDIR_COMBAT_REPLAY,A=R.G3_ARENA;
const hp=(t,value)=>({time:t,currentHp:value,maxHp:100}),Q=(entityId,index,t,death,end=death)=>({entityId,raceId:7604+index,name:'Shard of Solace',firstSeen:t,lastSeen:end,hp:[hp(t,100),hp(t+6,60),...(death!==null?[hp(death,0)]:[])]});
const boss={entityId:'midir',raceId:7603,firstSeen:100,lastSeen:245,hp:[[100,100],[110,80],[146,79],[154,60],[183,59],[190,40],[221,39],[245,0]].map(([t,h])=>hp(t,h)),conditions:[]};
const shards=[
 Q('a',0,111,124),Q('b',1,111,null,136),Q('c',2,111,129),Q('b2',1,139,144),
 Q('w0',0,155,166),Q('w1',1,155,174),Q('w2',2,155,179),
 ...Array.from({length:5},(_,i)=>Q('f'+i,i,192,205+i)),
 Q('ordinary',0,219,239) // same race, first hit after the boss has left the HP gate
];
const players=[{entityId:'mp',name:'Puppeteer',arcana:'mp',deathTimes:[],reviveTimes:[],conditions:[],skills:[]},{entityId:'as',name:'Archer',arcana:'as',deathTimes:[136,170],reviveTimes:[138,172],conditions:[],skills:[]},{entityId:'bossHit',name:'Fighter',arcana:'bb',deathTimes:[168],reviveTimes:[169],conditions:[],skills:[]}];
const hit=(player,target,t,damage=100)=>({playerId:player,targetId:target,relativeMs:t*1000,skillId:21001,skillName:'Magnum Shot',damage});
const damageHitEvents=[hit('as','a',117),hit('as','b',118),hit('mp','c',117),hit('mp','b2',144),hit('mp','w0',156),hit('mp','w2',160),hit('mp','w1',169),hit('as','w1',158),hit('as','w2',164),hit('bossHit','w0',165),hit('as','w2',176),...Array.from({length:5},(_,i)=>hit('mp','f'+i,199+i)),hit('as','ordinary',230),hit('as','midir',230)];
const report={players,targets:[boss,...shards],damageHitEvents,damageHitSchemaVersion:1,damageTakenEvents:[{playerId:'bossHit',attackerId:'midir',relativeMs:168000,skillId:52401,skillName:'Divine Edge',damage:1000}]};
const a={group:'bri-g3',start:100,end:245,targetIds:['midir'],clear:true};
const m=R.build(report,a,{arcana:(_,p)=>p.arcana}),at=t=>R.layout(m,t,A),near=(x,y)=>assert(Math.abs(x-y)<1e-7);
assert.equal(m.gate,3);assert.deepEqual(Array.from(m.g3Phases,x=>x.threshold),[80,60,40]);
const [eighty,wall,forty]=m.g3Phases;assert.equal(eighty.waves.length,2);assert.equal(eighty.waves[0].halos.length,3);assert.equal(eighty.waves[1].halos.length,1);assert.equal(forty.waves[0].halos.length,5);assert(!forty.waves.some(w=>w.halos.some(q=>q.id==='ordinary')));
assert.equal(eighty.waves[0].activate,16);near(at(13.5).halos[0].progress,.5);near(at(26).halos.find(q=>q.id==='b').progress,.5);
assert(eighty.deaths.some(e=>e.kind==='tether'&&e.player==='as'&&e.t===36));assert(!at(35.9).people.find(p=>p.id==='as').dead);assert(at(36).people.find(p=>p.id==='as').dead);
assert.equal(at(24.1).halos.find(q=>q.id==='a').alive,false);assert.equal(at(24.1).halos.find(q=>q.id==='c').alive,true);
assert.deepEqual(Array.from(eighty.waves[0].routes.as,x=>x.id),['a']);
assert(m.people.find(p=>p.id==='as').hitTrack.some(h=>h.targetId==='b'));
const expanded=R.replayReachShape(at(18),{kind:'cone',radius:8,arc:.3},{arc:'as',x:0,y:0},{...at(18).halos.find(q=>q.id==='b'),x:100,y:0});
assert(expanded.radius>=52.5);
// Races are reused/reassigned in subsequent cycles; the count is a budget
// of player-destroyed entities. A zero at expiry with insufficient damage
// is a detonation, not a permanent defeat. Later unrelated shards cannot
// reopen a completed phase, even if the boss HP sample is delayed.
const countdownBoss={...boss,hp:[hp(100,100),hp(110,40),hp(220,39),hp(245,0)]};
const countdownShards=[
 Q('c0',0,111,124),Q('c1',1,111,130),Q('boom',2,111,136),Q('c3',3,111,null,136),Q('c4',4,111,null,136),
 Q('r0',0,142,154),Q('r1',0,142,161),Q('r2',2,142,null,167),
 Q('last',0,173,185),Q('late',0,199,208)
];
// The expiring halo retains substantial HP: its final small hit cannot kill.
const countdownHits=[hit('as','c0',124),hit('as','c1',130),hit('as','boom',136,1),hit('as','c3',120),hit('as','c4',120),hit('as','r0',154),hit('as','r1',161),hit('as','r2',155),hit('as','last',185),hit('as','late',208)];
const countdown=R.g3Phases({targets:[countdownBoss,...countdownShards],damageHitEvents:countdownHits},a).find(q=>q.threshold===40);
assert.deepEqual(Array.from(countdown.waves,w=>w.halos.length),[5,3,1]);
assert.equal(countdown.waves[0].halos.find(h=>h.id==='boom').death,null);
assert.equal(countdown.waves[0].halos.find(h=>h.id==='boom').explosion,36);
assert.equal(new Set(countdown.waves[1].halos.map(h=>h.index)).size,3);
assert.equal(countdown.waves[1].halos.filter(h=>h.death!==null).length,2);
assert.equal(countdown.end,85);
assert(!countdown.waves.some(w=>w.halos.some(h=>h.id==='late')));
// A sufficiently damaging late hit is still a player defeat.
const atDeadline=R.g3Phases({targets:[countdownBoss,...countdownShards],damageHitEvents:countdownHits.map(h=>h.targetId==='boom'?{...h,damage:100}:h)},a).find(q=>q.threshold===40);
assert.deepEqual(Array.from(atDeadline.waves,w=>w.halos.length),[5,2]);
assert.equal(atDeadline.waves[0].halos.find(h=>h.id==='boom').death,36);
assert.equal(atDeadline.end,61);
const w=wall.waves[0];assert.equal(w.halos.length,3);assert.equal(wall.firstHalo.mp,'w0');
const pos=(t,id)=>at(t).halos.find(q=>q.id===id);
const pre=R.wallAngle(w,65.9)-R.wallAngle(w,65),post=R.wallAngle(w,67)-R.wallAngle(w,66.1);assert(pre*post<0);
near(pos(66.2,'w0').x,pos(68,'w0').x);near(pos(66.2,'w0').y,pos(68,'w0').y);assert(Math.hypot(pos(66.2,'w1').x-pos(68,'w1').x,pos(66.2,'w1').y-pos(68,'w1').y)>1);
const player=(t,id)=>at(t).people.find(p=>p.id===id);
for(let t=55;t<79;t+=.1){const s=at(t);for(const p of s.people.filter(p=>!p.dead))assert(R.wallMembership(p,s.halos).length<=1,'no fabricated lethal overlap');const mp=s.people.find(p=>p.id==='mp'),home=s.halos.find(q=>q.id==='w0');if(R.wallSafePoint(home,s.halos,0))assert.equal(R.wallMembership(mp,s.halos)[0].id,'w0');}
for(const [time,id] of [[58,'w1'],[64,'w2'],[76,'w2']])assert.equal(R.wallMembership(player(time,'as'),at(time).halos)[0].id,id);
const s=at(60);const puppet=s.puppets.find(q=>q.owner==='mp'&&q.targetId==='w2');assert(puppet);assert.equal(R.wallMembership(puppet,s.halos)[0].id,'w2');assert.equal(R.wallMembership(player(60,'mp'),s.halos)[0].id,'w0');
assert(wall.deaths.some(e=>e.player==='as'&&e.kind==='overlap'));assert(!wall.deaths.some(e=>e.player==='bossHit'));assert.equal(R.wallMembership(player(70,'as'),at(70).halos).length>=2,true);assert(player(70,'as').dead);assert(!player(72,'as').dead);
assert.equal(player(56,'mp').dead,false);assert.deepEqual(at(60),at(60),'deterministic scrubbing');
const log=[],ctx=new Proxy({canvas:{width:900,height:500},createRadialGradient(){return {addColorStop(){}}},fillText(t){log.push(t)}},{get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});
cx.window.MIDIR_GATE3_REPLAY_ART={arena(){log.push('arena')},boss(){log.push('midir');return true},beam(_,a,b,active){log.push(active?'beam':'warning');return true}};
const actor={ARENA:A,paintReplayPlayer(){log.push('actor')},paintReplayBoss(){throw Error('Gate 1 boss rendered in Gate 3')}};
for(const t of [13,16.2,18,24.1,60,67,70,99,130]){log.length=0;const s=at(t);R.draw(ctx,s,900,500,actor,null,80);assert(log.includes('arena')&&log.includes('midir')&&log.includes('actor'));if(t===16.2)assert(log.includes('warning'));if(t===18)assert.equal(log.filter(x=>x==='beam').length,6);if(t===24.1)assert(log.filter(x=>x==='beam').length<6);}
const app=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8');assert(app.includes("['bri-g1','bri-g2','bri-g3'].includes(selected.group)")&&app.includes("['vertrag','bastion','gate3']"));
console.log('PASS Gate 3 halo cycles, 5+20s timing, defeat/removal and tether death, rotating walls with freezes/reversals, no manufactured deaths, MP persistent first halo and puppet damage origin, shared arena and canvas wiring');
// Optional private real exports: all four attempts, actual health gates, no
// artificial overlap, finite camera framing, exact death/revival state.
const worker=fs.readFileSync(path.join(root,'Companion Files/import-worker.js'),'utf8'),parser=vm.createContext({safeNum:n=>Number.isFinite(Number(n))?Number(n):null,atob});vm.runInContext(worker.slice(worker.indexOf('function decodeObservationFieldTypes('),worker.indexOf('// Worker protocol'))+'\nthis.parse=parseReport;',parser);
for(const file of process.argv.slice(2)){const r=parser.parse(fs.readFileSync(file,'utf8'),file);for(const a of cx.window.MIDIR_ANALYSIS.encounters(r).filter(a=>a.group==='bri-g3')){
 const M=R.build(r,a,{arcana:(_,p)=>p.arcana==='Melodic Puppeteer'?'mp':'as'});assert.deepEqual(Array.from(M.g3Phases,p=>p.threshold),[80,60,40]);let frames=0;
 for(const phase of M.g3Phases.filter(q=>q.kind==='tethers')){let remaining=phase.threshold===40?5:3;for(const w of phase.waves){assert.equal(w.halos.length,remaining);remaining-=w.halos.filter(h=>h.death!==null).length;}assert(remaining>=0);if(!remaining)assert.equal(phase.end,Math.max(...phase.waves.at(-1).halos.map(h=>h.death)));}
 for(let t=0;t<M.duration;t+=.25){const s=R.layout(M,t,A),cam=R.frame(s,900,500,A,80);for(const p of s.people){assert(Number.isFinite(p.x)&&Number.isFinite(p.y));assert(Math.abs((p.x-cam.x)*cam.zoom)<=450.01);assert((p.y-cam.y)*cam.zoom+cam.screenY<=420.01);if(s.g3?.kind==='walls'&&!p.dead)assert(R.wallMembership(p,s.halos).length<=1);}frames++;}
 console.log(path.basename(file),a.start,'waves',M.g3Phases.map(p=>p.waves.length).join('/'),'frames',frames);
}}

// Tether spawns vary throughout the disk; wall circles remain symmetric.
for(let k=0;k<32;k++){
 const model=R.g3Phases(report,{...a,targetIds:[...a.targetIds,'seed'+k]});
 const again=R.g3Phases(report,{...a,targetIds:[...a.targetIds,'seed'+k]});
 for(const phase of model.filter(p=>p.kind==='tethers'))for(const w of phase.waves){
  const positions=w.halos.map(q=>q.pos),distances=positions.flatMap((p,i)=>positions.slice(i+1).map(q=>Math.hypot(p.x-q.x,p.y-q.y)));
  assert(positions.every(p=>Math.hypot(p.x,p.y)<=188.0001));
  assert(distances.every(d=>d>=54-1e-6));
  if(positions.length>=3)assert(Math.max(...distances)/Math.min(...distances)>=1.35-1e-6);
  assert.deepEqual(positions,again.find(q=>q.threshold===phase.threshold).waves[w.index].halos.map(q=>q.pos));
 }
}
console.log('PASS deterministic irregular tether halo placement, arena margins and separation');
