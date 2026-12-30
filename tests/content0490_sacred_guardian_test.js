'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE;
const near=(a,b)=>A(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const step=(s,dt)=>{s.t+=dt;C.combatTick(s,dt)};
const cast=(s,id,a)=>{const k=C.skillsFor(s).find(k=>k.id===id);A(k,id);A(C.castArc(s,id,a),id);if(k.confirm)A(C.commitLoaded(s,a));step(s,k.wind+.001)};
function setup(boons={}){
 const s=C.makeRun(1,'sg',boons),r=s.f.rooms[0];Object.assign(s.player,{x:r.x,y:r.y});
 const es=require('./bastion-combat-fixture')(C,s,5);
 const place=(i,x,y)=>Object.assign(es[i],{x:r.x+x,y:r.y+y,max:1000,hp:1000,role:'melee'});
 place(0,22,0);place(1,0,26);place(2,-15,0);place(3,34,0);place(4,40,0);
 return {s,es,r};
}
{
 const {s,es,r}=setup();
 A.deepEqual(C.skillOrder(s).slice(0,14),['zeal','rend','judgment','retribution','windmill','impact',null,'bash','advance','provoke',null,null,'pledge','oath']);
 A.equal(C.skillsFor(s).find(k=>k.id==='rend').range,C.skillsFor(s).find(k=>k.id==='bash').range);
 A(C.castArc(s,'rend',{x:r.x+30,y:r.y}));
 A.equal(C.lose(s,99),false);near(s.player.hp,100);A(s.r.rendParried);
 A(C.lose(s,50,true));near(s.player.hp,90);
 step(s,.281);A(s.r.cd.rend<=s.t);
 for(const i of [0,1,3])A(es[i].hp<1000,`missed front ${i}`);near(es[2].hp,1000);near(es[4].hp,1000);
 A(s.effects.some(f=>f.fan?.arc===Math.PI/2&&f.fan.r===35));
 step(s,1);C.lose(s,12);near(s.player.hp,78);
}
{
 const {s,es}=setup();cast(s,'oath');let v=s.r.virtue;
 A(C.smartCast(s,'rend',{x:-1,y:0}));C.lose(s,10);near(s.r.virtue,v+14);C.lose(s,10);near(s.r.virtue,v+14);step(s,.281);A(es[2].hp<1000);near(es[0].hp,1000);A(s.r.cd.rend<=s.t);
}
{
 let {s,es}=setup({guardianGrace:true});s.player.hp=40;cast(s,'judgment');near(s.player.hp,43);
 A(es[0].hp<1000&&es[1].hp<1000);near(es[4].hp,1000);
 A(s.effects.some(e=>e.sgWave==='minor'&&e.radius===36));
 s.r.virtue=100;cast(s,'retribution');near(s.player.hp,45.85);A(es[4].hp<1000);
 A(s.effects.some(e=>e.sgWave==='major'&&e.radius===50));A(C.replayHitbox('sg','Divine Retribution').radius>C.replayHitbox('sg','Deliver Judgment').radius);
 cast(s,'windmill');near(s.player.hp,48.5575);A(es[0].x>s.player.x+22);
 const pool=C.skillUpgradePool(s).map(k=>k.id);for(const t of ['damage','crit','radius','cd'])A(pool.includes('skill:windmill:'+t));
 const hp=s.player.hp;cast(s,'pledge');step(s,3);near(s.player.hp,hp);A(s.r.pledgeEnabled);A(s.r.pledgeUntil>s.t);
 const cd=s.r.cd.pledge;cast(s,'pledge');A(!s.r.pledgeEnabled);near(s.r.pledgeUntil,0);near(s.r.cd.pledge,cd);near(s.player.hp,hp);
 cast(s,'pledge');A(s.r.pledgeEnabled);A(!s.r.pledgeUntil);s.t=cd;C.combatTick(s,0);A(s.r.pledgeUntil>s.t);A(s.r.cd.pledge>s.t);
 const c=C.captureCarry(s);const next=C.makeRun(2,'sg',s.boons,false,c);A(next.r.pledgeEnabled);A(next.boons.guardianGrace);near(next.player.hp,hp);
 const legacy={...c,values:{...c.values}};delete legacy.values.pledgeEnabled;A(C.makeRun(2,'sg',s.boons,false,legacy).r.pledgeEnabled);
}
{
 for(const f of [1,5,30]){let s=C.makeRun(f,'sg');s.pending=true;C.rollGuardianRelics(s,()=>0);A(C.rewardOffers(s,()=>0).some(b=>b.id==='guardianGrace'));A(C.selectReward(s,'guardianGrace'));A(C.confirmReward(s));A(C.boonInventory(s).some(b=>b.id==='guardianGrace'&&!b.tradeable));A(!C.rollGuardianRelics(s,()=>0).includes('guardianGrace'));}
 const other=C.makeRun(5,'ek',{guardianGrace:true});A(!other.boons.guardianGrace);A(!C.rollGuardianRelics(other,()=>0).includes('guardianGrace'));
 const {s,es}=setup({guardianGrace:true});s.player.hp=50;cast(s,'provoke',es[0]);near(s.player.hp,52.5);cast(s,'advance',es[0]);near(s.player.hp,54.875);
 const hp=s.player.hp;A(C.castArc(s,'rend',es[0]));C.cancelCast(s);step(s,.5);near(s.player.hp,hp);
}
{
 // Real guardian telegraphs and dash paths must propagate the special-hit flag.
 for(const index of [0,1]){
  const s=C.makeRun(5,'sg'),r=s.f.rooms.find(q=>q.boss);Object.assign(s.player,{x:r.x,y:r.y+30,max:1000,hp:1000});s.room=r.id;C.entered(s,r);
  const e=s.enemies.find(a=>a.role==='boss'&&a.room===r.id);Object.assign(e,{x:r.x,y:r.y});const a=C.guardianStart(s,e,index),h=a.shapes[0];s.t=h.fire;s.r.rendUntil=s.t+1;
  if(h.charge){Object.assign(s.player,{x:h.x+h.v.x*6,y:h.y+h.v.y*6});C.guardianTick(s,e,0);C.guardianTick(s,e,.1);}
  else {Object.assign(s.player,{x:h.x+(h.v?.x||0)*5,y:h.y+(h.v?.y||0)*5});C.guardianTick(s,e,0);}
  A(s.player.hp<1000&&s.player.hp>1000-h.damage*.21,'guardian special must land reduced damage');
 }
}
console.log('PASS SG skill order, mouse/smart-aim 180° sweep, normal immunity and guardian special damage, single parry reward, expanded blasts, Windmill and upgrades, unique sustain, toggle/recast, carry migration and cancellation');
const code=fs.readFileSync('Companion Files/content-bastion.js','utf8').replace('g.MIDIR_BASTION={','g.drawTest=draw;g.MIDIR_BASTION={');
const sandbox={console};vm.createContext(sandbox);vm.runInContext(code,sandbox);const D=sandbox.MIDIR_BASTION_CORE;
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const s=D.makeRun(1,'sg');s.r.virtue=100;D.castArc(s,'retribution');s.t=.401;D.combatTick(s,.401);D.castArc(s,'rend',{x:s.player.x+20,y:s.player.y});for(const [w,h] of [[390,650],[850,390],[1000,680]]){const c={getBoundingClientRect:()=>({width:w,height:h})};sandbox.drawTest(ctx,c,s);A(c.width>0);}
console.log('PASS SG shockwave and parry-aim canvas draw paths across three viewport shapes');
