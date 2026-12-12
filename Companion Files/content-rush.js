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
  zoom:2.2,
  stompWindup:2.5,
  stompRecover:1.15,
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
  pulseDuration:15,
  pulseRadius:140,
  pulseRange:280,
  echoesRadius:120, // provisional 6m radius pending live measurement
  echoesRange:280, // provisional casting range
  echoesCooldown:5,
  pulseCooldown:60,
  blessingCooldown:120,
  blessingDuration:6,
  skippedCombat:45,
  victoryHold:2.0,
  npcFollow:18
});
const PHASES=[{label:'90%',hp:90,breath:false},{label:'75%',hp:75,breath:false},{label:'60%',hp:60,breath:false,pre50:true},{label:'40%',hp:40,breath:true},{label:'20%',hp:20,breath:true}];
const savedDefault={config:{difficulty:'normal',hsDifficulty:'realistic',party:4,guided:true,strategy:'standard',zoom:T.zoom,pitch:T.pitch,camera:'north',cameraRevision:1},keys:{...DEFAULT_KEYS},records:{normal:0,hs:0,veteran:0}};
let saved=loadSaved(),r=null,held=new Set(),rebinding=null,flagLoaded=false,raf=0,last=0,acc=0,lastHud=-Infinity,mounted=null,releaseMobile=null,touch={x:0,y:0},cameraStick=null;
function clearInput(){cameraStick?.reset();held.clear();touch={x:0,y:0};if(r)r.clickTarget=null;}
const esc=s=>(String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":'&#39;'}[m])));
const hasDOM=typeof document!=='undefined';
const $=id=>hasDOM?document.getElementById(id):null, root=()=>$('rush-root');
function loadSaved(){try{return sanitize(JSON.parse(localStorage.getItem(KEY)||'null'));}catch{return sanitize(null);}}
function sanitize(v){const out=JSON.parse(JSON.stringify(savedDefault)); if(v&&typeof v==='object'){
  const c=v.config||{}; out.config.difficulty=['normal','hs','veteran'].includes(c.difficulty)?c.difficulty:out.config.difficulty; out.config.hsDifficulty=['easy','normal','realistic'].includes(c.hsDifficulty)?c.hsDifficulty:out.config.hsDifficulty; out.config.party=clamp(Math.round(Number(c.party)||out.config.party),1,8); out.config.guided=c.guided!==false; out.config.strategy=['standard','compact'].includes(c.strategy)?c.strategy:out.config.strategy; out.config.zoom=clamp(Number(c.zoom)||out.config.zoom,.9,2.5); out.config.pitch=clamp(Number(c.pitch)||out.config.pitch,.62,.92); out.config.camera=['center','edge','north','south','east','west','custom'].includes(c.camera)?c.camera:out.config.camera; if(!c.cameraRevision){if(c.zoom===1.18)out.config.zoom=T.zoom;if(c.camera==='center')out.config.camera='north';} out.keys={...out.keys,...Object.fromEntries(Object.entries(v.keys||{}).filter(([,x])=>typeof x==='string'&&x.length<=12))}; out.records={...out.records,...Object.fromEntries(Object.entries(v.records||{}).map(([k,x])=>[k,Math.max(0,Math.round(Number(x)||0))]))}; }
 return out;}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}}
