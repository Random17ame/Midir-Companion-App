'use strict';
const A=require('node:assert/strict');require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE;
const at=(s,id,aim)=>{let skill=C.skillsFor(s).find(k=>k.id===id);A(skill,id);A(C.castArc(s,id,aim),id);if(skill.confirm)A(C.commitLoaded(s,aim),id+' confirm');s.t+=skill.wind+.01;C.combatTick(s,skill.wind+.01);return s};
const room=(arc)=>{let s=C.makeRun(1,arc);C.entered(s,s.f.rooms[0]);let e=require("./bastion-combat-fixture")(C,s)[0];e.hp=e.max=1000;e.x=s.player.x+14;e.y=s.player.y;return [s,e]};
let [s,e]=room('as');let hp=e.hp;at(s,'arrow',e);A(e.hp<hp);A(!C.castArc(s,'arrow',e));at(s,'ember',e);A.equal(s.r.fire,1);s.t+=.8;C.combatTick(s,.8);A(e.hp<hp-17);A(!C.castArc(s,'triple',e));at(s,'refill');A.equal(s.r.fire,3);at(s,'triple',e);A.equal(s.r.fire,0);A.equal(s.r.water,0);A.equal(s.r.events.length,2);at(s,'cycle');A.equal(s.r.element,2);
[s,e]=room('as');A(C.castArc(s,'tide',e));s.t+=.45;A(C.castArc(s,'tide',e));A.equal(s.r.cast,null);A.equal(s.r.water,1);
[s,e]=room('as');for(let a of s.enemies.filter(x=>x.room===1))C.damage(s,a,2000);let r=s.f.rooms[0];Object.assign(s.player,C.puzzleSpot(r));at(s,'gale',C.puzzleSpot(r));A(s.solved.has(1));
[s,e]=room('as');A(C.castArc(s,'ember',e));C.cancelCast(s);s.t+=1;C.combatTick(s,1);A.equal(s.r.fire,0);
console.log('PASS expanded Sharpshooter: targeting, cooldown, delayed damage, resource gating, charged release, puzzle skill and cancellation');
if(C.ADVANCED.ek){
 [s,e]=room('ek');at(s,'bash',e);A.equal(s.r.stacks,1);let before=s.player.x;at(s,'steel',{x:s.player.x+35,y:s.player.y});A(s.player.x>before);A.equal(s.r.stacks,1);let cd=s.r.cd.steel;at(s,'steel',{x:s.player.x+10,y:s.player.y});A.equal(s.r.stacks,0);A.equal(s.r.cd.steel,cd);
 [s,e]=room('ek');at(s,'windmill');A(e.freeze>s.t);let hp=e.hp;at(s,'smash',e);A(e.hp<hp-40);A(e.freeze>s.t);[s,e]=room('ek');A(C.castArc(s,'guard'));A(s.r.parry>s.t);s.jumpUntil=0;s.player.hp=100;e.wind={x:s.player.x,y:s.player.y,radius:15,end:s.t+.1,damage:20};C.tick(s,.15);A(s.player.hp>=96);A.equal(s.r.parryHits,1);A.equal(s.r.stacks,0);A(C.castArc(s,'guard'));A.equal(s.r.parry,0);
 console.log('PASS Knight: stacks, dash collision, freeze/smash and timed guard');
}
if(C.ADVANCED.dd){
 [s,e]=room('dd');at(s,'empower');at(s,'thunder',e);A.equal(s.r.dorcha,3);A.equal(s.r.residual,1);A.equal(s.r.mana,92);let hp=e.hp;s.t+=1;C.combatTick(s,1);A(e.hp<hp);
 at(s,'render');A.equal(s.r.dorcha,8);at(s,'recover');A.equal(s.r.dorcha,7);A(s.r.focus>s.t);s.r.residual=8;at(s,'surge',e);A.equal(s.r.residual,0);A(!C.castArc(s,'surge',e));
 [s,e]=room('dd');at(s,'hex',e);A(e.hex>s.t);at(s,'thunder',e);A(s.r.dorcha>4);s.r.mana=0;A(!C.castArc(s,'thunder',e));
 console.log('PASS Diviner: mana conversion, empowerment, residual gating, hex recovery and pulse scheduling');
}
if(C.ADVANCED.ag){
 [s,e]=room('ag');A(!C.castArc(s,'crest'));at(s,'cannon',e);A.equal(s.r.energy,100);at(s,'crest');A.equal(s.r.energy,0);at(s,'slide',{x:s.player.x+10,y:s.player.y});A.equal(s.r.energy,50);
 [s,e]=room('ag');A(C.castArc(s,'barrage',e));s.t+=.8;C.combatTick(s,.8);A(C.castArc(s,'barrage',e));A(s.r.energy>60&&s.r.energy<300);at(s,'scope',e);A(s.r.scopeVolley);let energy=s.r.energy;s.t+=.4;C.combatTick(s,.4);A.equal(s.r.energy,energy-100);
 [s,e]=room('ag');at(s,'cannon',e);at(s,'tracer',e);A(e.tracer>s.t);A(C.castArc(s,'scope',e));A(C.commitLoaded(s,e));A.equal(s.r.cast.end-s.r.cast.start,1);
 console.log('PASS Gunner: continuous barrages, cartridge accumulation/spend, crest recovery, scoped follow-up and tracer');
}
if(C.ADVANCED.hs){
 [s,e]=room('hs');let hp=e.hp;at(s,'echo',s.player);A.equal(s.r.ward,20);A(e.hp<hp);hp=e.hp;at(s,'litany',e);s.t+=1;C.combatTick(s,1);A(e.hp<hp);s.player.hp=10;at(s,'hand',s.player);A.equal(s.player.hp,70);A.equal(s.r.ward,60);at(s,'blessing');A(C.blessed(s));
 [s,e]=room('hs');s.player.hp=20;at(s,'echo',s.player);A.equal(s.player.hp,40);A.equal(s.r.ward,20);at(s,'pall');A(e.pallUntil>s.t);A(!C.skillsFor(s).some(k=>['march','melody','encore'].includes(k.id)));
 console.log('PASS Saint: targeted healing and overshields, primary Litany, Protection immunity, room vulnerability, passive music');
}

for(const [a, names] of Object.entries({as:['Magnum Shot','Ignis Plume','Aqua Volley','Terra Scourge','Ventus Howl','Tri-Assault','Hermetic Harmony','Golden Time','Urgent Shot'],ek:['Bash','Instill Elements','Dauntless Defense','Dynavolt Smash','Shattering Windmill','Blazing Assault Slash','Flashing Steel','Rage Impact'],dd:['Thunder','Thunderblight','Shadow Flare','Hexshroud','Render Dorcha','Render Mana','Seething Mana','Polar Vortex','Twilight Surge'],ag:['Flash Launcher','Bullet Barrage','Calamity Cannon',"Gunner's Crest",'Tracer Pod','Detonation Field','Fatal Scope','Grapple Shot','Bullet Slide','Heavy Artillery','Bullet Storm','Shooting Rush','Reload','Way of the Gun'],hs:['Resonant Litany','Echoes of Salvation','Hands of Restoration','Blessing of Protection','Pall of Ruination','Pulse of Purification','Voice of Vitality']})){
 A.deepEqual(C.ADVANCED[a].skills.map(k=>k.name).sort(),names.sort(),a);
}
console.log('PASS familiar skill identities for all five expanded kits');
