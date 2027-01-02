/* Companion-33: evidence-preserving encounter / debuff analysis (offline, no network).
 * All interval times are relative to Midir's session start. This is not a cast log.
 * Categories are derived from observed target condition IDs, regardless of attacker.
 */
window.MIDIR_ANALYSIS = (() => {
 'use strict';
 const categories = [
  {id:'phys',name:'Defense/Protection Decreased',statuses:[1164],skills:[24201,26006]},
  {id:'magic',name:'Magic Defense/Magic Protection Decreased',statuses:[1165],skills:[35024,26006]},
  {id:'amp',name:'Increased Damage Taken',statuses:[1166],skills:[21006,27010]},
  {id:'mark',name:'Death Mark',statuses:[426],skills:[27010]},
  {id:'maxpair',name:'Protection + Magic Protection Max Decreased',statuses:[1093,1094],all:true,skills:[58018]},
  {id:'lightning',name:'Dragon Lightning · Lightning Breath (Mir Dragon) / Lightning Wave (Ceraunus)',statuses:[392,504],skills:[]},
  {id:'bone',name:'Bone Dragon / Devil’s Dash',statuses:[211],skills:[]},
  {id:'purr',name:'Purrling / Furious Charge',statuses:[912,913],skills:[]},
  {id:'clover',name:'Pet mark · Lucky Clover (Bunbun) / Foxyquinn’s Mark',statuses:[1138,716],skills:[]},
  {id:'kartbomb',name:'Kart Bomb · Water Balloon (unique defense reduction)',statuses:[598],skills:[]},
  {id:'reversal',name:'Fateweaver · Aspect of Reversal (healing on hit)',statuses:[515],skills:[]}
 ];
 const bosses = new Map([[7585,{label:'Glenn Bearna · Primeval Winter (observed form 1)',key:'glenn-form1',formOnly:true}],[7586,{label:'Glenn Bearna · Primeval Winter (observed form 2)',key:'glenn-form2',formOnly:true}],[7587,{label:'Glenn Bearna · Primeval Winter (observed form 3)',key:'glenn-form3',formOnly:true}],[7602,{label:'Bri Leith · Gate 2 — Bronntanas',key:'bri-g2'}],[7603,{label:'Bri Leith · Gate 3 — Midir the Beloved',key:'bri-g3'}],[193364,{label:'Crom Bas · Irusan',key:'crom-irusan'}],[193359,{label:'Crom Bas · Giga Glas Ghaibhleann',key:'crom-glas'}],[195012,{label:'Rabbie Phantasm · Succubus Queen',key:'rabbie-queen'}]]);
 const n=(v)=>(v===null||v===undefined||v==='')?null:(Number.isFinite(Number(v))?Number(v):null);
 function encounters(r){
  if(r.provenance!=='companion-v1')return [];
  const targets=r.targets||[],byId=new Map(targets.map(t=>[t.entityId,t]));const result=[];
  // Midir 45 canonical encounter attempts supersede older inferred/logical subsets.
  if(Array.isArray(r.encounters)&&r.encounters.length){const counts=new Map();
   return r.encounters.map((e,i)=>{const ids=(e.entityIds||[]).map(String),ts=ids.map(id=>byId.get(id)).filter(Boolean);
    const races=ts.map(t=>Number(t.raceId)).concat((e.phases||[]).map(p=>Number(p.raceId)));
    const label=String(e.label||'');const g=races.includes(7602)||/bronntanas|gate\s*2/i.test(label)?2:races.includes(7603)||/midir the beloved|gate\s*3/i.test(label)?3:races.some(n=>n===7600||n===7601)||/vertrag|gate\s*1/i.test(label)?1:0;
    const group=g?'bri-g'+g:'canonical:'+label.toLowerCase();counts.set(group,(counts.get(group)||0)+1);
    const start=n(e.start),end=n(e.end);if(start===null||end===null||end<=start||!ids.length)return null;
    const clear=e.completion==='observed-zero-hp',first=ts[0];
    return {key:'canonical:'+(e.id||i),group,name:label||'Recorded boss',attempt:counts.get(group),start,end,duration:end-start,targetIds:ids,clear,evidence:e.completion||'unverified',origin:'canonical-encounter',spawnAt:n(first?.firstSeen)??start,spawnObserved:first?.seenAppear===true};
   }).filter(Boolean);
  }
  for(const [i,l] of (r.logicalEncounters||[]).entries()){
   if(l.type!=='bri-gate-1-vertrag')continue;
   const ids=(l.entityIds||[l.firstEntityId,l.replacementEntityId]).filter(id=>id&&byId.has(id));
   const ts=ids.map(id=>byId.get(id));const start=n(l.start)??Math.min(...ts.map(t=>n(t.firstSeen)??0));const end=n(l.end)??Math.max(...ts.map(t=>n(t.lastSeen)??start));
   if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)continue;
   result.push({key:`gate1:${i}`,group:'bri-g1',name:'Bri Leith · Gate 1 — Vertrag',attempt:l.attemptIndex||i+1,start,end,duration:end-start,targetIds:ids,clear:l.completion==='verified-clear',evidence:l.evidence||'unverified',origin:'logical-encounter',spawnAt:n(byId.get(l.firstEntityId)?.firstSeen)??start,spawnObserved:byId.get(l.firstEntityId)?.seenAppear===true});
  }
  const hasGate1=result.some(x=>x.group==='bri-g1');
  for(const t of targets){const race=Number(t.raceId);
   // Do not interpret a split Vertrag boss form as an independent encounter.
   if(race===7600||race===7601){if(hasGate1)continue;else continue;}
   const meta=bosses.get(race);if(!meta)continue;
   const start=n(t.firstSeen),end=n(t.lastSeen);if(start===null||end===null||end<=start)continue;
   const clear=!meta.formOnly&&t.zeroHpObserved===true&&t.defeatEvidence==='zero-hp-and-death-flag';
   result.push({key:`target:${t.entityId}`,group:meta.key,name:meta.label,attempt:0,start,end,duration:end-start,targetIds:[t.entityId],clear,evidence:t.defeatEvidence||'unverified',origin:'observed-target',spawnAt:start,spawnObserved:t.seenAppear===true});
  }
  const byGroup=new Map();result.sort((a,b)=>a.start-b.start);
  for(const x of result){if(!x.attempt){x.attempt=(byGroup.get(x.group)||0)+1}byGroup.set(x.group,Math.max(x.attempt,byGroup.get(x.group)||0))}
  return result;
 }
 function eventsInAttempt(r,a){
  const ids=new Set(a.targetIds);const out=[];
  for(const t of r.targets||[]){if(!ids.has(t.entityId))continue;
   for(const c of t.conditions||[]){const start=n(c.start),end=n(c.end);
    if(start===null||start>=a.end||end!==null&&end<=a.start)continue;
    // Include effects already active as the encounter begins. Preserve original start for attribution.
    out.push({...c,targetId:t.entityId,start,end});
   }
  }
  return out;
 }
 function correlatedHits(r,a,p,skillIds,time,seconds=3){
  const ids=new Set(skillIds);
  if(ids.size===0)return [];
  // Prefer observed 0x6988 skill-use evidence; do not invent ownership from nearby hits.
  const explicit=(r.skillUseEvents||[]).filter(e=>String(e.playerId)===String(p.entityId)&&ids.has(Number(e.skillId))&&e.relativeMs/1000>=a.start&&e.relativeMs/1000<=a.end&&Math.abs(e.relativeMs/1000-time)<=seconds).map(e=>({skillId:Number(e.skillId),at:e.relativeMs/1000,method:'observed-skill-use'}));
  if(explicit.length)return explicit;
  // A local player's 0x6988 packets cannot suppress another player's evidence.
  // Prefer precise target/player-attributed positive hits over legacy hit buckets.
  if(r.damageHitSchemaVersion===1){return (r.damageHitEvents||[]).filter(e=>String(e.playerId)===String(p.entityId)&&ids.has(Number(e.skillId))&&e.relativeMs/1000>=a.start&&e.relativeMs/1000<=a.end&&Math.abs(e.relativeMs/1000-time)<=seconds).map(e=>({skillId:Number(e.skillId),at:e.relativeMs/1000,method:'nearby-positive-hit'}));}
  const hits=[];
  for(const e of p.damageEvents||[]){const at=n(e.time);
   if(at===null||at<a.start||at>a.end||Math.abs(at-time)>seconds)continue;
   for(const s of e.skills||[]){if(ids.has(Number(s.skillId)))hits.push({skillId:Number(s.skillId),at});}
  }
  return hits;
 }
 // Only explicitly partial player scopes suppress inference; older unknown exports retain legacy behavior.
 function partialParty(r){const s=r.bundleIdentity?.scope;return (typeof r.playerScope==='string'&&r.playerScope!=='all')||!!(s?.playerId!=null||s?.playerIds?.length)||(!r.playerScope&&Number.parseInt(r.bundleIdentity?.exporterVersion,10)>=51);}
 function debuffs(r,a){
  const events=eventsInAttempt(r,a);const people=(r.players||[]).filter(p=>p.entityId&&!/^\d+$/.test(p.name));
  const byActor=new Map(people.map(p=>[String(p.entityId),p]));
  const applied=[];const players=new Map(people.map(p=>[p.entityId,{player:p,credits:[]}]));
  for(const category of categories){
   const matches=category.statuses.map(id=>events.filter(c=>Number(c.conditionId)===id));
   const seen=category.all===true?matches.every(list=>list.length>0):matches.some(list=>list.length>0);
   if(!seen)continue;
   // 'all' pairs require both; aliases (392/504 and 1138/716) are interchangeable and count once.
   const entries=matches.flat();
   const credited=new Set();
   for(const condition of entries){
    const explicit=byActor.get(String(condition.attackerId||''));
    if(explicit){
     const tag=explicit.entityId+':'+category.id+':'+condition.start;if(credited.has(tag))continue;credited.add(tag);
     players.get(explicit.entityId).credits.push({category:category.id,name:category.name,time:condition.start,method:'recorded-attacker',statusId:condition.conditionId,skillId:null});
     continue;
    }
    // A known different attacker is not overridden by nearby player damage.
    if(condition.attackerId||partialParty(r))continue;
    // A hit event is corroboration, NOT a proven skill activation.
    const candidates=[];
    for(const p of people){const hits=correlatedHits(r,a,p,category.skills,condition.start);if(hits.length)candidates.push({p,hit:hits.sort((x,y)=>Math.abs(x.at-condition.start)-Math.abs(y.at-condition.start))[0]})}
    if(candidates.length!==1)continue; // Ambiguous overlapping parties are not falsely assigned.
    const {p,hit}=candidates[0];const tag=p.entityId+':'+category.id+':'+condition.start;
    if(credited.has(tag))continue;credited.add(tag);
    players.get(p.entityId).credits.push({category:category.id,name:category.name,time:condition.start,method:hit.method||'nearby-skill-hit',statusId:condition.conditionId,skillId:hit.skillId,hitAt:hit.at});
   }
   applied.push({category:category.id,name:category.name,statusIds:category.statuses,firstAt:Math.min(...entries.map(c=>c.start))});
  }
  // Deduplicate repeated refreshes of the same effect for an individual's summary,
  // retaining underlying evidence for an expanded inspector.
  for(const entry of players.values()){
   entry.credits.sort((x,y)=>x.time-y.time);
   entry.categories=[...new Set(entry.credits.map(c=>c.category))];
   entry.early=a.spawnObserved?entry.credits.filter(c=>c.time>=a.spawnAt&&c.time<=a.spawnAt+10):[];
  }
  return {applied,players,required:categories.length,completeReference:applied.length===categories.length,knownOnly:true,eventsCount:events.length};
 }
 // Nine boss-condition coverage slots: two separate pet defense debuffs
 // and one pet damage amplification effect, each with interchangeable pets.
 // No caster attribution is required. Observed at least once != simultaneous uptime.
 const fullCoverageSlots=[
  {id:'physical',name:'Defense reduction',any:['phys']},
  {id:'magical',name:'Magic defense reduction',any:['magic']},
  {id:'amplification',name:'Damage amplification',any:['amp']},
  {id:'peel',name:'Brionac / Fragarach peel',any:['maxpair']},
  {id:'pet1',name:'Pet defense debuff · Bone Dragon / Purrling',any:['bone','purr']},
  {id:'pet2',name:'Pet defense debuff · Mir Dragon / Ceraunus',any:['lightning']},
  {id:'petamp',name:'Pet damage amp · Lucky Clover / Foxyquinn’s Mark',any:['clover']},
  {id:'kart',name:'Kart Bomb',any:['kartbomb']},
  {id:'fate',name:'Fateweaver · Aspect of Reversal (healing on hit)',any:['reversal']}
 ];
 function fullCoverage(r,a){const found=new Set(debuffs(r,a).applied.map(c=>c.category));
  const slots=fullCoverageSlots.map(s=>({...s,observed:s.any.some(c=>found.has(c))}));
  return {slots,count:slots.filter(s=>s.observed).length,required:slots.length,complete:slots.every(s=>s.observed)};
 }
 // Percentage of boss-combat time with at least seven of nine slot EFFECTS
 // active together. Use intervals rather than averaging each icon's uptime.
 // Brionac/Fragarach requires BOTH statuses; Lightning Breath OR Wave is one slot; Lucky Clover OR Foxyquinn’s Mark is one slot.
 function concurrentCoverage(r,a,minimum=7){
  const start=n(a.start),end=n(a.end);
  if(start===null||end===null||end<=start)return {eligible:false,reason:'No valid boss fight window',fraction:0,coveredSeconds:0,duration:0};
  const wanted=new Set(categories.flatMap(c=>c.statuses));
  const ids=new Set(a.targetIds.map(String));
  const boundaries=[{t:start,id:0,d:0},{t:end,id:0,d:0}];
  let valid=0,unbounded=0;
  for(const t of r.targets||[]){if(!ids.has(String(t.entityId)))continue;
   for(const c of t.conditions||[]){const id=Number(c.conditionId);if(!wanted.has(id))continue;
    const b=n(c.start),e=n(c.end);
    if(b===null||e===null||e<=b){if(b!==null&&b<end)unbounded++;continue;}
    const x=Math.max(start,b),y=Math.min(end,e);
    if(y<=x)continue;
    boundaries.push({t:x,id,d:1},{t:y,id,d:-1});valid++;
   }
  }
  // Missing end markers cannot certify 97% uptime. Refuse to assume they persist.
  if(unbounded)return {eligible:false,reason:'One or more relevant debuff intervals have no reliable end',fraction:0,coveredSeconds:0,duration:end-start};
  boundaries.sort((x,y)=>x.t-y.t);
  const active=new Map();let covered=0,peak=0,last=start,i=0,longestRun=0,runStart=null;
  while(i<boundaries.length){const at=boundaries[i].t;
   if(at>last){const found=new Set();for(const cat of categories){if((cat.all===true?cat.statuses.every(id=>(active.get(id)||0)>0):cat.statuses.some(id=>(active.get(id)||0)>0)))found.add(cat.id);}
    const count=fullCoverageSlots.reduce((sum,slot)=>sum+(slot.any.some(id=>found.has(id))?1:0),0);
    peak=Math.max(peak,count);if(count>=minimum){covered+=at-last;if(runStart===null)runStart=last;longestRun=Math.max(longestRun,at-runStart);}else runStart=null;last=at;
   }
   while(i<boundaries.length&&boundaries[i].t===at){const e=boundaries[i++];if(e.id)active.set(e.id,Math.max(0,(active.get(e.id)||0)+e.d));}
  }
  const duration=end-start,fraction=Math.min(1,Math.max(0,covered/duration));
  return {eligible:valid>0,reason:valid?'':'No timed boss-debuff intervals found',fraction,coveredSeconds:covered,duration,peak,longestRun,qualified:fraction>=0.97-1e-10};
 }
 function toTheNines(r,a){return concurrentCoverage(r,a,7)}
 function perfectlyDressed(r,a){const result=concurrentCoverage(r,a,9);return {...result,qualified:result.eligible&&result.longestRun>=360}}
 function personalWindow(r,a,p){
  const groups=(p.damageEvents||[]).filter(e=>Number.isFinite(Number(e.time))&&e.time>=a.start&&e.time<=a.end);
  if(!groups.length)return null;
  const damage=groups.reduce((sum,e)=>sum+(Number(e.totalDamage)||0),0);
  return {damage,dps:damage/a.duration,eventSeconds:groups.length,scope:r.targetScope==='all-targets'?'all-targets':'selected-target; target attribution unavailable',evidence:'damage-hit-groups, not casts or verified boss-only damage'};
 }
 function possibleRepeat(a,b){
  const sa=n(a.sessionStart),sb=n(b.sessionStart);
  if(sa===null||sb===null||sa<1000000000||sb<1000000000)return false;
  if(Math.abs(sa-sb)>3||Math.abs(Number(a.duration)-Number(b.duration))>5)return false;
  return true;
 }
 return {partialParty,categories,fullCoverageSlots,fullCoverage,toTheNines,perfectlyDressed,encounters,eventsInAttempt,debuffs,personalWindow,possibleRepeat};
})();

