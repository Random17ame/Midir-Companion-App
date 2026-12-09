/* Companion 0.3.22c — independent legacy and scoringVersion 7 Personal Bests evidence.
 * Each supplied duration is an independent bounded boss window, not a complete session.
 */
window.MIDIR_BURST_COMPARISON=(()=>{'use strict';
 const num=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
 const string=v=>String(v??'');
 const first=(o,keys)=>{for(const k of keys)if(o&&o[k]!==undefined&&o[k]!==null)return o[k];return null};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const hitKind=v=>/^(hit|damage|damage-hit|damage_hit)$/i.test(string(v));
 const useKind=v=>/^(use|skill-use|skill_use|observed-use|observed_use|activation)$/i.test(string(v));
 function isComparison(text){return /<script\b[^>]*\bid\s*=\s*["']burst-data["'][^>]*>/i.test(text)}
 function read(text,filename='comparison.html'){
  let root;
  if(isComparison(text)){
   const tag=/<script\b[^>]*\bid\s*=\s*["']burst-data["'][^>]*>/i.exec(text);
   const end=text.indexOf('</script>',tag.index+tag[0].length);
   if(end<0)throw Error('Leaderboard JSON script is not closed');
   root=JSON.parse(text.slice(tag.index+tag[0].length,end));
  }else root=JSON.parse(text);
  if(!obj(root))throw Error('Invalid leaderboard JSON object');
  const sources=first(root,['players','entries','comparisons','records','leaderboard']);
  if(!Array.isArray(sources)||!sources.length||sources.length>8)throw Error('Expected 1–8 leaderboard player entries');
  if(root.windowSeconds!=null&&Number(root.windowSeconds)!==30)throw Error("Expected 30-second leaderboard windows");
  const players=sources.map((p,index)=>normalizePlayer(p,index,root,30));
  const durationWindows={};
  if(root.durationWindows!=null&&root.durationSchemaVersion!==1)throw Error('Unsupported duration schema');
  if(root.durationSchemaVersion===1){for(const seconds of [10,60]){const group=root.durationWindows?.[seconds];if(group==null)continue;if(!obj(group)||Number(group.windowSeconds)!==seconds||!Array.isArray(group.players)||group.players.length>8)throw Error('Invalid duration group');durationWindows[seconds]=group.players.map((p,i)=>normalizePlayer(p,i,root,seconds));}}
  const personal=root.personalComparison?.schemaVersion===1?{playerName:string(root.personalComparison.playerName),playerKey:string(root.personalComparison.playerKey)}:null;
  if(personal&&[...players,...Object.values(durationWindows).flat()].some(p=>p.name.trim().toLowerCase()!==personal.playerName.trim().toLowerCase()))throw Error('Inconsistent personal comparison player');
  // Reject accidental normal-report inputs and missing actual event evidence.
  if(!players.some(p=>p.hits.length||p.uses.length))throw Error('No individual hit/use evidence in leaderboard comparison');
  return {kind:'midir-burst-comparison',schema:'midir-46b-30s',name:filename,title:string(root.title||'Midir Personal Bests — Boss Burst Comparison'),arcana:string(root.arcana||root.arcanaName||players[0].arcana||''),players,durationWindows,personalComparison:personal,durationEvidenceVersion:1,rotationEvidenceVersion:1,musicEvidenceVersion:1};
 }
 function normalizePlayer(p,index,root,seconds=30){
  const durationMs=seconds*1000;
  if(!obj(p))throw Error('Invalid leaderboard player '+(index+1));
  if(p.windowSeconds!=null&&Number(p.windowSeconds)!==seconds)throw Error('Mismatched window duration');
  const window=obj(p.window)?p.window:obj(p.bestWindow)?p.bestWindow:obj(p.best30)?p.best30:obj(p.burst)?p.burst:p;
  const start=num(first(window,['startMs','startAtMs','windowStartMs','absoluteStartMs','startTimestampMs']))??num(first(p,['startMs','windowStartMs','absoluteStartMs','startTimestampMs']));
  const rows=first(window,['events','timeline','damageEvents','hitEvents'])??first(p,['events','timeline','damageEvents','hitEvents']);
  const splitHits=first(window,['hits','damageHits'])??first(p,['hits','damageHits']);
  const splitUses=first(window,['uses','skillUseEvents','observedUses'])??first(p,['uses','skillUseEvents','observedUses']);
  if(rows!==null&&!Array.isArray(rows))throw Error('Invalid events list');
  const rawHits=[],rawUses=[];
  for(const e of Array.isArray(rows)?rows:[]){if(!obj(e))continue;const kind=first(e,['kind','type','eventType']);if(hitKind(kind))rawHits.push(e);else if(useKind(kind))rawUses.push(e)}
  if(!rawHits.length&&Array.isArray(splitHits))rawHits.push(...splitHits);
  if(!rawUses.length&&Array.isArray(splitUses))rawUses.push(...splitUses);
  if(rawHits.length>250000||rawUses.length>250000)throw Error('Leaderboard event safety limit exceeded');
  function relMs(e){let v=num(first(e,['relativeMs','timeMs','offsetMs','relativeTimeMs','tMs','time','t']));if(v===null&&start!==null){const at=num(first(e,['atMs','timestampMs','absoluteMs']));if(at!==null)v=at-start;}return v}
  // Actual Midir 46.b export names live in p.skills[].name and use .id.
  // Hit/use events deliberately carry IDs only; enrichment is display-only.
  // Summary damage is NEVER added to hit evidence again.
  const summary=Array.isArray(first(window,['skills','skillBreakdown','perSkill']))?first(window,['skills','skillBreakdown','perSkill']):Array.isArray(first(p,['skills','skillBreakdown','perSkill']))?first(p,['skills','skillBreakdown','perSkill']):[];
  const nameById=new Map(summary.filter(obj).map(sk=>[string(first(sk,['id','skillId'])),string(first(sk,['name','skillName'])||'')]));
  const skillLabel=e=>string(first(e,['skillName','name'])||nameById.get(string(first(e,['skillId','id','skill'])??'0'))||'');
  const hits=rawHits.map(e=>({t:relMs(e),skillId:string(first(e,['skillId','id','skill'])??'0'),skillName:skillLabel(e),damage:num(first(e,['damage','amount','value'])),critical:first(e,['critical','isCritical'])===true||first(e,['critical','isCritical'])===1?true:first(e,['critical','isCritical'])===false||first(e,['critical','isCritical'])===0?false:null,petName:string(first(e,['petName','pet'])||'')})).filter(e=>e.t!==null&&e.t>=0&&e.t<durationMs&&e.damage!==null&&e.damage>0).sort((a,b)=>a.t-b.t);
  const uses=rawUses.map(e=>({t:relMs(e),skillId:string(first(e,['skillId','id','skill'])??'0'),skillName:skillLabel(e),observed:true})).filter(e=>e.t!==null&&e.t>=0&&e.t<durationMs).sort((a,b)=>a.t-b.t);
  const bySkill=new Map();for(const h of hits){const k=h.skillId==='9999'&&h.petName?'9999:'+h.petName:h.skillId,entry=bySkill.get(k)||{skillId:h.skillId,name:h.petName?'Pet: '+h.petName:h.skillName||'Skill '+k,damage:0,hits:0,largest:0,criticalHits:0};entry.damage+=h.damage;entry.hits++;entry.largest=Math.max(entry.largest,h.damage);entry.criticalHits+=Number(h.critical);if(h.skillName&&!h.petName)entry.name=h.skillName;bySkill.set(k,entry)}
  const skillStats=[...bySkill.values()].sort((a,b)=>b.damage-a.damage);
  const recordedTotal=num(first(window,['totalDamage','damage','bossDamage','total']))??num(first(p,['totalDamage','bossDamage','damage','total']));
  const derivedTotal=hits.reduce((n,h)=>n+h.damage,0);
  const best10=bestWindow(hits,10000,durationMs);
  const ts=obj(p.timeShift)?p.timeShift:{};
  const valid=v=>typeof v==='number'&&Number.isFinite(v);
  const intervals=(Array.isArray(ts.conditionIntervals)?ts.conditionIntervals:[]).filter(v=>Array.isArray(v)&&v.length===2&&v.every(valid)&&v[1]>=v[0]);
  const activations=(Array.isArray(ts.usesAtMs)?ts.usesAtMs:[]).filter(valid);
  const conditions=Array.isArray(p.context?.playerConditions)?p.context.playerConditions:[];
  const timeShiftActive=conditions.some(c=>String(c.id)==='487'&&(Number(c.activeMs)>0||Number(c.percent)>0));
  const bachramActive=conditions.some(c=>String(c.id)==='428'&&(Number(c.activeMs)>0||Number(c.percent)>0));
  const timeShiftCategory=string(p.timeShiftCategory||root.timeShiftCategory||'');
  const incompleteOverride=(timeShiftActive||timeShiftCategory==='with-time-shift')&&(!valid(start)||!intervals.length&&!activations.length&&!uses.some(u=>u.skillId==='58005'));
  const targets=(Array.isArray(p.context?.targets)?p.context.targets:[]).filter(obj).map(t=>({raceId:num(t.raceId),name:string(t.name)}));
  const music=(Array.isArray(p.context?.music)?p.context.music:[]).filter(m=>obj(m)&&[192,680].includes(Number(m.id))).slice(0,8).map(m=>({id:Number(m.id),metrics:(Array.isArray(m.metrics)?m.metrics:[]).filter(x=>obj(x)&&num(x.coveredMs)>0&&num(x.max)!==null&&num(x.max)>=0).slice(0,32).map(x=>({key:string(x.key),label:string(x.label),max:num(x.max),coveredMs:num(x.coveredMs)}))}));
  const tuan=p.songOfTuan;
  const songOfTuan=tuan?.schemaVersion===1&&Number(tuan.conditionId)===1124&&tuan.scope==='recording-player'&&(!p.recordingId||p.recordingId===tuan.recordingId)&&tuan.timeUnit==='seconds'&&tuan.timeOrigin==='unix'&&Array.isArray(tuan.intervals)?{schemaVersion:1,conditionId:1124,scope:tuan.scope,timeUnit:'seconds',timeOrigin:'unix',evidence:string(tuan.evidence),recordingId:string(tuan.recordingId),playerId:string(tuan.playerId),intervals:tuan.intervals.filter(x=>obj(x)&&valid(x.start)&&valid(x.end)&&x.end>=x.start).map(x=>({start:x.start,end:x.end,attackerId:x.attackerId??null,metadata:x.metadata??null}))}:null;
  return {windowSeconds:seconds,recordingId:string(p.recordingId||songOfTuan?.recordingId),contextSummary:obj(p.context)?{observedMs:num(p.context.observedMs),playerConditions:Array.isArray(p.context.playerConditions)?p.context.playerConditions:[],targetConditions:Array.isArray(p.context.targetConditions)?p.context.targetConditions:[],groupedConditions:Array.isArray(p.context.groupedConditions)?p.context.groupedConditions:[],music:Array.isArray(p.context.music)?p.context.music:[]}:null,comparisonId:string(p.comparisonId),selectionKey:string(p.selectionKey),songOfTuan,music,name:string(first(p,['username','playerName','name'])||'Player '+(index+1)),arcana:string(first(p,['arcana','arcanaName'])||''),rank:num(first(p,['rank','leaderboardRank'])),sourceSession:string(first(p,['sourceSession','sessionName','sessionId','source'])||''),startAtMs:start,sessionId:string(p.sessionId),sessionStartMs:num(p.sessionStartMs),timeShift:{conditionIntervals:intervals,usesAtMs:activations},timeShiftCategory,incompleteOverride,bachramActive,targets,recordedTotal,derivedTotal,hits,uses,skillStats,exportedSkillSummaries:summary,best10};
 }
 // Half-open intervals [start, start+10_000) prevent counting a 10_001ms span.
 // Candidate starts can be shifted within the original 0–30s window.
 function bestWindow(hits,length=10000,durationMs=30000){
  // Search the full domain of 10-second windows within the exported 30s.
  // Unlike choosing only intervals that start on a hit, candidates ending
  // directly after a hit are needed to handle subsecond events and late hits.
  // Work is O(n log n) for sorting and O(n) for the two-pointer sweep.
  const events=hits.slice().filter(h=>Number.isFinite(h.t)&&Number.isFinite(h.damage)&&h.damage>0&&h.t>=0&&h.t<durationMs).sort((a,b)=>a.t-b.t);
  const limit=Math.max(0,durationMs-length);
  if(!events.length)return {start:0,end:length,damage:0,hits:0,skills:[]};
  const clamp=t=>Math.max(0,Math.min(limit,t));
  const candidates=[0,limit];
  for(const h of events){candidates.push(clamp(h.t),clamp(h.t-length+1));}
  candidates.sort((a,b)=>a-b);
  let left=0,right=0,sum=0,bestDamage=-1,bestStart=0,bestRange=[0,0];
  for(const start of candidates){
   while(left<right&&events[left].t<start)sum-=events[left++].damage;
   while(right<events.length&&events[right].t<start+length)sum+=events[right++].damage;
   if(sum>bestDamage+0.00001){bestDamage=sum;bestStart=start;bestRange=[left,right];}
  }
  const chosen=events.slice(...bestRange),groups=new Map();
  for(const h of chosen){
   const key=h.skillId==='9999'&&h.petName?'9999:'+h.petName:h.skillId;
   const g=groups.get(key)||{skillId:h.skillId,name:h.petName?'Pet: '+h.petName:h.skillName||'Skill '+h.skillId,damage:0,hits:0,criticalHits:0};
   g.damage+=h.damage;g.hits++;g.criticalHits+=Number(h.critical);
   if(h.skillName&&!h.petName)g.name=h.skillName;groups.set(key,g);
  }
  return {start:bestStart,end:bestStart+length,damage:chosen.reduce((total,h)=>total+h.damage,0),hits:chosen.length,skills:[...groups.values()].sort((a,b)=>b.damage-a.damage)};
 }

 // Transient, in-memory rotation evidence only. Never stored as a session or
 // eligible for report awards/archival. The target key is an aggregate scope,
 // not a claim of an observed entity ID. Preserve missing crit flags.
 const cache=new Map();
 const windows=data=>[...(data?.players||[]),...(data?.durationWindows?.[10]||[]),...(data?.durationWindows?.[60]||[])];
 const identity=p=>p.sessionStartMs!=null?String(p.sessionStartMs):p.recordingId||p.sessionId||'';
 function rotationSources(index,reports,name,options=null){
  const result=[],seen=new Map();
  // Only reconcile positive player-specific override evidence when the export
  // explicitly identifies the same recording. Missing intervals are not negatives.
  const known=[];
  for(const entry of index||[]){if(entry.backupFileOmitted)continue;for(const p of windows(cache.get(entry.id)))if(String(p.name||'').trim().toLowerCase()===name)known.push(p);}
  const sameRecording=(a,b)=>a.recordingId&&b.recordingId?a.recordingId===b.recordingId:!!(a.sessionId&&b.sessionId&&a.sessionId===b.sessionId&&a.sessionStartMs!=null&&a.sessionStartMs===b.sessionStartMs);
  function reconcile(p){
   const peers=known.filter(q=>q!==p&&sameRecording(p,q));if(!peers.length)return p;
   const intervals=[...new Map([p,...peers].flatMap(q=>q.timeShift?.conditionIntervals||[]).map(v=>[JSON.stringify(v),v])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   const usesAtMs=[...new Set([p,...peers].flatMap(q=>[...(q.timeShift?.usesAtMs||[]),...(q.startAtMs!=null?(q.uses||[]).filter(u=>u.skillId==='58005').map(u=>q.startAtMs+u.t):[])]))].sort((a,b)=>a-b);
   return {...p,timeShift:{conditionIntervals:intervals,usesAtMs}};
  }
  let ordinal=0;
  for(const entry of index||[]){if(entry.backupFileOmitted)continue;const data=cache.get(entry.id);if(!data)continue;
   for(const row of windows(data)){const order=ordinal++;if(options&&!options.accept(identity(row)))continue;if(String(row.name||'').trim().toLowerCase()!==name||!row.hits?.length)continue;const p=reconcile(row);
    const offset=p.startAtMs,session=p.sessionStartMs,seconds=p.windowSeconds||30,durationMs=seconds*1000;
    // Prefer a full report only on matching recording, player, boss coverage
    // and corroborating hit evidence. Keep confirmed TS evidence even if the
    // full report was exported with fewer condition fields.
    let covered=false;
    if(session!=null&&offset!=null)for(const source of reports){
     const {r,p:q}=source;if(Number(r.sessionStart)*1000!==session)continue;
     const delta=offset-session;
     const encounters=(r.encounters||[]).filter(e=>e.start*1000<delta+durationMs&&e.end*1000>delta);
     const targets=new Set(encounters.flatMap(e=>(e.entityIds||[]).map(String)));
     const keys=new Set((r.damageHitEvents||[]).filter(h=>String(h.playerId)===String(q.entityId)&&targets.has(String(h.targetId))&&h.relativeMs>=delta&&h.relativeMs<delta+durationMs).map(h=>JSON.stringify([Math.round(h.relativeMs),String(h.skillId),h.damage,h.critical])));
     if(!p.hits.some(h=>keys.has(JSON.stringify([Math.round(delta+h.t),String(h.skillId),h.damage,h.critical]))))continue;
     const conditions=[...(q.conditions||[])];
     for(const [a,b] of p.timeShift?.conditionIntervals||[]){const start=(a-session)/1000,end=(b-session)/1000;if(!conditions.some(c=>String(c.conditionId)==='487'&&Number(c.start)===start&&Number(c.end)===end))conditions.push({conditionId:487,start,end});}
     const uses=[...(r.skillUseEvents||[])];
     const activationTimes=[...(p.timeShift?.usesAtMs||[]),...p.uses.filter(u=>String(u.skillId)==='58005').map(u=>offset+u.t)];
     for(const t of activationTimes){const relativeMs=t-session;if(!uses.some(u=>String(u.playerId)===String(q.entityId)&&String(u.skillId)==='58005'&&u.relativeMs===relativeMs))uses.push({playerId:q.entityId,skillId:'58005',skillName:'Time Shift',relativeMs});}
     // Enrich only this transient rotation source, never the stored report.
     source.p={...q,conditions};source.r={...r,skillUseEvents:uses};
     if(encounters.some(e=>e.start*1000<=delta&&e.end*1000>=delta+durationMs)&&p.hits.every(h=>keys.has(JSON.stringify([Math.round(delta+h.t),String(h.skillId),h.damage,h.critical]))))covered=true;
    }
    if(covered)continue;
    const signature=JSON.stringify([identity(p),offset,seconds,p.arcana||data.arcana,p.hits.map(h=>[h.t,h.skillId,h.damage,h.critical]),p.uses,p.timeShift]);
    if(seen.has(signature))continue;seen.set(signature,true);
    const playerId='burst-player',targetId='burst-boss-scope';
    const conditions=(offset!=null?(p.timeShift?.conditionIntervals||[]):[]).map(([a,b])=>({conditionId:487,start:(a-offset)/1000,end:(b-offset)/1000}));
    const uses=p.uses.map(u=>({playerId,skillId:u.skillId,skillName:u.skillName,relativeMs:u.t}));
    if(offset!=null)for(const t of p.timeShift?.usesAtMs||[])if(!uses.some(u=>u.skillId==='58005'&&u.relativeMs===t-offset))uses.push({playerId,skillId:'58005',skillName:'Time Shift',relativeMs:t-offset});
    uses.sort((a,b)=>a.relativeMs-b.relativeMs);
    const skills=[...new Map([...p.hits,...p.uses].map(h=>[h.skillId,{skillId:h.skillId,name:h.skillName||''}])).values()];
    const target=p.targets?.length===1?p.targets[0]:null;
    const actor={name:p.name,entityId:playerId,arcana:p.arcana||data.arcana,skills,conditions};
    const r={id:entry.id,name:entry.name+(p.sourceSession?' · '+p.sourceSession:''),burstWindow:true,burstOffset:offset,burstSeconds:seconds,burstIdentity:identity(p),recordingDate:p.sessionStartMs??p.startAtMs??null,burstUncertain:!data.rotationEvidenceVersion||p.incompleteOverride||p.bachramActive||false,players:[actor],targets:[],skillUseEvents:uses,damageHitSchemaVersion:1,damageHitEvents:p.hits.map(h=>({playerId,targetId,skillId:h.skillId,skillName:h.skillName,relativeMs:h.t,damage:h.damage,critical:h.critical})),encounters:[{start:0,end:seconds,entityIds:[targetId],label:target?.name||'Exported boss window',phases:target?[{raceId:target.raceId}]:[]}]};
    result.push({r,p:actor,...(options?{order:[1,order,0]}:{})});
   }
  }
  return result;
 }
 return {isComparison,read,bestWindow,windows,rotationSources,cache};
})();
