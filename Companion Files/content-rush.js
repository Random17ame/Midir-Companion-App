(function(g){'use strict';
const M=g.MIDIR_CONTENT_MOVEMENT;
if(!g.MIDIR_GATE2_ARENA&&typeof require==='function')require('./content-gate2-arena.js');
const A=g.MIDIR_GATE2_ARENA;
const V=()=>g.MIDIR_BRONTANAS_VFX;
const KEY='midir-content-rush-v1';
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const DEFAULT_KEYS=Object.freeze({anchor:'q',iron:'1',trust:'2',dance:'3',final:'4',pulse:'1',blessing:'2',echoes:'3',pause:'escape'});
const T=Object.freeze({
  step:1/60,
  radius:A.R,
  prepSpeed:.5,
  prepLead:3,
  moveSpeed:150,
  pitch:.76,
  zoom:1.18,
  stompWindup:1.0,
  stompRecover:.55,
  rushTelegraph:1.0,
  rushGap:.35,
  circleTelegraph:1.55,
  circleGap:.25,
  breathLock:1.0,
  breathHold:1.2,
  breathTickGap:.34,
  breathVisibleAngle:40*Math.PI/180,
  breathDamageAngle:45*Math.PI/180,
  breathOrigin:46,
  circleRadius:66,
  stompRadius:84,
  rushWidth:38,
  rushLifeRed:6,
  rushLifeGreen:999,
  worldUnitsPerMeter:20,
  knockback:84,
  prepStartOffset:4,
  finalShotDuration:6.5,
  ironWillDuration:180,
  shieldDuration:4.6,
  danceDuration:5.6,
  supportDuration:5.2,
  pulseDuration:4.0,
  pulseRadius:108,
  victoryHold:2.0,
  npcFollow:18
});
const PHASES=[{label:'90%',hp:90,breath:false},{label:'75%',hp:75,breath:false},{label:'60%',hp:60,breath:false,pre50:true},{label:'40%',hp:40,breath:true},{label:'20%',hp:20,breath:true}];
const savedDefault={config:{difficulty:'normal',party:4,guided:true,strategy:'standard',zoom:T.zoom,pitch:T.pitch,camera:'center'},keys:{...DEFAULT_KEYS},records:{normal:0,hs:0,veteran:0}};
let saved=loadSaved(),r=null,held=new Set(),rebinding=null,flagLoaded=false,raf=0,last=0,acc=0,lastHud=-Infinity,mounted=null,releaseMobile=null,touch={x:0,y:0};
function clearInput(){held.clear();touch={x:0,y:0};if(r)r.clickTarget=null;}
const esc=s=>(String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":'&#39;'}[m])));
const hasDOM=typeof document!=='undefined';
const $=id=>hasDOM?document.getElementById(id):null, root=()=>$('rush-root');
function loadSaved(){try{return sanitize(JSON.parse(localStorage.getItem(KEY)||'null'));}catch{return sanitize(null);}}
function sanitize(v){const out=JSON.parse(JSON.stringify(savedDefault)); if(v&&typeof v==='object'){
  const c=v.config||{}; out.config.difficulty=['normal','hs','veteran'].includes(c.difficulty)?c.difficulty:out.config.difficulty; out.config.party=clamp(Math.round(Number(c.party)||out.config.party),1,8); out.config.guided=c.guided!==false; out.config.strategy=['standard','compact'].includes(c.strategy)?c.strategy:out.config.strategy; out.config.zoom=clamp(Number(c.zoom)||out.config.zoom,.8,1.8); out.config.pitch=clamp(Number(c.pitch)||out.config.pitch,.62,.92); out.config.camera=['center','edge','north','south','east','west'].includes(c.camera)?c.camera:out.config.camera; out.keys={...out.keys,...Object.fromEntries(Object.entries(v.keys||{}).filter(([,x])=>typeof x==='string'&&x.length<=12))}; out.records={...out.records,...Object.fromEntries(Object.entries(v.records||{}).map(([k,x])=>[k,Math.max(0,Math.round(Number(x)||0))]))}; }
 return out;}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}}
function polar(a,r){return {x:Math.cos(a)*r,y:Math.sin(a)*r};}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function ang(a,b){return Math.atan2(a.y-b.y,a.x-b.x);}
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function limit(p,margin=10){const d=Math.hypot(p.x,p.y),m=T.radius-margin; if(d<=m||d<1e-6)return {x:p.x,y:p.y}; return {x:p.x*m/d,y:p.y*m/d};}
function makeRun(config){
 const phaseIndex=0,phase=PHASES[phaseIndex];
 const player={x:0,y:T.radius*.54,hp:100,alive:true,crystallized:false};
 const party=Array.from({length:Math.max(0,(config.party||4)-1)},(_,i)=>({id:i+1,angle:Math.PI/2+(i-1.5)*.06,x:0,y:T.radius*.54+16*i,alive:true,immuneUntil:0,knocked:0}));
 const anchor=M.create();
 return {config:{...config},phaseIndex,phase,hp:phase.hp+T.prepStartOffset,stage:'prep',stageTimer:0,elapsed:0,done:false,paused:false,message:'Watch HP, move into position, and group the coming Rush patterns.',events:[],
  player,party,anchor,clickTarget:null,stackAngle:null,stackLocked:null,stackOrigin:null,
  hazards:[],rushes:[],circles:[],supportZones:[],breath:null,boss:{x:0,y:0,angle:-Math.PI/2,pose:'idle',visible:true,targetId:0},
  mechanic:{script:[],cursor:0,index:0,active:false,circleIndex:0},
  action:{mode:null,target:null},
  cooldowns:{final:0,trust:0,iron:0,dance:0,pulse:0,blessing:0,echoes:0},
  buffs:{ironUntil:0,trustUntil:0,danceUntil:0,finalUntil:0,playerShieldUntil:0,partyShieldUntil:0,pulseUntil:0},
  metrics:{completed:0,preserved:true,cardinals:{north:true,east:true,south:true,west:true},phaseNotes:[],deaths:0,knockbacks:0,protected:0},
  camera:{angle:0},
  aiGoal:{x:0,y:T.radius*.54},
  skip50Shown:false,
  result:null
 };
}
function roster(run){return [run.player,...run.party];}
function note(run,text){run.message=text; run.events.push({time:run.elapsed,text}); if(run.events.length>60)run.events.shift();}
function setBossPose(run,pose){run.boss.pose=pose;run.boss.poseAt=run.elapsed;}
function setupPhase(run,index){run.phaseIndex=index; run.phase=PHASES[index]; run.hp=run.phase.hp+T.prepStartOffset; run.stage='prep'; run.stageTimer=0; run.mechanic={script:[],cursor:0,index:0,active:false,circleIndex:0}; run.rushes=[]; run.circles=[]; run.breath=null; run.stackLocked=null; run.stackOrigin=null; run.clickTarget=null; run.action.mode=null; setBossPose(run,'idle'); if(index===3&&!run.skip50Shown){run.skip50Shown=true; note(run,(run.metrics.preserved?'All four sanctuary areas preserved. ':'Pre-50% placement compromised: '+resultCardinals(run)+'. ')+'50% is handled in the separate Horse DDR simulator. Prepare for 40% Rush.');} else note(run,`Prepare for ${run.phase.label} Rush.`); }
function start(){if(raf)cancelAnimationFrame(raf);clearInput();r=makeRun(saved.config);acc=0;lastHud=-Infinity;render();last=performance.now();raf=requestAnimationFrame(tick);}
function leave(){if(raf)cancelAnimationFrame(raf);raf=0;releaseMobile?.();releaseMobile=null;clearInput();r=null;mounted=null;acc=0;flagLoaded=false;rebinding=null;const host=root();if(host)host.innerHTML='';}
function activeImmunity(run,who){const t=run.elapsed; if(who===run.player){return t<run.buffs.ironUntil||t<run.buffs.trustUntil||t<run.buffs.danceUntil||t<run.buffs.finalUntil||t<run.buffs.playerShieldUntil||t<run.buffs.partyShieldUntil||inPulse(run,who);} return t<who.immuneUntil||t<run.buffs.partyShieldUntil||inPulse(run,who);} 
function inPulse(run,who){return run.elapsed<run.buffs.pulseUntil && dist(who,run.supportZones[run.supportZones.length-1]?.p||{x:99999,y:99999})<=T.pulseRadius;}
function beginMechanic(run){run.stage='mechanic'; run.stageTimer=0; run.mechanic.active=true; run.mechanic.cursor=0; run.mechanic.index=0; run.stackOrigin={x:run.player.x,y:run.player.y}; run.stackLocked=Math.atan2(run.player.y,run.player.x); const base=run.stackLocked; const offsets=[-.028,0,.028]; const script=[]; let t=0;
 script.push({t,type:'pose',pose:'rear'});
 script.push({t:T.stompWindup,type:'stomp'});
 t=T.stompWindup+T.stompRecover;
 for(let i=0;i<3;i++){
   script.push({t,type:'rush-telegraph',index:i,angle:base+offsets[i]});
   script.push({t:t+T.rushTelegraph,type:'rush-hit',index:i,angle:base+offsets[i]});
   script.push({t:t+T.rushTelegraph+T.rushGap,type:'circle-telegraph',index:i});
   script.push({t:t+T.rushTelegraph+T.rushGap+T.circleTelegraph,type:'circle-hit',index:i});
   t=t+T.rushTelegraph+T.rushGap+T.circleTelegraph+T.circleGap;
 }
 if(run.phase.breath){
   script.push({t:t+.25,type:'pose',pose:'scratch'});
   script.push({t:t+T.breathLock,type:'breath-lock'});
   script.push({t:t+T.breathLock+T.breathHold,type:'breath-tick',tick:1});
   script.push({t:t+T.breathLock+T.breathHold+T.breathTickGap,type:'breath-tick',tick:2});
   script.push({t:t+T.breathLock+T.breathHold+T.breathTickGap*2,type:'breath-tick',tick:3});
   script.push({t:t+T.breathLock+T.breathHold+T.breathTickGap*2+.35,type:'complete'});
 }else script.push({t:t+.35,type:'complete'});
 run.mechanic.script=script; note(run,`${run.phase.label} Rush started. Dodge the lines; manage the circles.`);
}
function spawnRush(run,angle,index){const strip={angle,width:T.rushWidth,created:run.elapsed,index,redUntil:run.elapsed+T.rushLifeRed,greenUntil:run.elapsed+T.rushLifeRed+T.rushLifeGreen}; run.hazards.push(strip); run.rushes.push({angle,width:T.rushWidth,telegraph:false,resolveAt:run.elapsed+.4,phase:run.phaseIndex}); updateCardinals(run);}
function updateCardinals(run){if(run.phaseIndex>2)return;const active=run.hazards.filter(h=>run.elapsed<h.greenUntil);run.metrics.coverage={};for(const [i,k] of ['north','east','south','west'].entries()){const rock=A.rock(i);run.metrics.cardinals[k]=!active.some(h=>A.stripTouches(h,rock));run.metrics.coverage[k]=A.coverage(active,rock);}run.metrics.preserved=Object.values(run.metrics.cardinals).every(Boolean);}
function rushSafe(run,p,angle){const dx=Math.cos(angle),dy=Math.sin(angle); const lateral=Math.abs(-dy*p.x+dx*p.y); return lateral>T.rushWidth/2+8; }
function circleCenter(run){const a=run.stackLocked??Math.atan2(run.player.y,run.player.x); const c=polar(a,T.radius*.62); return c; }
function applyKnockback(run,who,from,amt=T.knockback){const dx=who.x-from.x,dy=who.y-from.y,d=Math.hypot(dx,dy)||1; const next=limit({x:who.x+dx*amt/d,y:who.y+dy*amt/d}); who.x=next.x; who.y=next.y; if(who!==run.player)who.knocked=run.elapsed+.45; run.metrics.knockbacks++; if(checkHazardCollision(run,who,true)){ if(who===run.player)kill(run,'Knocked into corrupted ground.'); else who.alive=false; }}
function kill(run,msg){if(!run.player.alive)return; run.player.alive=false; run.metrics.deaths++; run.done=true; run.result='failed'; note(run,msg); finish(run);}
function circleHit(run,index){const c=run.circles[index]; if(!c)return; c.hit=true; c.hitAt=run.elapsed; for(const who of roster(run)){if(!who.alive)continue; if(dist(who,c.p)<=T.circleRadius){ if(activeImmunity(run,who)){run.metrics.protected++; continue;} applyKnockback(run,who,c.p); if(who===run.player && run.player.alive) note(run,'Circular hit: you were not protected from knockback.'); }} }
function stompHit(run){run.stompFX={p:{x:run.boss.x,y:run.boss.y},at:run.elapsed};setBossPose(run,'jump'); for(const who of roster(run)){if(!who.alive)continue; if(Math.hypot(who.x-run.boss.x,who.y-run.boss.y)<=T.stompRadius){ if(activeImmunity(run,who))continue; applyKnockback(run,who,run.boss,T.knockback*1.05); }} note(run,'Rear-stomp resolved. The horse jumps away and begins the Rush sequence.');}
function makeBreath(run){const targets=roster(run).filter(x=>x.alive); const target=targets[Math.floor(Math.random()*targets.length)]||run.player; const angle=Math.atan2(target.y-run.boss.y,target.x-run.boss.x); run.breath={angle,targetId:target===run.player?0:target.id,lockAt:run.elapsed,visibleAngle:T.breathVisibleAngle,damageAngle:T.breathDamageAngle,ticks:0,active:true}; run.boss.angle=angle; note(run,`${target===run.player?'You':'A party member'} were targeted by Breath. Once it locks, run hard out of the lane.`);}
function breathContains(run,p,damage=false){const b=run.breath; if(!b)return false; const rel={x:p.x-run.boss.x,y:p.y-run.boss.y}; const forward=Math.cos(b.angle)*rel.x+Math.sin(b.angle)*rel.y; if(forward<0||forward>T.radius*2) return false; const side=Math.abs(-Math.sin(b.angle)*rel.x+Math.cos(b.angle)*rel.y); const half=lerp(T.breathOrigin,(damage?Math.tan(T.breathDamageAngle/2):Math.tan(T.breathVisibleAngle/2))*Math.max(forward,0)+T.breathOrigin,1); return side<=half; }
function breathTick(run,tick){ if(!run.breath) return; run.breath.ticks=tick; for(const who of roster(run)){ if(!who.alive) continue; if(breathContains(run,who,true)){ if(tick>=3){ if(who===run.player) kill(run,'You were caught by the final Breath tick.'); else who.alive=false; } } } if(run.player.alive&&tick<3) note(run,'Breath tick hit. The final tick is lethal.'); }
function completePhase(run){run.metrics.completed++; run.metrics.phaseNotes.push({phase:run.phase.label,preserved:run.metrics.preserved,cardinals:{...run.metrics.cardinals},coverage:{...run.metrics.coverage}}); if(run.phaseIndex>=PHASES.length-1){ run.done=true; run.result=run.player.alive?'cleared':'failed'; note(run, run.player.alive?'Storm Rush practice complete.':'Practice failed.'); finish(run); return; } const next=run.phaseIndex+1; setupPhase(run,next);}
function finish(run){ run.stage='result'; if(run.result==='cleared'){ saved.records[run.config.difficulty]=Math.max(saved.records[run.config.difficulty]||0,run.metrics.completed); persist(); } hud(); draw(); }
function checkHazardCollision(run,who,allowGreen){ for(const h of run.hazards){ const age=run.elapsed-h.created; const active=age<0?null:run.elapsed<h.redUntil?'red':run.elapsed<h.greenUntil?'green':null; if(!active) continue; const dx=Math.cos(h.angle),dy=Math.sin(h.angle); const lateral=Math.abs(-dy*who.x+dx*who.y); const forward=Math.abs(dx*who.x+dy*who.y); if(lateral<=h.width/2&&forward<=T.radius){ if(active==='red'){ return 'red'; } if(allowGreen||active==='green'){ if(who===run.player&&!who.crystallized){ who.crystallized=true; who.crystallizedAt=run.elapsed; note(run,'You touched crystallized ground and were slowed.'); } return 'green'; } } } return null; }
function phaseLabel(run){return `${run.phase.label} Rush${run.phase.breath?' + Breath':''}`;}
function pressAction(id){ if(!r||r.done||r.paused)return; const now=r.elapsed; if(id==='anchor'){ if(now<r.buffs.finalUntil||now<r.buffs.danceUntil) return; M.toggle(r.anchor,now); return; }
 if(r.config.difficulty==='normal') return;
 if(r.config.difficulty==='hs'){
   if(id==='pulse'&&now>=r.cooldowns.pulse){ r.buffs.pulseUntil=now+T.pulseDuration; r.supportZones.push({p:{x:r.player.x,y:r.player.y},until:r.buffs.pulseUntil}); r.cooldowns.pulse=now+12; note(r,'Pulse of Purification placed.'); }
   if(id==='blessing'&&now>=r.cooldowns.blessing){ r.buffs.partyShieldUntil=Math.max(r.buffs.partyShieldUntil,now+3.8); r.cooldowns.blessing=now+14; note(r,'Blessing of Protection active for the party.'); }
   if(id==='echoes'&&now>=r.cooldowns.echoes){ r.buffs.partyShieldUntil=Math.max(r.buffs.partyShieldUntil,now+5.0); r.cooldowns.echoes=now+24; note(r,'Echoes of Salvation overshields the party.'); }
 } else {
   if(id==='iron'&&now>=r.cooldowns.iron){ r.buffs.ironUntil=now+T.ironWillDuration; r.cooldowns.iron=now+999; note(r,'Iron Will active.'); }
   if(id==='trust'&&now>=r.cooldowns.trust){ r.buffs.trustUntil=now+T.shieldDuration; r.cooldowns.trust=now+18; note(r,'Shield of Trust activated.'); }
   if(id==='dance'&&now>=r.cooldowns.dance){ r.buffs.danceUntil=now+T.danceDuration; r.cooldowns.dance=now+18; note(r,'Dance of Death active. You cannot use other skills during the dance.'); }
   if(id==='final'&&now>=r.cooldowns.final){ r.buffs.finalUntil=now+T.finalShotDuration; r.cooldowns.final=now+80; r.anchor.loaded=false; note(r,'Final Shot active. Shift-click to teleport.'); }
 }
}
function keyFor(action){return saved.keys[action]||DEFAULT_KEYS[action]||'';}
function onKey(e,down){ if(rebinding&&down&&root()){ saved.keys[rebinding]=e.key.toLowerCase(); rebinding=null; persist(); return render(); } if(!r||!root()||e.target?.closest?.('input,select,textarea,[contenteditable]')) return; const k=e.key.toLowerCase(); const ids=['anchor','pause',...(r.config.difficulty==='hs'?['pulse','blessing','echoes']:r.config.difficulty==='veteran'?['iron','trust','dance','final']:[])];const action=ids.find(id=>saved.keys[id].toLowerCase()===k); if(action&&down){ e.preventDefault();if(e.repeat)return;if(action==='pause'){commandPause();return;} pressAction(action); hud(); return; }
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){ down?held.add(k):held.delete(k); if(down) e.preventDefault(); }
 if(k==='escape'&&!down){ held.clear(); if(r){ r.anchor.loaded=false; r.clickTarget=null; }} }