// Personal timing uses the same recognized activation sequence as Rotation
// Highlights. No record is written, and the UI consumes only compact times.
window.MIDIR_PERSONAL_TIMING=(()=>{
 'use strict';
 const canon=v=>String(v||'').replace(/^(Act [1-7]:.*)\s+AI$/i,'$1').toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
 const finite=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
 const number=v=>finite(v)?Number(v):null;
 const conditionId=c=>String(c?.conditionId);
 // Ordinary intervals must not straddle an effect that resets cooldowns,
 // a death/revival, or a known encounter-form boundary.
 function cuts(p,a,r,uses){
  const conditions=p.conditions||[];
  const shifts=conditions.filter(c=>conditionId(c)==='487'&&finite(c.start)).map(c=>({start:Number(c.start),end:finite(c.end)&&Number(c.end)>=Number(c.start)?Number(c.end):Number(c.start)+60}));
  const times=uses.filter(u=>String(u.skillId)==='58005'||canon(u.skillName)==='time shift').map(u=>u.relativeMs/1000);
  for(const e of [...(r.skillUseEvents||[]),...(r.skillObservations||[]).filter(e=>e.actorVerified===true&&[31014,31030].includes(Number(e.opcode))&&(Number(e.opcode)===31014||(Number(e.actionType)&2)!==0))])if(String(e.playerId)===String(p.entityId)&&(String(e.skillId)==='58005'||String(e.candidateSkillId)==='58005'||canon(e.skillName)==='time shift')&&finite(e.relativeMs))times.push(Number(e.relativeMs)/1000);
  for(const t of times)if(!shifts.some(c=>c.end>c.start&&t>=c.start-1&&t<c.end))shifts.push({start:t,end:t+60});
  const resets=conditions.filter(c=>conditionId(c)==='428'&&finite(c.start)).map(c=>Number(c.start));
  const interruptions=[...resets,...(p.deathTimes||[]),...(p.reviveTimes||[])].filter(finite).map(Number);
  const canonical=(r.encounters||[]).find(e=>'canonical:'+e.id===a.key);
  for(const phase of canonical?.phases||[])for(const t of [phase.start,phase.end])if(finite(t)&&Number(t)>a.start&&Number(t)<a.end)interruptions.push(Number(t));
  // For multi-form encounters use real entity boundaries, never invent an
  // invulnerability interval from a lack of damage.
  if(a.targetIds?.length>1){for(const t of r.targets||[])if(a.targetIds.map(String).includes(String(t.entityId)))for(const at of [t.firstSeen,t.lastSeen])if(finite(at)&&Number(at)>a.start&&Number(at)<a.end)interruptions.push(Number(at));}
  return {shifts,interruptions,resets};
 }
 function ordinary(c,start,end){
  return !c.interruptions.some(t=>t>start&&t<=end)&&!c.shifts.some(s=>s.end===s.start?s.start>=start&&s.start<=end:s.start<=end&&s.end>start);
 }
 // Session-clock context for interval cards. Keep each boss form separate;
 // never extrapolate HP across a different entity or missing sample.
 function intervalContext(r,p,a){
  const validHp=h=>finite(h.time)&&finite(h.currentHp)&&finite(h.maxHp)&&Number(h.maxHp)>0;
  const samples=rows=>(rows||[]).filter(h=>finite(h.time)&&(validHp(h)||h.source==='disappear')).map(h=>({t:Number(h.time),hp:h.source==='disappear'?null:100*Number(h.currentHp)/Number(h.maxHp)})).sort((x,y)=>x.t-y.t);
  const hpAt=(rows,t)=>{let lo=0,hi=rows.length;while(lo<hi){const m=(lo+hi)>>1;if(rows[m].t<=t)lo=m+1;else hi=m}return rows[lo-1]?.hp??null};
  const targets=new Set((a.targetIds||[]).map(String));
  const bosses=(r.targets||[]).filter(t=>targets.has(String(t.entityId))).map(t=>({name:String(t.name||'Boss'),id:String(t.entityId),from:Math.max(a.start,finite(t.firstSeen)?Number(t.firstSeen):a.start),to:Math.min(a.end,finite(t.lastSeen)?Number(t.lastSeen)+.999:a.end),hp:samples(t.hp).filter(h=>h.t>=a.start)}));
  const playerHp=samples(p.health?.hp?.length?p.health.hp:(r.targets||[]).find(t=>String(t.entityId)===String(p.entityId))?.hp).filter(h=>h.t>=a.start||h.hp>0);
  const effectNames={'1':'Deadly','5':'Crystallization','4':'Silence','266':'Stun','603':'Stun','464':'Frozen','465':'Frozen','327':'Sleeping Wool','70':'Blindness'};
  const statuses=(p.conditions||[]).filter(c=>effectNames[conditionId(c)]&&finite(c.start)&&finite(c.end)&&Number(c.end)>Number(c.start)).map(c=>({id:effectNames[conditionId(c)],start:Number(c.start),end:Number(c.end)}));
  const life=[...(p.deathTimes||[]).filter(finite).map(t=>({t:Number(t),dead:true})),...(p.reviveTimes||[]).filter(finite).map(t=>({t:Number(t),dead:false}))].filter(x=>x.t>=a.start&&x.t<a.end).sort((x,y)=>x.t-y.t||Number(y.dead)-Number(x.dead));
  let dead=null;for(const x of life){if(x.dead&&dead===null)dead=x.t;else if(!x.dead&&dead!==null){statuses.push({id:'Dead',start:dead,end:x.t});dead=null}}if(dead!==null)statuses.push({id:'Dead',start:dead,end:a.end});
  for(let i=0;i<playerHp.length;i++){const h=playerHp[i];if(h.hp!==null&&h.hp<0&&h.t>=a.start)statuses.push({id:'Deadly',start:h.t,end:Math.min(playerHp[i+1]?.t??a.end,life.find(x=>x.t>h.t)?.t??a.end)})}
  const personalHpAt=t=>{const event=life.filter(x=>x.t<=t).at(-1);if(event?.dead)return 0;let rows=playerHp;if(event)rows=rows.filter(h=>h.t>=event.t);return hpAt(rows,t)};
  return (start,end)=>{
   const hp=bosses.filter(b=>b.from<end&&b.to>=start).map(b=>({name:b.name,id:b.id,start:hpAt(b.hp,Math.max(b.from,start)),end:hpAt(b.hp,Math.min(b.to,end))})).filter(b=>b.start!==null||b.end!==null);
   const effects=[];
   for(const id of ['Dead',...new Set(Object.values(effectNames))]){
    const ranges=statuses.filter(c=>c.id===id&&c.start<end&&c.end>start).map(c=>({start:Math.max(start,c.start),end:Math.min(end,c.end)})).sort((x,y)=>x.start-y.start);
    const merged=[];for(const c of ranges){const last=merged.at(-1);if(last&&c.start<=last.end)last.end=Math.max(last.end,c.end);else merged.push(c);}
    if(merged.length)effects.push({id,seconds:merged.reduce((n,c)=>n+c.end-c.start,0),ranges:merged.map(c=>({start:c.start-a.start,end:c.end-a.start}))});
   }
   return {bossHp:hp,playerHp:{start:personalHpAt(start),end:personalHpAt(end)},statuses:effects};
  };
 }
 function attempt(r,p,a,floors,eligible=()=>true){
  const S=window.MIDIR_SKILL_USES;if(!S||!p||!(a.end>a.start))return [];
  const pid=String(p.entityId),names=S.namesFor(r),known=new Map(),lookup=new Map(Object.entries(floors||{}).map(([k,v])=>[canon(k),Number(v)]));
  for(const bucket of p.damageEvents||[])for(const sk of bucket.skills||[])if(sk.name&&sk.skillId!=null&&!names.has(String(sk.skillId)))names.set(String(sk.skillId),String(sk.name));
  for(const h of r.damageHitEvents||[])if(h.skillName&&h.skillId!=null&&!names.has(String(h.skillId)))names.set(String(h.skillId),String(h.skillName));
  for(const [id,name] of names){const base=S.ruleFor(id,name),value=lookup.has(canon(name))?lookup.get(canon(name)):base.cooldown;
   if(Number.isFinite(value)&&value>=0&&eligible(name,value))known.set(String(id),{name:String(name).replace(/^(Act [1-7]:.*)\s+AI$/i,'$1'),floor:value,held:false});
  }
  // Time Shift's action can be present even when it is not in the cooldown catalogue.
  const included=id=>known.has(String(id))||String(id)==='58005';
  const within=t=>finite(t)&&Number(t)>=a.start*1000&&Number(t)<a.end*1000;
  const timed=(rows,idOf)=>rows.filter(e=>String(e.playerId)===pid&&within(e.relativeMs)&&included(idOf(e)));
  const events=timed(r.skillUseEvents||[],e=>e.skillId),observations=timed(r.skillObservations||[],e=>Number(e.skillId)>0?e.skillId:e.candidateSkillId);
  let hits=timed(r.damageHitEvents||[],e=>e.skillId).filter(e=>Number(e.damage)>0);
  // Older session formats have per-second positive hit buckets instead. Use
  // those only for skills lacking precise hit rows anywhere in this attempt.
  const exact=new Set(hits.map(h=>String(h.skillId)));
  if(p.damageEvents?.length){hits=hits.slice();for(const bucket of p.damageEvents){if(!finite(bucket.time)||!within(Number(bucket.time)*1000))continue;
   for(const sk of bucket.skills||[]){const id=String(sk.skillId??sk.id??'');if(!known.has(id)||exact.has(id)||!(Number(sk.hits??sk.hitCount)>0||Number(sk.damage??sk.totalDamage)>0))continue;
    hits.push({playerId:pid,skillId:id,relativeMs:Number(bucket.time)*1000,damage:1});
   }
  }}
  // Rules use the positive minimum from the existing catalogue; it is a
  // plausibility floor and not itself the player's personal reference.
  // Magnum Shot hits once per target; its old 2-hit grouping can swallow
  // consecutive shots on the same boss. Collapse only simultaneous splash
  // hits in this timing view, not successive hits on the primary target.
  const magIds=new Set([...known].filter(([,k])=>canon(k.name)==='magnum shot').map(([id])=>id));
  const magLast=new Map();
  hits=hits.sort((x,y)=>x.relativeMs-y.relativeMs).filter(h=>{
   const id=String(h.skillId);if(!magIds.has(id))return true;
   const previous=magLast.get(id),time=Number(h.relativeMs);
   if(previous&&time-previous.time<=75&&String(h.targetId)!==previous.target)return false;
   magLast.set(id,{time,target:String(h.targetId)});return true;
  });
  const rules=Object.fromEntries([...known].map(([id,k])=>[id,{cooldown:k.floor,...(magIds.has(id)?{maxHits:1}:{})}]));
  const resets=(p.conditions||[]).filter(c=>['487','428'].includes(conditionId(c))&&finite(c.start)).map(c=>Number(c.start));
  const reduced={...r,players:[{...p,skills:[...(p.skills||[]),...[...known].map(([id,k])=>({skillId:id,name:k.name}))]}],skillUseEvents:events,skillObservations:observations,damageHitEvents:hits,
   targets:(r.targets||[]).filter(t=>a.targetIds?.map(String).includes(String(t.entityId))).map(t=>({...t,conditions:(t.conditions||[]).filter(c=>String(c.attackerId)===pid&&finite(c.start)&&within(Number(c.start)*1000))}))};
  const uses=S.recognize(reduced,pid,{start:a.start,end:a.end,rules,resetTimes:resets});
  const cut=cuts(p,a,r,uses),rows=new Map(),limits=intervalContext(r,p,a);
  const interval=(start,end)=>({start:start-a.start,end:end-a.start,seconds:end-start,baseline:ordinary(cut,start,end),...limits(start,end)});
  const shifted=(start,end)=>cut.shifts.some(x=>x.end===x.start?x.start>=start&&x.start<=end:x.start<=end&&x.end>start);
  for(const u of uses){const k=known.get(String(u.skillId));if(!k)continue;const at=u.relativeMs/1000;if(at<a.start||at>=a.end)continue;
   const id=canon(k.name);if(!rows.has(id))rows.set(id,{id,skillId:String(u.skillId),name:k.name,floor:k.floor,held:k.held,times:[]});
   rows.get(id).times.push(at);
  }
  const result=[...rows.values()].map(row=>{
   const times=[...new Set(row.times)].sort((x,y)=>x-y),intervals=[];
   for(let i=1;i<times.length;i++){const start=times[i-1],end=times[i],seconds=end-start;
    if(seconds<.1||seconds+0.15<row.floor||shifted(start,end))continue;
    intervals.push(interval(start,end));
   }
   return {...row,times:times.map(t=>t-a.start),intervals,best:intervals.some(x=>x.baseline)?Math.min(...intervals.filter(x=>x.baseline).map(x=>x.seconds)):null};
  });
  // Compare consecutive rotation actions only. No global speed/Ping target:
  // the personal reference is the fastest occurrence of the same ordered pair.
  const sequence=result.flatMap(row=>row.times.map(t=>({t,id:row.id,name:row.name}))).sort((x,y)=>x.t-y.t);
  const links=new Map();
  for(let i=1;i<sequence.length;i++){
   const from=sequence[i-1],to=sequence[i],seconds=to.t-from.t;
   if(seconds<.1||shifted(from.t+a.start,to.t+a.start))continue;
   // Simultaneous actions cannot be ordered reliably.
   if((i>1&&from.t-sequence[i-2].t<.1)||(i+1<sequence.length&&sequence[i+1].t-to.t<.1))continue;
   const id=from.id+' → '+to.id;if(!links.has(id))links.set(id,{id,name:from.name+' → '+to.name,intervals:[]});
   links.get(id).intervals.push(interval(from.t+a.start,to.t+a.start));
  }
  result.transitions=[...links.values()].map(x=>({...x,best:x.intervals.some(v=>v.baseline)?Math.min(...x.intervals.filter(v=>v.baseline).map(v=>v.seconds)):null}));
  return result;
 }
 function merge(best,rows){for(const row of rows)if(finite(row.best)&&(!best.has(row.id)||row.best<best.get(row.id)))best.set(row.id,row.best);return best;}
 function compare(rows,best,threshold=2){return rows.map(row=>{
  const reference=best.get(row.id)??null,late=reference===null?[]:row.intervals.filter(g=>g.seconds-reference>threshold+1e-7);
  return {...row,reference,late};
 }).sort((a,b)=>b.late.length-a.late.length||(b.times?.length||b.intervals.length)-(a.times?.length||a.intervals.length)||a.name.localeCompare(b.name));}
 function shiftUsed(r,p,a){
  const pid=String(p.entityId),within=t=>finite(t)&&Number(t)>=a.start&&Number(t)<a.end;
  if((p.conditions||[]).some(c=>conditionId(c)==='487'&&finite(c.start)&&Number(c.start)<a.end&&(finite(c.end)&&Number(c.end)>Number(c.start)?Number(c.end):Number(c.start)+60)>a.start))return true;
  if((r.skillUseEvents||[]).some(e=>String(e.playerId)===pid&&(String(e.skillId)==='58005'||canon(e.skillName)==='time shift')&&finite(e.relativeMs)&&within(Number(e.relativeMs)/1000)))return true;
  return (r.skillObservations||[]).some(e=>String(e.playerId)===pid&&e.actorVerified===true&&[31014,31030].includes(Number(e.opcode))&&(Number(e.opcode)===31014||(Number(e.actionType)&2)!==0)&&(String(e.skillId)==='58005'||String(e.candidateSkillId)==='58005'||canon(e.skillName)==='time shift')&&finite(e.relativeMs)&&within(Number(e.relativeMs)/1000));
 }
 return {attempt,merge,compare,ordinary,cuts,shiftUsed,canon};
})();

