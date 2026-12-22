// Deterministic animation-clock regression; no physical-device FPS claim.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let src=fs.readFileSync(__dirname+'/../Companion Files/vertrag-survival.js','utf8');
assert(src.endsWith('})();\n'));
src=src.slice(0,-6)+`let testDraws=0,testHud=0;draw=()=>testDraws++;drawUI=()=>testHud++;window.__vt={init,update,frame,getRun:()=>run,counts:()=>({draw:testDraws,hud:testHud}),held,data};\n})();`;
let now=0;const nodes={'vt-root':{innerHTML:''},'vt-canvas':{focus(){}}};const context={window:{addEventListener(){}},document:{hidden:false,getElementById:id=>nodes[id]||null,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>now},navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},Image:function(){},console};
vm.createContext(context);vm.runInContext(src,context);const t=context.window.__vt;
t.init('endless');const r=t.getRun();Object.assign(r.player,r.startZone);t.update(0);r.stompTimer=r.attackTimer=1e6;r.hp=r.maxHP=1e9;r.boss.mode='chargeWindup';r.boss.until=1e6;
const tick=ms=>{now+=ms;t.frame(now);};
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
tick(100);near(r.elapsed,.1); // old cap silently discarded half this time
const before=r.elapsed;tick(1000);near(r.elapsed-before,.15); // bounded after a major stall
const old=t.counts();for(let i=0;i<60;i++)tick(1000/60);const counts=t.counts();assert.equal(counts.draw-old.draw,60);assert(counts.hud-old.hud<=10&&counts.hud-old.hud>=8,JSON.stringify(counts));near(r.elapsed,1.25);
r.paused=true;const paused=r.elapsed,draws=t.counts().draw;tick(100);tick(100);near(r.elapsed,paused);assert.equal(t.counts().draw,draws);
r.paused=false;context.document.hidden=true;tick(3000);near(r.elapsed,paused);context.document.hidden=false;tick(20);near(r.elapsed,paused+.02);
console.log('PASS slow-frame catch-up, long-gap bound, independent 10 Hz HUD and full-rate canvas, pause and hidden-tab freeze');