function controlVector(){ let x=touch.x,y=touch.y; if(held.has('a')||held.has('arrowleft'))x-=1; if(held.has('d')||held.has('arrowright'))x+=1; if(held.has('w')||held.has('arrowup'))y-=1; if(held.has('s')||held.has('arrowdown'))y+=1; const d=Math.max(1,Math.hypot(x,y)); return {x:x/d,y:y/d,m:Math.hypot(x,y)>.03}; }
function cameraAngle(run){ const p=run.player; const faceToCenter=Math.atan2(-p.y,-p.x); switch(run.config.camera){ case 'edge': return faceToCenter+Math.PI; case 'north': return 0; case 'south': return Math.PI; case 'east': return Math.PI/2; case 'west': return -Math.PI/2; default: return faceToCenter; } }
 function project(run,p,canvas){ const a=cameraAngle(run),cos=Math.cos(-a),sin=Math.sin(-a); const dx=p.x-run.player.x,dy=p.y-run.player.y; const rx=dx*cos-dy*sin, ry=dx*sin+dy*cos; return {x:canvas.width/2+rx*run.config.zoom, y:canvas.height*.63+ry*run.config.zoom*run.config.pitch}; }
 function unproject(run,sp,canvas){ const a=cameraAngle(run), cos=Math.cos(a), sin=Math.sin(a); const rx=(sp.x-canvas.width/2)/run.config.zoom, ry=(sp.y-canvas.height*.63)/(run.config.zoom*run.config.pitch); return limit({x:run.player.x+rx*cos-ry*sin, y:run.player.y+rx*sin+ry*cos}); }
