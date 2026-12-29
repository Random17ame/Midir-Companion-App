'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');require('../Companion Files/content-movement.js');require('../Companion Files/content-bastion.js');const M=global.MIDIR_CONTENT_MOVEMENT,C=global.MIDIR_BASTION_CORE;
const handlers={},taps=[],rotations=[],captures=[],canvas={addEventListener:(n,f)=>(handlers[n]??=[]).push(f),removeEventListener(){},setPointerCapture:id=>captures.push(id)};
M.bindTouchArena(canvas,(e,n)=>taps.push([e.clientX,n]),d=>rotations.push(d));let time=0;
function send(type,x,y,id=1,pointerType='touch'){time+=100;for(const f of handlers[type]||[])f({type,pointerType,pointerId:id,clientX:x,clientY:y,timeStamp:time,button:0,preventDefault(){}})}
send('pointerdown',20,50);send('pointermove',23,50);send('pointerup',23,50);A.equal(taps.length,1);A.equal(taps[0][1],.2);
send('pointerdown',20,50);send('pointermove',45,50);send('pointerup',45,50);A.equal(taps.length,1);A(rotations[0]>0);
send('pointerdown',20,50);send('pointerdown',40,50,2);send('pointermove',50,50);send('pointerup',50,50);send('pointerup',40,50,2);A.equal(taps.length,1);A.equal(rotations.length,1);
send('pointerdown',10,50);send('pointercancel',10,50);send('pointerup',10,50);A.equal(taps.length,1);send('pointerdown',10,50,1,'mouse');send('pointerup',10,50,1,'mouse');A.equal(taps.length,1);
function setup(arc){let s=C.makeRun(1,arc),[a,b]=require("./bastion-combat-fixture")(C,s);Object.assign(s.player,{x:0,y:150});Object.assign(a,{x:12,y:150,hp:10000,max:10000});Object.assign(b,{x:30,y:150,hp:10000,max:10000});return [s,a,b]}
let [s,a,b]=setup('fa');A.equal(C.smartAimPoint(s,C.skillsFor(s).find(k=>k.id==='watercannon')).x,12);A(C.smartCast(s,'watercannon'));s.t+=.25;C.combatTick(s,.25);A(a.hp<10000);
[s,a,b]=setup('mp');A(C.smartCast(s,'actseven',null,1));A(C.mpActive(s)[0].chargeRun.damage>=40);A(!s.r.loaded);
[s,a,b]=setup('bb');A(C.smartCast(s,'routefocus',{x:1,y:0},.6));A(s.r.travel);A(s.player.x===0);
[s,a,b]=setup('hs');a.hp=b.hp=0;A(C.smartCast(s,'echo'));A(s.r.cast.c.q.x===s.player.x);
const sb={console,matchMedia:()=>({matches:true}),localStorage:{getItem:()=>JSON.stringify({smartAim:false}),setItem(){}}};vm.createContext(sb);const src=fs.readFileSync(__dirname+'/../Companion Files/content-bastion.js','utf8');vm.runInContext(src.replace('g.MIDIR_BASTION={','g.drawTest=draw;g.MIDIR_BASTION={'),sb);A.equal(sb.MIDIR_BASTION_CORE.readProfile().smartAim,false);A(sb.MIDIR_BASTION_CORE.mobileRender());let canvas2={width:0,height:0,getBoundingClientRect:()=>({width:390,height:500})};sb.devicePixelRatio=3;const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});sb.drawTest(ctx,canvas2,sb.MIDIR_BASTION_CORE.makeRun(1,'fa'));A.equal(canvas2.width,488);A.equal(canvas2.height,625);
for(const name of ['content-pizza','content-rush','content-ddr','content-gate3','vertrag-survival'])A(fs.readFileSync(__dirname+'/../Companion Files/'+name+'.js','utf8').includes('bindTouchArena'));
const css=fs.readFileSync(__dirname+'/../Companion Files/styles.css','utf8'),bri=fs.readFileSync(__dirname+'/../Companion Files/vertrag-survival.css','utf8');A(css.includes('#bastion-root:has(.bast-stage){position:fixed'));A(bri.includes('.pizza-shell:has(.bri-game-frame),.vt-mobile-shell:has(.bri-game-frame){position:fixed'));A(src.includes('id="ba-smart-aim"'));A(!src.includes('data-move="w"'));
console.log('PASS touch tap/drag, pointer isolation, cancel, smart targeting and charge, preserved preference, mobile canvas cap and console CSS bindings');
