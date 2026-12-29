'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'../Companion Files');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const storage={};const sb={console,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}};sb.window=sb;
vm.createContext(sb);
for(let f of ['icon-packed-data.js','icon-packed.js','rotation-skill-icons.js'])vm.runInContext(read(f),sb);
const source=read('content-bastion.js');
vm.runInContext(source.replace('g.MIDIR_BASTION={','g.inspectDraw=draw;g.setCamera=(a,z)=>{camAngle=a;zoom=z};g.keyMarkup=skillButton;g.orbMarkup=orbMarkup;g.MIDIR_BASTION={'),sb);
const C=sb.MIDIR_BASTION_CORE, near=(x,y)=>Math.abs(x-y)<1e-8;
A.equal(C.DEFAULT_KEYS.potion,'h');A.equal(C.readProfile().bindings.potion,'h');
let b=C.readBindings({});A(C.rebind(b,'potion','J'));A.equal(b.potion,'j');A(C.rebind(b,'interact','F'));A(!C.rebind(b,'interact','w'));A(!C.rebind(b,'interact','j'));A(!C.rebind(b,'interact','Escape'));A.equal(C.keyText(b.interact),'F');A.equal(C.keyText(' '),'Space');
storage['arcana-bastion-prototype-v1']=JSON.stringify({arcana:'as',checkpoint:2,bindings:b,cameraAngle:1.25});let profile=C.readProfile();A.equal(profile.bindings.potion,'j');A.equal(profile.bindings.interact,'f');A.equal(profile.cameraAngle,1.25);
for(let [a,kit] of Object.entries(C.ADVANCED)){const run=C.makeRun(1,a);for(const sk of C.allSkills(run)){const name=sk.route?C.bbRouteSkill(run,sk.id).name:sk.name,icon=C.skillIcon(name);A(icon.startsWith('data:image/png;base64,')||name==='Golden Magic Wool'&&fs.existsSync(path.join(base,icon)),a+' '+name);}}
A.equal(C.ADVANCED.as.skills[1].name,'Urgent Shot');A(C.ADVANCED.as.skills.at(-1).passive);
for(let f=1;f<=C.FLOORS.length;f++){
 let s=C.makeRun(f,'as',undefined,true),p={...s.player};A.equal(s.enemies.length,0);A.equal(s.t,0);
 let initial=C.introFrame(s,0,900,550,.73);A.equal(initial.angle,Math.PI);A.equal(initial.zoom,3.8);
 for(let i=0;i<55;i++){let intro=C.introFrame(s,.05,900,550,.73);A(!intro.done);C.tick(s,.05,{x:1,y:1});C.entered(s,s.f.rooms[0]);A(!C.castArc(s,'refill'));C.use(s,3);C.interact(s);A.equal(s.enemies.length,0);A.equal(s.t,0);A.equal(s.player.x,p.x);A.equal(s.player.y,p.y)}
 let final=C.introFrame(s,.1,900,550,.73);A(final.done);A(near(Math.cos(final.angle),Math.cos(.73)));A(near(Math.sin(final.angle),Math.sin(.73)));A(final.zoom<3.8);A(C.activateFloor(s));A(!s.enemies.some(e=>e.room===1));let count=s.enemies.length;A(!C.activateFloor(s));A.equal(s.enemies.length,count);C.tick(s,.1);A(s.t>0);A(s.visited.has(1));
 for(let angle of [0,1.2,Math.PI,-2.1]){let z=C.roomFit(s,angle,320,550);let r=s.f.rooms[0],p={x:r.x-20,y:r.y};for(let dx of [-r.w/2,r.w/2])for(let dy of [-r.h/2,r.h/2]){let x=r.x+dx-p.x,y=r.y+dy-p.y,sc=z*320/650;A(160+sc*(x*Math.cos(angle)-y*Math.sin(angle))>=0);A(160+sc*(x*Math.cos(angle)-y*Math.sin(angle))<=320)}}
}
let s=C.makeRun(1,'as'),r=s.f.rooms[0];C.entered(s,r);Object.assign(s.player,C.puzzleSpot(r));A(C.interactionTarget(s)?.kind==="puzzle");for(let e of s.enemies.filter(e=>e.room===1))C.damage(s,e,9999);let it=C.interactionTarget(s);A(it&&it.kind==='puzzle');A(C.nearbyContext(s).text.includes(r.puzzle.name));A(!/press e|\bE inspect\b/i.test(C.nearbyContext(s).text));s.player.x=r.x-30;A(!C.interactionTarget(s));
let a=s.f.rooms[0];s=C.makeRun(1,'as');C.entered(s,a);let enemies=require("./bastion-combat-fixture")(C,s);for(let e of s.enemies)e.hp=0;let e=enemies[0];e.hp=e.max=1000;e.x=s.player.x+20;e.y=s.player.y;let e2={...e,id:'test-side',x:s.player.x+20,y:s.player.y+13};s.enemies.push(e2);
A(C.castArc(s,'tide',{x:s.player.x+40,y:s.player.y}));A.equal(C.aquaCharge(s).progress,0);let initialArc=C.aquaCharge(s).arc;s.t+=.7;A(C.aquaCharge(s).arc<initialArc);A(C.aquaCharge(s).progress>.5);let shape=C.aquaCharge(s);A(C.castArc(s,'tide'));let fx=s.effects.find(f=>f.fan);A(fx);A(near(fx.fan.arc,shape.arc));A.equal(fx.fan.r,shape.r);A(e.hp<1000);A.equal(e2.hp,1000);A(near(C.orbFill(s,'water'),100/3));let cd=s.cd[0];A(C.castArc(s,'cycle'));A.equal(s.cd[0],cd);A(!s.r.cast);A(!s.r.cd.cycle);
A(sb.orbMarkup().includes('craft-orb-liquid'));A.equal((sb.orbMarkup().match(/data-orb=/g)||[]).length,4);
let candidate;for(let f of C.FLOORS.slice(0,5)){let room=f.rooms.find(r=>r.style==='front'||r.style==='rear'||r.style==='ambush'||r.style==='mixed');if(room){candidate=[f,room];break}}A(candidate);
s=C.makeRun(candidate[0].floor,'as');r=candidate[1];A(C.ambushHints(s,r).length>0);Object.assign(s.player,{x:r.x,y:r.y});C.entered(s,r);let prev=s.enc[r.id].spawned;C.tick(s,.6);A(s.enc[r.id].spawned>prev||!C.ambushHints(s,r).length);A.equal(C.ambushHints(s,r).length,0);
s=C.makeRun(6,'as');for(let r of s.f.rooms)A.equal(C.ambushHints(s,r).length,0);
let ctxCalls=[];const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),fillText:(...args)=>ctxCalls.push(args)},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
let canvas={width:0,height:0,getBoundingClientRect:()=>({width:900,height:550})};s=C.makeRun(1,'as');C.entered(s,s.f.rooms[0]);for(let e of s.enemies.filter(e=>e.room===1))C.damage(s,e,9999);Object.assign(s.player,C.puzzleSpot(s.f.rooms[0]));sb.inspectDraw(ctx,canvas,s);A(ctxCalls.some(x=>x[0]==='E'));
let html=sb.keyMarkup({name:'Aqua Volley',binding:'slot2',icon:C.skillIcon('Aqua Volley')});A(html.includes('<img'));A(html.includes('<kbd>3</kbd>'));
A(source.indexOf('id="ba-combat-ui"')>source.indexOf('<div class="bast-stage">'));A(source.includes('skillButton({name:\'Potion\',binding:\'potion\''));A(source.includes('rgba(230,65,65,.14)'));A(source.includes("'#542b2e','#ff6464'"));
console.log('PASS Bastion: exact named icons, H default and persistent rebinds, priority/passive, all 20 frozen spawn-free floor intros, camera room fit, range/key prompt, charged cone geometry, liquid orb fill, ambush hint removal and HUD markup');