function maybeMove(run,dt){ const vec=controlVector(); const speed=T.moveSpeed*(run.player.crystallized?0.65:1); if(run.player.crystallized&&run.elapsed-(run.player.crystallizedAt||run.elapsed)>2.2) run.player.crystallized=false; if(M.advance(run.anchor,run.player,run.elapsed)) return; if(vec.m){ const a=cameraAngle(run),c=Math.cos(a),s=Math.sin(a);const v={x:run.player.x+(c*vec.x-s*vec.y)*speed*dt,y:run.player.y+(s*vec.x+c*vec.y)*speed*dt}; Object.assign(run.player,limit(v)); run.clickTarget=null; return; }
 if(run.clickTarget){ const d=dist(run.player,run.clickTarget); if(d<2){ run.clickTarget=null; return; } const m=Math.min(d,speed*dt); Object.assign(run.player,limit({x:run.player.x+(run.clickTarget.x-run.player.x)*m/d,y:run.player.y+(run.clickTarget.y-run.player.y)*m/d})); }}
function updateParty(run,dt){ for(const [i,p] of run.party.entries()){ if(!p.alive) continue; const a=run.stackLocked??Math.atan2(run.player.y,run.player.x); const offset=(i-(run.party.length-1)/2)*.045; const target=run.mechanic.active?polar(a+offset,Math.min(T.radius-24,Math.hypot(run.player.x,run.player.y)+T.npcFollow)): {x:run.player.x+Math.cos(offset+Math.PI/2)*18,y:run.player.y+Math.sin(offset+Math.PI/2)*18}; const d=dist(p,target); if(d>.5){ const m=Math.min(d,T.moveSpeed*.94*dt); p.x+=(target.x-p.x)*m/d; p.y+=(target.y-p.y)*m/d; Object.assign(p,limit(p)); } if(run.config.difficulty==='normal') p.immuneUntil=run.elapsed+999; else p.immuneUntil=Math.max(p.immuneUntil,0); }
}
function handleMechanicEvent(run,ev){ switch(ev.type){ case 'pose': setBossPose(run,ev.pose); break; case 'stomp': stompHit(run); break; case 'rush-telegraph': run.rushes.push({angle:ev.angle,width:T.rushWidth,telegraph:true,resolveAt:run.elapsed+T.rushTelegraph,index:ev.index,phase:run.phaseIndex}); run.boss.angle=ev.angle; setBossPose(run,'scratch'); break; case 'rush-hit': setBossPose(run,'run'); spawnRush(run,ev.angle,ev.index); for(const who of roster(run)){ if(!who.alive) continue; if(!rushSafe(run,who,ev.angle)){ if(who===run.player) kill(run,'A Rush line hit you.'); else who.alive=false; } } break; case 'circle-telegraph': { setBossPose(run,'idle'); const p=circleCenter(run); run.circles[ev.index]={p,spawn:run.elapsed,hit:false}; if(run.config.guided) note(run,ev.index===2?'Third circle can be escaped if needed.':'Circle telegraph started.'); break; }
 case 'circle-hit': circleHit(run,ev.index); break; case 'breath-lock': makeBreath(run); setBossPose(run,'breath'); break; case 'breath-tick': breathTick(run,ev.tick); break; case 'complete': completePhase(run); break; }
}
function step(dt=T.step){ if(!r||r.done||r.paused)return; const run=r; run.elapsed+=dt; run.stageTimer+=dt; maybeMove(run,dt); updateParty(run,dt); if(checkHazardCollision(run,run.player,false)==='red') kill(run,'You stepped on active corrupted ground.');
 if(run.stage==='prep'){ run.hp=Math.max(run.phase.hp,run.hp-dt*T.prepSpeed); if(run.hp<=run.phase.hp+1e-6){ run.hp=run.phase.hp; beginMechanic(run); }}
 else if(run.stage==='mechanic'){ while(run.mechanic.cursor<run.mechanic.script.length&&run.stageTimer+1e-8>=run.mechanic.script[run.mechanic.cursor].t){ const ev=run.mechanic.script[run.mechanic.cursor++]; handleMechanicEvent(run,ev); if(run.done) break; } }
 }
