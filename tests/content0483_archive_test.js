'use strict';
const A=require('node:assert/strict');
require('../Companion Files/content-bastion.js');
const C=global.MIDIR_BASTION_CORE,B=global.MIDIR_BASTION;
const old=B.exportState(),settle=(s,seconds)=>{for(let t=0;t<seconds&&!s.pending;t+=.05){s.t+=.05;C.combatTick(s,.05);}};
let solved=0;
for(const f of C.FLOORS)for(const room of f.rooms.filter(r=>r.puzzle?.kind==='secret'))for(const arcana of Object.keys(C.KITS)){
 const s=C.makeRun(f.floor,arcana);
 // A secured room is the normal starting condition for a secret mechanism.
 for(const e of s.enemies)e.hp=0;
 s.enc[room.id].remaining=0;s.visited.add(room.id);s.room=room.id;
 Object.assign(s.player,C.secretNode(s,room).point);
 A.equal(C.attemptPuzzle(s,room),false);A.equal(C.attemptPuzzle(s,room,'skill'),false);
 A(!s.solved.has(room.id),'interaction cannot bypass the required skill');
 for(let step=0;step<2;step++){
  const n=C.secretNode(s,room),k=C.allSkills(s).find(k=>k.id===n.id);
  A(k,f.floor+' '+arcana+' '+n.id);let q=n.point;
  // Use the same aim, cast, resource and travel paths as gameplay.
  let start=n.mode==='self'?q:{x:q.x+(q.x>room.x?-24:24),y:q.y};
  if(n.id==='focusfist')start={x:q.x+(q.x>room.x?-40:40),y:q.y};
  if(n.mode==='reverse')start={x:q.x+(q.x>room.x?-30:30),y:q.y};
  Object.assign(s.player,start);
  A(C.walkable(s,start),f.floor+' '+arcana+' start');
  let aim=n.mode==='reverse'?{x:2*start.x-q.x,y:2*start.y-q.y}:q;
  const smart=C.smartAimPoint(s,k);
  if(n.mode!=='self')A(Math.hypot(smart.x-aim.x,smart.y-aim.y)<.01,'smart aim on active rune '+n.id);
  A(C.castArc(s,n.id,aim),f.floor+' '+arcana+' cast '+n.id);
  if(s.r.loaded)A(C.commitLoaded(s,aim),'commit '+n.id);
  settle(s,4.5);
  A.equal(s.puzzle[room.id].step,step+1,f.floor+' '+arcana+' '+room.id+' '+n.id);
 }
 A(s.solved.has(room.id)&&s.pending);
 const options=C.rewardOffers(s);A.equal(options.length,3);A(options.some(o=>s.rewardFocus.includes(o.id.split(':')[1])||s.relicUniversal?.includes(o.id))||options.every(o=>['autoReload','fateweaver','goldenWool','guardianGrace','comboReset','lifelink'].includes(o.id)),'focused skill reward unless all slots contain rare relics');
 A(C.selectReward(s,options[0].id));A(C.confirmReward(s));A(!s.pending);
 solved++;
}
A.equal(solved,2300);
// Wrong directions, insufficient charge, missing resources and interruption do not unlock a rune.
function secured(a,wanted){const s=C.makeRun(1,a),r=s.f.rooms.find(r=>r.puzzle?.kind==='secret'&&C.secretNode(s,r).id===wanted);for(const e of s.enemies)e.hp=0;s.enc[r.id].remaining=0;s.visited.add(r.id);s.room=r.id;const q=C.secretNode(s,r).point;Object.assign(s.player,{x:q.x-24,y:q.y});return [s,r,q];}
{
 const [s,r,q]=secured('as','gale');A(C.castArc(s,'gale',{x:s.player.x-35,y:s.player.y}));if(s.r.loaded)C.commitLoaded(s,{x:s.player.x-35,y:s.player.y});settle(s,2);A.equal(s.puzzle[r.id]?.step||0,0);
}
{
 const [s,r,q]=secured('as','tide');A(C.castArc(s,'tide',q));if(s.r.loaded)C.commitLoaded(s,q);C.cancelCast(s);settle(s,2);A.equal(s.puzzle[r.id]?.step||0,0);
}
{
 const [s,r,q]=secured('as','tide');A(C.castArc(s,'tide',q));s.t+=.25;A(C.castArc(s,'tide',q));settle(s,2);A.equal(s.puzzle[r.id]?.step||0,0);
}
{
 const [s,r,q]=secured('fa','fangs');s.r.fangCharges=0;A(!C.castArc(s,'fangs',q));A.equal(s.puzzle[r.id]?.step||0,0);
}
// Preserve old clear/cache evidence and unlock the continuation.
B.importState({arcana:'fa',checkpoint:10,cleared:10,complete:true,treasures:['1:4'],shop:{marks:99},records:{clears:12}});
let p=B.exportState();A.equal(p.checkpoint,11);A.equal(p.cleared,10);A.equal(p.complete,false);A.equal(p.shop.marks,99);A.deepEqual(p.treasures,['1:4']);
for(const floor of [10,11,15,19,20,21,25,29,30]){const s=C.makeRun(floor,'fa');s.room=s.f.exit;Object.assign(s.player,C.exitSpot(s));for(const r of s.f.rooms){s.enc[r.id].remaining=0;if(r.puzzle&&r.puzzle.kind!=='secret')s.solved.add(r.id);}s.r.water=65;s.player.hp=71;C.interact(s);A(s.winner);p=B.exportState();A.equal(p.cleared,floor);A.equal(p.checkpoint,Math.min(30,floor+1));if(floor<30){const next=C.advanceExpedition(s,false);A.equal(next.f.floor,floor+1);A.equal(next.player.hp,71);A.equal(next.r.water,65);A.equal(p.expedition.floor,floor+1);}else A(p.complete&&p.expedition.history[30].complete);}
B.importState(old);console.log('PASS all 2300 floor/cache/Arcana combinations, real skill targeting/casts, smart aim, focused rewards, 10→11 migration, 30-floor checkpoint and resource carry.');