function polar(a,r){return {x:Math.cos(a)*r,y:Math.sin(a)*r};}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function ang(a,b){return Math.atan2(a.y-b.y,a.x-b.x);}
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function limit(p,margin=10){const d=Math.hypot(p.x,p.y),m=T.radius-margin; if(d<=m||d<1e-6)return {x:p.x,y:p.y}; return {x:p.x*m/d,y:p.y*m/d};}
function makeRun(config={},rng=Math.random){
 config={...savedDefault.config,...config};
 const phaseIndex=0,phase=PHASES[phaseIndex];
 const player={x:0,y:T.radius*.54,hp:100,alive:true,crystallized:false,shield:0,pulseSince:null};
 const party=Array.from({length:Math.max(0,(config.party||4)-1)},(_,i)=>({id:i+1,angle:Math.PI/2+(i-1.5)*.06,x:0,y:T.radius*.54+16*i,alive:true,immuneUntil:0,knocked:0}));
 const anchor=M.create();
 return {config:{...config},rng,phaseIndex,phase,hp:phase.hp+T.prepStartOffset,stage:'prep',stageTimer:0,elapsed:0,skippedCombat:0,done:false,paused:false,message:'Watch HP, move into position, and group the coming Rush patterns.',events:[],
  player,party,anchor,clickTarget:null,stackAngle:null,stackLocked:null,stackOrigin:null,
  hazards:[],rushes:[],circles:[],supportZones:[],breath:null,boss:{x:0,y:T.radius*.54-25,angle:-Math.PI/2,pose:'idle',visible:true,targetId:0,nextAttack:3},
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
function setupPhase(run,index){if(index>run.phaseIndex){run.skippedCombat+=T.skippedCombat;run.supportZones=[];for(const p of roster(run)){p.pulseSince=null;p.blessedUntil=0;p.shield=0;}run.boss.x=run.player.x;run.boss.y=run.player.y-25;run.boss.nextAttack=run.elapsed+3;}run.phaseIndex=index; run.phase=PHASES[index]; run.hp=run.phase.hp+T.prepStartOffset; run.stage='prep'; run.stageTimer=0; run.mechanic={script:[],cursor:0,index:0,active:false,circleIndex:0}; run.rushes=[]; run.circles=[]; run.breath=null; run.stackLocked=null; run.stackOrigin=null; run.clickTarget=null; run.action.mode=null; setBossPose(run,'idle'); if(index===3&&!run.skip50Shown){run.skip50Shown=true; note(run,(run.metrics.preserved?'All four sanctuary areas preserved. ':'Pre-50% placement compromised: '+resultCardinals(run)+'. ')+'50% is handled in the separate Horse DDR simulator. Prepare for 40% Rush.');} else note(run,`Prepare for ${run.phase.label} Rush.`); }
function start(){M.warmActors(saved.config.party,saved.config.difficulty==='hs'?'hs':undefined);if(raf)cancelAnimationFrame(raf);clearInput();r=makeRun(saved.config);acc=0;lastHud=-Infinity;render();last=performance.now();raf=requestAnimationFrame(tick);}
function leave(){M.setupReset('rush');cameraStick?.dispose();cameraStick=null;if(raf)cancelAnimationFrame(raf);raf=0;releaseMobile?.();releaseMobile=null;clearInput();r=null;mounted=null;acc=0;flagLoaded=false;rebinding=null;const host=root();if(host)host.innerHTML='';}
const SHIELD=Object.freeze({easy:5,normal:2.2,realistic:1.5}); // circle/stomp damage units, not real HP
const hsClock=run=>run.elapsed+run.skippedCombat;
const hsRecord=run=>run.config.difficulty==='hs'?'hs-'+run.config.hsDifficulty:run.config.difficulty;
function inPulse(run,who){return who.pulseSince!=null&&run.elapsed-who.pulseSince>=1-1e-7&&run.supportZones.some(z=>run.elapsed<z.until&&dist(who,z.p)<=T.pulseRadius);}
function updatePulse(run){run.supportZones=run.supportZones.filter(z=>run.elapsed<z.until);for(const p of roster(run)){const inside=p.alive&&run.supportZones.some(z=>dist(p,z.p)<=T.pulseRadius);if(inside){p.pulseSince??=run.elapsed;if(inPulse(run,p))p.hp=100;}else p.pulseSince=null;}}
function activeImmunity(run,who){const t=run.elapsed;return t<(who.blessedUntil||0)||inPulse(run,who)||(who===run.player?(t<run.buffs.ironUntil||t<run.buffs.trustUntil||t<run.buffs.danceUntil||t<run.buffs.finalUntil):t<(who.immuneUntil||0));}
function absorb(run,who,cost=1){if(run.elapsed<(who.blessedUntil||0))return true;const shield=(who.shield||0)>0;if(shield)who.shield=Math.max(0,who.shield-cost);return shield||activeImmunity(run,who);}
function groundTarget(caster,p,range){const d=dist(caster,p),f=d>range?range/d:1;return limit({x:caster.x+(p.x-caster.x)*f,y:caster.y+(p.y-caster.y)*f});}
function castSupport(run,id,target,caster=run.player){if(!caster.alive||hsClock(run)<run.cooldowns[id])return false;const now=run.elapsed,clock=hsClock(run);if(id==='echoes'||id==='pulse'){if(!target)return false;const p=groundTarget(caster,target,id==='pulse'?T.pulseRange:T.echoesRange);if(id==='echoes'){const strength=SHIELD[run.config.difficulty==='hs'?run.config.hsDifficulty:'normal']||SHIELD.realistic;for(const who of roster(run))if(who.alive&&(who===caster||dist(who,p)<=T.echoesRadius))who.shield=strength;run.echoFX={p,until:now+.65};run.cooldowns.echoes=clock+T.echoesCooldown;note(run,'Echoes of Salvation cast.');}else{run.supportZones.push({p,until:now+T.pulseDuration});run.cooldowns.pulse=clock+T.pulseCooldown;note(run,'Pulse of Purification placed.');}}else if(id==='blessing'){for(const who of roster(run))if(who.alive)who.blessedUntil=now+T.blessingDuration;run.cooldowns.blessing=clock+T.blessingCooldown;note(run,'Blessing of Protection active.');}else return false;run.action.mode=null;return true;}
function autoSupport(run){if(run.config.difficulty!=='normal')return;const hs=run.party.find(p=>p.alive)||run.player;if(run.stage==='mechanic'){const next=run.mechanic.script[run.mechanic.cursor];if(next&&['stomp','circle-hit'].includes(next.type)&&next.t-run.stageTimer<.4&&roster(run).some(p=>p.alive&&!activeImmunity(run,p)&&!(p.shield>0))){if(!castSupport(run,'echoes',run.player,hs))castSupport(run,'blessing',null,hs);}const c=run.circles.find(c=>c&&!c.hit);if(c&&hsClock(run)>=run.cooldowns.pulse)castSupport(run,'pulse',run.player,hs);}}
function beginMechanic(run){run.stage='mechanic'; run.stageTimer=0; run.mechanic.active=true; run.mechanic.cursor=0; run.mechanic.index=0; run.stackOrigin={x:run.player.x,y:run.player.y}; run.stackLocked=Math.atan2(run.player.y,run.player.x); const script=[]; let t=0;
 script.push({t:1,type:'pose',pose:'rear'});
 script.push({t:T.stompWindup,type:'stomp'});
 script.push({t:T.stompWindup+.65,type:'center-land'});
 t=T.stompWindup+T.stompRecover;
 for(let i=0;i<3;i++){
   script.push({t,type:'rush-telegraph',index:i});
   script.push({t:t+T.rushTelegraph,type:'rush-hit',index:i});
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
function rushSafe(run,p,angle){return !A.stripContains({angle,width:T.rushWidth},p,8);}
function circleCenter(run){const target=roster(run).find(p=>p.alive&&(p.id||0)===run.boss.targetId)||run.player;return {x:target.x,y:target.y}; }
function applyKnockback(run,who,from,amt=T.knockback){let dx=who.x-from.x,dy=who.y-from.y;if(Math.hypot(dx,dy)<.001){dx=who.x||1;dy=who.y;}const d=Math.hypot(dx,dy)||1; const next=limit({x:who.x+dx*amt/d,y:who.y+dy*amt/d}); who.x=next.x; who.y=next.y; if(who!==run.player)who.knocked=run.elapsed+.45; run.metrics.knockbacks++; if(checkHazardCollision(run,who,true)==='red'){ if(who===run.player)kill(run,'Knocked into corrupted ground.'); else who.alive=false; }}
function kill(run,msg){if(!run.player.alive)return; run.player.alive=false; run.metrics.deaths++; run.done=true; run.result='failed'; note(run,msg); finish(run);}
function circleHit(run,index){const c=run.circles[index]; if(!c)return; c.hit=true; c.hitAt=run.elapsed; for(const who of roster(run)){if(!who.alive||who===run.player&&run.anchor.flight)continue; if(dist(who,c.p)<=T.circleRadius){ if(absorb(run,who)){run.metrics.protected++; continue;} applyKnockback(run,who,c.p); if(who===run.player && run.player.alive) note(run,'Circular hit: you were not protected from knockback.'); }} }
function stompHit(run){run.stompFX={p:{x:run.boss.x,y:run.boss.y},at:run.elapsed};setBossPose(run,'jump'); for(const who of roster(run)){if(!who.alive||who===run.player&&run.anchor.flight)continue; if(Math.hypot(who.x-run.boss.x,who.y-run.boss.y)<=T.stompRadius){ if(absorb(run,who))continue; applyKnockback(run,who,run.boss,T.knockback*1.05); }} note(run,'Rear-stomp resolved. The horse jumps away and begins the Rush sequence.');}
function makeBreath(run){const targets=roster(run).filter(x=>x.alive); const target=targets[Math.floor(Math.random()*targets.length)]||run.player; const angle=Math.atan2(target.y-run.boss.y,target.x-run.boss.x); run.breath={angle,targetId:target===run.player?0:target.id,lockAt:run.elapsed,visibleAngle:T.breathVisibleAngle,damageAngle:T.breathDamageAngle,ticks:0,active:true}; run.boss.angle=angle; note(run,`${target===run.player?'You':'A party member'} were targeted by Breath. Once it locks, run hard out of the lane.`);}
function breathContains(run,p,damage=false){const b=run.breath; if(!b)return false; const rel={x:p.x-run.boss.x,y:p.y-run.boss.y}; const forward=Math.cos(b.angle)*rel.x+Math.sin(b.angle)*rel.y; if(forward<0||forward>T.radius*2) return false; const side=Math.abs(-Math.sin(b.angle)*rel.x+Math.cos(b.angle)*rel.y); const half=lerp(T.breathOrigin,(damage?Math.tan(T.breathDamageAngle/2):Math.tan(T.breathVisibleAngle/2))*Math.max(forward,0)+T.breathOrigin,1); return side<=half; }
function breathTick(run,tick){ if(!run.breath) return; run.breath.ticks=tick; for(const who of roster(run)){ if(!who.alive) continue; if(breathContains(run,who,true)){ if(tick>=3){ if(who===run.player) kill(run,'You were caught by the final Breath tick.'); else who.alive=false; } } } if(run.player.alive&&tick<3) note(run,'Breath tick hit. The final tick is lethal.'); }
function completePhase(run){run.metrics.completed++; run.metrics.phaseNotes.push({phase:run.phase.label,preserved:run.metrics.preserved,cardinals:{...run.metrics.cardinals},coverage:{...run.metrics.coverage}}); if(run.phaseIndex>=PHASES.length-1){ run.done=true; run.result=run.player.alive&&(run.config.difficulty!=='hs'||run.party.every(p=>p.alive))?'cleared':'failed'; note(run,run.result==='cleared'?'Storm Rush practice complete.':`Practice failed: ${run.party.filter(p=>!p.alive).length} teammates lost.`); finish(run); return; } const next=run.phaseIndex+1; setupPhase(run,next);}
function finish(run){ run.stage='result'; if(run.result==='cleared'&&(run.config.difficulty!=='hs'||!run.config.guided)){ saved.records[hsRecord(run)]=Math.max(saved.records[hsRecord(run)]||0,run.metrics.completed); persist(); } hud(); draw(); }
function checkHazardCollision(run,who,allowGreen){ for(const h of run.hazards){ const age=run.elapsed-h.created; const active=age<0?null:run.elapsed<h.redUntil?'red':run.elapsed<h.greenUntil?'green':null; if(!active) continue; if(A.stripContains(h,who)){ if(active==='red'){ return 'red'; } if(allowGreen||active==='green'){ if(who===run.player&&!who.crystallized){ who.crystallized=true; who.crystallizedAt=run.elapsed; note(run,'You touched crystallized ground and were slowed.'); } return 'green'; } } } return null; }
function phaseLabel(run){return `${run.phase.label} Rush${run.phase.breath?' + Breath':''}`;}
function pressAction(id){ if(!r||r.done||r.paused)return; const now=r.elapsed; if(id==='anchor'){ if(now<r.buffs.finalUntil||now<r.buffs.danceUntil) return; r.action.mode=null;M.toggle(r.anchor,now); return; }
 if(r.config.difficulty==='normal') return;
 if(r.config.difficulty==='hs'){
   if((id==='pulse'||id==='echoes')&&hsClock(r)>=r.cooldowns[id]){r.anchor.loaded=false;r.action.mode=r.action.mode===id?null:id;r.clickTarget=null;note(r,r.action.mode?'Select a ground target.':'Targeting cancelled.');}
   if(id==='blessing')castSupport(r,id,null);
 } else {
   if(id==='iron'&&now>=r.cooldowns.iron){ r.buffs.ironUntil=now+T.ironWillDuration; r.cooldowns.iron=now+999; note(r,'Iron Will active.'); }
   if(id==='trust'&&now>=r.cooldowns.trust){ r.buffs.trustUntil=now+T.shieldDuration; r.cooldowns.trust=now+18; note(r,'Shield of Trust activated.'); }
   if(id==='dance'&&now>=r.cooldowns.dance){ r.buffs.danceUntil=now+T.danceDuration; r.cooldowns.dance=now+18; note(r,'Dance of Death active. You cannot use other skills during the dance.'); }
   if(id==='final'&&now>=r.cooldowns.final){ r.buffs.finalUntil=now+T.finalShotDuration; r.cooldowns.final=now+80; r.anchor.loaded=false; note(r,'Final Shot active. Shift-click to teleport.'); }
 }
}
function keyFor(action){return saved.keys[action]||DEFAULT_KEYS[action]||'';}
function onKey(e,down){ if(rebinding&&down&&root()){ saved.keys[rebinding]=e.key.toLowerCase(); rebinding=null; persist(); return render(); } if(!r||!root()||e.target?.closest?.('input,select,textarea,[contenteditable]')) return; const k=e.key.toLowerCase(); const ids=['anchor','pause',...(r.config.difficulty==='hs'?['pulse','blessing','echoes']:r.config.difficulty==='veteran'?['iron','trust','dance','final']:[])];const action=ids.find(id=>saved.keys[id].toLowerCase()===k); if(action&&down){ e.preventDefault();if(e.repeat)return;if(action==='pause'){commandPause();return;} pressAction(action); hud(); return; }
 if(down&&!e.repeat&&(k==='z'||k==='x')){e.preventDefault();rotate(k==='z'?-Math.PI/12:Math.PI/12);return;}
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){ down?held.add(k):held.delete(k); if(down) e.preventDefault(); }
 if(k==='escape'&&!down){ held.clear(); if(r){ r.anchor.loaded=false; r.clickTarget=null; }} }
function controlVector(){ let x=touch.x,y=touch.y; if(held.has('a')||held.has('arrowleft'))x-=1; if(held.has('d')||held.has('arrowright'))x+=1; if(held.has('w')||held.has('arrowup'))y-=1; if(held.has('s')||held.has('arrowdown'))y+=1; const d=Math.max(1,Math.hypot(x,y)); return {x:x/d,y:y/d,m:Math.hypot(x,y)>.03}; }
function cameraAngle(run){const p=run.player;switch(run.config.camera){case 'center':return Math.atan2(-p.y,-p.x)+Math.PI/2;case 'edge':return Math.atan2(p.y,p.x)+Math.PI/2;case 'south':return Math.PI;case 'east':return Math.PI/2;case 'west':return -Math.PI/2;case 'custom':return run.camera.angle;default:return 0;}}
function rotateCamera(run,delta){run.camera.angle=wrap(cameraAngle(run)+delta);run.config.camera='custom';return run.camera.angle;}
 function project(run,p,canvas){ const a=cameraAngle(run),cos=Math.cos(-a),sin=Math.sin(-a); const dx=p.x-run.player.x,dy=p.y-run.player.y; const rx=dx*cos-dy*sin, ry=dx*sin+dy*cos; return {x:canvas.width/2+rx*run.config.zoom, y:canvas.height*.63+ry*run.config.zoom*run.config.pitch}; }
 function unproject(run,sp,canvas){ const a=cameraAngle(run), cos=Math.cos(a), sin=Math.sin(a); const rx=(sp.x-canvas.width/2)/run.config.zoom, ry=(sp.y-canvas.height*.63)/(run.config.zoom*run.config.pitch); return limit({x:run.player.x+rx*cos-ry*sin, y:run.player.y+rx*sin+ry*cos}); }
function maybeMove(run,dt){ const vec=controlVector(); const speed=T.moveSpeed*(run.player.crystallized?0.65:1); if(run.player.crystallized&&run.elapsed-(run.player.crystallizedAt||run.elapsed)>2.2) run.player.crystallized=false; if(M.advance(run.anchor,run.player,run.elapsed)) return; if(vec.m){ const a=cameraAngle(run),c=Math.cos(a),s=Math.sin(a);const v={x:run.player.x+(c*vec.x-s*vec.y)*speed*dt,y:run.player.y+(s*vec.x+c*vec.y)*speed*dt}; Object.assign(run.player,limit(v)); run.clickTarget=null; return; }
 if(run.clickTarget){ const d=dist(run.player,run.clickTarget); if(d<2){ run.clickTarget=null; return; } const m=Math.min(d,speed*dt); Object.assign(run.player,limit({x:run.player.x+(run.clickTarget.x-run.player.x)*m/d,y:run.player.y+(run.clickTarget.y-run.player.y)*m/d})); }}
function updateParty(run,dt){for(const [i,p] of run.party.entries()){if(!p.alive)continue;if(p.knocked>run.elapsed)continue;const a=Math.atan2(run.player.y,run.player.x),offset=(i-(run.party.length-1)/2)*8;const follow=run.stage==='prep'?run.boss:run.player;let target=limit({x:follow.x+Math.cos(a)*T.npcFollow-Math.sin(a)*offset,y:follow.y+Math.sin(a)*T.npcFollow+Math.cos(a)*offset});const tell=run.rushes.find(q=>q.telegraph&&q.resolveAt>run.elapsed);if(tell){const l=A.stripLocal(tell,p),goal=A.stripLocal(tell,target);if((p.dodgeIndex===tell.index&&p.dodgePhase===run.phaseIndex)||(l.forward>=-8&&Math.abs(l.lateral)<tell.width/2+34)){const sign=p.dodgeIndex===tell.index&&p.dodgePhase===run.phaseIndex?p.dodgeSide:(Math.abs(goal.lateral)>5?Math.sign(goal.lateral):Math.sign(l.lateral)||1);p.dodgeIndex=tell.index;p.dodgePhase=run.phaseIndex;p.dodgeSide=sign;const x=Math.cos(tell.angle),y=Math.sin(tell.angle),side=sign*(tell.width/2+34),f=Math.min(l.forward,T.radius-45);target=limit({x:x*f-y*side,y:y*f+x*side});}}if(run.breath?.active&&breathContains(run,p,true)){const a=run.breath.angle,side=Math.sign(-Math.sin(a)*(p.x-run.boss.x)+Math.cos(a)*(p.y-run.boss.y))||1;target=limit({x:p.x-Math.sin(a)*side*220,y:p.y+Math.cos(a)*side*220});}const safe=q=>!run.hazards.some(h=>run.elapsed<h.greenUntil&&A.stripContains(h,q,2));const route=(q)=>{const d=dist(p,q),n=Math.max(1,Math.ceil(d/8));for(let j=1;j<=n;j++){const u=j/n;if(!safe({x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u}))return false;}return true;};if(!route(target)){const a=ang(target,p);const opts=[];for(const delta of [0,.35,-.35,.7,-.7,1.2,-1.2,1.57,-1.57,2.4,-2.4]){const q=limit({x:p.x+Math.cos(a+delta)*32,y:p.y+Math.sin(a+delta)*32});if(route(q))opts.push(q);}opts.sort((a,b)=>dist(a,target)-dist(b,target));target=opts[0]||p;}const d=dist(p,target);if(d>.5){const m=Math.min(d,T.moveSpeed*.94*dt);Object.assign(p,limit({x:p.x+(target.x-p.x)*m/d,y:p.y+(target.y-p.y)*m/d}));}}}
function handleMechanicEvent(run,ev){ switch(ev.type){ case 'pose': setBossPose(run,ev.pose); break; case 'stomp': stompHit(run); break; case 'center-land':run.boss.x=0;run.boss.y=0;setBossPose(run,'idle');break; case 'rush-telegraph': {const targets=roster(run).filter(p=>p.alive);if(!targets.length)break;const target=targets[Math.min(targets.length-1,Math.floor(run.rng()*targets.length))];const angle=Math.atan2(target.y,target.x);const targetId=target===run.player?0:target.id;run.stackLocked=angle;run.boss.targetId=targetId;run.rushes.push({angle,targetId,width:T.rushWidth,telegraph:true,resolveAt:run.elapsed+T.rushTelegraph,index:ev.index,phase:run.phaseIndex});run.boss.angle=angle;setBossPose(run,'scratch');break;} case 'rush-hit': {const i=run.rushes.findIndex(q=>q.telegraph&&q.index===ev.index&&q.phase===run.phaseIndex);if(i<0)break;const tell=run.rushes.splice(i,1)[0];setBossPose(run,'run');spawnRush(run,tell.angle,ev.index);for(const who of roster(run)){if(!who.alive)continue;if(who===run.player&&run.anchor.flight)continue;if(!rushSafe(run,who,tell.angle)){if(who===run.player)kill(run,'A Rush line hit you.');else who.alive=false;}}break;} case 'circle-telegraph': { setBossPose(run,'idle'); const p=circleCenter(run); run.circles[ev.index]={p,spawn:run.elapsed,hit:false}; if(run.config.guided) note(run,ev.index===2?'Third circle can be escaped if needed.':'Circle telegraph started.'); break; }
 case 'circle-hit': circleHit(run,ev.index); break; case 'breath-lock': makeBreath(run); setBossPose(run,'breath'); break; case 'breath-tick': breathTick(run,ev.tick); break; case 'complete': completePhase(run); break; }
}
function step(dt=T.step){ if(!r||r.done||r.paused)return; const run=r; run.elapsed+=dt; run.stageTimer+=dt; maybeMove(run,dt); if(run.stage==='prep'){const d=dist(run.boss,run.player);if(d>25){const m=Math.min(d-25,95*dt);run.boss.x+=(run.player.x-run.boss.x)*m/d;run.boss.y+=(run.player.y-run.boss.y)*m/d;run.boss.angle=ang(run.player,run.boss);if(run.boss.pose!=='run')setBossPose(run,'run');}else if(run.boss.pose!=='idle'&&run.elapsed-(run.boss.poseAt||0)>.45)setBossPose(run,'idle');if(run.elapsed>=(run.boss.nextAttack||0)){run.boss.nextAttack=run.elapsed+3;setBossPose(run,'scratch');for(const who of roster(run))if(who.alive&&dist(who,run.boss)<45&&!absorb(run,who,.15))who.hp=Math.max(1,(who.hp||100)-8);}} updateParty(run,dt);updatePulse(run);autoSupport(run);for(const p of run.party)if(p.alive&&checkHazardCollision(run,p,false)==='red'){p.alive=false;run.metrics.deaths++;} if(!run.anchor.flight&&checkHazardCollision(run,run.player,false)==='red') kill(run,'You stepped on active corrupted ground.');
 if(run.stage==='prep'){ run.hp=Math.max(run.phase.hp,run.hp-dt*T.prepSpeed); if(run.hp<=run.phase.hp+1e-6){ run.hp=run.phase.hp; beginMechanic(run); }}
 else if(run.stage==='mechanic'){ while(run.mechanic.cursor<run.mechanic.script.length&&run.stageTimer+1e-8>=run.mechanic.script[run.mechanic.cursor].t){ const ev=run.mechanic.script[run.mechanic.cursor++]; handleMechanicEvent(run,ev); if(run.done) break; } }
 }
function resultCardinals(run){ return ['north','east','south','west'].map(k=>`${k[0].toUpperCase()}: ${run.metrics.cardinals[k]?'Clear':`Compromised (${Math.max(1,Math.round((run.metrics.coverage?.[k]||0)*100))}% approx.)`}`).join(' · '); }
function hud(){ if(!r)return; const set=(id,v)=>{const e=$(id); if(e&&e.textContent!==v)e.textContent=v;}; set('rush-phase',phaseLabel(r)); set('rush-hp',`${r.hp.toFixed(2)}%`); set('rush-difficulty',r.config.difficulty==='hs'?`Harmonic Saint · ${r.config.hsDifficulty} · ${roster(r).filter(p=>p.alive).length}/${roster(r).length} alive`:r.config.difficulty==='veteran'?'Veteran':'Normal'); set('rush-status',`${r.message}${r.phaseIndex<=2&&r.config.guided?` · ${resultCardinals(r)}`:''}`); set('rush-cardinals',r.phaseIndex<=2?(r.config.guided?resultCardinals(r):'Preserve room for 50%.'):'Pre-50%: '+resultCardinals(r)); const bar=$('rush-hp-fill'); if(bar) bar.style.width=`${r.hp}%`; const btn=q=>root()?.querySelector(`[data-rush="${q}"]`);
 const pause=btn('pause'); if(pause) pause.textContent=r.paused?'Resume':'Pause'; const anchor=btn('anchor'); if(anchor){ anchor.disabled=r.done||r.paused||r.elapsed<r.buffs.finalUntil||r.elapsed<r.buffs.danceUntil; M.skillState(anchor,r.anchor.loaded?'Loaded':M.active(r.anchor,r.elapsed)?'Traveling':anchor.disabled?'Unavailable':'Ready');if(anchor.getAttribute('aria-pressed')!==String(r.anchor.loaded))anchor.setAttribute('aria-pressed',String(r.anchor.loaded)); }
 for(const id of ['iron','trust','dance','final','pulse','blessing','echoes']){ const b=btn(id); if(!b) continue; const remaining=Math.max(0,r.cooldowns[id]-(['pulse','blessing','echoes'].includes(id)?hsClock(r):r.elapsed)); b.disabled=r.paused||r.done||remaining>0; M.skillState(b,remaining>0?(id==='iron'?'Spent':remaining.toFixed(1)+'s'):r.action.mode===id?'Loaded':'Ready'); }
}
function drawArena(ctx,run,canvas){const pr=p=>project(run,p,canvas);A.ground(ctx,pr,run.stage==='mechanic');A.landmarks(ctx,pr);}
function drawRectStrip(ctx,run,canvas,angle,width,color,alpha=1){const pts=A.stripPoints(angle,width).map(p=>project(run,p,canvas));ctx.globalAlpha=alpha;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.globalAlpha=1;}
function drawBoss(ctx,run,canvas){ const dash=run.rushes.find(rt=>!rt.telegraph&&run.elapsed<=rt.resolveAt), visual=dash?polar(dash.angle,T.radius*clamp(1-(dash.resolveAt-run.elapsed)/.4,0,1)):run.boss; const b=project(run,visual,canvas), facing=Math.cos(run.boss.angle-cameraAngle(run))>=0?1:-1; if(g.MIDIR_BRONTANAS_ART?.paint(ctx,b.x,b.y,run.config.zoom,facing,dash?'run':run.boss.pose,run.elapsed-(run.boss.poseAt??0)))return; ctx.save(); ctx.translate(b.x,b.y); const rearing=run.boss.pose==='rear'; const scratch=run.boss.pose==='scratch'; ctx.fillStyle='#41535f'; ctx.strokeStyle='#6be1d5'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(0,0,18,28,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0,-26,10,18,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#6be1d5'; ctx.beginPath(); ctx.arc(4,-28,3,0,TAU); ctx.fill(); ctx.fillStyle='rgba(107,225,213,.5)'; ctx.beginPath(); ctx.moveTo(-8,-40); ctx.lineTo(-2,-55); ctx.lineTo(5,-42); ctx.fill(); ctx.fillStyle='#2c3942';
 const legY=rearing?-6:18; for(const x of [-9,9]){ ctx.fillRect(x-2,legY,4,rearing?18:26); } if(rearing){ ctx.fillRect(-9,-10,4,18); ctx.fillRect(7,-10,4,18); } else if(scratch){ ctx.fillRect(-12,0,4,24); ctx.fillRect(9,8,4,28); } else { ctx.fillRect(-9,0,4,24); ctx.fillRect(7,0,4,24); } ctx.restore(); }
function pulseShortcuts(run){return [0,Math.PI/2,Math.PI,3*Math.PI/2].map(a=>groundTarget(run.player,{x:run.player.x+Math.cos(a+cameraAngle(run))*T.pulseRadius,y:run.player.y+Math.sin(a+cameraAngle(run))*T.pulseRadius},T.pulseRange));}
function worldRing(ctx,run,canvas,p,rr,fill,stroke){ctx.beginPath();for(let i=0;i<=64;i++){const a=i*TAU/64,q=project(run,{x:p.x+Math.cos(a)*rr,y:p.y+Math.sin(a)*rr},canvas);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function drawActors(ctx,run,canvas){const projectActor=p=>project(run,p,canvas),override=run.config.difficulty==='hs'?'hs':undefined;for(const p of [run.player,...run.party].filter(p=>p.alive).sort((a,b)=>projectActor(a).y-projectActor(b).y)){M.paintActor(ctx,p,projectActor,run.config.zoom,run.elapsed,p===run.player?0:p.id,override,!!p.knocked&&p.knocked>run.elapsed,!!p.crystallized);}for(const p of roster(run))if(p.alive&&(p.shield>0||inPulse(run,p)||run.elapsed<(p.blessedUntil||0))){const q=projectActor(p);ctx.strokeStyle=p.shield>0?'#7de0fc':'#f4db8c';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x,q.y-17*run.config.zoom,13*run.config.zoom,22*run.config.zoom,0,0,TAU);ctx.stroke();if(p.shield>0){ctx.fillStyle='#152a3c';ctx.fillRect(q.x-12,q.y-43*run.config.zoom,24,3);ctx.fillStyle='#7de0fc';ctx.fillRect(q.x-12,q.y-43*run.config.zoom,24*Math.min(1,p.shield/(SHIELD[run.config.hsDifficulty]||1.5)),3);}}const me=projectActor(run.player);if(run.action.mode){const isPulse=run.action.mode==='pulse',range=isPulse?T.pulseRange:T.echoesRange;worldRing(ctx,run,canvas,run.player,range,null,'#7de0fc');if(run.action.preview){worldRing(ctx,run,canvas,groundTarget(run.player,run.action.preview,range),isPulse?T.pulseRadius:T.echoesRadius,'#69d6ff24','#7de0fc');}if(isPulse)for(const p of pulseShortcuts(run)){const q={x:run.player.x+(p.x-run.player.x)*.35,y:run.player.y+(p.y-run.player.y)*.35};worldRing(ctx,run,canvas,q,12,'#69d6ff88','#e7f9ff');}}if(run.anchor.loaded){worldRing(ctx,run,canvas,run.player,M.ANCHOR.maxMeters*T.worldUnitsPerMeter,null,'#7dd8ff');}if(run.clickTarget){const c=projectActor(run.clickTarget);ctx.strokeStyle='#70d7ac';ctx.beginPath();ctx.arc(c.x,c.y,8,0,TAU);ctx.stroke();}}

function draw(ctx=null){ if(!root()||!r) return; const canvas=$('rush-canvas'); if(!canvas) return; if(!ctx) ctx=canvas.getContext('2d'); const run=r; drawArena(ctx,run,canvas);
 // Guided practice shows actual future sanctuary footprint, not a mandatory starting sector.
 if(run.config.guided&&run.phaseIndex<=2){for(const [i,k] of ['north','east','south','west'].entries()){const center=A.rock(i);ctx.beginPath();for(let j=0;j<64;j++){const q=polar(j*TAU/64,A.S),p=project(run,{x:center.x+q.x,y:center.y+q.y},canvas);j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.closePath();ctx.fillStyle=run.metrics.cardinals[k]?'rgba(80,190,210,.13)':'rgba(235,65,55,.21)';ctx.fill();ctx.strokeStyle=run.metrics.cardinals[k]?'#a8dfe7':'#f88375';ctx.lineWidth=1.6;ctx.stroke();}}
 // Shared effects are clipped to the arena and follow the existing world hitboxes.
 const v=V(),pr=p=>project(run,p,canvas);const strip=A.stripPoints;
 ctx.save();ctx.beginPath();for(let i=0;i<96;i++){const p=pr(polar(i*TAU/96,T.radius));i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.closePath();ctx.clip();
 for(const h of run.hazards){if(run.elapsed>=h.greenUntil)continue; if(v)v.gunk(ctx,pr,strip(h.angle,h.width),run.elapsed<h.redUntil);else drawRectStrip(ctx,run,canvas,h.angle,h.width,run.elapsed<h.redUntil?'#54221d':'#294331');}
 for(const rt of [...run.rushes].sort((a,b)=>Number(a.telegraph)-Number(b.telegraph))){if(run.elapsed>rt.resolveAt)continue; if(v)v.lane(ctx,pr,strip(rt.angle,rt.width),rt.telegraph?1-(rt.resolveAt-run.elapsed)/T.rushTelegraph:1,!rt.telegraph,rt.telegraph?0:1-(rt.resolveAt-run.elapsed)/.4);else drawRectStrip(ctx,run,canvas,rt.angle,rt.width,'rgba(205,43,43,.40)');}
 for(const c of run.circles){if(!c)continue;if(!c.hit)v?.circle(ctx,pr,c.p,T.circleRadius,(run.elapsed-c.spawn)/T.circleTelegraph);else if(run.elapsed-(c.hitAt??run.elapsed)<.48)v?.burst(ctx,pr,c.p,T.circleRadius,(run.elapsed-c.hitAt)/.48);}
 if(run.stompFX&&run.elapsed-run.stompFX.at<.46)v?.burst(ctx,pr,run.stompFX.p,T.stompRadius,(run.elapsed-run.stompFX.at)/.46,true);
 ctx.restore();
 // Pulse zone
 for(const z of run.supportZones)if(run.elapsed<z.until)worldRing(ctx,run,canvas,z.p,T.pulseRadius,'#69d6ff24','#7de0fc');if(run.echoFX&&run.elapsed<run.echoFX.until)worldRing(ctx,run,canvas,run.echoFX.p,T.echoesRadius,'#b7f5ff33','#d4faff');
 // Breath
 if(run.breath&&run.breath.active){ const b=run.boss; const pts=[]; const a=run.breath.angle,reach=T.radius*2; const w0=T.breathOrigin,w1=Math.tan(T.breathVisibleAngle/2)*reach+T.breathOrigin; const px=-Math.sin(a),py=Math.cos(a),dx=Math.cos(a),dy=Math.sin(a); const poly=[{x:b.x+px*w0,y:b.y+py*w0},{x:b.x+dx*reach+px*w1,y:b.y+dy*reach+py*w1},{x:b.x+dx*reach-px*w1,y:b.y+dy*reach-py*w1},{x:b.x-px*w0,y:b.y-py*w0}].map(p=>project(run,p,canvas)); ctx.beginPath(); poly.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.closePath(); ctx.fillStyle='rgba(229,163,61,.28)'; ctx.fill(); }
 drawBoss(ctx,run,canvas); drawActors(ctx,run,canvas);
}
const partyChoices=(min,max)=>Array.from({length:max-min+1},(_,i)=>{const n=i+min;return [n,n===1?'Solo':`${n} players`,n===1?'Practice on your own.':`${n-1} simulated teammates.`]});function wizardSteps(){const c=saved.config;return [{key:'difficulty',title:'Choose your role',description:'Choose how you will survive the knockback circles.',options:[['normal','Normal · Automatic HS','A simulated Harmonic Saint handles party protection.'],['hs','Harmonic Saint','Use your support skills to protect the party.'],['veteran','Veteran · Self immunity','Manage your own knockback immunity and dodge timing.']]},...(c.difficulty==='hs'?[{key:'hsDifficulty',title:'Healing gear difficulty',description:'Same encounter and cooldowns; only Echoes durability changes.',options:[['easy','Easy',"Here's an SL Healing Wand and some relics. You'll be fine."],['normal','Normal',"You brought your own NB wand and healing set effect? Nice."],['realistic','Realistic',"Are you sure you want to HS with that? I mean, it works but... Warn your party first."]]}]:[]),{key:'party',title:'Party size',description:'Living party members can be targeted by every Rush.',options:partyChoices(1,8)},{key:'guided',title:'Practice assistance',description:'Choose whether to display placement guidance.',options:[[false,'Standard Practice','Read the actual floor and attack cues yourself.'],[true,'Guided Practice','Show sanctuary footprints and placement feedback.']]},...(c.guided?[{key:'strategy',title:'Placement strategy',description:'Choose an example layout; your starting angle and direction remain free.',options:[['standard','Distributed','Preserve the cardinal sanctuary areas while spreading Rush lines.'],['compact','Compact','Fit the pre-50% lines into a confined area.']]}]:[])];}
function setupView(){const c=saved.config,btn=(id,label)=>`<button type="button" data-rush="${id}">${label}</button>`,num=(id,label,min,max,step)=>`<label>${label}<input data-rush-config="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${c[id]}"></label>`;return `<section class="card vt-shell pizza-shell rush-shell"><h2>Brí Leith · Gate 2 · Storm Rush</h2>${M.setupWizard('rush',c,wizardSteps(),`<div class="pizza-config">${num('zoom','Camera zoom',.9,2.5,.05)}${num('pitch','Camera pitch',.62,.92,.02)}<label>Camera<select data-rush-config="camera">${[['center','Face Center'],['edge','Face Edge'],['north','Face North'],['south','Face South'],['east','Face East'],['west','Face West'],['custom','Custom']].map(([v,n])=>`<option value="${v}" ${c.camera===v?'selected':''}>${n}</option>`).join('')}</select></label></div><p>Move with click/tap or WASD. Z/X rotate the camera; right-drag rotates, wheel zooms. The small camera stick rotates left/right and zooms only on straight up/down input. North is fixed by default. Anchor Rush is available unless Dance of Death or Final Shot is active. In Veteran, Shield of Trust timing is intended after the first Rush so it covers the first two circles while you dodge the second and third Rush. The third circle can often be escaped by movement. Use Horse DDR for separate 50% practice.</p><div class="pizza-key-grid">${Object.entries(saved.keys).map(([id,k])=>btn('key:'+id,`${id} · <b>${esc(rebinding===id?'Press key…':k.toUpperCase())}</b>`)).join('')}${btn('resetkeys','Reset keys')}</div>`)}<p class="hint">Local bests — Normal: ${saved.records.normal||0}/5 · HS Easy: ${saved.records['hs-easy']||0}/5 · Normal: ${saved.records['hs-normal']||0}/5 · Realistic: ${saved.records['hs-realistic']||0}/5 · Veteran: ${saved.records.veteran||0}/5</p></section>`;}
function simView(){const ids=['anchor',...(r.config.difficulty==='hs'?['pulse','blessing','echoes']:r.config.difficulty==='veteran'?['iron','trust','dance','final']:[])];const buttons=[`<div class="content-skillbar" aria-label="Skill buttons">${ids.map(id=>M.skillButton('rush',id,keyFor(id))).join('')}</div><div class="pizza-actionbar"><button data-rush="pause" type="button">Pause</button><button data-rush="quit" type="button">Quit</button></div>`];
 return `<section class="card vt-shell pizza-shell rush-shell"><div class="pizza-top"><strong id="rush-phase"></strong><span id="rush-difficulty"></span><span id="rush-cardinals"></span></div><div class="pizza-arena"><canvas id="rush-canvas" width="850" height="540"></canvas><div class="pizza-hp"><div><span>${esc('Boss HP')}</span><strong id="rush-hp"></strong></div><div class="pizza-hp-track"><i id="rush-hp-fill"></i></div></div></div>${buttons.join('')}<div class="ddr-camera"><label>Camera <select id="rush-live-camera">${[['center','Face Center'],['edge','Face Edge'],['north','Face North'],['south','Face South'],['east','Face East'],['west','Face West'],['custom','Custom']].map(([v,n])=>`<option value="${v}" ${r.config.camera===v?'selected':''}>${n}</option>`).join('')}</select></label></div><div class="pizza-touch content-dual-stick">${g.MIDIR_MOBILE_MOVE?.markup?.()||''}${M.cameraMarkup()}</div><p id="rush-status" class="pizza-status" role="status"></p></section>`; }
function render(){const host=root();if(!host)return;cameraStick?.dispose();cameraStick=null;releaseMobile?.();releaseMobile=null;const advancedOpen=!!host.querySelector('.content-setup details[open]');host.innerHTML=r?simView():setupView();if(advancedOpen&&!r){const d=host.querySelector('.content-setup details');if(d)d.open=true;}mounted=host;g.MIDIR_I18N?.apply(host);if(r){bindCanvas();cameraStick=M.bindCameraStick(host.querySelector('.content-camera-pad'),d=>rotate(d,false),d=>zoom(d,false));releaseMobile=g.MIDIR_MOBILE_MOVE?.bind(host.querySelector('.midir-mobile-movement'),(x,y)=>{touch={x,y};if(Math.hypot(x,y)>.03)r.clickTarget=null;});hud();draw();}}
function bindCanvas(){ const canvas=$('rush-canvas'); if(!canvas) return; const pos=e=>{const rect=canvas.getBoundingClientRect(), touch=e.touches?.[0]||e.changedTouches?.[0]; const cx=(touch?.clientX??e.clientX)-rect.left, cy=(touch?.clientY??e.clientY)-rect.top; return {x:cx*(canvas.width/rect.width),y:cy*(canvas.height/rect.height)}; };
 const handler=e=>{ if(!r||r.paused||r.done) return; let p=unproject(r,pos(e),canvas);if(r.action.mode){if(e.pointerType==='touch'&&r.action.mode==='pulse'){const choices=pulseShortcuts(r);const nearest=choices.sort((a,b)=>dist(a,p)-dist(b,p))[0];const side=groundTarget(r.player,p,T.pulseRadius);const short=pulseShortcuts(r).sort((a,b)=>dist(a,side)-dist(b,side))[0];if(dist(p,r.player)<T.pulseRadius+35&&dist(p,r.player)>12)p=short;else if(dist(nearest,p)<65)p=nearest;}castSupport(r,r.action.mode,p);draw();hud();return;} if(r.elapsed<r.buffs.finalUntil && (e.shiftKey||e.pointerType==='touch')){ const dest=M.landing(r.player,p,T.worldUnitsPerMeter,limit); if(dest){ r.player.x=dest.x; r.player.y=dest.y; note(r,'Final Shot teleport used.'); draw(); hud(); } return; }
 if(r.anchor.loaded){ if(M.begin(r.anchor,r.player,p,r.elapsed,T.worldUnitsPerMeter,limit)) { r.clickTarget=null; draw(); hud(); } return; }
 r.clickTarget=p; draw(); hud(); };
 canvas.addEventListener('pointermove',e=>{if(r?.action.mode&&e.pointerType==='mouse'){r.action.preview=unproject(r,pos(e),canvas);draw();}});canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();handler(e);});M.bindCameraDrag(canvas,rotate);canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?.1:-.1);},{passive:false});$('rush-live-camera')?.addEventListener('change',e=>{const angle=cameraAngle(r);r.config.camera=e.target.value;if(r.config.camera==='custom')r.camera.angle=angle;draw();}); }
function rotate(delta,paint=true){if(r){rotateCamera(r,delta);const sel=$('rush-live-camera');if(sel)sel.value='custom';if(paint)draw();}}
function zoom(delta,paint=true){if(r){r.config.zoom=clamp(r.config.zoom+delta,.9,2.5);if(paint)draw();}}
function commandPause(){if(!r||r.done)return;r.paused=!r.paused;clearInput();acc=0;last=performance.now();hud();draw();}
function mount(){ if(root()){A.preload();g.MIDIR_BRONTANAS_ART?.preload();V()?.prewarm();} render(); }
function action(id){if(M.setupAction('rush',id,wizardSteps(),(k,v)=>{saved.config[k]=v;persist();},render))return; if(id==='start') return start(); if(id==='resetkeys'){ saved.keys={...DEFAULT_KEYS}; persist(); return render(); } if(id.startsWith('key:')){ rebinding=id.slice(4); return render(); } if(!r){ return; } if(id==='quit'){ const doneCompleted=r.metrics.completed; r.done=true; note(r,'Practice ended by player.'); if(r.config.difficulty!=='hs')saved.records[r.config.difficulty]=Math.max(saved.records[r.config.difficulty]||0,doneCompleted); persist(); leave();return render();}if(id==='left')return rotate(-Math.PI/12);if(id==='right')return rotate(Math.PI/12);if(id==='in')return zoom(.15);if(id==='out')return zoom(-.15);if(id==='pause')return commandPause(); pressAction(id); hud(); draw(); }
function mountHost(){const host=root();if(!host){if(mounted||r)leave();return;}if(mounted!==host)mount();}
function tick(now){raf=0;if(!root()||!r)return leave();const dt=M.frameDelta(now-last);last=now;if(!r.paused&&!r.done&&!document.hidden){cameraStick?.advance(dt);acc+=dt;while(acc+1e-9>=T.step&&!r.done){step(T.step);acc-=T.step;}if(!r.done)draw();if(now-lastHud>=100||r.done){hud();lastHud=now;}}else acc=0;if(!r.done)raf=requestAnimationFrame(tick);}
if(hasDOM){
document.addEventListener('click',e=>{ const b=e.target.closest('[data-rush]'); if(b&&root()?.contains(b)){ e.preventDefault(); action(b.dataset.rush); }});
document.addEventListener('change',e=>{ const host=root(); if(!host) return; const el=e.target.closest('[data-rush-config]'); if(!el||r) return; const k=el.dataset.rushConfig; let v=el.value; if(k==='guided') v=v==='1'; else if(['party'].includes(k)) v=Math.round(Number(v)||0); else if(['zoom','pitch'].includes(k)) v=Number(v)||saved.config[k]; saved.config[k]=v; persist(); if(!el.closest('.content-setup-number'))render(); });
document.addEventListener('keydown',e=>onKey(e,true));document.addEventListener('keyup',e=>onKey(e,false));g.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden&&r&&!r.done){r.paused=true;clearInput();acc=0;hud();}});
}
const api={T,SHIELD,castSupport,absorb,inPulse,updatePulse,hsClock,groundTarget,pulseShortcuts,makeRun,step:(run,secs)=>{const target=run.elapsed+secs; while(run.elapsed+1e-7<target&&!run.done){ const dt=Math.min(T.step,target-run.elapsed); r=run; step(dt);} return run; },beginMechanic,updateCardinals,rushSafe,circleCenter,breathContains,spawnRush,setupPhase,handleMechanicEvent,cameraAngle,rotateCamera,project,unproject,checkHazardCollision};
g.MIDIR_CONTENT_RUSH=api;
g.MIDIR_RUSH_UI={exportState:()=>JSON.parse(JSON.stringify(saved)),importState:v=>{saved=sanitize(v); persist(); if(root()){leave(); render();}},view:()=>'<div id="rush-root"></div>',mount:mountHost,leave,achievementPlaying:()=>!!r&&!r.done&&!r.paused&&!!root()};
})(typeof window==='undefined'?globalThis:window);