function resultCardinals(run){ return ['north','east','south','west'].map(k=>`${k[0].toUpperCase()}: ${run.metrics.cardinals[k]?'Clear':`Compromised (${Math.max(1,Math.round((run.metrics.coverage?.[k]||0)*100))}% approx.)`}`).join(' · '); }
function hud(){ if(!r)return; const set=(id,v)=>{const e=$(id); if(e&&e.textContent!==v)e.textContent=v;}; set('rush-phase',phaseLabel(r)); set('rush-hp',`${r.hp.toFixed(2)}%`); set('rush-difficulty',r.config.difficulty==='hs'?'Harmonic Saint':r.config.difficulty==='veteran'?'Veteran':'Normal'); set('rush-status',`${r.message}${r.phaseIndex<=2&&r.config.guided?` · ${resultCardinals(r)}`:''}`); set('rush-cardinals',r.phaseIndex<=2?(r.config.guided?resultCardinals(r):'Preserve room for 50%.'):'Pre-50%: '+resultCardinals(r)); const bar=$('rush-hp-fill'); if(bar) bar.style.width=`${r.hp}%`; const btn=q=>root()?.querySelector(`[data-rush="${q}"]`);
 const pause=btn('pause'); if(pause) pause.textContent=r.paused?'Resume':'Pause'; const anchor=btn('anchor'); if(anchor){ anchor.disabled=r.done||r.paused||r.elapsed<r.buffs.finalUntil||r.elapsed<r.buffs.danceUntil; const label=`${keyFor('anchor').toUpperCase()} · Anchor Rush`;if(anchor.textContent!==label)anchor.textContent=label;if(anchor.getAttribute('aria-pressed')!==String(r.anchor.loaded))anchor.setAttribute('aria-pressed',String(r.anchor.loaded)); }
 for(const id of ['iron','trust','dance','final','pulse','blessing','echoes']){ const b=btn(id); if(!b) continue; b.disabled=r.paused||r.done; }
}
function drawArena(ctx,run,canvas){const pr=p=>project(run,p,canvas);A.ground(ctx,pr,run.stage==='mechanic');A.landmarks(ctx,pr);}
function drawRectStrip(ctx,run,canvas,angle,width,color,alpha=1){ const dx=Math.cos(angle),dy=Math.sin(angle),px=-dy,py=dx; const r=T.radius+30; const pts=[{x:-dx*r+px*width/2,y:-dy*r+py*width/2},{x:dx*r+px*width/2,y:dy*r+py*width/2},{x:dx*r-px*width/2,y:dy*r-py*width/2},{x:-dx*r-px*width/2,y:-dy*r-py*width/2}].map(p=>project(run,p,canvas)); ctx.globalAlpha=alpha; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.closePath(); ctx.fillStyle=color; ctx.fill(); ctx.globalAlpha=1; }
function drawBoss(ctx,run,canvas){ const dash=run.rushes.find(rt=>!rt.telegraph&&run.elapsed<=rt.resolveAt), visual=dash?polar(dash.angle,T.radius*(2*(1-(dash.resolveAt-run.elapsed)/.4)-1)):run.boss; const b=project(run,visual,canvas), facing=Math.cos(run.boss.angle-cameraAngle(run))>=0?1:-1; if(g.MIDIR_BRONTANAS_ART?.paint(ctx,b.x,b.y,run.config.zoom,facing,dash?'run':run.boss.pose,run.elapsed-(run.boss.poseAt??0)))return; ctx.save(); ctx.translate(b.x,b.y); const rearing=run.boss.pose==='rear'; const scratch=run.boss.pose==='scratch'; ctx.fillStyle='#41535f'; ctx.strokeStyle='#6be1d5'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(0,0,18,28,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0,-26,10,18,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#6be1d5'; ctx.beginPath(); ctx.arc(4,-28,3,0,TAU); ctx.fill(); ctx.fillStyle='rgba(107,225,213,.5)'; ctx.beginPath(); ctx.moveTo(-8,-40); ctx.lineTo(-2,-55); ctx.lineTo(5,-42); ctx.fill(); ctx.fillStyle='#2c3942';
 const legY=rearing?-6:18; for(const x of [-9,9]){ ctx.fillRect(x-2,legY,4,rearing?18:26); } if(rearing){ ctx.fillRect(-9,-10,4,18); ctx.fillRect(7,-10,4,18); } else if(scratch){ ctx.fillRect(-12,0,4,24); ctx.fillRect(9,8,4,28); } else { ctx.fillRect(-9,0,4,24); ctx.fillRect(7,0,4,24); } ctx.restore(); }
function drawActors(ctx,run,canvas){ for(const p of run.party){ if(!p.alive) continue; const sp=project(run,p,canvas); ctx.fillStyle='#d9d749'; ctx.beginPath(); ctx.arc(sp.x,sp.y,5,0,TAU); ctx.fill(); }
 const me=project(run,run.player,canvas); ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(me.x,me.y,6,0,TAU); ctx.fill(); if(run.anchor.loaded){ ctx.strokeStyle='#7dd8ff'; ctx.beginPath(); ctx.arc(me.x,me.y,(M.ANCHOR.maxMeters*T.worldUnitsPerMeter)*run.config.zoom,0,TAU); ctx.stroke(); }
 if(run.clickTarget){ const c=project(run,run.clickTarget,canvas); ctx.strokeStyle='#70d7ac'; ctx.beginPath(); ctx.arc(c.x,c.y,8,0,TAU); ctx.stroke(); }
}
function draw(ctx=null){ if(!root()||!r) return; const canvas=$('rush-canvas'); if(!canvas) return; if(!ctx) ctx=canvas.getContext('2d'); const run=r; drawArena(ctx,run,canvas);
 // Guided practice shows actual future sanctuary footprint, not a mandatory starting sector.
 if(run.config.guided&&run.phaseIndex<=2){for(const [i,k] of ['north','east','south','west'].entries()){const center=A.rock(i);ctx.beginPath();for(let j=0;j<64;j++){const q=polar(j*TAU/64,A.S),p=project(run,{x:center.x+q.x,y:center.y+q.y},canvas);j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.closePath();ctx.fillStyle=run.metrics.cardinals[k]?'rgba(80,190,210,.13)':'rgba(235,65,55,.21)';ctx.fill();ctx.strokeStyle=run.metrics.cardinals[k]?'#a8dfe7':'#f88375';ctx.lineWidth=1.6;ctx.stroke();}}
 // Shared effects are clipped to the arena and follow the existing world hitboxes.
 const v=V(),pr=p=>project(run,p,canvas);const strip=(a,w)=>{const dx=Math.cos(a),dy=Math.sin(a),e=T.radius+30,h=w/2;return [{x:-dx*e-dy*h,y:-dy*e+dx*h},{x:dx*e-dy*h,y:dy*e+dx*h},{x:dx*e+dy*h,y:dy*e-dx*h},{x:-dx*e+dy*h,y:-dy*e-dx*h}];};
 ctx.save();ctx.beginPath();for(let i=0;i<96;i++){const p=pr(polar(i*TAU/96,T.radius));i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.closePath();ctx.clip();
 for(const h of run.hazards){if(run.elapsed>=h.greenUntil)continue; if(v)v.gunk(ctx,pr,strip(h.angle,h.width),run.elapsed<h.redUntil);else drawRectStrip(ctx,run,canvas,h.angle,h.width,run.elapsed<h.redUntil?'#54221d':'#294331');}
 for(const rt of [...run.rushes].sort((a,b)=>Number(a.telegraph)-Number(b.telegraph))){if(run.elapsed>rt.resolveAt)continue; if(v)v.lane(ctx,pr,strip(rt.angle,rt.width),rt.telegraph?1-(rt.resolveAt-run.elapsed)/T.rushTelegraph:1,!rt.telegraph,rt.telegraph?0:1-(rt.resolveAt-run.elapsed)/.4);else drawRectStrip(ctx,run,canvas,rt.angle,rt.width,'rgba(205,43,43,.40)');}
 for(const c of run.circles){if(!c)continue;if(!c.hit)v?.circle(ctx,pr,c.p,T.circleRadius,(run.elapsed-c.spawn)/T.circleTelegraph);else if(run.elapsed-(c.hitAt??run.elapsed)<.48)v?.burst(ctx,pr,c.p,T.circleRadius,(run.elapsed-c.hitAt)/.48);}
 if(run.stompFX&&run.elapsed-run.stompFX.at<.46)v?.burst(ctx,pr,run.stompFX.p,T.stompRadius,(run.elapsed-run.stompFX.at)/.46,true);
 ctx.restore();
 // Pulse zone
 for(const z of run.supportZones){ if(run.elapsed>z.until) continue; const p=project(run,z.p,canvas); ctx.beginPath(); ctx.arc(p.x,p.y,T.pulseRadius*run.config.zoom,0,TAU); ctx.fillStyle='rgba(110,220,255,.12)'; ctx.fill(); ctx.strokeStyle='rgba(110,220,255,.7)'; ctx.stroke(); }
 // Breath
 if(run.breath&&run.breath.active){ const b=run.boss; const pts=[]; const a=run.breath.angle,reach=T.radius*2; const w0=T.breathOrigin,w1=Math.tan(T.breathVisibleAngle/2)*reach+T.breathOrigin; const px=-Math.sin(a),py=Math.cos(a),dx=Math.cos(a),dy=Math.sin(a); const poly=[{x:b.x+px*w0,y:b.y+py*w0},{x:b.x+dx*reach+px*w1,y:b.y+dy*reach+py*w1},{x:b.x+dx*reach-px*w1,y:b.y+dy*reach-py*w1},{x:b.x-px*w0,y:b.y-py*w0}].map(p=>project(run,p,canvas)); ctx.beginPath(); poly.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.closePath(); ctx.fillStyle='rgba(229,163,61,.28)'; ctx.fill(); }
 drawBoss(ctx,run,canvas); drawActors(ctx,run,canvas);
}
function setupView(){ const c=saved.config,btn=(id,label,cls='')=>`<button type="button" data-rush="${id}" class="${cls}">${label}</button>`; const num=(id,label,min,max,step=1)=>`<label>${label}<input data-rush-config="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${c[id]}"></label>`;
 return `<section class="card vt-shell pizza-shell rush-shell"><h2>Brí Leith · Gate 2 · Storm Rush</h2><p class="hint">Working prototype. Rush lines and Breath are dodge mechanics; circles are the HS / immunity timing check. 90/75/60 preserve North/East/South/West for the separate 50% sim. 40/20 add Breath.</p><div class="pizza-config"><label>Difficulty<select data-rush-config="difficulty"><option value="normal" ${c.difficulty==='normal'?'selected':''}>Normal · auto HS</option><option value="hs" ${c.difficulty==='hs'?'selected':''}>Harmonic Saint</option><option value="veteran" ${c.difficulty==='veteran'?'selected':''}>Veteran · self immunity</option></select></label>${num('party','Party size',1,8)}<label>Guided Practice<select data-rush-config="guided"><option value="1" ${c.guided?'selected':''}>On</option><option value="0" ${!c.guided?'selected':''}>Off</option></select></label><label>Guidance strategy<select data-rush-config="strategy"><option value="standard" ${c.strategy==='standard'?'selected':''}>Standard</option><option value="compact" ${c.strategy==='compact'?'selected':''}>Compact / 1–3p</option></select></label>${num('zoom','Camera zoom',0.8,1.8,.05)}${num('pitch','Camera pitch',0.62,0.92,.02)}<label>Camera<select data-rush-config="camera">${[['center','Face Center'],['edge','Face Edge'],['north','Face North'],['south','Face South'],['east','Face East'],['west','Face West']].map(([v,n])=>`<option value="${v}" ${c.camera===v?'selected':''}>${n}</option>`).join('')}</select></label></div><div class="button-row">${btn('start','Start Rush practice','primary')}</div><details class="vt-details"><summary>Controls and training guide</summary><p>Move with click/tap or WASD. Anchor Rush is available unless Dance of Death or Final Shot is active. In Veteran, Shield of Trust timing is intended after the first Rush so it covers the first two circles while you dodge the second and third Rush. The third circle can often be escaped by movement. Separate 50% practice will come later.</p><div class="pizza-key-grid">${Object.entries(saved.keys).map(([id,k])=>btn('key:'+id,`${id} · <b>${esc(rebinding===id?'Press key…':k.toUpperCase())}</b>`)).join('')}${btn('resetkeys','Reset keys')}</div><p class="hint">Local bests — Normal: ${saved.records.normal||0}/5 phases · HS: ${saved.records.hs||0}/5 · Veteran: ${saved.records.veteran||0}/5</p></details></section>`; }
function simView(){ const buttons=[]; buttons.push(`<div class="pizza-actionbar">`); buttons.push(`<button data-rush="anchor" type="button">${keyFor('anchor').toUpperCase()} · Anchor Rush</button>`);
 if(r.config.difficulty==='hs'){ buttons.push(`<button data-rush="pulse" type="button">${keyFor('pulse').toUpperCase()} · Pulse</button><button data-rush="blessing" type="button">${keyFor('blessing').toUpperCase()} · Blessing</button><button data-rush="echoes" type="button">${keyFor('echoes').toUpperCase()} · Echoes</button>`); }
 if(r.config.difficulty==='veteran'){ buttons.push(`<button data-rush="iron" type="button">${keyFor('iron').toUpperCase()} · Iron Will</button><button data-rush="trust" type="button">${keyFor('trust').toUpperCase()} · Shield of Trust</button><button data-rush="dance" type="button">${keyFor('dance').toUpperCase()} · Dance of Death</button><button data-rush="final" type="button">${keyFor('final').toUpperCase()} · Final Shot</button>`); }
 buttons.push(`<button data-rush="pause" type="button">Pause</button><button data-rush="quit" type="button">Quit</button></div>`);
 return `<section class="card vt-shell pizza-shell rush-shell"><div class="pizza-top"><strong id="rush-phase"></strong><span id="rush-difficulty"></span><span id="rush-cardinals"></span></div><div class="pizza-arena"><canvas id="rush-canvas" width="850" height="540"></canvas><div class="pizza-hp"><div><span>${esc('Boss HP')}</span><strong id="rush-hp"></strong></div><div class="pizza-hp-track"><i id="rush-hp-fill"></i></div></div></div>${buttons.join('')}<div class="ddr-camera"><button type="button" data-rush="out">Zoom out</button><button type="button" data-rush="in">Zoom in</button><label>Camera <select id="rush-live-camera">${[['center','Face Center'],['edge','Face Edge'],['north','Face North'],['south','Face South'],['east','Face East'],['west','Face West']].map(([v,n])=>`<option value="${v}" ${r.config.camera===v?'selected':''}>${n}</option>`).join('')}</select></label></div><div class="pizza-touch">${g.MIDIR_MOBILE_MOVE?.markup?.()||''}</div><p id="rush-status" class="pizza-status" role="status"></p></section>`; }
function render(){const host=root();if(!host)return;releaseMobile?.();releaseMobile=null;host.innerHTML=r?simView():setupView();mounted=host;g.MIDIR_I18N?.apply(host);if(r){bindCanvas();releaseMobile=g.MIDIR_MOBILE_MOVE?.bind(host.querySelector('.midir-mobile-movement'),(x,y)=>{touch={x,y};if(Math.hypot(x,y)>.03)r.clickTarget=null;});hud();draw();}}
function bindCanvas(){ const canvas=$('rush-canvas'); if(!canvas) return; const pos=e=>{const rect=canvas.getBoundingClientRect(), touch=e.touches?.[0]||e.changedTouches?.[0]; const cx=(touch?.clientX??e.clientX)-rect.left, cy=(touch?.clientY??e.clientY)-rect.top; return {x:cx*(canvas.width/rect.width),y:cy*(canvas.height/rect.height)}; };
 const handler=e=>{ if(!r||r.paused||r.done) return; const p=unproject(r,pos(e),canvas); if(r.elapsed<r.buffs.finalUntil && (e.shiftKey||e.pointerType==='touch')){ const dest=M.landing(r.player,p,T.worldUnitsPerMeter,limit); if(dest){ r.player.x=dest.x; r.player.y=dest.y; note(r,'Final Shot teleport used.'); draw(); hud(); } return; }
 if(r.anchor.loaded){ if(M.begin(r.anchor,r.player,p,r.elapsed,T.worldUnitsPerMeter,limit)) { r.clickTarget=null; draw(); hud(); } return; }
 r.clickTarget=p; draw(); hud(); };
 canvas.addEventListener('pointerdown',e=>{e.preventDefault();handler(e);});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?.1:-.1);},{passive:false});$('rush-live-camera')?.addEventListener('change',e=>{r.config.camera=e.target.value;draw();}); }
