/* Read-only encounter playback; independent of simulator state and profile rewards. */
(function(g){'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),id=v=>String(v??''),finite=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
const SLICE=Math.PI/4, TAU=Math.PI*2;
const GIANT_INDEX={7614:0,7613:1,7612:2,7611:3},GIANT_HOURS=[1,5,7,11];
const attacks={52300:'combo',52301:'spin',52302:'throw',52303:'stomp',52304:'slam',52305:'double',52306:'uppercut'};
const upper=(arr,t,key='t')=>{let l=0,h=arr.length;while(l<h){const m=(l+h)>>1;if(arr[m][key]<=t)l=m+1;else h=m}return l};
const range=(arr,lo,hi)=>arr.slice(upper(arr,lo-1e-8),upper(arr,hi));
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// Replay condition display uses actual boss-instance intervals. Equivalent
// debuff families share a slot, but independent physical/magic peel icons do not.
const DEBUFFS=[
 [1164,'physical','Physical Defense Reduction','GUI_condition_change04_15_1.png'],
 [1165,'magical','Magic Defense Reduction','GUI_condition_change04_0_2.png'],
 [1166,'amplification','Damage Amp','GUI_condition_change04_1_2.png'],
 [426,'amplification','Death Mark','gui_condition_change03_0_7.png'],
 [1093,'peel-physical','Protection Max Decreased','gui_condition_change03_3_7.png'],
 [1094,'peel-magical','Magic Protection Max Decreased','gui_condition_change03_4_7.png'],
 [211,'pet1','Bone Dragon · Devil’s Dash','gui_condition_change_12_4.png'],
 [912,'pet1','Purrling · Furious Charge','gui_condition_change04_4_0.png'],
 [913,'pet1','Purrling · Furious Charge','gui_condition_change04_4_0.png'],
 [392,'pet2','Mir Dragon · Lightning Breath','gui_condition_change04_5_0.png'],
 [504,'pet2','Ceraunus · Lightning Wave','gui_condition_change04_5_0.png'],
 [1138,'petamp','Lucky Clover','gui_condition_change04_11_0.png'],
 [716,'petamp','Foxyquinn’s Mark','GUI_condition_change03_7_1.png'],
 [598,'kart','Kart Bomb','gui_condition_change03_1_7.png'],
 [515,'fate','Aspect of Reversal','gui_condition_change02_2_3.png'],
 [803,'pall','Pall of Ruination','gui_condition_change03_2_3.png'],
 [519,'taunt','Tenacious Taunt','gui_condition_change02_6_3.png'],
 [551,'bleeding','Bleeding','gui_condition_change02_13_3.png'],
 [1176,'dissonance','Dissonance','gui_condition_change04_10_2.png'],
 [1178,'ebbing','Ebbing of Life','gui_condition_change04_15_2.png'],
 [940,'terra','Terra Scourge','gui_condition_change03_11_4.png'],
 [942,'caustic','Caustic Surge','gui_condition_change03_13_4.png'],
 [1161,'livewire','Live Wire','gui_condition_change04_2_2.png'],
 [1062,'deliver','Deliver Judgment · Slow','gui_condition_change03_10_7.png'],
 [1011,'attack','Attack Decreased','gui_condition_change03_6_5.png'],
 [1026,'hanged','The Hanged Man','gui_condition_change03_6_6.png']
];
function buildDebuffs(r,a,analysis){
 const targets=new Set(a.targetIds.map(id)),defs=new Map(DEBUFFS.map(d=>[d[0],d])),tracks={};
 for(const t of r.targets||[]){const key=id(t.entityId);if(!targets.has(key))continue;
  const from=Math.max(a.start,finite(t.firstSeen)?Number(t.firstSeen):a.start),to=Math.min(a.end,finite(t.lastSeen)?Number(t.lastSeen)+.999:a.end);
  tracks[key]=(t.conditions||[]).flatMap(c=>{
   const row=defs.get(Number(c.conditionId));if(!row||!finite(c.start)||!finite(c.end))return [];
   const start=Math.max(from,Number(c.start))-a.start,end=Math.min(to,Number(c.end))-a.start;if(end<=start)return [];
   const path='assets/icons/conditions/'+row[3];return [{status:row[0],slot:row[1],name:row[2],icon:g.MIDIR_ICON_URL?.(path)||path,t:start,end,carry:Number(c.start)<from}];
  }).sort((x,y)=>x.t-y.t);
 }
 const marks={};for(const lane of analysis?.lanes||[])for(const e of lane.events||[]){
  if(e.kind==='carry'||!targets.has(id(e.target)))continue;
  const slots=lane.id==='peel'?['peel-physical','peel-magical'].filter(slot=>!e.statuses?.length||e.statuses.includes(slot==='peel-physical'?1093:1094)):[lane.id];
  for(const slot of slots)(marks[id(e.target)]??=[]).push({slot,t:e.time,kind:e.kind});
 }
 return {tracks,marks};
}
function debuffsAt(model,target,t){
 const track=model.debuffs?.tracks[target]||[],marks=model.debuffs?.marks[target]||[],active=new Map();
 for(const c of track){if(c.t>t)break;if(c.end<=t)continue;const prev=active.get(c.slot);
  if(!prev||c.status===1166||prev.status!==1166&&c.t>=prev.t)active.set(c.slot,c);}
 return [...active.values()].map(c=>({...c,highlight:track.some(x=>x.slot===c.slot&&!x.carry&&x.t<=t&&t-x.t<1.15)||marks.some(x=>x.slot===c.slot&&x.t<=t&&t-x.t<1.15)})).sort((x,y)=>DEBUFFS.findIndex(d=>d[1]===x.slot)-DEBUFFS.findIndex(d=>d[1]===y.slot));
}
const G2_ARENA=Object.freeze({x:0,y:0,radius:226}),G2_SCALE=.25,G2_ANGLES=[-Math.PI/2,0,Math.PI/2,Math.PI];
const G2_ATTACKS={52351:'stomp',52352:'charge',52353:'charge',52354:'circle',52355:'circle',52356:'spit',52357:'spit',52358:'charge',52359:'jump',52360:'charge',52361:'charge',52362:'vortex'};
const polar=(a,r)=>({x:Math.cos(a)*r,y:Math.sin(a)*r});
const seeded=text=>{let n=2166136261;for(const c of String(text))n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296;};
function playerHealth(r,p,a){
 const target=(r.targets||[]).find(q=>id(q.entityId)===id(p.entityId)),byTime=new Map(),start=a.start;
 for(const h of target?.hp||[]){if(!finite(h.time)||!finite(h.currentHp)||!finite(h.maxHp)||Number(h.maxHp)<=0||h.time<start-10||h.time>a.end)continue;byTime.set(Number(h.time)-start,{t:Number(h.time)-start,value:100*Number(h.currentHp)/Number(h.maxHp)});}
 const hp=[...byTime.values()].sort((a,b)=>a.t-b.t);
 const conditions=(p.conditions||[]).filter(c=>[1,5].includes(Number(c.conditionId))&&finite(c.start)&&finite(c.end)&&c.end>=start&&c.start<=a.end).map(c=>({status:Number(c.conditionId),t: Number(c.start)-start,end:Number(c.end)-start}));
 return {hp,conditions};
}
function healthAt(p,t,death){
 const sample=p.hp?.[upper(p.hp,t)-1],valid=sample&&(!death||death.dead||sample.t>=death.t);
 const deadly=!death?.dead&&(p.conditions?.some(c=>c.status===1&&c.t<=t&&t<c.end)||valid&&sample.value<0);
 return {hp:death?.dead?0:valid?sample.value:null,deadly:!!deadly,crystal:!death?.dead&&p.conditions?.some(c=>c.status===5&&c.t<=t&&t<c.end)};
}
function gate2Phases(r,a,people,groups,forms){
 const boss=(r.targets||[]).find(q=>a.targetIds.map(id).includes(id(q.entityId))),hp=forms[0]?.hp||[],start=a.start,duration=a.end-start;
 const invisible=(boss?.conditions||[]).filter(c=>Number(c.conditionId)===23&&finite(c.start)&&finite(c.end)&&c.start>=start&&c.start<a.end).map(c=>({t:c.start-start,end:Math.min(duration,c.end-start)})).sort((a,b)=>a.t-b.t);
 const invulnerable=(boss?.conditions||[]).filter(c=>Number(c.conditionId)===277&&finite(c.start)&&finite(c.end)).map(c=>({t:c.start-start,end:c.end-start}));
 const clusters=[];for(const c of invisible){const last=clusters.at(-1);if(last&&c.t-last.end<=8){last.parts.push(c);last.end=Math.max(last.end,c.end);}else clusters.push({t:c.t,end:c.end,parts:[c]});}
 const phases=[],thresholds=[90,75,60,50,40,20],rng=seeded(a.targetIds.join(':')+':'+a.start);
 // Assign random but stable, balanced cardinals so scrubbing never changes them.
 const order=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 for(const threshold of thresholds){
  const cl=clusters.find(c=>{const h=hp[upper(hp,c.t)-1];return h&&Math.abs(h.value*100-threshold)<=1.6;});
  const crossing=hp.find(h=>h.value<=threshold/100+.001&&h.value>=threshold/100-.02);
  if(!cl&&!crossing)continue;
  const near=cl?.t??crossing.t,inv=invulnerable.filter(c=>c.t>=near-10&&c.t<=near).at(-1),hBefore=hp[upper(hp,near)-1];
  const t=Math.max(0,inv?.t??Math.max(near-5,hBefore?.t??near-3)),last=cl?.end??t+(threshold===50?20:17);
  const resume=hp.find(h=>h.t>=last&&h.value*100<threshold-.03),end=Math.min(duration,Math.max(last,Math.min(last+(threshold<=40?18:11),resume?.t??last+4)));
  if(end<=t)continue;
  const phase={kind:threshold===50?'vortex':'rush',threshold,t,end,parts:cl?.parts||[],assign:Object.fromEntries(people.map((p,i)=>[p.id,order[i%4]])),angle:-163*Math.PI/180+([90,75,60,40,20].indexOf(threshold)%3)*3*.125,breath:threshold<=40};
  if(threshold===50){
   const prep=hp.find(h=>h.t<t&&h.value<=.52&&h.value>=.5);
   phase.prep=Math.max(phases.at(-1)?.end??0,prep?.t??t-8);
   if(phase.prep>=t)phase.prep=Math.max(0,t-5);
   // Recreate the alternating cardinal lasers; recorded deaths receive their own exact attack cue.
   const first=cl?.t??t+3,finish=cl?.end??end-2;phase.lines=[];let seq=0;
   for(let time=first+1;time<finish;time+=Math.max(.47,1.15-seq*.045),seq++){const index=Math.floor(rng()*4);phase.lines.push({t:time,axis:seq%2?'x':'y',cardinal:index});}
  }else{
   phase.prep=Math.max(phases.at(-1)?.end??0,t-5);
   const times=(cl?.parts||[]).slice(-3).map(c=>c.end-.12);
   phase.rushes=Array.from({length:3},(_,i)=>({t:times[i]??t+(end-t)*(.24+i*.21),angle:phase.angle+i*.125}));
  }
  // Deaths are report events, never simulation results. Align a visual impact
  // with each actual death; survivors are not assigned invented damage.
  phase.deaths=people.flatMap(p=>p.life.filter(e=>e.dead&&e.t>=phase.t&&e.t<=phase.end).map(e=>({t:e.t,player:p.id})));
  for(const d of phase.deaths){if(phase.kind==='vortex')phase.lines.push({t:d.t,axis:Math.floor(rng()*2)?'x':'y',cardinal:phase.assign[d.player],death:d.player});else {const nearest=phase.rushes.reduce((best,q)=>Math.abs(q.t-d.t)<Math.abs(best.t-d.t)?q:best,phase.rushes[0]);d.ray=nearest.angle;}}
  if(phase.kind==='vortex')phase.lines.sort((x,y)=>x.t-y.t);
  phases.push(phase);
 }
 return phases;
}
function g2Phase(model,t,prep=false){return (model.gate2Phases||[]).find(q=>t>=(prep?q.prep:q.t)&&t<=q.end+(prep?2.4:0));}
function g2Stage(phase,p,i){const card=phase.assign[p.id]??0,stage=[{x:0,y:-275},{x:690,y:-490},{x:0,y:225},{x:-585,y:585}][card];return {x:stage.x*G2_SCALE,y:stage.y*G2_SCALE};}
function g2Sanctuary(phase,p,i,stage=false){
 const card=phase.assign[p.id]??0;if(stage)return g2Stage(phase,p,i);
 const a=G2_ANGLES[card],center=polar(a,226*.82),offset=(Math.floor(i/4)*8-3);return {x:center.x-Math.cos(a)*20-Math.sin(a)*offset,y:center.y-Math.sin(a)*20+Math.cos(a)*offset};
}
function g2Boss(model,t,arena){
 const phase=g2Phase(model,t,true),normal=normalBossAt(model,t,arena),next=(model.gate2Phases||[]).find(q=>q.t>t&&q.kind==='rush'),base=polar(next?.angle??-163*Math.PI/180,arena.radius*.58);
 // Fight near the compact staging side, not across the map.
 const standard={x:base.x+normal.x*.35,y:base.y+normal.y*.35};
 if(!phase)return standard;
 const center={x:0,y:0};if(t<phase.t)return mix(standard,phase.kind==='rush'?polar(phase.angle,arena.radius*.70):standard,smooth((t-phase.prep)/Math.max(1,phase.t-phase.prep)));
 if(t>phase.end)return mix(center,standard,smooth((t-phase.end)/2.4));
 if(phase.kind==='vortex')return center;
 const dash=phase.rushes.find(q=>Math.abs(t-q.t)<.35);if(dash)return polar(dash.angle,arena.radius*smooth((t-dash.t+.35)/.7));
 return mix(standard,center,smooth((t-phase.t)/1.2));
}
function g2Player(model,p,i,t,arena){
 const phase=g2Phase(model,t,true),boss=g2Boss(model,t,arena),n=model.people.length,slot=-Math.PI/2+i*TAU/Math.max(1,n);
 const base={x:boss.x+Math.cos(slot)*28,y:boss.y+Math.sin(slot)*28};
 let point={...base},moving=false,crystal=false;
 if(phase){
  const active=clamp(t,phase.t,phase.end),f=smooth((t-phase.prep)/Math.max(.1,phase.t-phase.prep)),after=smooth((t-phase.end)/2.4);
  if(phase.kind==='vortex'){
   const staging=g2Stage(phase,p,i),home=g2Sanctuary(phase,p,i),arrived=mix(staging,home,smooth((active-phase.t)/2.8));
   point=t<phase.t?mix(base,staging,f):mix(arrived,base,after);moving=t<phase.t||t<phase.t+2.8||t>phase.end;
   const miss=phase.deaths.find(d=>d.player===p.id&&t>=d.t-.7&&t<=d.t);
   if(miss){const v=polar(G2_ANGLES[phase.assign[p.id]??0],-35);point={x:point.x+v.x*smooth((t-miss.t+.7)/.7),y:point.y+v.y*smooth((t-miss.t+.7)/.7)};}
   // Small dodges around the assigned sanctuary, never leave it arbitrarily.
   if(!moving&&!miss){const jitter=4*Math.sin(t*2+i);point.x+=jitter*Math.sin(slot);point.y+=jitter*Math.cos(slot);}
  }else{
   let angle=phase.angle+.19,rad=arena.radius*.79+(i%3-1)*7;for(const ray of phase.rushes)angle+=.125*smooth((active-ray.t+.7)/.9);
   const spread=(i-(n-1)/2)*.055;let dest=polar(angle+spread,rad);
   const miss=phase.deaths.find(d=>d.player===p.id&&t>=d.t-1&&t<=d.t+.01);if(miss){const q=polar(miss.ray,rad);dest=mix(dest,q,smooth((t-miss.t+1)/1));}
   point=t<phase.t?mix(base,dest,f):mix(dest,base,after);moving=t<phase.t||t>phase.end||phase.rushes.some(q=>Math.abs(t-q.t)<1);
  }
 }else{
  // Ordinary combat remains tight to the boss. A player hit by a distant
  // spit is the exception: move out before impact and stay at the crystal.
  const spit=p.damage.find(h=>['52356','52357'].includes(String(h.skillId))&&t>=h.t-2&&t<=h.t+(String(h.skillId)==='52357'?10:5)+1);
  if(spit){const dur=String(spit.skillId)==='52357'?10:5,impactBoss=g2Boss(model,spit.t,arena),impactBase={x:impactBoss.x+Math.cos(slot)*28,y:impactBoss.y+Math.sin(slot)*28},far=Array.from({length:8},(_,j)=>polar(slot+j*TAU/8,arena.radius*.83)).filter(q=>Math.hypot(q.x-impactBoss.x,q.y-impactBoss.y)>=105).sort((a,b)=>Math.hypot(a.x-impactBase.x,a.y-impactBase.y)-Math.hypot(b.x-impactBase.x,b.y-impactBase.y))[0]||polar(slot,arena.radius*.83),u=smooth((t-spit.t+2)/2)*(1-smooth(t-spit.t-dur));point=mix(base,far,u);moving=t<spit.t||t>spit.t+dur;crystal=t>=spit.t&&t<spit.t+dur;}
  else {const q=range(model.groups,t-.65,t+1.05).find(q=>q.players.includes(p.id));if(q){const u=smooth((t-q.t+1.05)/.85)*(1-smooth((t-q.last)/.65));point=mix(base,{x:boss.x+Math.cos(slot)*17,y:boss.y+Math.sin(slot)*17},u);moving=u>0&&u<1;}}
 }
 if(phase&&(t<phase.t||t>phase.end)){
  const spit=p.damage.find(h=>['52356','52357'].includes(String(h.skillId))&&t>=h.t-2&&t<=h.t+(String(h.skillId)==='52357'?10:5)+1);
  if(spit){const dur=String(spit.skillId)==='52357'?10:5,impactBoss=g2Boss(model,spit.t,arena),impactBase={x:impactBoss.x+Math.cos(slot)*28,y:impactBoss.y+Math.sin(slot)*28},far=Array.from({length:8},(_,j)=>polar(slot+j*TAU/8,arena.radius*.83)).filter(q=>Math.hypot(q.x-impactBoss.x,q.y-impactBoss.y)>=105).sort((a,b)=>Math.hypot(a.x-impactBase.x,a.y-impactBase.y)-Math.hypot(b.x-impactBase.x,b.y-impactBase.y))[0]||polar(slot,arena.radius*.83),u=smooth((t-spit.t+2)/2)*(1-smooth(t-spit.t-dur));point=mix(point,far,u);crystal=t>=spit.t&&t<spit.t+dur;moving=!crystal;}
 }
 return {point,moving,crystal,target:null};
}
function build(r,a,{arcana=()=>null,icon=()=>null,me=null,debuffAnalysis=null}={}){
 if(!['bri-g1','bri-g2'].includes(a.group)||!(a.end>a.start)||a.group==='bri-g2'&&!(r.targets||[]).some(q=>Number(q.raceId)===7602&&a.targetIds.map(id).includes(id(q.entityId))))return null;
 const gate=a.group==='bri-g2'?2:1,duration=a.end-a.start,start=a.start,targets=new Set(a.targetIds.map(id)),within=h=>finite(h.relativeMs)&&h.relativeMs/1000>=start&&h.relativeMs/1000<=a.end,relative=h=>Number(h.relativeMs)/1000-start;
 // Giant HP streams begin at spawn, sometimes before the first damage/firstSeen.
 const giants=(r.targets||[]).filter(q=>Object.hasOwn(GIANT_INDEX,q.raceId)&&!targets.has(id(q.entityId))&&finite(q.firstSeen)&&q.firstSeen<=a.end&&Number(q.lastSeen??q.firstSeen)>=start).map(q=>{
  const hp=(q.hp||[]).filter(h=>finite(h.time)&&finite(h.currentHp)&&Number(h.maxHp)>0&&h.time>=start-1&&h.time<=a.end).map(h=>({t:h.time-start,value:clamp(h.currentHp/h.maxHp,0,1)})).sort((a,b)=>a.t-b.t);
  const t=Math.max(0,Math.min(Number(q.firstSeen)-start,hp[0]?.t??Infinity)),death=hp.find(h=>h.value===0)?.t??null;
  return {id:id(q.entityId),index:GIANT_INDEX[q.raceId],race:Number(q.raceId),t,death,end:death??clamp(Number(q.lastSeen??a.end)-start,t,duration),hp,stompAnimations:[]};
 }).sort((a,b)=>a.t-b.t);
 const phases=[];for(const q of giants){let phase=phases.at(-1);if(!phase||q.t>phase.end+4||phase.giants.some(x=>x.index===q.index)){phase={t:q.t,end:q.end,giants:[]};phases.push(phase);}phase.giants.push(q);phase.end=Math.max(phase.end,q.end);}
 // Mineral and Rancor lifetimes come from their own target streams.
 const objects=(r.targets||[]).filter(q=>[7609,7610].includes(Number(q.raceId))&&finite(q.firstSeen)&&q.firstSeen<=a.end&&Number(q.lastSeen??q.firstSeen)>=start).map(q=>{
  const hp=(q.hp||[]).filter(h=>finite(h.time)&&finite(h.currentHp)&&Number(h.maxHp)>0&&h.time>=start-1&&h.time<=a.end).map(h=>({t:h.time-start,value:clamp(h.currentHp/h.maxHp,0,1)})).sort((a,b)=>a.t-b.t);
  const t=Math.max(0,Math.min(Number(q.firstSeen)-start,hp[0]?.t??Infinity)),death=hp.find(h=>h.value===0)?.t??null;
  return {id:id(q.entityId),kind:Number(q.raceId)===7609?'minerals':'pizza',t,death,end:death??clamp(Number(q.lastSeen??q.firstSeen)-start,t,duration),hp};
 }).sort((a,b)=>a.t-b.t||a.id.localeCompare(b.id));
 const giantIds=new Set(giants.map(q=>q.id)),combatTargets=new Set([...targets,...giantIds,...objects.map(q=>q.id)]);
 const rawHits=(r.damageHitEvents||[]).filter(h=>within(h)&&combatTargets.has(id(h.targetId))&&Number(h.damage)>0&&!h.petEntityId&&!h.petRaceId&&!h.petOwnerId&&!h.petName);
 for(const q of giants)if(q.death!==null){const late=rawHits.filter(h=>id(h.targetId)===q.id&&relative(h)>=q.death&&relative(h)<q.death+1).map(relative);if(late.length)q.death=q.end=Math.max(q.death,...late);}
 for(const phase of phases)phase.end=Math.max(...phase.giants.map(g=>g.end));
 for(const q of objects){const late=rawHits.filter(h=>id(h.targetId)===q.id).map(relative);if(late.length){q.end=Math.max(q.end,...late);if(q.death!==null)q.death=q.end;}}
 const mechanics=[];
 for(const kind of ['minerals','pizza'])for(const q of objects.filter(q=>q.kind===kind)){
  let m=mechanics.filter(m=>m.kind===kind).at(-1);if(!m||q.t>m.end+12){m={kind,t:q.t,end:q.end,objects:[],routes:{}};mechanics.push(m);}q.index=m.objects.length;m.objects.push(q);m.end=Math.max(m.end,q.end);
 }
 mechanics.sort((a,b)=>a.t-b.t);
 const incoming=(r.damageTakenEvents||[]).filter(h=>within(h)&&(Number(h.damage)>0||Number(h.manaDamage)>0));
 const explicit=(r.skillUseEvents||[]).filter(h=>within(h)&&(!h.targetId||combatTargets.has(id(h.targetId))));
 const people=(r.players||[]).filter(p=>p.entityId&&p.name&&!/^\d+$/.test(p.name)).map(p=>{
  const pid=id(p.entityId),life=[...(p.deathTimes||[]).filter(finite).map(t=>({t:Number(t)-start,dead:true})),...(p.reviveTimes||[]).filter(finite).map(t=>({t:Number(t)-start,dead:false}))].filter(e=>e.t<=duration).sort((a,b)=>a.t-b.t||Number(b.dead)-Number(a.dead));
  const hits=rawHits.filter(h=>id(h.playerId)===pid),uses=explicit.filter(h=>id(h.playerId)===pid);
  const reduced={...r,players:[{...p,skills:[...(p.skills||[]),...hits.filter(h=>h.skillName).map(h=>({skillId:h.skillId,name:h.skillName}))]}],damageHitEvents:hits,skillUseEvents:uses,skillObservations:[],targets:[]};
  const rules=g.MIDIR_SKILL_USES,recognized=rules.recognize(reduced,pid,{start,end:a.end,targetIds:[...combatTargets],rules:Object.fromEntries([...new Set([...hits,...uses].map(h=>id(h.skillId)))].map(id=>[id,{cooldown:0}])),resetTimes:[...(p.deathTimes||[]),...(Array.isArray(r.timeShift)?r.timeShift:[]).filter(e=>id(e.playerId)===pid).flatMap(e=>(e.usesAtMs||[]).map(ms=>Number(ms)/1000-Number(r.sessionStart))).filter(Number.isFinite)]});
  const spells=[];
  for(const u of recognized){
   // Use the first impact for a damage skill; later impacts remain visible separately.
   const impacts=u.hits.map(relative).sort((a,b)=>a-b),t=impacts[0]??(u.relativeMs/1000-start);
   if(t<0||t>duration)continue;
   const name=u.skillName,entry={t,cast:Math.max(0,u.relativeMs/1000-start),name,skillId:u.skillId,icon:icon(name,u.skillId),impacts:[...new Set(impacts)],targetId:id(u.hits[0]?.targetId||u.targetId)};
   spells.push(entry);
  }
  // Legacy reports have per-second skill buckets rather than individual hits.
  if(!hits.length&&r.damageHitSchemaVersion!==1)for(const b of p.damageEvents||[])if(finite(b.time)&&b.time>=start&&b.time<=a.end)for(const s of b.skills||[]){
   const t=b.time-start,name=s.name||s.skillName||'Skill '+s.skillId;
   if(!spells.some(e=>id(e.skillId)===id(s.skillId)&&Math.abs(e.t-t)<.6))spells.push({t,name,skillId:s.skillId,icon:icon(name,s.skillId),impacts:[t]});
  }
  for(const q of (r.targets||[]).filter(q=>targets.has(id(q.entityId))))for(const c of q.conditions||[]){if(Number(c.conditionId)!==803||id(c.attackerId)!==pid||!finite(c.start)||c.start<start||c.start>a.end)continue;const t=c.start-start;
   const existing=spells.find(e=>String(e.skillId)==='59005'&&Math.abs(e.t-t)<=3);
   if(existing){existing.t=t;existing.targetId=id(q.entityId);}else spells.push({t,cast:t,name:'Pall of Ruination',skillId:59005,icon:icon('Pall of Ruination',59005),targetId:id(q.entityId),impacts:[]});
  }
  spells.sort((a,b)=>a.t-b.t);
  // Keep each target-specific damage event (including additional hits of a cast)
  // separate from the activation queue. Multi-target skills can hit several giants.
  const names=new Map((p.skills||[]).map(k=>[id(k.skillId),k.name]));
  for(const e of spells)if(e.name)names.set(id(e.skillId),e.name);
  const hitTrack=hits.length?hits.map(h=>({t:relative(h),name:h.skillName||names.get(id(h.skillId))||('Skill '+h.skillId),skillId:h.skillId,targetId:id(h.targetId),damage:Number(h.damage)})).sort((a,b)=>a.t-b.t):spells.flatMap(e=>e.impacts.map(t=>({...e,t,targetId:e.targetId||[...targets][0]}))).sort((a,b)=>a.t-b.t);
  // Tenacious Taunt's caster status is present even without a cast packet.
  const taunt=(p.conditions||[]).filter(c=>Number(c.conditionId)===517&&finite(c.start)&&finite(c.end)&&c.end>=start&&c.start<=a.end).map(c=>({t:Number(c.start)-start,end:Number(c.end)-start})).sort((a,b)=>a.t-b.t);
  for(const e of uses.filter(u=>String(u.skillId)==='58012')){const t=relative(e);if(!taunt.some(v=>Math.abs(v.t-t)<1.5))taunt.push({t,end:t+5});}
  taunt.sort((a,b)=>a.t-b.t);for(const v of taunt)if(v.t>=0&&!spells.some(e=>String(e.skillId)==='58012'&&Math.abs(e.t-v.t)<1.5))spells.push({t:v.t,name:'Tenacious Taunt',skillId:58012,icon:icon('Tenacious Taunt',58012),impacts:[]});spells.sort((a,b)=>a.t-b.t);
  const damage=incoming.filter(h=>id(h.playerId)===pid).map(h=>({t:relative(h),skillId:h.skillId,name:h.skillName||'Hit',attacker:id(h.attackerId),hp:Number(h.damage)||0,mana:Number(h.manaDamage)||0})).sort((a,b)=>a.t-b.t);
  return {...playerHealth(r,p,a),id:pid,name:String(p.name),arc:arcana(r,p,a),me:pid===id(me),life,spells,hitTrack,damage,taunt,participated:spells.length||damage.length||life.some(e=>e.t>=0)};
 }).filter(p=>p.participated);
 const roster=new Set(people.map(p=>p.id)),groups=[];
 for(const h of incoming.filter(h=>targets.has(id(h.attackerId))&&roster.has(id(h.playerId))).sort((a,b)=>a.relativeMs-b.relativeMs)){
  const t=relative(h),skill=id(h.skillId),attacker=id(h.attackerId),prev=groups.findLast(q=>q.attacker===attacker&&q.skill===skill&&t-q.t<=.28);
  if(prev){prev.hits.push({t,player:id(h.playerId)});prev.last=t;if(!prev.players.includes(id(h.playerId)))prev.players.push(id(h.playerId));}
  else groups.push({t,last:t,skill,attacker,name:h.skillName||'Boss attack',kind:(gate===2?G2_ATTACKS:attacks)[skill]||null,players:[id(h.playerId)],hits:[{t,player:id(h.playerId)}]});
 }
 for(const q of giants){const seen=[];for(const h of incoming.filter(h=>id(h.attackerId)===q.id&&roster.has(id(h.playerId))).sort((a,b)=>a.relativeMs-b.relativeMs)){const t=relative(h);if(!seen.length||t-seen.at(-1)>.28)seen.push(t);}q.stompAnimations=seen.map(impact=>({start:Math.max(q.t,impact-1.05),impact}));}
 for(let i=0;i<groups.length;i++){const q=groups[i],prior=groups[i-1],max=q.kind==='combo'?3:q.kind==='double'?2:1;q.strikeIndex=prior&&prior.kind===q.kind&&prior.attacker===q.attacker&&q.t-prior.last<=1.85&&prior.strikeIndex+1<max?prior.strikeIndex+1:0;}
 const forms=(r.targets||[]).filter(t=>targets.has(id(t.entityId))).map(t=>({id:id(t.entityId),race:Number(t.raceId),t:Math.max(0,(finite(t.firstSeen)?Number(t.firstSeen):start)-start),hp:(t.hp||[]).filter(h=>finite(h.time)&&finite(h.currentHp)&&Number(h.maxHp)>0&&h.time<=a.end).map(h=>({t:Number(h.time)-start,value:clamp(Number(h.currentHp)/Number(h.maxHp),0,1)})).sort((a,b)=>a.t-b.t)})).sort((a,b)=>a.t-b.t);
 // Build target visits from the actual hits. Leaving a giant before it dies
 // is intentional when this player's next recorded damage is on another giant.
 for(const phase of [...phases,...mechanics.filter(m=>m.kind==='minerals')]){
  const ids=new Set((phase.giants||phase.objects).map(q=>q.id));phase.routes={};
  const routesFor=entries=>{const route=[];for(const h of entries){const last=route.at(-1);if(last?.id===h.targetId)last.last=h.t;else route.push({id:h.targetId,first:h.t,last:h.t});}return route;};
  const all=people.flatMap(p=>p.hitTrack.filter(h=>ids.has(h.targetId))).sort((a,b)=>a.t-b.t);
  // Choose a dominant target per short time bin; splash still connects visually
  // but does not pull a player away from the giant they continue attacking.
  function visits(entries){
   const bins=new Map();for(const h of entries){const bin=Math.floor(h.t),scores=bins.get(bin)||new Map(),old=scores.get(h.targetId)||{score:0,first:h.t,last:h.t};old.score+=Math.max(1,h.damage||1);old.first=Math.min(old.first,h.t);old.last=Math.max(old.last,h.t);scores.set(h.targetId,old);bins.set(bin,scores);}
   let route=routesFor([...bins].flatMap(([t,scores])=>{const [targetId,value]=[...scores].sort((a,b)=>b[1].score-a[1].score)[0];return [{t:value.first,targetId},{t:value.last,targetId}];}));
   // An isolated incidental hit, surrounded by continued damage to the same
   // giant, does not warrant travel. Sustained target changes remain intact.
   for(let i=1;i<route.length-1;i++){const a=route[i-1],b=route[i],c=route[i+1];if(a.id===c.id&&b.last-b.first<.8&&c.first-a.last<2.4){a.last=c.last;route.splice(i,2);i--;}}
   return route.map((v,i)=>({...v,depart:i?Math.max(phase.t,route[i-1].last+.18):phase.t+.12}));
  }
  phase.bossRoute=visits(all);
  // Non-damaging participants may accompany the party; no attack is created.
  for(const p of people){const own=p.hitTrack.filter(h=>ids.has(h.targetId));phase.routes[p.id]=own.length?visits(own):phase.bossRoute;}

 }
 // Fixed mineral positions near the final hitter's ordinary radial slot;
 // resolve coincident angles so multiple crystals never occupy a single spot.
 for(const m of mechanics.filter(m=>m.kind==='minerals')){
  const used=[];for(const q of m.objects){const final=people.flatMap(p=>p.hitTrack.filter(h=>h.targetId===q.id).map(h=>({...h,pid:p.id}))).sort((a,b)=>a.t-b.t).at(-1),i=people.findIndex(p=>p.id===final?.pid),base=i>=0?-Math.PI/2+i*TAU/people.length:-Math.PI/2+q.index*TAU/m.objects.length;
   let angle=base;for(let k=1;used.some(v=>Math.abs(Math.atan2(Math.sin(angle-v),Math.cos(angle-v)))<.53)&&k<16;k++)angle=base+(k%2?1:-1)*Math.ceil(k/2)*.57;used.push(angle);q.angle=angle;}
 }
 // Select the pizza lead using caster status, then participation in Rancor damage.
 for(const m of mechanics.filter(m=>m.kind==='pizza')){
  const ids=new Set(m.objects.map(q=>q.id)),alive=p=>!p.life[upper(p.life,m.t)-1]?.dead;
  const score=p=>p.taunt.reduce((sum,v)=>sum+Math.max(0,Math.min(v.end,m.end)-Math.max(v.t,m.t-4)),0),fatal=p=>p.life.some(e=>e.dead&&e.t>=m.t&&e.t<=m.end);
  const candidates=people.filter(alive),rank=(a,b)=>Number(fatal(a))-Number(fatal(b))||score(b)-score(a)||a.hitTrack.filter(h=>ids.has(h.targetId)).length-b.hitTrack.filter(h=>ids.has(h.targetId)).length;
  m.lead=[...candidates].sort(rank)[0]?.id||null;m.safeAngle=-Math.PI/2;m.dir=1;
  m.pops=Array.from({length:10},(_,i)=>m.t+(m.end-m.t)*(i+1)/10);
  // Synchronize a sector impact with reported pizza deaths, preserving the other wave boundaries.
  for(const p of people)for(const e of p.life.filter(e=>e.dead&&e.t>=m.t&&e.t<=m.end))if(p.id!==m.lead){const i=m.pops.reduce((best,v,j)=>Math.abs(v-e.t)<Math.abs(m.pops[best]-e.t)?j:best,0);m.pops[i]=clamp(e.t,i?m.pops[i-1]+.001:m.t,i<9?m.pops[i+1]-.001:m.end);}
 }
 let queueRows=1;for(const p of people){for(let i=0,j=0;i<p.spells.length;i++){j=Math.max(i,j);while(j<p.spells.length&&p.spells[j].t-p.spells[i].t<1)j++;queueRows=Math.max(queueRows,Math.ceil((j-i)/5));}}// Precompute persistent, bounded boss movement using the actual attack groups.
 let position={x:0,y:0};const motion=[];
 for(const q of groups){
  const playerIndex=people.findIndex(p=>p.id===q.players[0]),angle=-Math.PI/2+Math.max(0,playerIndex)*Math.PI*2/Math.max(1,people.length);
  if(!(gate===2?['charge','jump','stomp']:['uppercut','double','slam','spin','combo']).includes(q.kind))continue;
  const desired={x:Math.cos(angle)*43,y:Math.sin(angle)*43},delta=Math.hypot(desired.x-position.x,desired.y-position.y),dest=mix(position,desired,Math.min(1,38/Math.max(1,delta)));
  const prev=motion.at(-1),begin=Math.max(q.t-.82,prev?.t??0);motion.push({start:begin,t:q.t,origin:position,dest,angle});position=dest;
 }
 return {gate,duration,people,groups,forms,phases,mechanics,motion,gate2Phases:gate===2?gate2Phases(r,a,people,groups,forms):[],debuffs:buildDebuffs(r,a,debuffAnalysis),queueRows,clear:a.clear===true};
}
function normalBossAt(model,t,arena){
 const motion=model.motion||[],i=upper(motion,t)-1,prev=motion[i],next=motion[i+1];
 let p=prev?.dest||{x:0,y:0};if(next&&t>=next.start)p=mix(next.origin,next.dest,smooth((t-next.start)/Math.max(.01,next.t-next.start)));
 return {x:arena.x+p.x,y:arena.y+p.y};
}
function followVisits(route,t,phase,origin,destination,speed){
 let leg=null,pos=origin,target=null;
 const at=(l,clock)=>l?mix(l.origin,l.dest,smooth((clock-l.start)/l.duration)):pos;
 for(const v of route){
  if(v.depart>t)break;const dest=destination(v);if(!dest)continue;
  pos=at(leg,v.depart);leg={origin:pos,dest,start:v.depart,duration:clamp(Math.hypot(dest.x-pos.x,dest.y-pos.y)/speed,.48,3.8)};target=v.id;
 }
 return {point:at(leg,t),target,moving:!!leg&&t<leg.start+leg.duration};
}
function bossAt(model,t,arena){
 if(model.gate===2)return g2Boss(model,t,arena);
 const normal=normalBossAt(model,t,arena),mechanic=(model.mechanics||[]).find(m=>t>=m.t&&t<=m.end+2.4);
 if(mechanic){const center={x:arena.x,y:arena.y};return t>mechanic.end?mix(center,normal,smooth((t-mechanic.end)/2.4)):mix(normalBossAt(model,mechanic.t,arena),center,smooth((t-mechanic.t)/.8));}
 const phase=(model.phases||[]).find(q=>t>=q.t&&t<=q.end+2.4);
 if(!phase||!phase.bossRoute?.length)return normal;
 const at=followVisits(phase.bossRoute,Math.min(t,phase.end),phase,normalBossAt(model,phase.t,arena),visit=>{const g=phase.giants.find(x=>x.id===visit.id);return g?mix(giantPosition(g,arena),arena,.42):null;},74);
 return t>phase.end?mix(at.point,normal,smooth((t-phase.end)/2.4)):at.point;
}
function attackAt(model,t,arena){
 const idx=upper(model.groups,t)-1,prev=model.groups[idx],next=model.groups[idx+1],q=prev&&t<=prev.last+.65?prev:next&&t>=next.t-1.35?next:null;
 if(!q)return null;
 const i=model.people.findIndex(p=>p.id===q.players[0]),theta=-Math.PI/2+Math.max(i,0)*Math.PI*2/Math.max(1,model.people.length),boss=bossAt(model,q.t,arena);
 return {...q,angle:theta,age:t-q.t,center:{x:boss.x+Math.cos(theta)*25,y:boss.y+Math.sin(theta)*25}};
}
function giantPosition(g,arena){const a=GIANT_HOURS[g.index]*Math.PI/6-Math.PI/2,r=arena.radius-16;return {x:arena.x+Math.cos(a)*r,y:arena.y+Math.sin(a)*r};}
function stancePosition(model,p,i,t,arena,ignoreAttack=false){
 const boss=bossAt(model,t,arena),n=model.people.length,slot=-Math.PI/2+i*Math.PI*2/Math.max(1,n),melee=['ek','ev','sg','bb'].includes(p.arc),r=n>8?Math.min(arena.radius*.57,105):melee?41:70;
 // Eased, small stance changes; fade in/out with nearby skills instead of
 // resetting the motion clock when a player becomes inactive.
 const last=p.spells[upper(p.spells,t)-1],next=p.spells[upper(p.spells,t)];
 const busy=Math.max(last?1-smooth((t-last.t-2)/2):0,next?smooth((3-(next.t-t))/2):0);
 const pace=3.3+i*.35,phase=t/pace+i*.53,k=Math.floor(phase),u=smooth(clamp((phase-k)*2.1,0,1));
 const wave=j=>Math.sin((j+1)*2.37+i*1.82),s=(wave(k-1)+(wave(k)-wave(k-1))*u)*busy,a=slot+s*.19,rad=r+7*s;
 let point={x:boss.x+Math.cos(a)*rad,y:boss.y+Math.sin(a)*rad},total=0,offsetX=0,offsetY=0;
 // Overlapping incoming attacks blend their position adjustments continuously.
 // A second strike never teleports the party when the first strike ends.
 if(!ignoreAttack)for(const q of range(model.groups,t-1,t+1.15)){
  const w=smooth((t-q.t+1.05)/.85)*(1-smooth((t-q.last-.1)/.55));if(w<=0)continue;
  const v=q.players.indexOf(p.id),lead=model.people.findIndex(p=>p.id===q.players[0]),theta=-Math.PI/2+Math.max(0,lead)*Math.PI*2/Math.max(1,n);let dest=null;
  if(v>=0){const aa=theta+(v-(q.players.length-1)/2)*.52,rr=35+Math.floor(v/4)*17;dest={x:boss.x+Math.cos(aa)*rr,y:boss.y+Math.sin(aa)*rr};}
  else if(Math.abs(Math.atan2(Math.sin(a-theta),Math.cos(a-theta)))<.85)dest={x:boss.x+Math.cos(a)*Math.max(rad+21,70),y:boss.y+Math.sin(a)*Math.max(rad+21,70)};
  if(dest){total+=w;offsetX+=(dest.x-point.x)*w;offsetY+=(dest.y-point.y)*w;}
 }
 if(total>0){point={x:point.x+offsetX/Math.max(1,total),y:point.y+offsetY/Math.max(1,total)};}

 return point;
}
function pizzaAt(m,t){
 const idx=clamp(upper(m.pops.map(t=>({t})),t-.24),0,9),wave=idx+1,begin=idx?m.pops[idx-1]+.24:m.t,pop=m.pops[idx],angle=m.safeAngle+m.dir*idx*SLICE;
 const pattern=g.MIDIR_CONTENT_PIZZA?.pattern(wave,angle,m.dir)||{wave,angle,dir:m.dir,safe:wave===10?[]:wave===1?[angle,angle+m.dir*SLICE]:[m.safeAngle]};
 return {...pattern,begin,pop,progress:clamp((t-begin)/Math.max(.01,pop-begin),0,1),flash:t>=pop&&t<pop+.24,lead:m.lead};
}
function objectPosition(q,m,arena){
 if(m.kind==='pizza')return {x:arena.x,y:arena.y};
 const a=q.angle??(-Math.PI/2+q.index*TAU/m.objects.length),r=arena.radius*.68;
 return {x:arena.x+Math.cos(a)*r,y:arena.y+Math.sin(a)*r};
}
function visitPoint(phase,id,p,i,n,arena){
 const g=(phase.giants||phase.objects).find(x=>x.id===id);if(!g)return null;
 const pt=phase.giants?giantPosition(g,arena):objectPosition(g,phase,arena),inward=Math.atan2(arena.y-pt.y,arena.x-pt.x),a=inward+(i-(n-1)/2)*Math.min(.47,2.3/Math.max(1,n-1)),r=['ek','ev','sg','bb'].includes(p.arc)?36:51;
 return {x:pt.x+Math.cos(a)*r,y:pt.y+Math.sin(a)*r};
}
function phasePosition(model,phase,p,i,t,arena){
 const route=phase.routes[p.id]||[],initial=stancePosition(model,p,i,phase.t,arena),normal=stancePosition(model,p,i,t,arena),at=followVisits(route,Math.min(t,phase.end),phase,initial,v=>visitPoint(phase,v.id,p,i,model.people.length,arena),76);
 // After the final recorded defeat, return to ordinary boss positioning.
 if(t>phase.end)return {point:mix(at.point,normal,smooth((t-phase.end)/2.4)),target:null,moving:t<phase.end+2.4};
 if(at.moving)return at;
 const f=Math.sin(t*1.1+i*1.4)*2.1;return {point:at.target?{x:at.point.x+f,y:at.point.y-f*.5}:initial,target:at.target,moving:!!at.target&&Math.abs(f)>.45};
}
function pizzaPosition(model,m,p,i,t,arena){
 const clock=clamp(t,m.t,m.end),wave=pizzaAt(m,clock),n=model.people.length,lead=p.id===m.lead;
 const start=stancePosition(model,p,i,m.t,arena),normal=stancePosition(model,p,i,t,arena);
 let a=lead?wave.angle-m.dir*SLICE*(wave.wave===1?0:1-smooth(wave.progress*3)):m.safeAngle+(i-(n-1)/2)*Math.min(.16,.52/Math.max(1,n-1));
 let r=lead?104:arena.radius*.64+(i%3-1)*21;
 const death=p.life.find(e=>e.dead&&e.t>=m.t&&e.t<=m.end&&clock>=e.t-1&&clock<=e.t+.001);
 if(death&&!lead){const f=smooth((clock-death.t+1)/1);a+=m.dir*SLICE*f;r+=(arena.radius*.56-r)*f;}
 // The final all-green wave has a central protective barrier in the practice.
 if(wave.wave===10&&!death&&!lead)r=34+(i%3)*4;
 const dest={x:arena.x+Math.cos(a)*r,y:arena.y+Math.sin(a)*r};
 return {point:t>m.end?mix(dest,normal,smooth((t-m.end)/2.4)):mix(start,dest,smooth((t-m.t)/1)),target:null,moving:lead||t<m.t+1||t>m.end||!!death};
}
function position(model,p,i,t,arena){
 if(model.gate===2)return g2Player(model,p,i,t,arena);
 const mechanic=(model.mechanics||[]).find(m=>t>=m.t&&t<=m.end+2.4);
 if(mechanic)return mechanic.kind==='pizza'?pizzaPosition(model,mechanic,p,i,t,arena):phasePosition(model,mechanic,p,i,t,arena);
 const phase=(model.phases||[]).find(q=>t>=q.t&&t<=q.end+2.4);
 return phase?phasePosition(model,phase,p,i,t,arena):{point:stancePosition(model,p,i,t,arena),target:null};
}
function layout(model,t,arena){
 const g2=model.gate===2?g2Phase(model,t,true):null,g2Hazards=model.gate===2?(model.gate2Phases||[]).filter(q=>q.kind==='rush'&&q.t<=t&&(q.threshold>=60&&!(model.gate2Phases.find(v=>v.threshold===50)?.end<t)||q===g2)).flatMap(q=>q.rushes.filter(h=>h.t<=t+.9).map(h=>({...h,death:q.deaths.find(d=>Math.abs(d.t-t)<.4&&d.ray===h.angle)}))):[];
 const mechanic=(model.mechanics||[]).find(m=>t>=m.t&&t<=m.end+.45),pizza=mechanic?.kind==='pizza'?pizzaAt(mechanic,t):null;
 const boss=bossAt(model,t,arena),attack=pizza?{kind:'pizza',angle:pizza.angle,t:pizza.pop,age:t-pizza.pop,strikeIndex:0,pizza}:attackAt(model,t,arena),phase=(model.phases||[]).find(q=>t>=q.t&&t<=q.end),form=model.forms[Math.max(0,upper(model.forms,t)-1)];
 let hp=null;for(let i=Math.max(0,upper(model.forms,t)-1);i>=0;i--){const q=model.forms[i],samples=q.hp.filter(h=>q.race!==7601||h.t>=q.t||h.value<=.5),h=samples[upper(samples,t)-1];if(h){hp=h.value;break;}}
 const people=model.people.map((p,i)=>{
  const death=p.life[upper(p.life,t)-1],dead=death?.dead===true,at=dead?clamp(death.t,0,t):t,now=position(model,p,i,at,arena),before=position(model,p,i,Math.max(0,at-.12),arena),point=now.point;
  const moving=!dead&&(now.moving||Math.hypot(point.x-before.point.x,point.y-before.point.y)>.28);
  return {...point,...healthAt(p,t,death),crystallized:!dead&&(now.crystal||healthAt(p,t,death).crystal),moving,face:moving?point.x<before.point.x:point.x>(now.target&&phase?giantPosition(phase.giants.find(q=>q.id===now.target)||phase.giants[0],arena).x:now.target&&mechanic?.kind==='minerals'?objectPosition(mechanic.objects.find(q=>q.id===now.target)||mechanic.objects[0],mechanic,arena).x:boss.x),target:now.target,id:p.id,name:p.name,arc:p.arc,me:p.me,dead,queue:dead?[]:range(p.spells,t+1e-7,t+1),impacts:range(p.hitTrack,t-.46,t),hurt:range(p.damage,t-.5,t),lastDeath:death,taunt:!dead&&p.taunt?.some(v=>v.t<=t&&v.end>t),lead:!dead&&pizza?.lead===p.id,
   effects:range(p.spells,t-180,t).filter(e=>/^(pulse of purification|terra scourge|thunderblight|polar vortex|chemical carnival|hydra transmutation|serpentcall|shock|live wire|detonation field|ignis plume)$/i.test(e.name)).filter(e=>t-e.t<=30||t-(e.impacts?.at(-1)??e.t)<=.6).map(e=>({...e,origin:position(model,p,i,e.cast??e.t,arena).point})),};
 });
 const visualPhase=phase||(model.phases||[]).find(q=>t>=q.end&&t<=q.end+.55);
 const giants=visualPhase?visualPhase.giants.map(q=>{const alive=q.death===null?t<=q.end:t<q.death,h=q.hp[upper(q.hp,t)-1];return {...q,...giantPosition(q,arena),alive,hp:h?.value??null};}):[];
 // The most recent boss hit turns the boss towards the attacker and supplies
 // a short weight/recoil reaction. Boss attacks still require incoming damage.
 const hitList=people.flatMap(p=>p.impacts.filter(h=>!h.targetId||h.targetId===form?.id).map(h=>({p,h}))).sort((a,b)=>a.h.t-b.h.t);
 const lastHit=hitList.at(-1),facing=attack?.angle??(lastHit?Math.atan2(lastHit.p.y-boss.y,lastHit.p.x-boss.x):model.motion?.[upper(model.motion,t)-1]?.angle??0);
 const recoil=lastHit?.h?Math.sin(clamp((t-lastHit.h.t)/.24,0,1)*Math.PI)*2.6:0;
 const objects=mechanic?mechanic.objects.filter(q=>t>=q.t&&t<=q.end+.45).map(q=>({...q,...objectPosition(q,mechanic,arena),alive:t<q.end,hp:q.hp[upper(q.hp,t)-1]?.value??null})):[],effectTarget=e=>objects.find(q=>q.id===e.targetId)||giants.find(q=>q.id===e.targetId);
 for(const p of people)for(const e of p.effects){const q=effectTarget(e),m=(model.mechanics||[]).find(m=>m.objects.some(q=>q.id===e.targetId)),gp=(model.phases||[]).find(m=>m.giants.some(q=>q.id===e.targetId));e.center=q?{x:q.x,y:q.y}:m?objectPosition(m.objects.find(q=>q.id===e.targetId),m,arena):gp?giantPosition(gp.giants.find(q=>q.id===e.targetId),arena):bossAt(model,e.cast??e.t,arena);}
 return {gate:model.gate,g2,g2Hazards,objects,mechanic,pizza,debuffIcons:debuffsAt(model,form?.id,t),boss:{...boss,facing,recoil,react:recoil>0,t},attack,giants,phase:visualPhase?{t:visualPhase.t,end:visualPhase.end}:null,activeTarget:form?.id,queueRows:model.queueRows,form:model.gate===2?'brontanas':form?.race===7601?'knuckle':'axe',hp,people,t};
}
function frame(scene,w,h,arena,reserve=66){
 const intro=scene.phase?1-smooth((scene.t-scene.phase.t-1.2)/1.8):0;
 const activeGiants=(scene.giants||[]).filter(g=>g.alive).map(g=>{
  const nearest=scene.people.reduce((best,p)=>Math.hypot(p.x-g.x,p.y-g.y)<Math.hypot(best.x-g.x,best.y-g.y)?p:best,scene.boss),dist=Math.hypot(nearest.x-g.x,nearest.y-g.y),w=Math.max(intro,1-smooth((dist-65)/100));
  return {...g,...mix(nearest,g,w),weight:w};
 }).filter(g=>g.weight>0);
 const cardinals=scene.g2?.kind==='vortex'&&scene.t>=scene.g2.t&&scene.t<=scene.g2.end?G2_ANGLES.map(a=>polar(a,arena.radius*.82)):[];
 const points=[scene.boss,...scene.people,...activeGiants,...cardinals,...(scene.objects||[]).filter(q=>q.alive)],minX=Math.min(...points.map(p=>p.x))-36,maxX=Math.max(...points.map(p=>p.x))+36,minY=Math.min(scene.boss.y-(scene.gate===2?90:70),...activeGiants.map(g=>g.y-75*g.weight),...cardinals.map(g=>g.y-35),...scene.people.map(p=>p.y-(scene.g2?.kind==='vortex'?92:64)-Math.max(1,scene.queueRows||1)*(scene.g2?.kind==='vortex'?24:17))),maxY=Math.max(...points.map(p=>p.y))+40;
 const zoom=Math.min(3.0,w/Math.max(94,maxX-minX),(h-reserve)/Math.max(100,maxY-minY));
 return {zoom,x:(minX+maxX)/2,y:(minY+maxY)/2,screenY:(h-reserve)/2};
}
function hitShape(ctx,shape,p,b){
 if(!shape)return;
 const v=Math.atan2(b.y-p.y,b.x-p.x),s=shape,scale=2;let origin=s.center==='self'?p:s.center==='target'?b:p;
 ctx.save();ctx.translate(origin.x,origin.y);ctx.rotate(v);ctx.lineWidth=.9;ctx.fillStyle='#9de3f82e';ctx.strokeStyle='#b2e8ffbb';ctx.beginPath();
 if(s.kind==='circle')ctx.arc(0,0,s.radius*scale,0,Math.PI*2);
 else if(s.kind==='cone'){ctx.moveTo(0,0);ctx.arc(0,0,s.radius*scale,-s.arc,s.arc);ctx.closePath();}
 else if(s.kind==='rect'){ctx.rect(s.center==='target'?-s.length/2:0,-s.half,s.length,s.half*2);}
 else {ctx.restore();return}
 ctx.fill();ctx.stroke();ctx.restore();
}
const HIT_COLORS={as:'#afffe8',dd:'#d9b3ff',ek:'#ffdd9f',hs:'#fff4bc',sg:'#ffe0aa',ev:'#ffb17a',ag:'#ffe78f',fa:'#9ee9f0',mp:'#f3b1ff',bb:'#ffc7a0'};
function targetFor(scene,e){
 if(!e.targetId||e.targetId===scene.activeTarget)return scene.boss;
 return [...(scene.giants||[]),...(scene.objects||[])].find(g=>g.id===e.targetId)||null;
}
// Directional contact: a thin tracer travels into the hit point, then a
// short fan of sparks ejects along the incoming direction. No invented damage.
function impact(ctx,p,target,e,t){
 const age=t-e.t;if(age<0||age>.46||!target)return;
 const dx=target.x-p.x,dy=target.y-p.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,tx=target.x-ux*5,ty=target.y-15-uy*5,color=HIT_COLORS[p.arc]||'#f7f0d4';
 const strength=clamp(1-age/.46,0,1),flight=clamp(age/.10,0,1),ranged=['as','dd','ag','fa','hs'].includes(p.arc);
 ctx.save();ctx.globalAlpha=strength*.85;ctx.strokeStyle=color;ctx.lineCap='round';
 if(age<.16){const arcLen=ranged?Math.min(len,60):Math.min(len,24);ctx.lineWidth=ranged?1.35:2.1;ctx.beginPath();ctx.moveTo(tx-ux*arcLen*(1-flight*.65),ty-uy*arcLen*(1-flight*.65));ctx.lineTo(tx,ty);ctx.stroke();}
 const spark=age*26+3;ctx.lineWidth=1.3;ctx.beginPath();
 for(const a of [-.85,-.3,.3,.85]){const vx=ux*Math.cos(a)-uy*Math.sin(a),vy=ux*Math.sin(a)+uy*Math.cos(a);ctx.moveTo(tx+vx*spark*.45,ty+vy*spark*.45);ctx.lineTo(tx+vx*(spark+5),ty+vy*(spark+5));}
 ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(tx,ty,2.8*strength+1,0,Math.PI*2);ctx.fill();ctx.restore();
}
function entityHealth(ctx,g,dy=0){if(g.hp===null)return;const w=38,x=g.x-w/2,y=g.y-(g.kind==='minerals'?30:60)-dy;ctx.save();ctx.fillStyle='#19202dee';ctx.fillRect(x-1,y-1,w+2,6);ctx.fillStyle='#ed8a80';ctx.fillRect(x,y,w*g.hp,4);ctx.font='bold 7px system-ui';ctx.strokeStyle='#18212e';ctx.lineWidth=2;ctx.textAlign='center';const label=Math.round(g.hp*100)+'%';ctx.strokeText(label,g.x,y-2);ctx.fillStyle='#fff';ctx.fillText(label,g.x,y-2);ctx.restore();}
const imageCache=new Map();
function iconImage(src){if(!src)return null;if(!imageCache.has(src)){const img=new Image();img.decoding='async';img.src=src;imageCache.set(src,img)}const img=imageCache.get(src);return img.complete&&img.naturalWidth?img:null;}
function pizzaFloor(ctx,scene,arena){
 const p=scene.pizza;if(!p)return;
 const radius=arena.radius,inner=g.MIDIR_CONTENT_PIZZA?.T.centerRadius??84;ctx.save();ctx.translate(arena.x,arena.y);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 for(let i=0;i<8;i++){const a=p.angle+i*SLICE;if(p.safe.some(v=>Math.abs(wrap(v-a))<.01))continue;const end=p.flash?radius:inner+(radius-inner)*p.progress;
  ctx.beginPath();ctx.arc(0,0,radius,a-SLICE/2,a+SLICE/2);ctx.arc(0,0,inner,a+SLICE/2,a-SLICE/2,true);ctx.closePath();ctx.fillStyle='#63cf4b48';ctx.fill();ctx.strokeStyle='#98e87970';ctx.lineWidth=.7;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,end,a-SLICE/2,a+SLICE/2);ctx.arc(0,0,inner,a+SLICE/2,a-SLICE/2,true);ctx.closePath();ctx.fillStyle=p.flash?'#3dd82cbd':'#19841e85';ctx.fill();}
 ctx.beginPath();ctx.arc(0,0,inner,0,TAU);ctx.fillStyle=p.flash?'#3dd82cbd':'#63cf4b60';ctx.fill();
 if(!p.flash){ctx.beginPath();ctx.arc(0,0,inner*p.progress,0,TAU);ctx.fillStyle='#19841e85';ctx.fill();}
 ctx.restore();
}
function paintObject(ctx,q,t){
 ctx.save();if(!q.alive)ctx.globalAlpha=clamp(1-(t-q.end)/.45,0,1);
 if(q.kind==='minerals'){ctx.translate(q.x,q.y);if(g.MIDIR_CONTENT_MOVEMENT?.paintCrystallization){g.MIDIR_CONTENT_MOVEMENT.paintCrystallization(ctx,36,38,1,ctx.globalAlpha??1,'blue');ctx.restore();return;}ctx.fillStyle='#567d9a';ctx.strokeStyle='#c5f2ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-14,3);ctx.lineTo(-9,-17);ctx.lineTo(-3,-27);ctx.lineTo(7,-19);ctx.lineTo(13,1);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#a7e7e8';ctx.beginPath();ctx.moveTo(-3,-27);ctx.lineTo(7,-19);ctx.lineTo(1,0);ctx.closePath();ctx.fill();}
 else {ctx.beginPath();ctx.arc(q.x,q.y,48,0,TAU);ctx.strokeStyle='#d3f1ad';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#badd8b18';ctx.fill();}
 ctx.restore();
}
function effectsAt(scene,B){const out=[];for(const p of scene.people)for(const e of p.effects||[]){const shape=B?.replayHitbox(p.arc,e.name);if(!shape)continue;
 const t=scene.t-e.t,impacts=e.impacts||[],target=targetFor(scene,e),last=impacts.findLast(v=>v<=scene.t),pulse=last===undefined?0:clamp(1-(scene.t-last)/.45,0,1);
 if(shape.duration&&t>=0&&scene.t<=Math.max((e.cast??e.t)+shape.duration,(impacts.at(-1)??e.t)+.45)){
  out.push({kind:'duration',shape,center:shape.center==='self'?p:shape.follow&&target?target:e.center,pulse});
 }else if(shape.bursts&&t>=0&&t<3){
  // Merge closely spaced splash hits into a single explosion. Fill in missing
  // visual blasts at the base spacing, without manufacturing damage events.
  const pulses=[];for(const v of impacts)if(!pulses.length||v-pulses.at(-1)>.12)pulses.push(v);
  const times=Array.from({length:shape.bursts},(_,i)=>pulses[i]??e.t+i*shape.interval);
  for(let i=0;i<times.length;i++){const age=scene.t-times[i];if(age>=0&&age<.6)out.push({kind:'burst',shape,center:target||e.center,pulse:1-age/.6,age,index:i});}
 }
 }return out;}
function paintEffect(ctx,e){const r=e.shape.radius*2,c=e.center;if(!c)return;ctx.save();ctx.translate(c.x,c.y);ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.strokeStyle=e.kind==='burst'?'#ffb15a':(e.shape.color||'#9de3f8');ctx.globalAlpha=e.kind==='burst'?.45+.5*e.pulse:.45;ctx.stroke();ctx.globalAlpha=e.kind==='burst'?.22*e.pulse:.09+.13*e.pulse;ctx.fillStyle=e.kind==='burst'?'#ff8b35':(e.shape.color||'#9de3f8');ctx.fill();
 if(e.pulse>0){ctx.globalAlpha=e.pulse*.82;ctx.lineWidth=e.kind==='burst'?2.2:1.4;ctx.beginPath();ctx.arc(0,0,Math.max(2,r*(.25+.75*(1-e.pulse))),0,TAU);ctx.stroke();}ctx.restore();}
function g2World(ctx,scene,w,h,cam){
 const G=g.MIDIR_GATE2_ARENA,V=g.MIDIR_BRONTANAS_VFX,project=p=>({x:w/2+(p.x*G2_SCALE-cam.x)*cam.zoom,y:cam.screenY+(p.y*G2_SCALE-cam.y)*cam.zoom});
 if(G?.ground){G.ground(ctx,project,false);}else{ctx.fillStyle='#858c77';ctx.fillRect(0,0,w,h);}
 if(G?.rock)for(let i=0;i<4;i++){
  const k=G.rock(i),q=project(k),radius=G.S*G2_SCALE*cam.zoom;ctx.save();ctx.beginPath();ctx.arc(q.x,q.y,radius,0,TAU);ctx.fillStyle=scene.g2?.kind==='vortex'?'#69e4e444':'#b5d1d12b';ctx.fill();ctx.strokeStyle='#b8e0de';ctx.lineWidth=1.4;ctx.stroke();
  ctx.translate(q.x,q.y);ctx.scale(cam.zoom,cam.zoom);ctx.fillStyle='#52858a';ctx.strokeStyle='#c4e7e1';ctx.beginPath();ctx.moveTo(-10,5);ctx.lineTo(-7,-12);ctx.lineTo(0,-22);ctx.lineTo(10,-8);ctx.lineTo(11,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
 if(V&&G)for(const ray of scene.g2Hazards||[]){const pts=G.stripPoints(ray.angle,G.RUSH_WIDTH),age=scene.t-ray.t;
  if(age<0)V.lane(ctx,project,pts,clamp(1+age/.9,0,1));else if(age<.45||ray.death)V.lane(ctx,project,pts,1,true,clamp(age/.45,0,1));else V.gunk(ctx,project,pts,age<6);
 }
 const phase=scene.g2;if(phase&&scene.t>=phase.t&&scene.t<=phase.end){
  if(phase.kind==='vortex'){
   const center=project({x:0,y:0});ctx.save();ctx.translate(center.x,center.y);ctx.strokeStyle='#f9d2ff99';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,(34+i*18)*cam.zoom,scene.t*1.8+i,scene.t*1.8+i+Math.PI*1.4);ctx.stroke();}ctx.restore();
   for(const line of phase.lines.filter(q=>scene.t>=q.t-1&&scene.t<=q.t+.35)){
    const angle=G2_ANGLES[line.cardinal],point=line.death?scene.people.find(p=>p.id===line.death):polar(angle,226*.82-20);if(!point)continue;
    const c=(line.axis==='x'?point.x:point.y)/G2_SCALE,R=G?.R??904,half=36,pts=line.axis==='x'?[{x:c-half,y:-R},{x:c+half,y:-R},{x:c+half,y:R},{x:c-half,y:R}]:[{x:-R,y:c-half},{x:R,y:c-half},{x:R,y:c+half},{x:-R,y:c+half}];
    if(V)V.lane(ctx,project,pts,clamp(1-(line.t-scene.t),0,1),scene.t>=line.t,clamp((scene.t-line.t)/.35,0,1));
    if(scene.t>=line.t-.18&&scene.t<=line.t+.35){const u=clamp((scene.t-line.t+.18)/.53,0,1),along=line.death?(line.axis==='x'?point.y:point.x)/G2_SCALE:0,travel=clamp(along+(u-.34)*R*2,-R,R),pos=project(line.axis==='x'?{x:c,y:travel}:{x:travel,y:c});g.MIDIR_BRONTANAS_ART?.paint(ctx,pos.x,pos.y,cam.zoom*.42,line.axis==='x'?1:-1,'gallop',scene.t*4);}

   }
  }else if(phase.breath&&scene.t>=phase.rushes.at(-1).t+.8&&scene.t<=phase.end-1){
   const a=phase.rushes.at(-1).angle+.5,r=G?.R??904,pts=[{x:0,y:0},...Array.from({length:16},(_,i)=>polar(a-.65+i*1.3/15,r))];
   ctx.beginPath();for(const [i,p] of pts.entries()){const q=project(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.closePath();ctx.fillStyle='#ed825044';ctx.fill();ctx.strokeStyle='#edb278';ctx.stroke();
  }
  if(V&&phase.kind==='rush')for(const ray of phase.rushes){const hit=ray.t+1.45,age=scene.t-hit;if(age>=-1.2&&age<.45){const p=polar(ray.angle+.22,226*.79),center={x:p.x/G2_SCALE,y:p.y/G2_SCALE};if(age<0)V.circle(ctx,project,center,140,clamp(1+age/1.2,0,1));else V.burst(ctx,project,center,140,age/.45,true);}}
  if(V&&phase.kind==='rush')for(const miss of phase.deaths.filter(d=>Math.abs(scene.t-d.t)<.4)){const p=scene.people.find(p=>p.id===miss.player);if(p)V.burst(ctx,project,{x:p.x/G2_SCALE,y:p.y/G2_SCALE},84,clamp((scene.t-miss.t+.4)/.8,0,1),true);}
 }
 if(V&&scene.attack&&(!phase||scene.t<phase.t||scene.t>phase.end)){const q=scene.attack,age=q.age;
  if(q.kind==='circle'||q.kind==='stomp'||q.kind==='jump'){const p=scene.people.find(p=>q.players.includes(p.id))||scene.boss,center={x:p.x/G2_SCALE,y:p.y/G2_SCALE};if(age<0)V.circle(ctx,project,center,84,clamp(1+age/1.3,0,1));else V.burst(ctx,project,center,84,clamp(age/.65,0,1),true);}
  if(q.kind==='spit')for(const p of scene.people.filter(p=>q.players.includes(p.id))){const center={x:p.x/G2_SCALE,y:p.y/G2_SCALE};V.circle(ctx,project,center,String(q.skill)==='52357'?100:50,clamp(1+age/1.3,0,1));}
 }
}
function paintG2Boss(ctx,scene,p){
 const phase=scene.g2,age=scene.attack?.age??0;let pose='idle',elapsed=scene.t,face=Math.cos(p.facing||0);
 if(phase&&scene.t>=phase.t&&scene.t<=phase.end){
  if(phase.kind==='vortex')return;const ray=phase.rushes.find(q=>Math.abs(scene.t-q.t)<.8);
  if(ray){pose=scene.t<ray.t-.35?'scratch':'run';elapsed=scene.t-ray.t+.8;face=Math.cos(ray.angle);}
  else if(scene.t<phase.t+2.5){pose='rear';elapsed=scene.t-phase.t;}
  else if(phase.breath&&scene.t>phase.rushes.at(-1).t+.8){pose='breath';elapsed=scene.t-phase.rushes.at(-1).t;}
 }else if(scene.attack){pose=scene.attack.kind==='charge'?(age<-.25?'scratch':'run'):scene.attack.kind==='spit'?'breath':['stomp','jump','circle'].includes(scene.attack.kind)?age<0?'rear':'stomp':'idle';elapsed=Math.max(0,age+.7);}
 if(!g.MIDIR_BRONTANAS_ART?.paint(ctx,p.x,p.y,.75,face,pose,elapsed)){ctx.fillStyle='#bcb9ad';ctx.beginPath();ctx.ellipse(p.x,p.y-20,28,20,0,0,TAU);ctx.fill();}
}
function drawPlayerHp(ctx,p){
 const text=p.dead?'0%':p.deadly?(p.hp!==null&&p.hp<0?Math.round(p.hp)+'% · Deadly':'Deadly'):p.hp===null?'—':Math.round(p.hp)+'%';
 const x=p.x-16,y=p.y-36,w=32;ctx.save();ctx.fillStyle='#101a22e8';ctx.fillRect(x-1,y-1,w+2,6);ctx.fillStyle=p.deadly?'#e59b47':p.hp!==null?'#66d69c':'#71808a';if(p.hp!==null)ctx.fillRect(x,y,w*clamp(p.hp/100,0,1),4);if(p.deadly){ctx.strokeStyle='#f5b96e';ctx.lineWidth=.7;ctx.strokeRect(x-1,y-1,w+2,6);}
 ctx.font='bold 6px system-ui';ctx.textAlign='center';ctx.strokeStyle='#17212d';ctx.lineWidth=1.7;ctx.strokeText(text,p.x,y+4);ctx.fillStyle=p.deadly?'#ffcf92':'#fff';ctx.fillText(text,p.x,y+4);ctx.restore();
}
function draw(ctx,scene,w,h,A,B,reserve=66){
 const arena=scene.gate===2?G2_ARENA:A.ARENA,cam=frame(scene,w,h,arena,reserve);ctx.clearRect(0,0,w,h);if(scene.gate===2)g2World(ctx,scene,w,h,cam);ctx.save();ctx.translate(w/2,cam.screenY);ctx.scale(cam.zoom,cam.zoom);ctx.translate(-cam.x,-cam.y);if(scene.gate!==2){A.paintArenaFloor(ctx);pizzaFloor(ctx,scene,A.ARENA);}
 const living=scene.people.filter(p=>!p.dead);
 for(const e of effectsAt(scene,B))paintEffect(ctx,e);
 for(const p of living)for(const e of p.impacts.slice(-5)){const target=targetFor(scene,e),shape=B?.replayHitbox(p.arc,e.name);if(target&&!shape?.duration&&!shape?.bursts)hitShape(ctx,shape,p,target);}
 const giants=(scene.giants||[]).filter(q=>q.alive||q.death!==null&&scene.t>=q.death&&scene.t<q.death+.5);
 const objects=(scene.objects||[]).filter(q=>q.kind==='minerals');
 
 
 for(const p of scene.people)if(p.hurt.length){ctx.beginPath();ctx.arc(p.x,p.y,10,0,Math.PI*2);ctx.fillStyle='#ff786866';ctx.fill();ctx.strokeStyle='#ffc0a8';ctx.stroke();}
 // Single feet-based depth order for every world sprite. Status UI is
 // intentionally drawn in a later pass and cannot be occluded by sprites.
 const sprites=[{...scene.boss,type:'boss'},...giants.map(q=>({...q,type:'giant'})),...objects.map(q=>({...q,type:'object'})),...scene.people.map(p=>({...p,type:'player'}))].sort((a,b)=>a.y-b.y);
 for(const p of sprites){
  if(p.type==='boss'){if(scene.gate===2){paintG2Boss(ctx,scene,p);continue;}A.paintReplayBoss(ctx,{...p,form:scene.form},scene.attack);const barrier=(scene.objects||[]).find(q=>q.kind==='pizza'&&q.alive);if(barrier)paintObject(ctx,barrier,scene.t);continue;}
  if(p.type==='giant'){ctx.save();if(!p.alive)ctx.globalAlpha=1-(scene.t-p.death)/.5;if(!A.paintGiant(ctx,{...p,alive:true},scene.t)){ctx.fillStyle='#74584b';ctx.beginPath();ctx.arc(p.x,p.y-20,15,0,TAU);ctx.fill();}ctx.restore();continue;}
  if(p.type==='object'){paintObject(ctx,p,scene.t);continue;}
  ctx.save();if(p.dead){ctx.globalAlpha=.48;ctx.translate(p.x,p.y);ctx.rotate(Math.PI/2);A.paintReplayPlayer(ctx,{...p,x:0,y:0},false);ctx.restore();}else{A.paintReplayPlayer(ctx,p,p.hurt.length>0,scene.t);if(p.crystallized&&scene.gate===2){ctx.translate(p.x,p.y);g.MIDIR_CONTENT_MOVEMENT?.paintCrystallization(ctx,33,41,1,1);}ctx.restore();}
 }
 for(const actor of [...scene.people].sort((a,b)=>a.y-b.y)){
  let p=actor;const wide=scene.g2?.kind==='vortex'&&cam.zoom<1.8,ui=wide?Math.max(1,Math.min(2.8,((ctx.canvas?.clientWidth||w)<520?21:14)/(8*cam.zoom))):1;ctx.save();if(ui>1){const anchorY=actor.y-34;ctx.translate(actor.x,anchorY);ctx.scale(ui,ui);p={...actor,x:0,y:34};}
  if(p.taunt||p.lead){ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,11,0,TAU);ctx.strokeStyle=p.taunt?'#edb6ff':'#f4d480';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();}
  ctx.font='bold 8px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#17212d';ctx.lineWidth=2;ctx.strokeText(p.name,p.x,p.y-44);ctx.fillStyle=p.me?'#fff0a6':p.dead?'#f5a7a1':'#fff';ctx.fillText(p.name,p.x,p.y-44);drawPlayerHp(ctx,p);
  if(p.taunt||p.lead){ctx.font='bold 7px system-ui';const label=p.taunt?'Tenacious Taunt':'Pizza lead';ctx.strokeText(label,p.x,p.y+15);ctx.fillStyle=p.taunt?'#edb6ff':'#f4d480';ctx.fillText(label,p.x,p.y+15);}
  if(p.queue.length){const q=p.queue,size=16,gap=1,cols=Math.min(5,q.length),rows=Math.ceil(q.length/cols),bw=cols*(size+gap)+3,bh=rows*(size+gap)+3,xx=p.x-bw/2,yy=p.y-53-bh;
   ctx.fillStyle='#152332ed';ctx.strokeStyle='#c6ddeb';ctx.lineWidth=.6;ctx.beginPath();ctx.roundRect(xx,yy,bw,bh,3);ctx.fill();ctx.stroke();
   for(let i=0;i<q.length;i++){const px=xx+2+i%cols*(size+gap),py=yy+2+Math.floor(i/cols)*(size+gap),im=iconImage(q[i].icon);if(im)ctx.drawImage(im,px,py,size,size);else {ctx.fillStyle='#587b8e';ctx.fillRect(px,py,size,size);ctx.fillStyle='#fff';ctx.font='bold 7px system-ui';ctx.fillText(q[i].name.split(/\s+/).map(s=>s[0]).slice(0,3).join(''),px+size/2,py+10);}}
  }
  ctx.restore();
 }
 // Paint contacts above sprites so single-target attacks are legible.
 for(const p of scene.people)for(const e of p.impacts.slice(-8)){const target=targetFor(scene,e);if(target)impact(ctx,p,target,e,scene.t);}
 // Health labels sit above all sprites and are offset away from overlapping
 // name/skill bubbles. Rancor shares the center with Vertrag, so use one bar.
 const occupied=scene.people.flatMap(p=>[{x:p.x,y:p.y-44,w:Math.max(20,p.name.length*4),h:12},...(p.queue.length?[{x:p.x,y:p.y-55-Math.ceil(p.queue.length/5)*8,w:Math.min(5,p.queue.length)*17+4,h:Math.ceil(p.queue.length/5)*17+8}]:[])]);
 for(const q of [...giants,...objects,...(scene.objects||[]).filter(q=>q.kind==='pizza'&&q.alive).slice(0,1)]){
  const base=q.y-(q.kind==='minerals'?30:60);let dy=0;
  for(let i=0;i<8&&occupied.some(o=>Math.abs(q.x-o.x)<o.w/2+20&&Math.abs(base-dy-o.y)<o.h/2+7);i++)dy+=12;
  dy=Math.max(0,Math.min(dy,base-(cam.y-cam.screenY/cam.zoom+10)));entityHealth(ctx,q,dy);occupied.push({x:q.x,y:base-dy,w:40,h:12});
 }
 ctx.restore();
}
function mount(host,model,{tr=s=>s,valid=()=>true}={}){
 const A=g.MIDIR_VERTRAG_ARENA,B=g.MIDIR_BASTION_CORE,canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d'),slider=host.querySelector('input[type=range]'),play=host.querySelector('[data-replay-play]'),speed=host.querySelector('select'),stamp=host.querySelector('[data-replay-time]'),hp=host.querySelector('[data-replay-hp]'),status=host.querySelector('[data-replay-status]'),bar=host.querySelector('[data-replay-hp-bar]'),formLabel=host.querySelector('[data-replay-form]'),giantHud=host.querySelector('[data-replay-giants]'),debuffHud=host.querySelector('[data-replay-debuffs]'),overlay=host.querySelector('.combat-replay-overlay');
 let t=0,playing=false,last=0,raf=0,disposed=false,paintAt=0,debuffKey='';
 const maxDebuffs=Math.max(0,...Object.entries(model.debuffs?.tracks||{}).flatMap(([target,track])=>track.map(c=>debuffsAt(model,target,c.t).length)));
 if(model.gate===2){g.MIDIR_GATE2_ARENA?.preload();g.MIDIR_BRONTANAS_ART?.preload();g.MIDIR_BRONTANAS_VFX?.prewarm();}
 A.warmEncounterImages(model.people.length,'axe');A.warmEncounterImages(model.people.length,'knuckle');
 const repaint=()=>{if(disposed||!host.isConnected||!valid())return;const desired=canvas.clientWidth<520?675:500;if(canvas.height!==desired)canvas.height=desired;const s=layout(model,t,model.gate===2?G2_ARENA:A.ARENA);
 if(debuffHud){const key=s.debuffIcons.map(c=>c.status+':'+Number(c.highlight)).join(',');if(key!==debuffKey){debuffKey=key;debuffHud.replaceChildren(...s.debuffIcons.map(c=>{const tile=document.createElement('span'),img=document.createElement('img');tile.className='combat-replay-debuff'+(c.highlight?' refreshed':'');tile.title=tr(c.name);tile.setAttribute('aria-label',tr(c.name));img.src=c.icon;img.alt=tr(c.name);tile.append(img);return tile;}));}debuffHud.hidden=!s.debuffIcons.length;}
 const cssWidth=Math.max(1,canvas.clientWidth),iconSize=cssWidth<480?19:23,perRow=Math.max(1,Math.floor((Math.min(cssWidth*.82,560)-20+3)/(iconSize+3))),maxRows=Math.ceil(maxDebuffs/perRow),stableHeight=50+(maxRows?maxRows*(iconSize+3)+3:0);
 const reserve=Math.min(canvas.height*.45,Math.max(66,(Math.max(overlay?.offsetHeight||0,stableHeight)+6)*canvas.width/cssWidth));
 draw(ctx,s,canvas.width,canvas.height,A,B,reserve);slider.value=t;stamp.textContent=clock(t)+' / '+clock(model.duration);formLabel.textContent=s.form==='brontanas'?'':s.form==='axe'?tr('Axe'):tr('Knuckles');const percent=s.hp===null?'—':(s.hp*100).toFixed(1)+'%';hp.textContent=percent;bar.style.width=(s.hp===null?0:s.hp*100)+'%';bar.parentElement.setAttribute('aria-valuetext',percent);if(s.hp===null)bar.parentElement.removeAttribute('aria-valuenow');else bar.parentElement.setAttribute('aria-valuenow',(s.hp*100).toFixed(1));
 status.textContent=s.g2&&t>=s.g2.t&&t<=s.g2.end?s.g2.threshold+'% · '+tr(s.g2.kind==='vortex'?'Vortex':s.g2.breath?'Rush + Breath':'Storm Rush'):s.g2&&s.g2.kind==='vortex'&&t<s.g2.t?tr('Approaching sanctuaries'):s.phase?tr('Ancient Giants'):s.mechanic?.kind==='minerals'?tr('Elevated Ground'):s.pizza?tr('Pizza')+' · '+s.pizza.wave+'/10'+(s.people.find(p=>p.lead)?' · '+tr('Pizza lead')+': '+s.people.find(p=>p.lead).name:''):s.attack&&t>=s.attack.t?s.attack.name:'';
 giantHud.hidden=!s.phase;for(const tile of giantHud.querySelectorAll('[data-giant-index]')){const q=s.giants.find(g=>g.index===Number(tile.dataset.giantIndex)),value=tile.querySelector('strong'),fill=tile.querySelector('i');tile.hidden=!q;if(q){value.textContent=q.hp===null?'—':Math.round(q.hp*100)+'%';fill.style.width=(q.hp===null?0:q.hp*100)+'%';tile.classList.toggle('defeated',q.death!==null&&s.t>=q.death);}}};
 const pause=()=>{playing=false;last=0;play.textContent=tr('Play');};
 const loop=now=>{if(disposed||!host.isConnected||!valid()){dispose();return;}if(document.hidden)pause();if(playing){if(last)t=clamp(t+Math.min(.1,(now-last)/1000)*Number(speed.value),0,model.duration);last=now;if(t>=model.duration)pause();}if(!document.hidden&&now-paintAt>=1000/(playing?30:4)){repaint();paintAt=now;}raf=requestAnimationFrame(loop);};
 const dispose=()=>{disposed=true;cancelAnimationFrame(raf);pause();document.removeEventListener('visibilitychange',visibility);};
 const visibility=()=>{if(document.hidden)pause();};
 slider.max=model.duration;slider.value=0;slider.oninput=()=>{t=Number(slider.value);last=0;repaint()};play.onclick=()=>{if(playing)pause();else{if(t>=model.duration)t=0;playing=true;last=0;play.textContent=tr('Pause');}};document.addEventListener('visibilitychange',visibility);repaint();raf=requestAnimationFrame(loop);return dispose;
}
g.MIDIR_COMBAT_REPLAY=Object.freeze({build,layout,frame,range,attacks,GIANT_INDEX,mount,draw,effectsAt,pizzaAt,buildDebuffs,debuffsAt,G2_ARENA,healthAt});
})(window);