// 0.4.71 — Sacred Guardian resource-cycle analysis. Incoming events and
// conditions use the same session clock; all results are local projections.
window.MIDIR_GUARDIAN_ANALYSIS=(()=>{
 'use strict';
 const valid=n=>n!==null&&n!==undefined&&n!==''&&Number.isFinite(Number(n));
 const ID={pledge:'59080',ardent:'59082',rend:'59083',judgment:'59084',retribution:'59085',zealous:'59087'};
 const names={pledge:'Pledge of Penance',ardent:'Ardent Advance',rend:'Rend Armor',judgment:'Deliver Judgment',retribution:'Divine Retribution',zealous:'Zealous Conviction'};
 const keyFor=new Map(Object.entries(ID).map(([k,v])=>[v,k]));
 const order=(x,y)=>x.t-y.t;
 function intervals(p,ids){
  const out=[];
  for(const c of p.conditions||[])if(ids.includes(String(c.conditionId))&&valid(c.start)&&valid(c.end)&&Number(c.end)>=Number(c.start))out.push({start:Number(c.start),end:Number(c.end)});
  return out.sort((a,b)=>a.start-b.start||a.end-b.end);
 }
 function union(rows){
  const merged=[];
  for(const x of rows.slice().sort((a,b)=>a.start-b.start||a.end-b.end)){
   const prev=merged.at(-1);if(prev&&x.start<=prev.end)prev.end=Math.max(prev.end,x.end);else merged.push({...x});
  }
  return merged;
 }
 function incoming(r,p,a){
  const id=String(p.entityId),available=r.damageTakenSchemaVersion===1&&r.damageTakenEvidence==='recorded'&&(r.damageTakenPlayers||[]).some(x=>String(x.id)===id);
  const rows=available?(r.damageTakenEvents||[]).filter(x=>String(x.playerId)===id&&valid(x.relativeMs)&&Number(x.relativeMs)/1000>=a.start&&Number(x.relativeMs)/1000<a.end&&(Number(x.damage)>0||Number(x.manaDamage)>0)).map(x=>({...x,t:Number(x.relativeMs)/1000})).sort(order):[];
  const unique=[],seen=new Set();
  for(const h of rows){const key=h.eventIndex!=null?'i:'+h.eventIndex:null;if(key&&seen.has(key))continue;if(key)seen.add(key);unique.push(h);}
  return {available,rows:unique,hp:unique.reduce((s,h)=>s+Number(h.damage||0),0),mana:unique.reduce((s,h)=>s+Number(h.manaDamage||0),0)};
 }
 function parries(r,p,a){
  const damage=incoming(r,p,a),windows=[],seen=new Set();
  for(const w of intervals(p,['1119'])){
   if(w.start>=a.end||w.end<a.start)continue;
   const key=w.start;if(seen.has(key)){const prev=windows.find(x=>x.start===key);prev.end=Math.max(prev.end,w.end);continue;}seen.add(key);windows.push(w);
  }
  // Never credit the same incoming event to multiple overlapping windows;
  // an endpoint-only or whole-second boundary hit is shown separately.
  const taken=new Set(),result=[];
  for(const w of windows){
   const candidates=damage.rows.filter(h=>!taken.has(h)&&h.t>=w.start&&h.t<w.end);
   const match=candidates.find(h=>h.timestampPrecision==='millisecond'||(h.t>w.start&&h.t+1<=w.end));
   const edge=damage.rows.find(h=>!taken.has(h)&&((h.t>=w.end&&h.t<w.end+1)||(h.timestampPrecision==='second'&&h.t===w.start)));
   if(match)taken.add(match);
   else if(edge)taken.add(edge);
   result.push({...w,hit:match||null,edge:!match?edge||null:null,status:!damage.available?'unavailable':match?'success':edge?'boundary':'no-hit'});
  }
  return {available:damage.available,windows:result,incomingTimes:damage.rows.map(h=>h.t-a.start),outside:damage.rows.filter(h=>!windows.some(w=>h.t>=w.start&&h.t<w.end)).length,success:result.filter(w=>w.status==='success').length,boundary:result.filter(w=>w.status==='boundary').length,hp:damage.hp,mana:damage.mana};
 }
 function analyze(r,p,a){
  const T=window.MIDIR_PERSONAL_TIMING,S=window.MIDIR_SKILL_USES,P=parries(r,p,a),pid=String(p.entityId),inside=t=>t>=a.start&&t<a.end;
  const ids=new Set(Object.values(ID)),timed=(rows,idOf)=>rows.filter(e=>String(e.playerId)===pid&&valid(e.relativeMs)&&inside(Number(e.relativeMs)/1000)&&ids.has(String(idOf(e))));
  const events=timed(r.skillUseEvents||[],e=>e.skillId),observations=timed(r.skillObservations||[],e=>Number(e.skillId)>0?e.skillId:e.candidateSkillId);
  const hits=timed(r.damageHitEvents||[],e=>e.skillId).filter(e=>Number(e.damage)>0);
  const exact=new Set(hits.map(e=>String(e.skillId)));
  for(const b of p.damageEvents||[])if(valid(b.time)&&inside(Number(b.time)))for(const sk of b.skills||[])if(ids.has(String(sk.skillId))&&!exact.has(String(sk.skillId))&&(Number(sk.hits)>0||Number(sk.damage)>0))hits.push({playerId:pid,skillId:String(sk.skillId),relativeMs:Number(b.time)*1000,damage:1});
  // Pledge is not recast for every damage tick. Only actions can initiate its
  // timed fallback. Rend uses the condition window in preference to hits.
  const known={...r,players:[{...p,skills:[...(p.skills||[]),...Object.entries(ID).map(([k,v])=>({skillId:v,name:names[k]}))]}],targets:[],skillUseEvents:events,skillObservations:observations,damageHitEvents:hits.filter(e=>String(e.skillId)!==ID.pledge)};
  const cut=T.cuts(p,a,r,[]);
  const uses=S.recognize(known,pid,{start:a.start,end:a.end,rules:{[ID.pledge]:{cooldown:40},[ID.ardent]:{cooldown:3},[ID.rend]:{cooldown:7},[ID.judgment]:{cooldown:9},[ID.retribution]:{cooldown:0,maxHits:12,hitWindow:2},[ID.zealous]:{cooldown:1.5}},resetTimes:cut.resets}).map(u=>({key:keyFor.get(String(u.skillId)),t:u.relativeMs/1000})).filter(u=>u.key&&inside(u.t));
  // One activation per 1119 start, including defensive uses without damage.
  // When a window starts at the same time as a skill, count that use only once.
  const rendWindows=P.windows.filter(w=>inside(w.start));
  const rendUses=intervals(p,['1119']).length?[]:uses.filter(u=>u.key==='rend');
  const actions=uses.filter(u=>u.key!=='rend').concat(rendUses,rendWindows.map(w=>({key:'rend',t:w.start}))).sort(order);
  const gains=[],add=(source,t,amount)=>{if(inside(t)&&amount>0)gains.push({source,t,amount});};
  const sourceTotals={};
  for(const u of actions){if(u.key==='ardent')add('Ardent Advance',u.t,1);if(u.key==='rend')add('Rend Armor',u.t,1);if(u.key==='judgment')add('Deliver Judgment',u.t,10);}
  for(const w of P.windows)if(w.hit)add('Rend Armor parry',w.hit.t,7);
  // Stage at encounter entry is unknown. Any three consecutive stages yield
  // exactly 3 Virtue; credit complete sequences at their third use only.
  let zealous=0,stage=0,last=-Infinity;for(const u of actions)if(u.key==='zealous'){if((p.deathTimes||[]).some(t=>Number(t)>last&&Number(t)<=u.t))stage=0;last=u.t;zealous++;if(++stage%3===0)add('Zealous Conviction',u.t,3);}
  // Confirmed personal status IDs: Pledgekeeper 1061, Virtuous Oath
  // 1179. Do not fabricate a buff duration when the status is absent.
  const pledges=union(intervals(p,['1061'])),oaths=union(intervals(p,['1179']));
  for(const w of pledges){const first=Math.max(1,Math.ceil((a.start-w.start)/1.5));for(let i=first,t=w.start+i*1.5;t<w.end&&t<a.end;i++,t=w.start+i*1.5)add('Pledge of Penance',t,1);}
  for(const w of oaths){const first=Math.max(1,Math.ceil(a.start-w.start));for(let i=first,t=w.start+i;t<w.end&&t<a.end;i++,t=w.start+i)add('Virtuous Oath',t,.5);}
  const active=rows=>rows.reduce((s,w)=>s+Math.max(0,Math.min(w.end,a.end)-Math.max(w.start,a.start)),0);
  const pledgeActive=active(pledges),oathActive=active(oaths);
  const spends=actions.filter(u=>u.key==='retribution').map(u=>u.t);
  const deaths=(p.deathTimes||[]).filter(valid).map(Number).filter(inside);
  const cycles=[],stream=gains.map(g=>({...g,type:'gain'})).concat(spends.map(t=>({type:'spend',t})),deaths.map(t=>({type:'death',t}))).sort((x,y)=>x.t-y.t||({death:0,spend:1,gain:2}[x.type]-({death:0,spend:1,gain:2}[y.type])));
  // The encounter may begin with existing Virtue. Only a known Retribution
  // anchors a cycle at zero; deaths invalidate the anchor. Calculated gains
  // are a floor, not an assertion of an exact meter (gear, Oath, missed events).
  let anchor=null,balance=0,cap=null,curve=[],earned=0;
  for(const e of stream){
   if(e.type==='death'){anchor=null;balance=0;cap=null;curve=[];earned=0;continue;}
   if(e.type==='spend'){
    if(anchor!==null)cycles.push({start:anchor-a.start,end:e.t-a.start,seconds:e.t-anchor,comparable:T.ordinary(cut,anchor,e.t),earned,capAt:cap===null?null:cap-a.start,held:cap===null?null:e.t-cap,curve:[...curve,{t:e.t-a.start,v:balance}]});
    anchor=e.t;balance=0;cap=null;earned=0;curve=[{t:e.t-a.start,v:0}];continue;
   }
   sourceTotals[e.source]=(sourceTotals[e.source]||0)+e.amount;
   if(anchor!==null){earned+=e.amount;balance=Math.min(100,balance+e.amount);curve.push({t:e.t-a.start,v:balance});if(balance===100&&cap===null)cap=e.t;}
  }
  const open=anchor===null?null:{start:anchor-a.start,end:a.end-a.start,earned,capAt:cap===null?null:cap-a.start,held:cap===null?null:a.end-cap,curve:[...curve,{t:a.end-a.start,v:balance}]};
  return {parries:P,pledgeActive,oathActive,pledges:pledges.map(w=>({start:Math.max(w.start,a.start)-a.start,end:Math.min(w.end,a.end)-a.start})).filter(w=>w.end>w.start),sourceTotals,spends:spends.map(t=>t-a.start),cycles,open,actions,zealous,cycleBest:cycles.some(c=>c.comparable)?Math.min(...cycles.filter(c=>c.comparable).map(c=>c.seconds)):null};
 }
 return {analyze,parries,incoming,intervals};
})();