function zoom(delta){if(r){r.config.zoom=clamp(r.config.zoom+delta,.45,2.5);draw();}}
function commandPause(){if(!r||r.done)return;r.paused=!r.paused;clearInput();acc=0;last=performance.now();hud();draw();}
function mount(){ if(root()){A.preload();g.MIDIR_BRONTANAS_ART?.preload();V()?.prewarm();} render(); }
function action(id){ if(id==='start') return start(); if(id==='resetkeys'){ saved.keys={...DEFAULT_KEYS}; persist(); return render(); } if(id.startsWith('key:')){ rebinding=id.slice(4); return render(); } if(!r){ return; } if(id==='quit'){ const doneCompleted=r.metrics.completed; r.done=true; note(r,'Practice ended by player.'); saved.records[r.config.difficulty]=Math.max(saved.records[r.config.difficulty]||0,doneCompleted); persist(); leave();return render();}if(id==='in')return zoom(.15);if(id==='out')return zoom(-.15);if(id==='pause')return commandPause(); pressAction(id); hud(); draw(); }
function mountHost(){const host=root();if(!host){if(mounted||r)leave();return;}if(mounted!==host)mount();}
function tick(now){raf=0;if(!root()||!r)return leave();const dt=M.frameDelta(now-last);last=now;if(!r.paused&&!r.done&&!document.hidden){acc+=dt;while(acc+1e-9>=T.step&&!r.done){step(T.step);acc-=T.step;}if(!r.done)draw();if(now-lastHud>=100||r.done){hud();lastHud=now;}}else acc=0;if(!r.done)raf=requestAnimationFrame(tick);}
if(hasDOM){
document.addEventListener('click',e=>{ const b=e.target.closest('[data-rush]'); if(b&&root()?.contains(b)){ e.preventDefault(); action(b.dataset.rush); }});
document.addEventListener('change',e=>{ const host=root(); if(!host) return; const el=e.target.closest('[data-rush-config]'); if(!el||r) return; const k=el.dataset.rushConfig; let v=el.value; if(k==='guided') v=v==='1'; else if(['party'].includes(k)) v=Math.round(Number(v)||0); else if(['zoom','pitch'].includes(k)) v=Number(v)||saved.config[k]; saved.config[k]=v; persist(); render(); });
document.addEventListener('keydown',e=>onKey(e,true));document.addEventListener('keyup',e=>onKey(e,false));g.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden&&r&&!r.done){r.paused=true;clearInput();acc=0;hud();}});
}
const api={T,makeRun,step:(run,secs)=>{const target=run.elapsed+secs; while(run.elapsed+1e-7<target&&!run.done){ const dt=Math.min(T.step,target-run.elapsed); r=run; step(dt);} return run; },beginMechanic,updateCardinals,rushSafe,circleCenter,breathContains,spawnRush,setupPhase,handleMechanicEvent};
g.MIDIR_CONTENT_RUSH=api;
g.MIDIR_RUSH_UI={exportState:()=>JSON.parse(JSON.stringify(saved)),importState:v=>{saved=sanitize(v); persist(); if(root()){leave(); render();}},view:()=>'<div id="rush-root"></div>',mount:mountHost,leave,achievementPlaying:()=>!!r&&!r.done&&!r.paused&&!!root()};
})(typeof window==='undefined'?globalThis:window);
