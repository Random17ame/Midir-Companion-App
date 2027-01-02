'use strict';
const a=require('node:assert/strict');
global.localStorage={data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}};
require('../Companion Files/content-bastion.js');const C=MIDIR_BASTION_CORE;
function setup(arc='as',boons={}){
 const s=C.makeRun(5,arc,boons);s.teaserRoom=null;s.merchantRoom=null;
 const r=s.f.rooms.find(x=>x.boss);Object.assign(s.player,{x:r.x,y:r.y+20,max:1000,hp:1000});
 s.room=r.id;s.awaitingIntro=false;C.entered(s,r);const e=s.enemies.find(x=>x.room===r.id&&x.role==='boss');return {s,r,e};
}
function finish(s,e){C.damage(s,e,1e8);a(s.guardianProof.dead);for(const m of s.enemies.filter(x=>x.room===e.room&&x.hp>0))C.damage(s,m,1e8);C.challengeFlush(s);}
function awards(){return C.readProfile().records.challenges;}
let {s,e}=setup();finish(s,e);a(!awards().includes('bastion-read-room'));
({s,e}=setup());C.lose(s,950,true,e);a(s.player.hp>0&&s.player.hp<100);finish(s,e);a(awards().includes('bastion-final-thread'));
({s,e}=setup('as',{mythic:['phoenixFeather']}));C.lose(s,2000,true,e);a.equal(s.player.hp,500);finish(s,e);a(awards().includes('bastion-embers'));
({s,e}=setup('as',{mythic:['glassCrown']}));s.guardianProof.patterns=7;finish(s,e);a(awards().includes('bastion-read-room'));a(awards().includes('bastion-all-or-nothing'));
({s,e}=setup());s.guardianProof.patterns=7;C.damage(s,e,1e8);for(const m of s.enemies.filter(x=>x.room===e.room&&x.hp>0))C.damage(s,m,1e8);C.lose(s,10,true,e);a(!C.challengeGuardianResult(s,s.guardianProof).includes('bastion-read-room'));C.challengeFlush(s);
const f=C.FLOORS[10];a.equal(C.challengeFloor(f,{}).eligible,false);a.equal(C.challengeFloor(f,null).eligible,true);const z=C.makeRun(11,'ek');z.player.hp=z.player.max;a(C.challengeFloorResult(z).includes('bastion-no-safety-net'));z.challenge.potions++;a(!C.challengeFloorResult(z).includes('bastion-no-safety-net'));a.equal(C.BASTION_CHALLENGES.length,19);a.equal(new Set(C.BASTION_CHALLENGES.map(x=>x.id)).size,19);
for(const [arc,id,proof] of [['as','perfect-convergence',{tri:3}],['dd','last-spark',{dd:true}],['ek','elemental-symphony',{ek:['smash','windmill','assault'],evade:true}],['hs','sanctuary-holds',{ward:true,recovered:true}],['sg','perfect-judgment',{retribution:true}],['ev','unstoppable-charge',{pressure:true}],['ag','crossfire',{crossfire:true}],['fa','fourfold-reaction',{four:true}],['mp','show-goes-on',{mp:['actone','actfour','actsix']}],['bb','final-counter',{combo:true}]]){
 const {s}=setup(arc);const q=s.guardianProof;Object.assign(q,proof,{dead:true});a(C.challengeGuardianResult(s,q).includes('bastion-'+id));q.dead=false;a(!C.challengeGuardianResult(s,q).includes('bastion-'+id));
}
console.log('PASS guardian completion, damage, Phoenix, no-hit, fresh floor proof and all ten class award predicates');
