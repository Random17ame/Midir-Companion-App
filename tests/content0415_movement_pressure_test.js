'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('../Companion Files/content-movement.js');require('../Companion Files/content-ddr.js');require('../Companion Files/content-pizza.js');
const M=global.MIDIR_CONTENT_MOVEMENT,D=global.MIDIR_CONTENT_DDR,P=global.MIDIR_CONTENT_PIZZA;
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
near(M.BRI_WALK_SCALE,.65*1.10);
for(const c of [{},{marchEnabled:false,march:99},{march:30},{march:99}]){
 const m=M.marchConfig(c),mul=m.marchEnabled?1+m.march/100:1;
 near(M.briWalk(140,c),100.1*mul);near(M.briWalk(150,c),107.25*mul);near(M.selfSpeed({},0,c),mul);near(M.selfSpeed({shadowUntil:10},0,c),2);near(M.selfSpeed({trustUntil:10},0,c),mul+.38);
 for(const mode of ['pizza','rush','ddr']){const h=M.setupWizard(mode,c,[]);assert(h.includes(`data-${mode}-config="marchEnabled"`));assert(h.includes(`data-${mode}-config="march" min="30" max="99"`));assert(h.includes(`value="${m.march}" ${m.marchEnabled?'':'disabled'}`));}
 const r=D.makeRun({party:1,layout:'clear',...c});Object.assign(r.player,{x:0,y:0,goal:{x:1000,y:0}});D.step(r,.5);near(r.player.x,100.1*mul*.5);
}
assert.deepEqual(M.marchConfig({march:-5}),{marchEnabled:true,march:65});assert.equal(M.marchConfig({march:150}).march,99);assert.equal(M.marchConfig({march:10}).march,30);assert.equal(P.makeConfig({march:0}).marchEnabled,false);assert.equal(P.makeConfig({march:0}).march,65);assert.equal(P.makeConfig({}).march,65);assert(P.makeConfig({}).marchEnabled);assert.equal(D.config({marchEnabled:false,march:85}).march,85);
assert.equal(M.ANCHOR.travelSeconds,.4);assert.equal(M.ANCHOR.maxMeters,15.4);
const els={'vt-root':{innerHTML:''},'vt-canvas':{focus(){}},'vt-announcement':{textContent:''}};
const ctx={window:{addEventListener(){}},document:{getElementById:id=>els[id]||null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},Image:function(){},console};vm.createContext(ctx);
let src=fs.readFileSync(__dirname+'/../Companion Files/vertrag-survival.js','utf8');src=src.slice(0,-6)+'window.testVT={init,update,getRun:()=>run,data};\n})();';vm.runInContext(src,ctx);const V=ctx.window.MIDIR_VERTRAG_ARENA;
const r={kind:'endless',elapsed:0,boss:{x:V.ARENA.x,y:V.ARENA.y,mode:'chase',sequence:0},player:{x:V.ARENA.x+40,y:V.ARENA.y+40}};for(let i=0;i<100;i++){r.rng=()=>i/100;V.startAttack(r);assert.equal(r.boss.mode,i<15?'chargeWindup':'teleportWindup');assert.equal(r.attackTimer,1);}
r.rng=()=>.9;for(let i=0;i<10;i++){V.startAttack(r);assert.equal(r.boss.mode,'teleportWindup');}
delete r.kind;r.rng=()=>.3;V.startAttack(r);assert.equal(r.boss.mode,'chargeWindup');assert(r.attackTimer>=4.2&&r.attackTimer<=6.4);
const t=ctx.window.testVT;t.init('endless');const live=t.getRun();Object.assign(live.player,live.startZone);t.update(0);live.rng=()=>.9;live.hp=live.maxHP=1e9;live.attackTimer=1;live.stompTimer=1e6;
let ended=null,lastSeq=0,repeats=0;for(let i=0;i<900;i++){const was=live.boss.mode;t.update(1/60);if(was!=='chase'&&live.boss.mode==='chase')ended=live.elapsed;if(live.boss.sequence>lastSeq){if(ended!==null){near(live.elapsed-ended,1);repeats++;}else near(live.elapsed,1);assert.equal(live.boss.mode,'teleportWindup');lastSeq=live.boss.sequence;ended=null;}}assert(repeats>=4);
console.log('PASS 10% increase over prior calibrated base, March defaults/migration/bounds/toggle, actual DDR movement, skill multipliers, shared setup, 85% teleport selection and repeat eligibility, unchanged Pizza ordinary attack selection');
