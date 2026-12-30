'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE;
const floors=[5,10,15,20,25,30],arcs=Object.keys(C.KITS),rolePairs=[['melee','ranged'],['guard','support'],['melee','ranged'],['guard','support'],['melee','ranged'],['guard','support']];
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function setup(f,arc='as',adds=true){
 const s=C.makeRun(f,arc);s.teaserRoom=null;s.merchantRoom=null;
 const r=s.f.rooms.find(q=>q.boss);A(!s.enemies.some(e=>e.room===r.id&&e.role==='boss'),'guardian activates only on entry');for(const k of s.geo.halls)if(k.a===r.id||k.b===r.id){if(k.kind==='combat')s.enc[k.a].remaining=0;if(k.puzzle)s.solved.add(k.puzzle);A(C.open(s,k));}
 Object.assign(s.player,{x:r.x,y:r.y+30});s.room=r.id;C.entered(s,r);
 const e=s.enemies.find(a=>a.room===r.id&&a.role==='boss');Object.assign(e,{x:r.x,y:r.y});s.player.max=s.player.hp=1000;
 if(!adds)for(const m of s.enemies.filter(a=>a.guardianAdd)){C.damage(s,m,1e6);}
 return {s,e,r};
}
function points(r){return Array.from({length:19*13},(_,i)=>({x:r.x+(i%19-9)*(r.w-18)/18,y:r.y+(Math.floor(i/19)-6)*(r.h-18)/12}));}
let patterns=0,arcChecks=0;
for(const [fi,f] of floors.entries()){
 const {s,e,r}=setup(f);
 A.equal(s.enc[r.id].remaining,3);A.deepEqual(s.enemies.filter(a=>a.guardianAdd).map(a=>a.role),rolePairs[fi]);
 for(const m of s.enemies.filter(a=>a.guardianAdd)){A(near(m,s.player)>=24);A(C.walkable(s,m));A(m.next>s.t+2);}
 const gates=s.geo.halls.filter(k=>k.a===r.id||k.b===r.id);A(gates.every(k=>!C.open(s,k)));
 const start={x:s.player.x,y:s.player.y};C.move(s,s.player,r.w*2,0);A(Math.abs(s.player.x-r.x)<=r.w/2-3+.0001);Object.assign(s.player,start);
 e.hp=e.max*.69;C.guardianAdvancePhase(s,e);A.equal(e.phase,1);A.equal(s.enc[r.id].remaining,4);
 e.hp=e.max*.34;C.guardianAdvancePhase(s,e);A.equal(e.phase,2);A.equal(s.enc[r.id].remaining,5);
 e.hp=e.max*.8;C.guardianAdvancePhase(s,e);A.equal(e.phase,2);A.equal(s.enc[r.id].remaining,5);
 e.hp=e.max*.34;C.guardianAdvancePhase(s,e);A.equal(s.enc[r.id].remaining,5);
 C.guardianStart(s,e,2);C.damage(s,e,1e6);A.equal(e.guardianCast,null);A.equal(s.enc[r.id].remaining,4);A(gates.every(k=>!C.open(s,k)));
 for(const m of s.enemies.filter(a=>a.guardianAdd&&a.hp>0))C.damage(s,m,1e6);
 A.equal(s.enc[r.id].remaining,0);A(gates.every(k=>C.open(s,k)));
 const n=setup(f,'as',false);for(let phase=0;phase<3;phase++){
  n.e.phase=phase;for(let i=0;i<3;i++){
   const a=C.guardianPlan(n.s,n.e,i);A.equal(a.name,C.GUARDIANS[f].attacks[i]);A(a.shapes.length>0);A(a.first>=n.s.t+.95);A(a.shapes.every(h=>h.fire>=a.first&&h.until>h.fire&&h.damage>0));
   for(const h of a.shapes){const q=h.kind==='circle'?h:{x:h.x+h.v.x*Math.min(h.length||h.radius,5),y:h.y+h.v.y*Math.min(h.length||h.radius,5)};A(C.guardianContains(h,q));A(!C.guardianContains(h,{x:r.x+2*r.w,y:r.y+2*r.h}));A(points(r).some(p=>!C.guardianContains(h,p)),'each hazard has safe ground');}
   // At each simultaneous impact, at least one interior safe position.
   for(const t of new Set(a.shapes.map(h=>h.fire)))A(points(r).some(p=>a.shapes.filter(h=>h.fire===t).every(h=>!C.guardianContains(h,p))),'simultaneous impacts have counterplay');
   if(phase===2)patterns++;
  }
 }
 // Actual automatic rotation: first two attacks in phase I, third attack upon reaching phase II.
 const auto=setup(f,'as',false);auto.e.next=0;C.guardianTick(auto.s,auto.e,.02);A.equal(auto.e.visualAttack,0);
 auto.s.t=auto.e.guardianCast.end+.1;C.guardianTick(auto.s,auto.e,2);auto.e.dash=null;C.guardianTick(auto.s,auto.e,.1);
 auto.s.t=auto.e.next+.1;C.guardianTick(auto.s,auto.e,.02);A.equal(auto.e.visualAttack,1);
 auto.e.guardianCast=null;auto.e.wind=null;auto.e.dash=null;auto.e.hp=auto.e.max*.69;C.guardianAdvancePhase(auto.s,auto.e);auto.s.t=auto.e.next+.01;C.guardianTick(auto.s,auto.e,.02);A.equal(auto.e.visualAttack,2);
 for(const arc of arcs)for(let i=0;i<3;i++){
  const {s,e,r}=setup(f,arc,false);e.hp=e.max*.34;e.phase=2;
  const a=C.guardianStart(s,e,i);A.equal(C.actorPose(e,s.t),3+i*3);
  // Move to a safe point for every impact, including the entire charge lane. Use the actual tick loop.
  let t0=s.t;
  for(let step=0;step<Math.ceil((a.end-t0+1.5)*50);step++){
   if(!e.guardianCast&&!e.dash)break;
   const imminent=a.shapes.filter(h=>!h.fired&&h.fire<=s.t+.025||h.charge&&h.fired&&s.t<h.until);
   const safe=points(r).filter(p=>imminent.every(h=>!C.guardianContains(h,p)&&(!h.charge||near(p,h)>h.half+10))).sort((x,y)=>near(x,s.player)-near(y,s.player))[0];
   if(safe)Object.assign(s.player,safe);
   const old=s.player.hp;C.tick(s,.02);A(s.player.hp>=old-1e-6,'avoidable attack '+f+' '+arc+' '+i+' '+s.t);
  }
  A(!e.guardianCast&&!e.dash);arcChecks++;
 }
}
// Normal movement at the actual game speed (no dodge/guard or teleport) can
// escape each pattern from a typical nearby starting position. A four-unit
// buffer avoids numerical edge cases between a continuous move and the grid.
for(const f of floors)for(let i=0;i<3;i++){
 const {s,e,r}=setup(f,'as',false);Object.assign(s.player,{x:r.x,y:r.y+24});Object.assign(e,{x:r.x,y:r.y-10,phase:2,hp:e.max*.32});
 const a=C.guardianStart(s,e,i),p=s.player,safe=[];
 for(let x=r.x-r.w/2+7;x<r.x+r.w/2-7;x+=3)for(let y=r.y-r.h/2+7;y<r.y+r.h/2-7;y+=3)if(a.shapes.every(h=>[[-4,0],[4,0],[0,-4],[0,4],[0,0]].every(([dx,dy])=>!C.guardianContains(h,{x:x+dx,y:y+dy}))))safe.push({x,y});
 const dest=safe.sort((x,y)=>near(x,p)-near(y,p))[0];A(dest);const hp=p.hp;
 while(s.t<a.end){const dx=dest.x-p.x,dy=dest.y-p.y,d=Math.hypot(dx,dy);C.tick(s,.02,d>1?{x:dx/d,y:dy/d}:{x:0,y:0});}
 A.equal(p.hp,hp,'normal speed evade '+f+' '+i);
}
console.log('PASS normal movement escape for all eighteen patterns from a representative position');
// Guard charge uses the planned guard (or the Castellan when none remain).
{const {s,e}=setup(10,'as',true),a=C.guardianStart(s,e,2),h=a.shapes.find(q=>q.charge);A(h.actor.guardianAdd&&h.actor.role==='guard');A(h.actor.wind.guardian);const pos={x:h.actor.x,y:h.actor.y};s.t=h.fire;C.guardianTick(s,e,.01);A(h.actor.dash&&near(h.actor,pos)<.001);const dead=setup(10,'as',true),plan=C.guardianStart(dead.s,dead.e,2),q=plan.shapes.find(q=>q.charge);C.damage(dead.s,q.actor,1e6);dead.s.t=q.fire;C.guardianTick(dead.s,dead.e,.01);A(!q.actor.dash);}
{const {s,e,r}=setup(15,'as',true);C.damage(s,e,e.max*.31);A(e.phase>=1);A(s.enc[r.id].remaining>=4);const before=s.t;s.modal='stairs';C.tick(s,100);A.equal(s.t,before);s.modal=null;}
// A direct hit really hurts, occurs once, dodge/guard mitigation work. Enemy wind is not cosmetic.
for(const f of floors){
 const {s,e}=setup(f,'as',false);const a=C.guardianStart(s,e,0),h=a.shapes[0];Object.assign(s.player,h.kind==='circle'?h:{x:h.x+h.v.x*12,y:h.y+h.v.y*12});
 const hp=s.player.hp;s.t=h.fire-.01;C.guardianTick(s,e,.01);A.equal(s.player.hp,hp);s.t=h.fire;C.guardianTick(s,e,.01);A(s.player.hp<hp);
 const after=s.player.hp;C.guardianTick(s,e,.01);A.equal(s.player.hp,after);A.equal(C.actorPose(e,s.t),4);
}
// A successful stun before impact cancels the windup; a dead guardian cannot leave pending damage.
{const {s,e}=setup(5,'fa',false);C.guardianStart(s,e,0);e.stunnedUntil=s.t+1;C.guardianTick(s,e,.01);A(!e.guardianCast&&!e.wind);A(e.next>=e.stunnedUntil);}
{const {s,e}=setup(5,'as',false);const a=C.guardianStart(s,e,1);s.t=a.first;C.guardianTick(s,e,.01);A(e.dash);const start={x:e.x,y:e.y};C.guardianTick(s,e,.05);A(near(e,start)>0&&near(e,start)<6);C.damage(s,e,1e6);A(!e.dash&&!e.guardianCast);}
console.log('PASS '+patterns+' unique guardian attacks, three-phase rotation, bounded minions, lock/unlock, hit/evade/interrupt and '+arcChecks+' attack/Arcana safe-play cases');
// Exercise real draw branches with atlas-backed canvas doubles across portrait, landscape and desktop.
const code=fs.readFileSync(path.join(__dirname,'../Companion Files/content-bastion.js'),'utf8').replace('g.MIDIR_BASTION={','g.drawTest=draw;g.MIDIR_BASTION={');
class Image{constructor(){this.complete=true;this.naturalWidth=2048;}}
const sandbox={Image,console};vm.createContext(sandbox);vm.runInContext(code,sandbox);const D=sandbox.MIDIR_BASTION_CORE;let calls=0;
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),drawImage:()=>calls++},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
for(const f of floors){const s=D.makeRun(f,'as'),r=s.f.rooms.find(q=>q.boss);Object.assign(s.player,{x:r.x,y:r.y});s.room=r.id;D.entered(s,r);const e=s.enemies.find(a=>a.guardianStarted);e.phase=2;
 for(let i=0;i<3;i++){D.guardianStart(s,e,i);for(const [w,h] of [[390,650],[850,390],[1000,680]]){const c={getBoundingClientRect:()=>({width:w,height:h})};sandbox.drawTest(ctx,c,s);A(c.width>0);}}
}A(calls>0);console.log('PASS 54 guardian artwork/telegraph draw paths across three viewport shapes');
