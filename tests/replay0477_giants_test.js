'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),cx={window:{}};
for(const f of ['skill-use-rules.js','combat-replay.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',f),'utf8'),cx);
const R=cx.window.MIDIR_COMBAT_REPLAY,arena={x:425,y:270,radius:226};
const hp=(time,currentHp)=>({time,currentHp,maxHp:100});
const p=(entityId,name)=>({entityId,name,skills:[{skillId:'21001',name:'Magnum Shot'}]});
const one=p('one','One'),two=p('two','Two');
const hit=(p,t,targetId,damage=10)=>({playerId:p.entityId,relativeMs:t*1000,skillId:'21001',targetId,damage});
const g=(race,entityId,t,death)=>({raceId:race,entityId,firstSeen:t+2,lastSeen:death,hp:[hp(t,100),hp(death-2,10),hp(death,0)]});
const a={group:'bri-g1',start:0,end:60,targetIds:['boss','form2'],clear:true};
const report={players:[one,two],targets:[{entityId:'boss',raceId:7600,firstSeen:0,hp:[hp(0,100),hp(10,70),hp(29,50)]},{entityId:'form2',raceId:7601,firstSeen:30,hp:[hp(29,100),hp(30,50),hp(40,25),hp(60,0)]},g(7614,'g1',10,19),g(7613,'g2',10,22),g(7612,'g3',10,24),g(7611,'g4',10,28),g(7614,'g5',40,45),g(7613,'g6',40,48),g(7612,'g7',40,50),g(7611,'g8',40,55)],damageHitSchemaVersion:1,damageHitEvents:[
 hit(one,1,'boss'),hit(two,2,'boss'),hit(one,11,'g1'),hit(one,12,'g1'),hit(one,16,'g2'),hit(one,16.1,'g3',1),hit(one,17,'g2'),hit(one,18,'g1'),hit(one,19.5,'g2'),hit(one,20,'g2'),hit(one,24.5,'g4'),hit(two,11,'g1'),hit(two,12,'g1'),hit(two,23,'g3'),hit(two,24,'g3'),hit(two,27,'g4'),hit(one,44,'g5'),hit(two,47,'g6'),hit(one,50.3,'g7'),hit(two,55,'g8')
 ],damageTakenEvents:[{playerId:'one',relativeMs:15500,skillId:52303,skillName:'Scouring Winds',attackerId:'g2',damage:10,manaDamage:0},{playerId:'two',relativeMs:15550,skillId:52303,attackerId:'g2',damage:10,manaDamage:0}]};