// 0.4.72 — Encounter debuff timelines. Presentation-only projection: existing
// achievement coverage and contribution rules above remain unchanged.
window.MIDIR_DEBUFF_TIMELINE=(()=>{
 'use strict';
 const lanes=[
  {id:'physical',name:'Physical Defense Reduction',statuses:[1164],skills:[24201,26006]},
  {id:'magical',name:'Magic Defense Reduction',statuses:[1165],skills:[35024,26006,58011]},
  {id:'amplification',name:'Damage Amp',statuses:[1166,426],skills:[21006,27010]},
  {id:'peel',name:'Protection Peel',statuses:[1093,1094],skills:[58018],all:true},
  {id:'pet1',name:'Bone Dragon / Purrling',statuses:[211,912,913],skills:[]},
  {id:'pet2',name:'Mir Dragon / Ceraunus',statuses:[392,504],skills:[]},
  {id:'petamp',name:'Pet Damage Amp',statuses:[1138,716],skills:[]},
  {id:'kart',name:'Kart Bomb',statuses:[598],skills:[]},
  {id:'fate',name:'Aspect of Reversal',statuses:[515],skills:[]}
 ];
 const skillLabels={21006:'Support Shot',27010:'Death Mark',24201:'Spinning Uppercut',26006:'Smokescreen',35024:'Hydra Transmutation',58011:'Fateweaver',58018:'Seal: Fragarach',27201:'Nova Blast',27202:'Stellar Surge',27204:'Orbital Pulse',27205:'Starlight Veil',27206:'Gravity Well'};
 const effectLabels={1164:'Physical Defense Reduction',1165:'Magic Defense Reduction',1166:'Damage Amp',426:'Death Mark',1093:'Protection Max Decreased',1094:'Magic Protection Max Decreased',211:'Bone Dragon · Devil’s Dash',912:'Purrling · Furious Charge',913:'Purrling · Furious Charge',392:'Mir Dragon · Lightning Breath',504:'Ceraunus · Lightning Wave',1138:'Lucky Clover',716:'Foxyquinn’s Mark',598:'Kart Bomb',515:'Aspect of Reversal'};
 const finite=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
 const id=v=>v==null||v===''||String(v)==='0'?null:String(v);
 const metadata=c=>{
  const m=String(c.metadata||''),k=m.match(/(?:^|;)MCDCASI:2:(-?\d+)(?:;|$)/),p=m.match(/(?:^|;)MCDCTROID:8:(\d+)(?:;|$)/);
  const sk=k?Number(k[1]):0,skill=Number.isInteger(sk)&&sk>=-32768&&sk<=65535?(sk+65536)%65536:0;
  const owner=m.match(/(?:^|;)MCEOO:8:(\d+)(?:;|$)/);
  return {skillId:skill||null,playerId:p?id(p[1]):null,sourceId:owner?id(owner[1]):null};
 };
 function union(spans){
  const out=[];
  for(const s of spans.filter(x=>x.end>x.start).sort((a,b)=>a.start-b.start||a.end-b.end)){
   const last=out.at(-1);
   if(last&&s.start<=last.end)last.end=Math.max(last.end,s.end);else out.push({...s});
  }
  return out;
 }
 function intersect(a,b){
  const out=[];let i=0,j=0;
  while(i<a.length&&j<b.length){const start=Math.max(a[i].start,b[j].start),end=Math.min(a[i].end,b[j].end);if(end>start)out.push({start,end});if(a[i].end<=b[j].end)i++;else j++;}
  return out;
 }
 // Build a small index only for skills used by these categories or typed
 // condition metadata. Hits must target the exact boss instance; do not use
 // mere proximity to assign a player in a partial report.
 function buildCandidates(r,players,skillIds,targets){
  const bySkill=new Map(),put=(e,skill,t,target,kind)=>{
   const p=id(e.playerId);if(!p||!players.has(p)||!skillIds.has(skill)||!finite(t)||!finite(Number(t)))return;
   if(target&&!targets.has(target))return;
   if(!bySkill.has(skill))bySkill.set(skill,[]);
   bySkill.get(skill).push({playerId:p,t:Number(t),target,kind,skillId:skill});
  };
  for(const u of r.skillUseEvents||[])if(finite(u.relativeMs))put(u,Number(u.skillId),Number(u.relativeMs)/1000,id(u.targetId),'use');
  for(const h of r.damageHitEvents||[])if(finite(h.relativeMs)&&Number(h.damage)>0&&id(h.targetId))put(h,Number(h.skillId),Number(h.relativeMs)/1000,id(h.targetId),'hit');
  for(const p of players.values())if(r.damageHitSchemaVersion!==1&&!(r.damageHitEvents||[]).some(h=>id(h.playerId)===id(p.entityId))){
   // Legacy per-second groups lack target identity. Only usable for a
   // single target encounter and never for a multi-entity form or split.
   if(targets.size!==1)continue;
   for(const b of p.damageEvents||[])if(finite(b.time))for(const sk of b.skills||[])if(Number(sk.hits??sk.hitCount)>0||Number(sk.damage??sk.totalDamage)>0)put({playerId:p.entityId},Number(sk.skillId),Number(b.time),[...targets][0],'hit');
  }
  for(const arr of bySkill.values())arr.sort((a,b)=>a.t-b.t);
  return bySkill;
 }
 function nearest(index,skills,target,time){
  const candidates=[];
  for(const skill of skills){
   const list=index.get(skill)||[];let lo=0,hi=list.length;
   while(lo<hi){const m=(lo+hi)>>1;if(list[m].t<time-2)lo=m+1;else hi=m;}
   for(let i=lo;i<list.length&&list[i].t<=time+2;i++){const x=list[i];if(!x.target||x.target===target)candidates.push(x);}
  }
  if(new Set(candidates.map(x=>x.playerId)).size!==1)return null;
  return candidates.sort((a,b)=>Math.abs(a.t-time)-Math.abs(b.t-time)||Number(b.kind==='use')-Number(a.kind==='use'))[0]||null;
 }
 // Race names are supplied by Midir for pet damage; use only the matching
 // family on the same boss near the effect's application. Never assign a
 // generic summon hit or choose between competing owners.
 const petFamilies={211:/bone dragon/i,912:/purrling/i,913:/purrling/i,392:/mir dragon/i,504:/ceraunus/i,1138:/bunbun/i,716:/foxyquin/i,598:/^(?:.*kart|saber x|white knight x|dark knight x|lodi infernal)(?: \(event\))?$/i};
 const knownPetRaces={"430512":"Bone Dragon","430519":"Bone Dragon (Event)","430520":"Bone Dragon (Event)","490105":"Mir Dragon","490115":"Mir Dragon","490203":"Milky Way Bone Dragon","490211":"Fantasia Bone Dragon","490220":"Milky Way Bone Dragon (Event)","490248":"Bone Dragon (30 Days)","490253":"Ceraunus","490254":"Red Eye Ceraunus","490263":"Bone Dragon (Master Plan)","490271":"Bone Dragon (Rental)","490281":"Bone Dragon (30 Days)","490282":"Golden Ceraunus","490284":"Bone Dragon","490287":"Saber X","490288":"Mart Kart","490289":"Lodi Infernal","490290":"White Knight X","490291":"Dark Knight X","490292":"Practice Kart","490308":"Young Ceraunus","490319":"Bone Dragon (90 Days)","490321":"Support Mir Dragon","490323":"Support Bone Dragon","490345":"Lively Forest Foxyquin","490346":"Haughty Arctic Foxyquin","490347":"Calm Desert Foxyquin","490363":"Ceraunus (Event)","490367":"Ceraunus (Event)","490368":"Ceraunus (90 Days)","490373":"Ceraunus (Event)","490379":"Ceraunus (Event)","490380":"Tabby Purrling","490381":"Tabby Purrling","490382":"Siamese Purrling","490383":"Siamese Purrling","490384":"Persevering Tabby Purrling","490385":"Persevering Tabby Purrling","490386":"Perspicacious Siamese Purrling","490387":"Perspicacious Siamese Purrling","490389":"Frostblossom Mir Dragon","490390":"Frostblossom Young Ceraunus","490411":"Tabby Purrling","490412":"Tabby Purrling","490413":"Siamese Purrling","490414":"Siamese Purrling","490431":"Soft Bunbun","490432":"Carrot Bunbun","490433":"Kerchief Bunbun","490434":"Clover Bunbun","490442":"Bunbun's Cookie Cart","490508":"Chef Purrling","490509":"Chef Purrling","491001":"Ceraunus (Event)","491012":"Saber X (Event)","491013":"Mart Kart (Event)","491014":"Lodi Infernal (Event)","491015":"White Knight X (Event)","491016":"Dark Knight X (Event)","491017":"Practice Kart (Event)"};
 // Owners are resolved by exact entity identity, never by display name.
 // Duplicates and conflicting owners are blocked rather than overwritten.
 function ownedIndex(r){
  const out=new Map();if(r.ownedEntitiesSchemaVersion!==1||r.ownedEntityEvidence!=='recorded')return out;
  for(const e of r.ownedEntities||[]){
   const key=id(e.entityId);if(!key)continue;
   const primary=id(e.ownerId),secondary=id(e.secondaryOwnerId),valid=e.ownershipAmbiguous===false&&(!secondary||secondary===primary);
   const entry=valid?{...e,ownerId:primary}:null;
   if(out.has(key)){
    const old=out.get(key);
    if(!old||!entry||old.ownerId!==entry.ownerId||old.raceId!==entry.raceId||old.raceName!==entry.raceName){out.set(key,null);continue;}
    out.set(key,{...old,name:old.name||entry.name,firstObservedAt:Math.min(...[old.firstObservedAt,entry.firstObservedAt].filter(finite).map(Number)),lastObservedAt:Math.max(...[old.lastObservedAt,entry.lastObservedAt].filter(finite).map(Number))});continue;
   }
   out.set(key,entry);
  }
  return out;
 }
 // A matching pet appearance near a condition is useful even when no hit
 // was exported. An unnamed friend-summon pet can be linked to a uniquely
 // owned named pet appearing in the same short window. Never override a
 // conflicting owner or an explicitly different source.
 function summonSources(owned,roster){
  const entries=[...owned.entries()].filter(([,e])=>e&&finite(e.firstObservedAt)&&(e.entityType===2||e.entityType==null&&e.raceName));
  const named=entries.filter(([,e])=>e.name&&roster.has(e.ownerId));
  return entries.flatMap(([key,e])=>{
   const at=Number(e.firstObservedAt),race=e.raceName||knownPetRaces[e.raceId]||'';
   let actor=e.ownerId,kind='appearance';
   if(!actor&&!e.name){
    const near=named.filter(([k,n])=>k!==key&&Math.abs(Number(n.firstObservedAt)-at)<=4),owners=new Set(near.map(([,n])=>n.ownerId));
    if(owners.size===1){actor=[...owners][0];kind='friend-summon';}
   }
   return roster.has(actor)?[{actor,start:at,sourceId:key,sourceName:e.name||'',sourceRace:race,sourceRaceId:e.raceId??null,sourceKind:kind}]:[];
  });
 }
 function summonOwner(c,summons,owned,roster){
  const family=petFamilies[c.status];if(!family)return null;
  const keys=[...new Set([c.attacker&&!roster.has(c.attacker)?c.attacker:null,c.status===598||!c.attacker&&owned.has(c.meta.sourceId)?c.meta.sourceId:null].filter(Boolean))];
  if(keys.length>1||keys.some(k=>owned.has(k)&&!owned.get(k)))return null;
  const candidates=summons.filter(s=>Math.abs(s.start-c.start)<=6&&(!keys.length||!owned.has(keys[0])?family.test(s.sourceRace):s.sourceId===keys[0])&&(!c.meta.playerId||c.meta.playerId===s.actor||c.meta.playerId===s.sourceId));
  if(new Set(candidates.map(s=>s.actor)).size!==1)return null;
  if(candidates.length===1){const {start,...source}=candidates[0];return source;}
  return {actor:candidates[0].actor,sourceKind:'appearance'};
 }
 function ownedSource(c,owned,roster){
  // MCEOO is the source entity on Kart Bomb, including null attacker IDs.
  const sources=[...new Set([c.attacker&&!roster.has(c.attacker)?c.attacker:null,c.status===598||petFamilies[c.status]&&!c.attacker&&owned.has(c.meta.sourceId)?c.meta.sourceId:null].filter(Boolean))];
  if(sources.length>1)return {blocked:true};
  const key=sources[0];if(!key||!owned.has(key))return null;
  const entry=owned.get(key);
  if(!entry||entry.ownerId&&!roster.has(entry.ownerId)||c.meta.playerId&&entry.ownerId&&c.meta.playerId!==entry.ownerId&&c.meta.playerId!==key)return {blocked:true};
  if(!entry.ownerId)return null;
  return {actor:entry.ownerId,sourceId:key,sourceName:entry.name||'',sourceRace:entry.raceName||'',sourceRaceId:entry.raceId??null,sourceKind:'entity'};
 }
 function petOwner(c,hits,roster,owned){
  const family=petFamilies[c.status];if(!family)return null;
  const candidates=[];
  for(const h of hits){
   if(id(h.targetId)!==c.target||Math.abs(h.relativeMs/1000-c.start)>6)continue;
   const key=id(h.petEntityId),entry=key&&owned.get(key),player=id(h.playerId),hitOwner=id(h.petOwnerId);
   // Inconsistent or ambiguous entity data cannot be repaired by proximity.
   if(key&&owned.has(key)&&!entry||hitOwner&&hitOwner!==player||entry?.ownerId&&entry.ownerId!==player)continue;
   if(c.attacker&&!roster.has(c.attacker)&&key&&c.attacker!==key||c.status===598&&c.meta.sourceId&&key&&c.meta.sourceId!==key)continue;
   if(owned.size&&(c.attacker&&!roster.has(c.attacker)||c.status===598&&c.meta.sourceId)&&!key)continue;
   const race=entry?.raceName||knownPetRaces[entry?.raceId]||h.petName||knownPetRaces[h.petRaceId]||'';
   if(!family.test(race)||!roster.has(player)||h.petRaceId==null&&!entry&&!key)continue;
   candidates.push({actor:player,sourceId:key,sourceName:entry?.name||h.petEntityName||'',sourceRace:race,sourceRaceId:entry?.raceId??h.petRaceId??null,sourceKind:'damage'});
  }
  if(new Set(candidates.map(e=>e.actor)).size!==1)return null;
  const first=candidates[0];
  // A single player can use several matching pets. Credit the player, but
  // name a particular pet only when its identity is unique.
  if(new Set(candidates.map(e=>e.sourceId||e.sourceRace)).size>1)return {actor:first.actor,sourceKind:'damage'};
  return first;
 }
 // A qualifying fresh damage burst is one action for a particular pet and
 // boss. Ten seconds of same-pet silence separates bursts; ordinary tightly
 // spaced multihits cannot become separate summon refreshes. No new coverage
 // is inferred. Exact pet identity is preferred; older pet-race hits retain the recorded owner.
 function petBursts(hits,owned,roster){
  const groups=new Map();
  for(const h of hits){
   const key=id(h.petEntityId),target=id(h.targetId),actor=id(h.playerId),hitOwner=id(h.petOwnerId),entry=key&&owned.get(key);
   if(!target||!roster.has(actor)||!finite(h.relativeMs)||(!key&&h.petRaceId==null)||key&&!hitOwner&&!entry&&h.petRaceId==null||hitOwner&&hitOwner!==actor||key&&owned.has(key)&&(!entry||entry.ownerId&&entry.ownerId!==actor))continue;
   const race=entry?.raceName||knownPetRaces[entry?.raceId]||h.petName||knownPetRaces[h.petRaceId]||'';
   if(!race)continue;
   const groupKey=JSON.stringify([key||('race:'+String(h.petRaceId??race)),target,actor]);
   if(!groups.has(groupKey))groups.set(groupKey,{target,actor,sourceId:key,sourceName:entry?.name||h.petEntityName||'',sourceRace:race,sourceRaceId:entry?.raceId??h.petRaceId??null,sourceKind:'damage-refresh',times:[]});
   groups.get(groupKey).times.push(Number(h.relativeMs)/1000);
  }
  const bursts=[];
  for(const {times,...source} of groups.values()){
   let last=-Infinity;
   for(const t of times.sort((a,b)=>a-b)){
    if(t-last>10)bursts.push({...source,start:t});
    last=t;
   }
  }
  return bursts.sort((a,b)=>a.start-b.start);
 }
 function peelSource(r,c,hits,roster){
  const active=(p,status,t)=>(p.conditions||[]).some(x=>Number(x.conditionId)===status&&finite(x.start)&&Number(x.start)<=t&&(!finite(x.end)||Number(x.end)>=t));
  const candidates=new Map(),basicSequences=new Map();
  for(const h of hits){
   const actor=id(h.playerId),p=roster.get(actor),t=h.relativeMs/1000;
   if(!p||id(h.targetId)!==c.target||Math.abs(t-c.start)>3||h.petRaceId!=null)continue;
   const demigod=active(p,78,t);
   if(demigod&&active(p,612,t)){candidates.set(actor,{actor,skillId:58018,skill:'Seal: Fragarach'});continue;}
   if(Number(h.skillId)!==23002||candidates.get(actor)?.skillId===58018)continue;
   if(!basicSequences.has(actor))basicSequences.set(actor,new Set());basicSequences.get(actor).add(h.relativeMs);
   const shock=(r.skillUseEvents||[]).some(u=>id(u.playerId)===actor&&Number(u.skillId)===35013&&(!id(u.targetId)||id(u.targetId)===actor)&&u.relativeMs/1000<=t&&t-u.relativeMs/1000<=10);
   if(demigod||shock)candidates.set(actor,{actor,skillId:null,skill:'Brionac'});
  }
  if(candidates.size)return candidates.size===1?[...candidates.values()][0]:null;
  // A unique burst of basic close-combat hits at the onset of the peel
  // is sufficient when the player has no captured activation. Shock is
  // a skill, not a player condition. A single incidental hit is not enough.
  const sequences=[...basicSequences].filter(([,times])=>times.size>=2);
  return sequences.length===1?{actor:sequences[0][0],skillId:null,skill:'Brionac'}:null;
 }
 function analyze(r,a,p){
  const duration=Number(a.end)-Number(a.start),targets=new Set((a.targetIds||[]).map(String)),roster=new Map((r.players||[]).filter(x=>id(x.entityId)).map(x=>[String(x.entityId),x]));
  const raw=[],seenTargets=new Set();if(!Number.isFinite(duration)||duration<=0||!targets.size)return {duration:0,available:false,lanes:[]};
  const categoryOf=new Map(lanes.flatMap(l=>l.statuses.map(s=>[s,l.id])));
  for(const t of r.targets||[]){
   const key=String(t.entityId);if(!targets.has(key))continue;seenTargets.add(key);
   // Respect the exact form's lifetime when a boss has multiple target IDs.
   const from=targets.size>1&&finite(t.firstSeen)?Math.max(a.start,Number(t.firstSeen)):a.start;
   const to=targets.size>1&&finite(t.lastSeen)?Math.min(a.end,Number(t.lastSeen)):a.end;
   if(to<=from)continue;
   for(const c of t.conditions||[]){
    const status=Number(c.conditionId),start=finite(c.start)?Number(c.start):null,end=finite(c.end)?Number(c.end):null;
    if(!categoryOf.has(status)||start===null||start>=to||end!==null&&(end<from||end===from&&start<from))continue;
    if(end!==null&&end<start)continue;
    raw.push({category:categoryOf.get(status),status,target:key,targetName:String(t.name||''),start,end,from,to,attacker:id(c.attackerId),meta:metadata(c)});
   }
  }
  // Prefer the typed player/skill fields when the normal attacker is absent.
  // Conflicting direct IDs are never overridden. Known metadata conflicts for
  // a skill disable metadata-only attribution for that skill in this encounter.
  const conflicts=new Set(raw.filter(c=>c.attacker&&c.meta.playerId&&c.attacker!==c.meta.playerId).map(c=>c.meta.skillId));
  const names=window.MIDIR_SKILL_USES?.namesFor(r)||new Map();
  const skills=new Set(lanes.flatMap(l=>l.skills));for(const c of raw)if(c.meta.skillId)skills.add(c.meta.skillId);
  const partial=window.MIDIR_ANALYSIS.partialParty(r),index=partial?new Map():buildCandidates(r,roster,skills,targets);
  const hits=(r.damageHitEvents||[]).filter(h=>targets.has(id(h.targetId))&&finite(h.relativeMs)&&Number(h.damage)>0);
  const selected=id(p?.entityId),owned=ownedIndex(r),summons=summonSources(owned,roster);
  for(const c of raw){
   const lane=lanes.find(l=>l.id===c.category);
   let actor=roster.has(c.attacker)?c.attacker:null,skill=c.meta.skillId||(c.status===426?27010:null);
   if(!c.attacker&&!actor&&roster.has(c.meta.playerId)&&c.meta.skillId&&!conflicts.has(c.meta.skillId))actor=c.meta.playerId;
   // No unknown actor is replaced with a nearby party member. Correlation is
   // available only if the original source field was genuinely absent.
   if(!c.attacker&&!actor&&!c.meta.playerId){const near=nearest(index,skill?[skill]:lane.skills,c.target,c.start);if(near){actor=near.playerId;skill=skill||near.skillId;}}
   // A known player without a typed skill may be matched only to their own
   // nearby action/hit. If multiple skills are plausible, show effect name.
   if(actor&&!skill){
    const near=nearest(index,lane.skills,c.target,c.start);
    if(near?.playerId===actor)skill=near.skillId;
   }
   // Explicit player attacker remains authoritative. Otherwise use exact
   // summon/pet ownership even in a partial party export, then the old
   // full-party damage-based fallback only if no recorded conflict exists.
   let source=null;
   if(!actor||petFamilies[c.status]){
    source=ownedSource(c,owned,roster);
    if(source?.actor&&(!actor||actor===source.actor))actor=source.actor;
    else if(source?.actor&&actor!==source.actor){source={blocked:true};if(!roster.has(c.attacker))actor=null;}
    if(source?.blocked&&!roster.has(c.attacker))actor=null;
   }
   if(!partial&&!actor&&!source?.blocked&&!c.meta.playerId&&petFamilies[c.status]){
    source=petOwner(c,hits,roster,owned);if(source)actor=source.actor;
   }
   if(!actor&&!source?.blocked&&petFamilies[c.status]&&!partial){source=summonOwner(c,summons,owned,roster);if(source)actor=source.actor;}
   if(source?.actor===actor)c.source=source;
   let peel=null;
   if(!partial&&!actor&&!c.attacker&&!c.meta.playerId&&c.category==='peel'){peel=peelSource(r,c,hits,roster);if(peel){actor=peel.actor;skill=peel.skillId;}}
   c.actor=actor;c.skillId=skill;c.skill=peel?.skill||(skill?skillLabels[skill]||names.get(String(skill))||effectLabels[c.status]:effectLabels[c.status]);
  }
  // Physical/magic protection shred often arrive a few seconds apart.
  // Transfer the specific source only across a unique nearby companion effect.
  for(const c of raw.filter(x=>x.category==='peel'&&!x.actor&&!x.attacker&&!x.meta.playerId)){
   const partners=raw.filter(x=>x.category==='peel'&&x.target===c.target&&x.status!==c.status&&x.actor&&Math.abs(x.start-c.start)<=4&&x.end!==null&&c.end!==null&&Math.min(x.end,c.end)>=Math.max(x.start,c.start));
   if(new Set(partners.map(x=>x.actor)).size!==1)continue;
   const near=partners.sort((x,y)=>Math.abs(x.start-c.start)-Math.abs(y.start-c.start))[0];c.actor=near.actor;c.skillId=near.skillId;c.skill=near.skill;
  }
  // Fortification is an exact boss condition, not an extra uptime lane.
  // Reversal is equivalent evidence when an older report omits Fortification;
  // paired aspects on the same application must not double-count.
  const fort=[];
  for(const t of r.targets||[]){
   const target=String(t.entityId);if(!targets.has(target))continue;
   const cs=t.conditions||[],direct=cs.filter(c=>Number(c.conditionId)===512&&finite(c.start));
   for(const c of [...direct,...cs.filter(c=>Number(c.conditionId)===515&&finite(c.start)&&!direct.some(d=>Math.abs(Number(d.start)-Number(c.start))<=2))]){
    const source=id(c.attackerId),m=metadata(c),actor=roster.has(source)?source:!source&&roster.has(m.playerId)&&m.skillId===58011?m.playerId:null;
    fort.push({target,start:Number(c.start),actor,skillId:58011,skill:'Aspect of Fortification',kind:'extend'});
   }
  }
  const bursts=partial?[]:petBursts(hits,owned,roster);
  const rows=lanes.map(l=>{
   const entries=raw.filter(c=>c.category===l.id),coverage=[];
   for(const target of targets){
    const rows=entries.filter(c=>c.target===target&&c.end!==null&&c.end>c.start);
    const spans=status=>union(rows.filter(c=>status==null||c.status===status).map(c=>({start:Math.max(c.from,c.start),end:Math.min(c.to,c.end)})));
    if(l.all)coverage.push(...intersect(spans(l.statuses[0]),spans(l.statuses[1])));else coverage.push(...spans(null));
   }
   const spans=union(coverage).map(c=>({start:c.start-a.start,end:c.end-a.start})),covered=spans.reduce((s,x)=>s+x.end-x.start,0);
   const events=[],exact=new Map();
   for(const c of entries.sort((x,y)=>x.start-y.start||x.status-y.status)){
    const key=JSON.stringify([c.target,c.start,c.actor,c.skillId||c.skill,c.attacker,c.source?.sourceId||c.meta.sourceId]);let prev=exact.get(key);
    // The dedicated Death Mark and its general effect, or the two peel
    // conditions, may arrive one coarse second apart. Merge only companion
    // status IDs, never two refreshes of the same status.
    if(!prev&&(l.id==='peel'||l.id==='amplification'&&c.skillId===27010))prev=events.findLast(e=>e.target===c.target&&!e.statuses.includes(c.status)&&e.end!==null&&e.end>=c.start&&(l.id==='peel'?c.start-e.start<=4&&(!e.actor||!c.actor||e.actor===c.actor)&&(!e.attacker||!c.attacker||e.attacker===c.attacker):c.start-e.start<=1&&e.actor===c.actor&&e.attacker===c.attacker&&e.skillId===c.skillId));
    if(prev){if(l.id==='peel'&&!prev.actor&&c.actor){prev.actor=c.actor;prev.player=String(roster.get(c.actor).name||'');prev.personal=c.actor===selected;prev.skillId=c.skillId;prev.skill=c.skill;}if(!prev.statuses.includes(c.status))prev.statuses.push(c.status);if(c.end!==null)prev.end=prev.end===null?c.end:Math.max(prev.end,c.end);continue;}
    const carry=c.start<a.start||c.start<c.from;
    const refresh=!carry&&entries.some(x=>x.target===c.target&&x.start<c.start&&x.end!==null&&x.end>=c.start&& (l.id!=='peel'||x.status===c.status));
    const event={start:c.start,time:Math.max(0,c.start-a.start,c.from-a.start),end:c.end,actor:c.actor,attacker:c.attacker,...(c.source||{}),player:c.actor?String(roster.get(c.actor).name||''):null,personal:!!selected&&c.actor===selected,skillId:c.skillId,skill:c.skill,statuses:[c.status],target:c.target,targetName:c.targetName,kind:carry?'carry':refresh?'refresh':'apply'};
    exact.set(key,event);events.push(event);
   }
   // A follow-up pet summon can refresh a merged condition interval without
   // starting a new status row. Retain the original coverage, distinguish
   // each source pet, and never add a Kart Bomb refresh from damage.
   if(['pet1','pet2','petamp'].includes(l.id)){
    for(const b of bursts){
     if(b.start<a.start||b.start>=a.end)continue;
     const eligible=entries.filter(c=>c.target===b.target&&c.start<b.start&&c.end!==null&&c.end>=b.start&&b.start>=c.from&&b.start<c.to&&
      (petFamilies[c.status]?.test(b.sourceRace)||c.source?.sourceKind==='entity'&&c.source.sourceId===b.sourceId));
     if(!eligible.length)continue;
     const active=eligible.sort((x,y)=>Number(y.source?.sourceId===b.sourceId)-Number(x.source?.sourceId===b.sourceId)||y.start-x.start)[0];
     // If an application/refresh already records this burst, it is not a new
     // action. A different explicit source can have its own follow-up marker.
     if(events.some(e=>e.target===b.target&&Math.abs(e.start-b.start)<=6&&((!e.sourceId||!b.sourceId)&&(!e.actor||e.actor===b.actor)||b.sourceId&&e.sourceId===b.sourceId)))continue;
     events.push({...b,time:b.start-a.start,end:null,attacker:b.sourceId,player:String(roster.get(b.actor).name||''),personal:b.actor===selected,skillId:null,skill:effectLabels[active.status],statuses:[active.status],targetName:active.targetName,kind:'refresh'});
    }
    if(!partial)for(const b of summons){
     if(b.start<=a.start||b.start>=a.end||b.start<=0)continue;
     const active=entries.filter(c=>c.start<b.start&&c.end!==null&&b.start<=c.end&&b.start>=c.from&&b.start<c.to&&petFamilies[c.status]?.test(b.sourceRace));
     if(new Set(active.map(c=>c.target)).size!==1)continue;
     const c=active.sort((x,y)=>y.start-x.start)[0];
     if(events.some(e=>e.target===c.target&&Math.abs(e.start-b.start)<=6&&((!e.sourceId||!b.sourceId)&&(!e.actor||e.actor===b.actor)||b.sourceId&&e.sourceId===b.sourceId)))continue;
     events.push({...b,target:c.target,time:b.start-a.start,end:null,attacker:b.sourceId,player:String(roster.get(b.actor).name||''),personal:b.actor===selected,skillId:null,skill:effectLabels[c.status],statuses:[c.status],targetName:c.targetName,kind:'refresh'});
    }
    events.sort((x,y)=>x.start-y.start);
   }
   if(l.id==='physical'||l.id==='magical'){
    const actions=fort.slice();
    // Exact target Smokescreen uses/hits extend either active reduction.
    // Uppercut hits refresh physical reduction. Hydra is a summon: only
    // an exact-target cast, not its repeated damage ticks, is a new action.
    const append=(e,kind)=>{const skill=Number(e.skillId),target=id(e.targetId),actor=id(e.playerId);
     if(!targets.has(target)||!roster.has(actor)||!finite(e.relativeMs))return;
     if(skill===26006)actions.push({target,start:e.relativeMs/1000,actor,skillId:skill,skill:skillLabels[skill],kind:'extend'});
     if(l.id==='physical'&&skill===24201&&kind==='hit'||l.id==='magical'&&skill===35024&&kind==='use')actions.push({target,start:e.relativeMs/1000,actor,skillId:skill,skill:skillLabels[skill],kind:'refresh'});
    };
    for(const u of r.skillUseEvents||[])append(u,'use');for(const h of hits)append(h,'hit');
    for(const x of actions.sort((u,v)=>u.start-v.start)){
     if(x.start<a.start||x.start>=a.end)continue;
     const active=entries.find(c=>c.target===x.target&&c.start<x.start&&c.end!==null&&c.end>=x.start&&x.start>=c.from&&x.start<c.to);
     if(!active)continue;
     if(events.some(e=>e.target===x.target&&e.skillId===x.skillId&&(!e.actor||!x.actor||e.actor===x.actor)&&Math.abs(e.start-x.start)<=2))continue;
     events.push({start:x.start,time:x.start-a.start,end:null,actor:x.actor,player:x.actor?String(roster.get(x.actor).name||''):null,personal:!!selected&&x.actor===selected,skillId:x.skillId,skill:x.skill,statuses:[],target:x.target,targetName:active.targetName,kind:x.kind});
    }
    events.sort((x,y)=>x.start-y.start);
   }
   // Support Shot and Death Mark share Damage Amp. A later landed hit can
   // refresh an uninterrupted status interval without generating a new row.
   // Use only exact boss-targeted, player-attributed hits; a cast/miss or
   // an unrelated target is not a refresh. Preserve interval-based uptime.
   if(l.id==='amplification'){
    for(const h of hits.slice().sort((x,y)=>Number(x.relativeMs)-Number(y.relativeMs))){
     const skillId=Number(h.skillId),actor=id(h.playerId),target=id(h.targetId),start=Number(h.relativeMs)/1000;
     if(!l.skills.includes(skillId)||!roster.has(actor)||h.petRaceId!=null||h.petEntityId||h.petOwnerId||start<a.start||start>=a.end)continue;
     const active=entries.find(c=>c.target===target&&c.start<start&&c.end!==null&&c.end>=start&&start>=c.from&&start<c.to);
     if(!active)continue;
     // Coarse status timestamps may include a second's rounding; merge
     // only matching actor/skill actions, never another player's refresh.
     if(events.some(e=>e.target===target&&e.skillId===skillId&&(!e.actor||e.actor===actor)&&Math.abs(e.start-start)<=2))continue;
     events.push({start,time:start-a.start,end:null,actor,player:String(roster.get(actor).name||''),personal:actor===selected,skillId,skill:skillLabels[skillId],statuses:[],target,targetName:active.targetName,kind:'refresh'});
    }
    events.sort((x,y)=>x.start-y.start);
   }
   // Five minutes is the conservative upper duration of the ordinary pet
   // effects. Long uninterrupted spans require refreshes, even when the
   // export did not capture a matching pet burst. Count only the minimum
   // additional actions within each boss form; do not invent their time/owner.
   let missingRefreshes=0;
   if(['pet1','pet2','petamp'].includes(l.id)){
    const minMissing=gap=>Math.max(0,Math.ceil((gap-2)/300)-1);
    for(const target of targets){
     const activeSpans=union(entries.filter(c=>c.target===target&&c.end!==null&&c.end>c.start).map(c=>({start:Math.max(c.from,c.start),end:Math.min(c.to,c.end)})));
     for(const span of activeSpans){
      let prior=span.start;
      for(const e of events.filter(e=>e.target===target&&e.kind!=='carry'&&e.start>=span.start&&e.start<=span.end).sort((a,b)=>a.start-b.start)){
       missingRefreshes+=minMissing(e.start-prior);prior=e.start;
      }
      missingRefreshes+=minMissing(span.end-prior);
     }
    }
   }
   const applications=events.filter(e=>e.kind!=='carry');
   // An uninterrupted Uppercut interval beyond four minutes requires an
   // extension. Do not fabricate a timestamp or owner if none is recorded.
   const missingExtension=l.id==='physical'&&entries.some(c=>c.skillId===24201&&c.end!==null&&c.end-c.start>242&&!events.some(e=>e.target===c.target&&e.start>c.start&&e.start<c.end&&['extend','refresh'].includes(e.kind)));
   return {id:l.id,name:l.name,iconStatus:l.statuses[0],spans,covered,uptime:Math.min(1,covered/duration),incomplete:entries.some(c=>c.end===null),missingExtension,missingRefreshes,events,applications:applications.length,personal:applications.filter(e=>e.personal).length,refreshes:applications.filter(e=>e.kind==='refresh').length,extensions:applications.filter(e=>e.kind==='extend').length};
  });
  return {duration,available:seenTargets.size>0,partial:window.MIDIR_ANALYSIS.partialParty(r),lanes:rows,applied:rows.filter(x=>x.events.length).length,personal:rows.reduce((sum,x)=>sum+x.personal,0)};
 }
 return {lanes,analyze,union,intersect,metadata};
})();

