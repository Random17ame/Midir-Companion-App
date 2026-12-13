'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../Companion Files/vertrag-survival.js','utf8');
const context={window:{addEventListener(){}},document:{getElementById:()=>null,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},Image:function(){},console};
vm.createContext(context);vm.runInContext(src,context);
const A=context.window.MIDIR_VERTRAG_ARENA;
const x=A.ARENA.x,y=A.ARENA.y;
for(const attack of ['chargeWindup','teleportWindup']){
 const r={elapsed:0,boss:{x,y,mode:'chase',moving:true,until:0,sequence:0},player:{x:x+70,y:y+30}};
 const b=r.boss;
 for(let i=0;i<100;i++){r.elapsed+=.05;r.player.y=y+Math.sin(i)*70;A.moveBoss(.05,r);assert.equal(b.x,x);assert.equal(b.y,y);assert.equal(b.moving,false);}
 A.startAttack(r);b.mode=attack;b.until=r.elapsed+.8;const target={...b.target};r.player.x=x-70;
 r.elapsed+=.4;A.moveBoss(.4,r);assert.equal(b.x,x);assert.equal(b.y,y);
 r.elapsed=b.until+.001;A.moveBoss(.401,r);
 if(attack==='chargeWindup'){assert.equal(b.mode,'chargeMove');r.elapsed=b.until+.001;A.moveBoss(.5,r);assert.equal(b.mode,'uppercut');}
 else assert.equal(b.mode,'teleportFirst');
 assert(Math.abs(b.x-target.x)<.01);assert(Math.abs(b.y-target.y)<.01);
 for(let i=0;i<100;i++){r.elapsed+=.05;A.moveBoss(.05,r);assert(Math.abs(b.x-target.x)<.01);assert(Math.abs(b.y-target.y)<.01);}
 assert.equal(b.mode,'chase');assert.equal(b.moving,false);
}
console.log('PASS Vertrag stationary between attacks, charge and teleport use locked target, no drift during windup/recovery');