const m=R.build(report,a,{arcana:()=> 'as'}),at=t=>R.layout(m,t,arena);
assert.equal(m.phases.length,2);assert.equal(m.phases[0].t,10);assert.equal(m.phases[1].t,40);assert.equal(m.phases[0].giants.length,4);
assert.equal(R.GIANT_INDEX[7614],0);assert.equal(R.GIANT_INDEX[7613],1);assert.equal(R.GIANT_INDEX[7612],2);assert.equal(R.GIANT_INDEX[7611],3);
assert.equal(at(10.1).giants.length,4);assert(at(10.1).giants.every(g=>g.alive));assert.equal(at(20).giants.find(g=>g.id==='g1').alive,false);
assert.equal(m.phases[0].giants.find(g=>g.id==='g2').stompAnimations.length,1);assert.equal(m.phases[0].giants.find(g=>g.id==='g2').stompAnimations[0].impact,15.5);
assert(m.phases[0].routes.one.some((v,i,arr)=>v.id==='g1'&&i>0&&arr[i-1].id==='g2'),'return to still-living giant');
assert(!m.phases[0].routes.one.some(v=>v.id==='g3'),'low simultaneous splash must not redirect movement');assert.equal(m.people[0].hitTrack.find(h=>h.t===16.1).targetId,'g3','splash still impacts its actual target');
assert.equal(at(15).people[1].target,'g3','player skips missing target and heads to next own damage target');
assert.equal(at(16).people[0].target,'g2');
assert.equal(at(29.9).hp,.5);assert.equal(at(30).hp,.5);assert.equal(at(60).hp,0);
assert.notEqual(at(2).people[0].x,at(4).people[0].x,'small stance changes');assert(at(1.05).boss.react,'directional boss impact reaction');
for(let t=0;t<60;t+=.1){const s=at(t),f=R.frame(s,900,500,arena);for(const p of [...s.people,s.boss]){assert(Math.abs((p.x-f.x)*f.zoom)<=450);assert(Math.abs((p.y-f.y)*f.zoom)<=250);}}
assert.equal(JSON.stringify(at(16)),JSON.stringify(at(16)));
const app=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8');
assert(app.includes('data-replay-hp-bar')&&app.includes('data-replay-giants'));
console.log('PASS two giant phases, confirmed clockwise identities, spawn/defeat times, synchronized stomps, target-specific hits, skipping and returning to giants, splash movement filtering, HP carryover, stance/recoil and deterministic framing');
// Exercise the actual scene renderer and mounted HUD without a browser.
const vc={window:{addEventListener(){}},document:{getElementById:()=>null,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},Image:function(){this.complete=true;this.naturalWidth=100;this.naturalHeight=100;},console};
vm.createContext(vc);vm.runInContext(fs.readFileSync(path.join(root,'Companion Files/vertrag-survival.js'),'utf8'),vc);const A=vc.window.MIDIR_VERTRAG_ARENA,drawn=[],strokes=[];
const ctx=new Proxy({drawImage(im){drawn.push(im.src);},stroke(){strokes.push(this.strokeStyle)}},{get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});
require('../Companion Files/content-bastion.js');const B=global.MIDIR_BASTION_CORE;
cx.Image=vc.Image;cx.window.MIDIR_VERTRAG_ARENA=A;cx.window.MIDIR_BASTION_CORE=B;cx.requestAnimationFrame=()=>1;cx.cancelAnimationFrame=()=>{};cx.document={hidden:false,addEventListener(){},removeEventListener(){}};
R.draw(ctx,at(11.05),900,500,A,B);
assert(drawn.some(s=>s.includes('giants/silver.png'))&&drawn.some(s=>s.includes('giants/gold.png')));
assert(strokes.includes('#afffe8'),'Magnum Shot has directional contact sparks');
const slider={value:0,max:1},play={},speed={value:'1'},stamp={},bossHP={},phaseLabel={},formLabel={},bar={style:{},parentElement:{setAttribute(){},removeAttribute(){}}};
const tiles=Array.from({length:4},(_,i)=>{const value={},fill={style:{}};return {value,fill,dataset:{giantIndex:String(i)},classList:{toggle(){}},querySelector(s){return s==='strong'?value:fill}};});
const giantHUD={querySelectorAll(){return tiles}};
const elements={'canvas':{width:900,height:500,clientWidth:900,getContext:()=>ctx},'input[type=range]':slider,'[data-replay-play]':play,select:speed,'[data-replay-time]':stamp,'[data-replay-hp]':bossHP,'[data-replay-status]':phaseLabel,'[data-replay-hp-bar]':bar,'[data-replay-form]':formLabel,'[data-replay-giants]':giantHUD};
const stop=R.mount({isConnected:true,querySelector:s=>elements[s]},m);
assert.equal(bossHP.textContent,'100.0%');slider.value=16;slider.oninput();assert.equal(bossHP.textContent,'70.0%');assert.equal(phaseLabel.textContent,'Ancient Giants');assert.equal(giantHUD.hidden,false);assert.equal(tiles[0].value.textContent,'100%');slider.value=20;slider.oninput();assert.equal(tiles[0].value.textContent,'0%');slider.value=30;slider.oninput();assert(giantHUD.hidden);assert.equal(bossHP.textContent,'50.0%');stop();
console.log('PASS actual giant sprite/impact draw path, mounted boss health bar and individual giant HUD updates');