// 0.4.73 — HP-aligned encounter breakdowns. Timeline clocks and damage
// events share the session time base. Health windows are not mechanic logs.
window.MIDIR_RUN_COMPARISON=(()=>{
 'use strict';
 const finite=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
 const EPS=.25;
 // Brí 1–3: player-confirmed thresholds. Brí 4 and Crom Abyss:
 // documented Korean encounter guides; see the developer reference.
 const maps={
  7600:{levels:[100,85,70,55,50],labels:{100:'Opening',85:'Minerals',70:'Giants',55:'Pizza'}},
  7601:{levels:[50,35,25,15,0],labels:{50:'Form transition',35:'Minerals',25:'Giants',15:'Pizza'}},
  7602:{levels:[100,90,75,60,50,40,20,0],labels:{100:'Opening',90:'Rush',75:'Rush',60:'Rush',50:'Vortex (DDR)',40:'Rush and Breath',20:'Rush and Breath'}},
  7603:{levels:[100,80,60,40,30,25,15,0],labels:{100:'Opening',80:'Three Halos',60:'Rotating Halos',40:'Five Halos',30:'Hit Check and Storm Burst',25:'Combat Resumes',15:'Green Rooms'}},
  gate4:{levels:[100,80,65,50,35,15,0],labels:{100:'Opening',80:'Double Halos',65:'Divided Energy',50:'Feather Rush',35:'Favoritism',15:'Swords'}},
  193810:{levels:[100,90,75,60,50,35,25,20,0],labels:{100:'Opening',90:'Clones',75:'Erg Resonance',60:'Laser Reflection',50:'Clones',35:'Erg Resonance',25:'Laser Reflection',20:'Enrage'}}
 };
 const generic={levels:[100,75,50,25,0],labels:{}};
 function mapFor(t,a){
  // Do not invent a race ID for Gate 4. Current canonical exports identify
  // the gate/boss by name; keep the actual race ID in the comparison key.
  const gate4=(a.targetIds||[]).length===1&&/\bgate\s*4\b|midir the (?:lost|forgotten)|crack in faith|abyss of doubt/i.test(String(a.name)+' '+String(t.name));
  return gate4?maps.gate4:maps[Number(t.raceId)]||generic;
 }
 const cleanLabel=s=>String(s||'').replace(/\s*[·—–-]?\s*attempt\s+\d+\s*$/i,'').replace(/\s*\(observed form (\d+)\)/gi,' · Form $1').trim().toLowerCase();
 function group(a,targets){
  const races=[...new Set(targets.map(t=>Number(t.raceId)))].sort((x,y)=>x-y);
  if(!races.length||races.some(x=>!Number.isFinite(x)||x<=0))return null;
  // Keep difficulty/encounter labels (including non-Brí canonical bosses)
  // separate. Attempt numbering and entity IDs must not split repeat runs.
  return JSON.stringify([cleanLabel(a.name||a.group),races]);
 }
 function samples(t,from,to){
  return (t.hp||[]).filter(h=>finite(h.time)&&finite(h.currentHp)&&finite(h.maxHp)&&Number(h.maxHp)>0&&Number(h.currentHp)>=0&&Number(h.time)>=from&&Number(h.time)<=to)
   .map(h=>({t:Number(h.time),hp:Math.min(100,Number(h.currentHp)/Number(h.maxHp)*100),maxHp:Number(h.maxHp)})).sort((x,y)=>x.t-y.t);
 }
 // First crossing within the entity lifetime; do not invent crossed
 // thresholds in an export that begins after them. Zero requires zero HP.
 function locate(hp,level,minTime=-Infinity,allowOpening=false){
  const limit=level===0?0:level+EPS;
  for(let i=0;i<hp.length;i++){
   const h=hp[i];if(h.t<minTime||h.hp>limit)continue;
   const prior=hp[i-1];
   if(!prior){if(allowOpening&&Math.abs(h.hp-level)<=EPS)return i;return -1;}
   if(prior.hp>limit||Math.abs(h.hp-level)<=EPS&&allowOpening)return i;
  }
  return -1;
 }
 function bounded(hp,index,level){
  if(index<0)return false;
  const h=hp[index],p=hp[index-1];
  return Math.abs(h.hp-level)<=EPS||!!p&&p.hp>=level&&h.hp<=level&&p.hp-h.hp<=5&&h.t-p.t<=15;
 }
 function targetWindows(t,a,multi){
  const race=Number(t.raceId),map=mapFor(t,a),levels=map.levels,from=Math.max(Number(a.start),finite(t.firstSeen)?Number(t.firstSeen):Number(a.start)),to=Math.min(Number(a.end),finite(t.lastSeen)?Number(t.lastSeen):Number(a.end));
  if(to<=from)return [];
  // A small preceding sample may establish the opening HP, but never
  // extend a window outside the entity's own encounter lifetime.
  let hp=samples(t,from,to);
  if(!hp.length)return [];
  const prior=samples(t,from-3,from).filter(h=>h.t<from).at(-1);
  if(hp[0].t>from&&prior&&Math.abs(prior.hp-levels[0])<=EPS)hp=[{...prior,t:from},...hp];
  const out=[];
  for(let i=0;i<levels.length-1;i++){
   const upper=levels[i],lower=levels[i+1],hi=locate(hp,upper,-Infinity,true);
   if(hi<0)continue;
   const start=hp[hi].t,lo=locate(hp,lower,start,false);
   let complete=lo>=0&&hp[lo].t>start&&(lower!==0||a.clear===true);
   // Never compare a window that starts below its lower boundary, or a
   // zero-length range skipped in one HP update.
   if(hp[hi].hp<lower-EPS||lo>=0&&hp[lo].t<=start)continue;
   const end=complete?hp[lo].t:Math.min(to,hp.at(-1).t);
   if(!(end>start))continue;
   // Material healing or HP resets inside a band are not equivalent to a
   // normal first passage. Retain the breakdown but disable a comparison.
   const segment=hp.filter(h=>h.t>=start&&h.t<=end);
   let low=Infinity,rebound=false;
   for(const h of segment){if(h.hp>low+1)rebound=true;low=Math.min(low,h.hp);}
   if(rebound||!bounded(hp,hi,upper)||!bounded(hp,lo,lower))complete=false;
   const form=race===7600?'Form 1':race===7601?'Form 2':multi?String(t.name||'Boss'):'';
   out.push({id:race+':'+upper+'-'+lower,form,mechanic:map.labels[upper]||'',upper,lower,start,end,complete,targetIds:[String(t.entityId)],maxHp:segment.at(-1)?.maxHp??null,endingHp:segment.at(-1)?.hp??null});
   if(!complete&&lo<0)break;
  }
  return out;
 }
 function analyze(r,p,a,floors={}){
  const ids=new Set((a.targetIds||[]).map(String)),targets=(r.targets||[]).filter(t=>ids.has(String(t.entityId))),pid=String(p?.entityId??'');
  const duration=Number(a.end)-Number(a.start);
  const allowedScope=r.targetScope==='all-targets'||(!r.targetScope&&r.damageHitSchemaVersion===1)||(r.targetEntityIds?.length&&[...ids].every(id=>r.targetEntityIds.map(String).includes(id)));
  const available=!!p&&!!pid&&duration>0&&ids.size>0&&targets.length===ids.size&&r.damageHitSchemaVersion===1&&Array.isArray(r.damageHitEvents)&&!!allowedScope;
  const partyAvailable=available&&r.playerScope==='all'&&!window.MIDIR_ANALYSIS.partialParty(r);
  const key=group(a,targets),identity=JSON.stringify([r.sessionStart??r.bundleIdentity?.id??r.id??null,[...ids].sort(),a.start,a.end]);
  const result={available,partyAvailable,key,identity,clear:a.clear===true,windows:[]};
  if(!available)return result;
  const roster=new Set((r.players||[]).map(p=>String(p.entityId)));
  const relevant=h=>Number(h.damage)>0&&finite(h.relativeMs)&&ids.has(String(h.targetId))&&Number(h.relativeMs)>=a.start*1000&&Number(h.relativeMs)<=a.end*1000;
  const hits=r.damageHitEvents.filter(relevant);
  if(!hits.length)return {...result,available:false,partyAvailable:false};
  const personal=hits.filter(h=>String(h.playerId)===pid);
  const S=window.MIDIR_SKILL_USES,T=window.MIDIR_PERSONAL_TIMING,names=S.namesFor(r),knownName=id=>{const name=names.get(String(id));return name&&!/^(?:unknown|other(?: damage)?|skill \d+)$/i.test(name.trim())?name:null;},floorMap=new Map(Object.entries(floors).map(([n,v])=>[T.canon(n),Number(v)])),rules={};
  for(const [id,name] of names)if(floorMap.has(T.canon(name))&&Number.isFinite(floorMap.get(T.canon(name))))rules[id]={cooldown:Math.max(0,floorMap.get(T.canon(name)))};
  const within=e=>String(e.playerId)===pid&&finite(e.relativeMs)&&Number(e.relativeMs)>=a.start*1000&&Number(e.relativeMs)<=a.end*1000;
  const reduced={...r,players:[p],damageHitEvents:personal,skillUseEvents:(r.skillUseEvents||[]).filter(e=>within(e)&&(!e.targetId||ids.has(String(e.targetId)))),skillObservations:(r.skillObservations||[]).filter(within),targets:targets.map(t=>({...t,conditions:(t.conditions||[]).filter(c=>finite(c.start)&&Number(c.start)>=a.start&&Number(c.start)<=a.end&&String(c.attackerId)===pid)}))};
  const resets=(p.conditions||[]).filter(c=>[487,428].includes(Number(c.conditionId))&&finite(c.start)).map(c=>Number(c.start));
  const uses=S.recognize(reduced,pid,{start:a.start,end:a.end,targetIds:[...ids],rules,resetTimes:resets}).filter(u=>knownName(u.skillId)&&(u.hits?.length||ids.has(String(u.targetId))));
  const useIds=new Set(uses.map(u=>String(u.skillId)));
  // Counts are attributed to the start of an activation; damage is attributed
  // to the hit timestamp, including effects that continue into the next band.
  // Do not divide damage by uses across these boundaries.
  const score=w=>{
   const set=new Set(w.targetIds),last=w.id==='all'||w.lower===0;
   const inside=t=>t>=w.start*1000&&(t<w.end*1000||last&&t<=w.end*1000);
   const accepts=h=>set.has(String(h.targetId))&&inside(Number(h.relativeMs));
   const skills=new Map(),get=id=>{id=String(id);const name=knownName(id);if(!name)id='__other';if(!skills.has(id))skills.set(id,{id,name:name||'Other damage',damage:0,uses:useIds.has(id)?0:null});return skills.get(id);};
   let damage=0,other=0;
   for(const h of hits){if(!accepts(h))continue;const who=String(h.playerId);
    if(who===pid){get(h.skillId).damage+=Number(h.damage);damage+=Number(h.damage);}
    else if(partyAvailable&&roster.has(who))other+=Number(h.damage);
   }
   for(const u of uses)if(inside(u.relativeMs)&&(set.has(String(u.targetId))||u.hits?.some(h=>set.has(String(h.targetId))))){const row=get(u.skillId);row.uses=(row.uses??0)+1;}
   const seconds=w.end-w.start;
   return {...w,seconds,start:w.start-a.start,end:w.end-a.start,damage,dps:damage/seconds,dpm:damage/seconds*60,otherDamage:partyAvailable?other:null,otherDps:partyAvailable?other/seconds:null,otherDpm:partyAvailable?other/seconds*60:null,skills:[...skills.values()],shift:T.shiftUsed(r,p,{...a,start:w.start,end:w.end}),deaths:Array.isArray(p.deathTimes)?p.deathTimes.filter(t=>finite(t)&&inside(Number(t)*1000)).length:null};
  };
  // A form race must be unique within a canonical encounter to match it
  // across runs. Never compare repeated indistinguishable entity instances.
  const windows=targets.flatMap(t=>targetWindows(t,a,targets.length>1)).sort((x,y)=>x.start-y.start||x.end-y.end);
  const counts=new Map();for(const w of windows)counts.set(w.id,(counts.get(w.id)||0)+1);
  const full=a.clear===true&&targets.every(t=>{
   const levels=mapFor(t,a).levels,own=windows.filter(w=>w.targetIds[0]===String(t.entityId));
   return own.length===levels.length-1&&own.every(w=>w.complete&&counts.get(w.id)===1);
  });
  result.windows.push(score({id:'all',form:'',upper:null,lower:null,start:Number(a.start),end:Number(a.end),complete:full,targetIds:[...ids]}));
  for(const w of windows)if(counts.get(w.id)===1)result.windows.push(score(w));
  return result;
 }
 function matching(a,b){
  if(!a?.available||!b?.available||!a.key||a.key!==b.key||a.identity===b.identity)return [];
  const other=new Map(b.windows.filter(w=>w.complete).map(w=>[w.id,w]));
  return a.windows.filter(w=>w.complete&&other.has(w.id)).map(w=>w.id);
 }
 function compare(a,b,id){
  const current=a?.windows.find(w=>w.id===id)||null,reference=matching(a,b).includes(id)?b.windows.find(w=>w.id===id):null;
  return {current,reference};
 }
 function skills(a,b){
  if(!a)return [];
  const rows=new Map(),put=(s,side)=>{if(!rows.has(s.id))rows.set(s.id,{id:s.id,name:s.name,current:null,reference:null});rows.get(s.id)[side]=s;};
  for(const s of a.skills)put(s,'current');for(const s of b?.skills||[])put(s,'reference');
  return [...rows.values()].sort((x,y)=>Math.max(y.current?.damage/a.seconds||0,y.reference?.damage/(b?.seconds||1)||0)-Math.max(x.current?.damage/a.seconds||0,x.reference?.damage/(b?.seconds||1)||0)||x.name.localeCompare(y.name));
 }
 return {analyze,matching,compare,skills,targetWindows,group,mapFor};
})();
