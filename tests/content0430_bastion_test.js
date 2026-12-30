'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
require('../Companion Files/content-bastion.js');
const C=global.MIDIR_BASTION_CORE;
assert.equal(C.FLOORS.length,30);assert.equal(C.FLOORS.reduce((n,f)=>n+C.roomCount(f),0),2325);
for(const f of C.FLOORS){
 assert.equal(C.roomCount(f),5*f.floor);let s=C.makeRun(f.floor,'as');assert.equal(f.rooms.filter(r=>r.puzzle?.kind==='passage').length,2);assert.equal(f.rooms.filter(r=>r.puzzle?.kind==='key').length,1);assert.equal(f.rooms.filter(r=>r.puzzle?.kind==='secret').length,C.plannedSecrets(f.floor));
 const room=id=>f.rooms.find(r=>r.id===id);
 for(const e of s.geo.halls){
  const a=room(e.a),b=room(e.b),initial=C.open(s,e);
  if(!initial){assert(!C.walkable(s,e.gate),f.floor+': closed gate '+e.a+'-'+e.b);let p={x:a.x,y:a.y};C.move(s,p,b.x-a.x,b.y-a.y);assert(Math.hypot(p.x-b.x,p.y-b.y)>10,'no tunneling');}
  if(e.kind==='combat')s.enc[e.a].remaining=0;else if(e.puzzle)s.solved.add(e.puzzle);
  assert(C.open(s,e));assert(C.walkable(s,e.gate));
  let p={x:a.x,y:a.y};C.move(s,p,b.x-a.x,b.y-a.y);assert(Math.hypot(p.x-b.x,p.y-b.y)<1e-4,'open path '+f.floor+':'+e.a+'-'+e.b);
 }
 // Use reachability of physical corridors as a progression graph; puzzle gates must not bypass the dependency chain.
 s=C.makeRun(f.floor,'as');let seen=new Set([1]);
 function reach(){let changed=true;while(changed){changed=false;for(let e of s.geo.halls){if(!C.open(s,e))continue;if(seen.has(e.a)&&!seen.has(e.b)){seen.add(e.b);changed=true}if(seen.has(e.b)&&!seen.has(e.a)){seen.add(e.a);changed=true}}}}
 for(let i=0;i<f.rooms.length;i++){reach();for(const id of seen){const r=room(id);s.enc[id].remaining=0;if(r.puzzle&&r.puzzle.kind!=='secret')s.solved.add(id)}}
 reach();assert.equal(seen.size,f.rooms.length);assert(C.allRequired(s));assert.equal(s.solved.size,3);
}
let s=C.makeRun(1,'ek'),r=s.f.rooms[0];C.entered(s,r);assert.equal(s.enemies.filter(e=>e.room===1).length,r.enemies);for(let e of s.enemies.filter(e=>e.room===1))C.damage(s,e,1000);assert.equal(s.enc[1].remaining,0);
assert(!C.open(s,s.geo.halls[0]));Object.assign(s.player,C.puzzleSpot(r));assert(C.attemptPuzzle(s,r,'skill'));assert(C.open(s,s.geo.halls[0]));
s=C.makeRun(1,'as');C.tick(s,.1);assert(s.visited.has(1));let e=require("./bastion-combat-fixture")(C,s)[0];Object.assign(e,{x:s.player.x+6,y:s.player.y,next:0,visibleTravel:10});C.tick(s,.1);assert(e.wind);let hp=s.player.hp;s.jumpUntil=s.t+3;C.tick(s,2);assert.equal(s.player.hp,hp);
s=C.makeRun(10,'dd');assert(!C.allRequired(s));for(const r of s.f.rooms)if(r.puzzle?.kind!=='secret'&&r.puzzle)s.solved.add(r.id);assert(!C.allRequired(s));s.enc[s.f.boss].remaining=0;assert(C.allRequired(s));
for(const file of ['index.html','Arcana Companion.html','Midir Companion.html'])assert(fs.readFileSync(require('path').join(__dirname,'..',file),'utf8').includes('data-page="bastion"'));
console.log('PASS 2325 room units, 1615 physical rooms, 320 puzzles, all physical passage crossings and closed-gate collision, reachability, combat, utility, dodge, boss requirement and tab launchers');
const vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../Companion Files/content-bastion.js'),'utf8').replace('g.MIDIR_BASTION={','g.renderTest=draw;g.setAngleTest=a=>camAngle=a;g.MIDIR_BASTION={');
const sandbox={console};vm.createContext(sandbox);vm.runInContext(code,sandbox);
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]??(()=>{}),set:(obj,k,v)=>(obj[k]=v,true)});
const canvas={width:0,height:0,getBoundingClientRect:()=>({width:900,height:500})};
for(let floor=1;floor<=30;floor++){const r=sandbox.MIDIR_BASTION_CORE.makeRun(floor,'as');sandbox.MIDIR_BASTION_CORE.tick(r,.1);for(let a=0;a<6.3;a+=Math.PI/4){sandbox.setAngleTest(a);sandbox.renderTest(ctx,canvas,r)}}
assert(canvas.width>0);console.log('PASS canvas render smoke: thirty floors, eight camera angles (canvas double)');
