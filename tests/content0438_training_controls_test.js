'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.join(__dirname,'../Companion Files');const src=n=>fs.readFileSync(path.join(base,n),'utf8');
require('../Companion Files/content-movement.js');require('../Companion Files/content-ddr.js');require('../Companion Files/content-rush.js');
const D=global.MIDIR_CONTENT_DDR,R=global.MIDIR_CONTENT_RUSH;
A.equal(D.config().width,35.5);A.equal(D.config({widthRevision:2,width:47.5}).width,35.5);
A.equal(D.config({widthRevision:3,width:99}).width,37);A.equal(D.config({widthRevision:3,width:0}).width,34);
let seed=817;const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
for(let n=1;n<=8;n++)for(const layout of ['clear','compact','standard','auto'])for(let i=0;i<5;i++){
 const r=D.makeRun({party:n,layout},rng,true),initial=r.hp;
 A(r.awaitingStart);A(Math.hypot(r.player.x-r.startZone.x,r.player.y-r.startZone.y)>r.startZone.radius,'must not spawn inside start marker');
 const l=D.newLine(r);A(l.width/(2*D.T.rockRadius)>1/3&&l.width/(2*D.T.rockRadius)<3/8);r.lines=[];
 for(let j=0;j<120;j++)D.step(r);A(r.awaitingStart);A.equal(r.elapsed,0);A.equal(r.hp,initial);A(!D.useSkill(r,'anchor'));A(!D.ready(r));
 r.player.goal=r.startZone;for(let j=0;j<600&&r.awaitingStart;j++)D.step(r);A(!r.awaitingStart,'zone reachable');A.equal(r.elapsed,0);D.step(r);A(r.elapsed>0);
}
let s=R.makeRun({party:4});R.step(s,3);A.equal(s.elapsed,0);A.equal(s.hp,100);A.equal(s.stage,'waiting');Object.assign(s.player,{x:0,y:0});R.step(s,.1);A.equal(s.stage,'prep');
const c=src('as-chicken-invaders.js'),snippet=c.slice(c.indexOf('const GWALL_HAMMER='),c.indexOf('function updateGwallgof(dt)'));
const ctx=vm.createContext({harmFactor:()=>1,note:''});vm.runInContext(snippet+';globalThis.hammer=gwallHammer;globalThis.params=GWALL_HAMMER;',ctx);
const H=ctx.hammer,P=ctx.params;
function setup(){return [{t:0,cycleDamaged:false,wraithRoarStacks:[]},{x:300,y:300},{x:300,y:350,hp:10,inv:0}]}
let [w,e,h]=setup();A(H(w,e,h,.01));A.equal(e.gwallState,'windup');w.t=P.tell-.01;H(w,e,h,.01);A.equal(h.hp,10);A.equal(e.y,300);
w.t=P.tell;H(w,e,h,.01);A.equal(h.hp,9);A.equal(e.gwallState,'swing');w.t+=.1;H(w,e,h,.1);A.equal(h.hp,9);
w.t+=P.swing;H(w,e,h,.1);A.equal(e.gwallState,'retreat');for(let j=0;j<100&&e.gwallState==='retreat';j++){w.t+=.05;H(w,e,h,.05)}A.equal(e.y,P.top);A.equal(e.gwallState,'chase');A(!H(w,e,h,.01));
[w,e,h]=setup();H(w,e,h,.01);h.y=250;w.t=P.tell;H(w,e,h,.01);A.equal(h.hp,10);A.equal(e.gwallState,'swing');
[w,e,h]=setup();H(w,e,h,.01);h.inv=.1;w.t=P.tell;H(w,e,h,.01);A.equal(h.hp,10);A.equal(e.gwallState,'swing');
A(c.includes("AS_DEFAULT_KEYS=['1','2','3','4','5','6','7','8','q']"));A(c.includes("profile.hotbar.map((id,i)=>{const d=skillDef(id)"));
for(const f of ['content-rush.js','content-pizza.js','content-ddr.js','content-gate3.js','vertrag-survival.js']){A(src(f).includes('bri-game-frame'),f);A(src(f).includes('paintStart'),f)}
A(src('content-bastion.js').includes('Under development — playable preview'));
console.log('PASS DDR 35.5% width and 160 safe survey starts, Rush survey clock, Gwallgof locked warnings/hit/miss/immunity/retreat, common controls and WIP label');
