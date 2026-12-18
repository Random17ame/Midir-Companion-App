/* Generated scoring core from app.js; regenerate with tools/build-combat-worker.py. */
'use strict';
self.window=self;
importScripts('skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js');
let state;
function achAbsoluteDate(value){const n=Number(value);return value!=null&&value!==''&&Number.isFinite(n)&&n>=1e12&&n<=8640000000000000?n:null;}
function achRecordingDate(r){return r?.burstWindow?achAbsoluteDate(r.recordingDate):achAbsoluteDate(Number(r?.sessionStart)*1000);}
function achBurstDate(p){return achAbsoluteDate(p?.sessionStartMs)??achAbsoluteDate(p?.startAtMs);}
function achDateOrder(r){return achRecordingDate(r)??(Number(r?.importedAt)||0);}
function achDatedOrder(a,b){return (a.date??Infinity)-(b.date??Infinity)||0;}

// Damage distinctions use the same observed damage groups as the encounter viewer;
// exact hit timestamps (all exported personal targets) for full-length burst windows.
function distinctionBestWindow(hits,length,duration){
 const limit=Math.max(0,duration-length);let left=0,right=0,sum=0,best=0,bestStart=0;
 for(let i=0;i<hits.length;i++){const start=Math.min(limit,Math.max(0,hits[i].t));while(left<right&&hits[left].t<start)sum-=hits[left++].damage;while(right<hits.length&&hits[right].t<start+length)sum+=hits[right++].damage;if(sum>best){best=sum;bestStart=start;}}
 return {damage:best,start:bestStart};
}
function distinctionRawReport(r,p){
 if(r.provenance!=='companion-v1'||r.archiveCompact||r.burstWindow||!p?.entityId)return [];
 const A=window.MIDIR_ANALYSIS,rows=[],date=achRecordingDate(r),source=String(r.sessionStart??r.bundleIdentity?.id??r.id),pid=String(p.entityId);
 const all=(r.damageHitEvents||[]).filter(h=>String(h.playerId)===pid&&h.relativeMs!=null&&h.relativeMs!==''&&Number.isFinite(Number(h.relativeMs))&&Number.isFinite(Number(h.damage))&&Number(h.damage)>0).map(h=>({t:Number(h.relativeMs),damage:Number(h.damage)})).sort((a,b)=>a.t-b.t);
 for(const w of A.encounters(r)){
  const stats=A.personalWindow(r,w,p),evidence=rhEncounterArcana(r,p,w),arc=evidence.evidence==='encounter-skill'?evidence.arc:null;
  const meta={date,source,reportId:r.id,reportName:r.name,context:w.name,arc,player:p.name,scope:r.targetScope||'recorded',start:w.start};
  // A valid short clear counts; a truncated attempt must not inflate encounter DPS.
  const complete=w.clear&&w.spawnObserved&&w.duration>0;
  if((complete||w.duration>=10)&&stats?.dps>0&&Number.isFinite(stats.dps))rows.push({...meta,mode:'encounter',seconds:0,value:stats.dps,low:complete&&r.targetScope==='all-targets'});
  const hits=all.filter(h=>h.t>=w.start*1000&&h.t<w.end*1000).map(h=>({t:h.t-w.start*1000,damage:h.damage}));
  if(hits.length)for(const d of [10,30,60])if(w.duration>=d){const best=distinctionBestWindow(hits,d*1000,w.duration*1000);if(best.damage>0)rows.push({...meta,mode:'burst',seconds:d,start:w.start+best.start/1000,value:best.damage/d,low:complete&&r.targetScope==='all-targets'});}
 }
 return rows;
}
function distinctionRawComparison(entry,data,name){
 const rows=[];for(const p of window.MIDIR_BURST_COMPARISON.windows(data)){
  if(String(p.name||'').trim().toLowerCase()!==name||!p.hits?.length||![10,30,60].includes(p.windowSeconds))continue;
  const date=achBurstDate(p),source=String(p.sessionStartMs!=null?p.sessionStartMs/1000:p.recordingId||p.sessionId||entry.id),arc=rhArcana(p.arcana||data.arcana);
  // Check exclusive skill evidence, including conflicting evidence, rather than trust the export label.
  const actor={entityId:'p',arcana:arc,skills:p.skillStats||[]},r={skillUseEvents:(p.uses||[]).map(u=>({...u,playerId:'p',relativeMs:u.t})),damageHitEvents:p.hits.map(h=>({...h,playerId:'p',targetId:'b',relativeMs:h.t}))},identified=rhEncounterArcana(r,actor,{start:0,end:p.windowSeconds,targetIds:['b']});
  const meta={date,source,reportId:entry.id,reportName:entry.name,context:p.targets?.map(t=>t.name).filter(Boolean).join(' / ')||'Exported burst window',arc:identified.evidence==='encounter-skill'?identified.arc:null,player:p.name,scope:'exported-window',low:false};
  for(const d of [10,30,60])if(d<=p.windowSeconds){const best=window.MIDIR_BURST_COMPARISON.bestWindow(p.hits,d*1000,p.windowSeconds*1000);const damage=d===p.windowSeconds?(p.recordedTotal??p.derivedTotal):best.damage;if(damage>0&&Number.isFinite(damage))rows.push({...meta,mode:'burst',seconds:d,start:(p.startAtMs??0)/1000+best.start/1000,value:damage/d});}
 }
 return rows;
}

// Achievement evidence is deliberately separate from traditional report awards and archive medians.
function achIntervals(rows,ids,start=-Infinity,end=Infinity){
 const out=[];for(const c of rows||[]){if(!ids.includes(Number(c.conditionId))||c.start==null||c.end==null||c.start===''||c.end==='')continue;const a=Math.max(start,Number(c.start)),b=Math.min(end,Number(c.end));if(Number.isFinite(a)&&Number.isFinite(b)&&b>a)out.push([a,b]);}
 out.sort((a,b)=>a[0]-b[0]);const merged=[];for(const x of out){const p=merged.at(-1);if(p&&x[0]<=p[1])p[1]=Math.max(p[1],x[1]);else merged.push(x.slice());}return merged;
}
function achIntersect(a,b){const out=[];let i=0,j=0;while(i<a.length&&j<b.length){const s=Math.max(a[i][0],b[j][0]),e=Math.min(a[i][1],b[j][1]);if(e>s)out.push([s,e]);if(a[i][1]<b[j][1])i++;else j++;}return out;}
function achContains(rows,t){return rows.some(([a,b])=>a<=t&&t<b)}
function achMusicStrength(rows){let best=0;for(const m of rows||[]){for(const x of m.metrics||[]){const damage=Number(m.id)===680&&x.key==='MCMBAMAX'||Number(m.id)===192&&['LSMA','MFCP'].includes(x.key);if(damage&&Number(x.coveredMs)>0&&Number.isFinite(Number(x.max)))best=Math.max(best,Number(x.max));}}return best;}

// Mastery awards use observed, unnormalized boss hits. Interval endpoints are half-open.
// Keep individual activation boundaries even if two applications touch.
function achApplications(rows,id){const seen=new Set(),out=[];for(const c of rows||[]){if(Number(c.conditionId)!==id||c.start==null||c.end==null||c.start===''||c.end==='')continue;const a=Number(c.start),b=Number(c.end),key=a+':'+b;if(Number.isFinite(a)&&Number.isFinite(b)&&b>a&&!seen.has(key)){seen.add(key);out.push([a,b]);}}return out.sort((a,b)=>a[0]-b[0]);}
function achClipApplications(rows,bounds){return rows.flatMap(x=>achIntersect([x],bounds));}
function achOverlapApplications(a,b){return a.flatMap(x=>b.flatMap(y=>achIntersect([x],[y])));}
function achMaxDamage(hits,spans){let best=0;for(const [a,b] of spans){let sum=0;for(const h of hits)if(h.t>=a&&h.t<b)sum+=h.damage;best=Math.max(best,sum)}return best;}
function achNewCoord(){return {damage:{ts:0,pall:0,both:0,partyPall:0,partyBoth:0},tuan:{music:0,march:0,total:0,both:0,musicBest:0,marchBest:0},walk:{phases:new Set(),g1Both:false,g3Both:false,allPhases:false,g2Clear:false,noDamageMusic:false,silence:false,route:false,g2Count:0,g2Alive:false}};}
function achReportIdentity(r){return String(r.sessionStart??r.bundleIdentity?.id??r.archiveDigest??r.id);}
// Full-session recipient evidence only. MCABTE is the observed extension flag;
// an explicitly marked interval need not last three times the previous buff.
// Never infer renewal from recording-wide auxiliary Tuan data in a burst export.
function achTuanRenewals(p,r){
 if(r.provenance!=='companion-v1'||r.burstWindow||r.archiveCompact||!p?.entityId)return [];
 const limit=Number(r.duration);if(!(limit>0&&Number.isFinite(limit)))return [];
 const rows=(p.conditions||[]).filter(c=>c.start!=null&&c.end!=null&&c.start!==''&&c.end!==''&&Number.isFinite(Number(c.start))&&Number.isFinite(Number(c.end))&&Number(c.end)>Number(c.start)&&Number(c.start)>=0&&Number(c.start)<limit);
 const tuan=achIntervals(rows,[1124]),out=[];
 const marker=c=>typeof c.metadata==='string'?c.metadata.split(';').filter(x=>x.startsWith('MCABTE:')):[];
 for(const id of [680,192,193]){const spans=rows.filter(c=>Number(c.conditionId)===id).map(c=>({start:Number(c.start),end:Math.min(limit,Number(c.end)),raw:c})).sort((a,b)=>a.start-b.start||a.end-b.end);
  for(let i=0;i<spans.length;i++){const b=spans[i],a=spans[i-1],duration=b.end-b.start,flags=marker(b.raw);if(!(b.start>0&&duration>0))continue;
   const explicit=flags.length>0&&flags.every(x=>x==='MCABTE:b:true');
   if(flags.length&&!explicit)continue; // explicit false or malformed/contradictory flag is not an extension
   if(!explicit){if(!a)continue;const prior=a.end-a.start;if(a.start<=0||b.end>=limit||prior<10||Math.abs(b.start-a.end)>1||b.start<=a.start||Math.abs(duration-3*prior)>4||!achContains(tuan,a.end))continue;
    if(a.raw.endReason&&a.raw.endReason!=='expired'||b.raw.startReason&&b.raw.startReason!=='tuan-extension')continue;
    if(a.raw.attackerId!=null&&b.raw.attackerId!=null&&String(a.raw.attackerId)!==String(b.raw.attackerId))continue;
    const caster=b.raw.attackerId??a.raw.attackerId;
    if((r.skillUseEvents||[]).some(u=>(caster==null||u.playerId==null||String(u.playerId)===String(caster))&&Math.abs(Number(u.relativeMs)/1000-b.start)<=2&&([53101,53103,53106].includes(Number(u.skillId))||/^(battlefield overture|vivace|march song)$/i.test(String(u.skillName||'')))))continue;
   }
   out.push({id,start:b.start,duration,recipientId:String(p.entityId),casterId:b.raw.attackerId==null?null:String(b.raw.attackerId),evidence:explicit?'extension-marker':'duration-pattern'});
  }
 }return out;}
// Keep compact per-recipient evidence in archived reports, including unfinished
// lifetime ladders. Full reports and their compact copies share the same keys.
function achTuanEvidence(p,r,encounters=window.MIDIR_ANALYSIS?.encounters(r)||[]){
 const renewals=achTuanRenewals(p,r),dualEncounters=[];
 if(renewals.length)for(const a of encounters){const within=renewals.filter(u=>a.start<=u.start&&u.start<a.end);if(within.some(u=>u.id===193)&&within.some(u=>u.id!==193))dualEncounters.push([a.start,a.end]);}
 return {name:String(p.name||''),recipientId:String(p.entityId),renewals,dualEncounters};
}
function achTuanApply(r,evidence,coord,seen){
 const identity=achReportIdentity(r),recipientId=String(evidence.recipientId||'');if(!recipientId)return;
 for(const u of evidence.renewals||[]){if(![680,192,193].includes(u.id)||u.recipientId!==recipientId||!Number.isFinite(u.start)||!Number.isFinite(u.duration)||u.start<=0||u.duration<=0||!['extension-marker','duration-pattern'].includes(u.evidence))continue;
  const key=JSON.stringify([identity,recipientId,u.id,u.start]),k=u.id===193?'march':'music';coord.tuan[k+'Best']=Math.max(coord.tuan[k+'Best'],u.duration);if(seen.renewals.has(key))continue;seen.renewals.add(key);coord.tuan[k]++;coord.tuan.total++;
 }
 for(const a of evidence.dualEncounters||[]){if(!Array.isArray(a)||!Number.isFinite(a[0])||!Number.isFinite(a[1])||a[1]<=a[0])continue;const within=(evidence.renewals||[]).filter(u=>u.recipientId===recipientId&&a[0]<=u.start&&u.start<a[1]);if(!within.some(u=>u.id===193)||!within.some(u=>[680,192].includes(u.id)))continue;const key=JSON.stringify([identity,recipientId,a[0],a[1]]);if(!seen.tuanBoth.has(key)){seen.tuanBoth.add(key);coord.tuan.both++;}}
}
function achTuanArchiveEvidence(r){if(r.provenance!=='companion-v1'||r.burstWindow||r.archiveCompact)return [];const encounters=window.MIDIR_ANALYSIS?.encounters(r)||[];return (r.players||[]).filter(p=>p.entityId).map(p=>achTuanEvidence(p,r,encounters)).filter(e=>e.renewals.length);}
// Explicit producer coverage contract; absence of rows is never proof of absence.
// conditionCoverage is a list of fully observed player-condition spans (relative seconds),
// not buff uptime. Only spans explicitly marked complete may certify negative evidence.
function achCoverage(p){return achIntervals((Array.isArray(p.conditionCoverage)?p.conditionCoverage:[]).filter(x=>x?.complete===true).map(x=>({...x,conditionId:1})),[1]);}
function achAbsent(p,ids,spans){return spans.length>0&&spans.every(([a,b])=>b>a&&achCoverage(p).some(([s,e])=>s<=a&&e>=b)&&!achIntersect(achIntervals(p.conditions,ids),[[a,b]]).length&&!(p.conditions||[]).some(c=>ids.includes(Number(c.conditionId))&&(c.start==null||c.end==null||c.start===''||c.end===''||!Number.isFinite(Number(c.start))||!Number.isFinite(Number(c.end))||Number(c.end)<Number(c.start)||Number(c.start)===Number(c.end)&&a<=Number(c.start)&&Number(c.start)<b)));}
function achMasteryReport(r,p,coord,seen){if(r.provenance!=='companion-v1'||r.burstWindow||r.archiveCompact||!Array.isArray(r.damageHitEvents))return;const pid=String(p.entityId),allHits=(r.damageHitEvents||[]).filter(h=>h.playerId!=null&&h.targetId!=null&&Number(h.damage)>0&&Number.isFinite(Number(h.relativeMs))).map(h=>({pid:String(h.playerId),tid:String(h.targetId),t:Number(h.relativeMs)/1000,damage:Number(h.damage)}));const own=allHits.filter(h=>h.pid===pid),ts=achApplications(p.conditions,487);
 const scope=r.bundleIdentity?.scope,fullParty=(r.playerScope==='all'||(!r.playerScope&&scope&&Object.hasOwn(scope,'playerId')&&scope.playerId===null&&!scope.playerIds))&&!(scope?.playerId!=null||scope?.playerIds?.length);const partyIds=new Set((r.players||[]).map(x=>String(x.entityId)));const activeByPlayer=new Map((r.players||[]).map(q=>[String(q.entityId),achIntervals(q.conditions,[487])]));
 for(const w of window.MIDIR_ANALYSIS?.encounters(r)||[]){for(const t of r.targets||[]){if(!w.targetIds.map(String).includes(String(t.entityId)))continue;const bounds=[[w.start,w.end]],hits=own.filter(h=>h.tid===String(t.entityId)),pall=achClipApplications(achApplications(t.conditions,803),bounds),shift=achClipApplications(ts,bounds),both=achOverlapApplications(shift,pall);for(const [k,spans] of [['ts',shift],['pall',pall],['both',both]])coord.damage[k]=Math.max(coord.damage[k],achMaxDamage(hits,spans));
  if(fullParty){const party=allHits.filter(h=>h.tid===String(t.entityId)&&partyIds.has(h.pid)),shifted=party.filter(h=>achContains(activeByPlayer.get(h.pid)||[],h.t));for(const span of pall){if(achMaxDamage(hits,[span])>0)coord.damage.partyPall=Math.max(coord.damage.partyPall,achMaxDamage(party,[span]));if(achMaxDamage(hits,both.filter(([a,b])=>a<span[1]&&b>span[0]))>0)coord.damage.partyBoth=Math.max(coord.damage.partyBoth,achMaxDamage(shifted,[span]));}}
 }}
 const identity=achReportIdentity(r),encounters=window.MIDIR_ANALYSIS?.encounters(r)||[],gates=new Set(),phases=new Set();
 achTuanApply(r,achTuanEvidence(p,r,encounters),coord,seen);
 for(const a of encounters){const key=JSON.stringify([identity,a.start,a.end]);
  if(!a.clear||!a.spawnObserved||!(a.end>a.start)||!own.some(h=>a.targetIds.map(String).includes(h.tid)&&a.start<=h.t&&h.t<a.end))continue;
  const gate=Number(/^bri-g([123])$/.exec(a.group)?.[1]||0),bounds=[[a.start,a.end]],noMarch=achAbsent(p,[193],bounds),noMusic=achAbsent(p,[680,192],bounds);if(noMarch&&gate)gates.add(gate);if(gate===2&&noMarch)coord.walk.g2Clear=true;coord.walk.noDamageMusic||=noMusic;coord.walk.silence||=noMusic&&noMarch;
  const ts=(r.targets||[]).filter(t=>a.targetIds.map(String).includes(String(t.entityId))),specs=gate===1?[[7600,70],[7601,25]]:gate===2?[[7602,50]]:gate===3?[[7603,80],[7603,40]]:[],qualified=[];
  for(const [race,pct] of specs){const target=ts.find(t=>Number(t.raceId)===race),one=gate===1?gate1PhaseWindow(target,pct):null,spans=gate===1?(one?[one]:null):hpIntervals(target,pct);if(!spans||!spans.every(([s,e])=>s>=a.start&&e<=a.end)||!achAbsent(p,[193],spans))continue;const tag=gate+'-'+pct;qualified.push(tag);phases.add(tag);coord.walk.phases.add(tag);if(gate===2){seen.walkG2.add(key);if(Array.isArray(p.deathTimes)&&!p.deathTimes.some(t=>spans.some(([s,e])=>s<=t&&t<=e)))coord.walk.g2Alive=true;}}
  if(gate===1&&qualified.length===2)coord.walk.g1Both=true;if(gate===3&&qualified.length===2)coord.walk.g3Both=true;
 }
 coord.walk.g2Count=seen.walkG2.size;coord.walk.allPhases||=phases.size===5;coord.walk.route||=gates.size===3;
}

// Actual event attribution is separate from Rotation Highlights. One-second
// preceding window: real 49.b reports show exact Flare/RO matches at 0.5–1s.
// Never hardcode maximum Stardust progression or RO gear multipliers.
function achLinkedImpact(rows,diagnostics){
 const proc=new Set(['58009','58100','58101','58104']),groups=new Map();let best=0;
 for(const h of rows||[]){if(h.playerId==null||h.targetId==null||h.skillId==null||h.relativeMs==null||!Number.isFinite(Number(h.relativeMs))||!(Number(h.damage)>0)||!Number.isFinite(Number(h.damage)))continue;const key=JSON.stringify([String(h.playerId),String(h.targetId)]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push({id:String(h.skillId),t:Number(h.relativeMs),d:Number(h.damage)});}
 const samples=new Map(),events=[],tol=(d)=>Math.max(1.5,d*.0002),matches=(h,b,r)=>Math.abs(h.d-b.d*r)<=tol(h.d);
 for(const [key,list] of groups){list.sort((a,b)=>a.t-b.t);const bases=list.filter(h=>!proc.has(h.id)&&/^\d+$/.test(h.id)&&h.id!=='0'&&h.id!=='9999');for(const h of bases){h.total=h.d;best=Math.max(best,h.d);}let lo=0,hi=0;for(const h of list){if(!proc.has(h.id)||h.id==='58104')continue;while(lo<bases.length&&bases[lo].t<h.t-1000)lo++;hi=Math.max(hi,lo);while(hi<bases.length&&bases[hi].t<=h.t)hi++;const candidates=bases.slice(lo,hi).filter(b=>h.id!=='58009'||h.d>=2*b.d-tol(h.d));const player=JSON.parse(key)[0],k=JSON.stringify([player,h.id]);events.push({h,candidates,k});
  // Vote once per event and ratio bucket; ambiguous same-ratio parents give no vote.
  const votes=new Map();for(const b of candidates){const ratio=h.d/b.d,bin=Math.round(ratio*1000);if(!Number.isSafeInteger(bin)||bin<=0||!matches(h,b,bin/1000))continue;const a=votes.get(bin)||[];a.push({ratio,b});votes.set(bin,a);}if(!samples.has(k))samples.set(k,new Map());const pool=samples.get(k);for(const [bin,a] of votes){if(a.length!==1)continue;const v=pool.get(bin)||[];v.push({...a[0],h});pool.set(bin,v);}
 }}
 const ratios=new Map();for(const [k,pool] of samples){const supported=[];for(const [bin,a] of pool){if(new Set(a.map(x=>x.b)).size<3)continue;const ordered=a.map(x=>x.ratio).sort((a,b)=>a-b),mid=ordered[Math.floor(ordered.length/2)];const good=a.filter(x=>matches(x.h,x.b,mid));const n=new Set(good.map(x=>x.b)).size;if(n>=3)supported.push({ratio:mid,n});}const max=Math.max(0,...supported.map(x=>x.n));ratios.set(k,supported.filter(x=>x.n>=Math.max(3,max*.25)).map(x=>x.ratio));}
 // Multiple supported gear/progression ratios may coexist. Prefer a unique
 // corroborated ratio. RO alone may fall back to one possible >=2x parent.
 // Reject duplicate same-type claims and all ambiguous parents; never chain procs.
 const links=new Map();for(const {h,candidates,k} of events){const learned=ratios.get(k)||[],matched=candidates.filter(b=>learned.some(r=>matches(h,b,r)));const possible=matched.length?matched:h.id==='58009'?candidates:[];if(possible.length!==1)continue;const b=possible[0];if(!links.has(b))links.set(b,new Map());const m=links.get(b),a=m.get(h.id)||[];a.push(h);m.set(h.id,a);}
 for(const [b,m] of links){for(const [id,a] of m)if(a.length===1){b.total+=a[0].d;if(diagnostics)diagnostics[id]=(diagnostics[id]||0)+1;}best=Math.max(best,b.total);}return best;
}
function achAllNine(target,A,start,end){let span=[[start,end]];if(A?.fullCoverageSlots?.length!==9)return [];for(const slot of A.fullCoverageSlots){const parts=[];for(const id of slot.any){const c=A.categories.find(x=>x.id===id);if(!c)continue;let intervals=c.all?[[start,end]]:[];if(c.all){for(const sid of c.statuses)intervals=achIntersect(intervals,achIntervals(target.conditions,[sid],start,end));}else intervals=achIntervals(target.conditions,c.statuses,start,end);parts.push(...intervals);}const union=achIntervals(parts.map(([start,end])=>({conditionId:1,start,end})),[1]);span=achIntersect(span,union);if(!span.length)break;}return span;}
function achModeledMusic(){const out={sets:0,damage:0,march:0,defense:0,protection:0};if(typeof musicCalcForKey!=='function')return out;const g=state.musicBuffLab?.gearTabs;if(!Array.isArray(g?.tabs)||!g.items)return out;const configurations=new Set();for(const tab of g.tabs){const items=Object.entries(tab.slots||{}).map(([slot,id])=>[slot,g.items[id]||{}]);const meaningful=items.some(([slot,item])=>item.setEffect||item.prefix?.name||item.suffix?.name||item.reforges?.some(r=>r.key&&Number(r.level)>0)||Object.values(item.stats||{}).some(n=>Number(n)>0)||Number(item.muriasWater)>0||Number(item.enchantOverride)>0)||Object.values(tab.unassigned||{}).some(n=>Number(n)>0)||Number(tab.legacySetEffect)>0||Number(tab.enchantOverride)>0||Number(tab.muriasOverride)>0;if(!meaningful)continue;configurations.add(JSON.stringify([items.map(([slot,i])=>[slot,i.prefix,i.suffix,i.reforges,i.setEffect,i.stats,i.muriasWater,i.enchantOverride]),tab.unassigned,tab.legacySetEffect,tab.enchantOverride,tab.muriasOverride]));for(const [k,key,mult] of [['damage','bo_damage',100],['march','march_ally',100],['defense','enduring_def',1],['protection','enduring_prot',1]])out[k]=Math.max(out[k],musicCalcForKey(key,tab.id).inspiring*mult);}out.sets=configurations.size;return out;}
function achExtraReport(r,p){const A=window.MIDIR_ANALYSIS,rows=r.damageHitEvents||[],pid=String(p.entityId),out={impact:0,hits:0,bossDamage:0,lifetime:0,oath:false,oathChain:false,pallOpening:false,nineOpening:false,nineBurst:0,deathless:false,perfectDay:false,roster:null,arcs:{}};if(r.provenance!=='companion-v1'||r.archiveCompact||!Array.isArray(r.damageHitEvents))return out;const seen=new Set(),gates=new Map(),arcKeys=new Set(),all=(r.players||[]),scope=r.bundleIdentity?.scope,full=(r.playerScope==='all'||(!r.playerScope&&scope&&Object.hasOwn(scope,'playerId')&&scope.playerId===null&&!scope.playerIds))&&!(scope?.playerId!=null||scope?.playerIds?.length),music=achIntervals(p.conditions,[680,192]),ts=achIntervals(p.conditions,[487]);
 const uses=[...(r.skillUseEvents||[]),...(r.skillObservations||[]).filter(rhActorAction)].filter(u=>String(u.playerId)===pid&&u.relativeMs!=null&&Number.isFinite(Number(u.relativeMs))).map(u=>({id:String(rhActionId(u)),t:Number(u.relativeMs)/1000}));const oathIntervals=achIntervals(p.conditions,[1179]);const checklist=window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order;const steps=checklist?[...(checklist.full||[]),...(checklist.quick||[])]:['f1','o1'];const expectsFate=steps.some(k=>/^(f[123]|em-f-\d+)$/.test(k)),expectsOath=steps.some(k=>/^(o[123]|em-o-\d+)$/.test(k));let lastEnd=0;
 for(const w of [...(A?.encounters(r)||[])].sort((a,b)=>a.start-b.start)){const ids=new Set(w.targetIds.map(String)),own=rows.filter(h=>String(h.playerId)===pid&&ids.has(String(h.targetId))&&Number(h.damage)>0&&Number(h.relativeMs)/1000>=w.start&&Number(h.relativeMs)/1000<w.end);if(!own.length){lastEnd=Math.max(lastEnd,w.end);continue;}const damage=own.reduce((n,h)=>n+Number(h.damage),0);for(const h of own)seen.add(h);out.impact=Math.max(out.impact,achLinkedImpact(own));out.hits=Math.max(out.hits,own.length);out.bossDamage=Math.max(out.bossDamage,damage);const evidence=typeof rhEncounterArcana==='function'?rhEncounterArcana(r,p,w):null;
  if(evidence?.arc==='sg'&&evidence.evidence==='encounter-skill'){const start=Math.max(0,lastEnd,w.start-300),end=w.end,within=uses.filter(u=>u.t>=start&&u.t<end),fate=within.filter(u=>u.id==='58011'),oath=within.filter(u=>u.id==='59088').map(u=>u.t).concat(oathIntervals.filter(([a,b])=>a>=start&&a<end).map(x=>x[0]));out.oath||=expectsFate&&fate.length>0||expectsOath&&(oath.length>0||achIntersect(oathIntervals,[[w.start,w.end]]).length>0);out.oathChain||=expectsFate&&expectsOath&&fate.some(u=>oath.some(t=>t>=u.t));}
  lastEnd=Math.max(lastEnd,w.end);if(w.clear&&w.spawnObserved){if(evidence?.arc&&evidence.evidence==='encounter-skill'){const k=JSON.stringify([w.group,w.start,w.end]);if(!arcKeys.has(k)){arcKeys.add(k);out.arcs[evidence.arc]=(out.arcs[evidence.arc]||0)+1;}}if(/^bri-g[123]$/.test(w.group))gates.set(w.group,w);}
  for(const target of r.targets||[]){if(!ids.has(String(target.entityId)))continue;const hits=own.filter(h=>String(h.targetId)===String(target.entityId)).map(h=>({t:Number(h.relativeMs)/1000,damage:Number(h.damage)}));if(!hits.length)continue;const pall=achClipApplications(achApplications(target.conditions,803),[[w.start,w.end]]),nine=achAllNine(target,A,w.start,w.end);out.pallOpening||=achApplications(target.conditions,803).some(([a,b])=>a>=w.start&&hits.some(h=>h.t>=a&&h.t<Math.min(a+1,b)));out.nineOpening||=w.spawnObserved&&nine.some(([a,b])=>a<w.spawnAt+15&&b>w.spawnAt);out.nineBurst=Math.max(out.nineBurst,achMaxDamage(hits,achIntersect(achIntersect(ts,pall),nine)));}
 }
 out.lifetime=[...seen].reduce((n,h)=>n+Number(h.damage),0);
 if(full&&gates.size===3&&all.length===4&&new Set(all.map(q=>String(q.name||'').trim().toLowerCase()).filter(Boolean)).size===4){const windows=[...gates.values()],first=Math.min(...windows.map(w=>w.start)),last=Math.max(...windows.map(w=>w.end));const allParticipate=all.every(q=>windows.every(w=>rows.some(h=>String(h.playerId)===String(q.entityId)&&w.targetIds.map(String).includes(String(h.targetId))&&Number(h.damage)>0&&Number(h.relativeMs)/1000>=w.start&&Number(h.relativeMs)/1000<w.end)));if(allParticipate){out.roster=JSON.stringify(all.map(q=>String(q.name).trim().toLowerCase()).sort());out.deathless=all.every(q=>Array.isArray(q.deathTimes)&&!q.deathTimes.some(t=>Number(t)>=first&&Number(t)<=last));out.perfectDay=out.deathless&&windows.every(w=>achIntersect(music,[[w.start,w.end]]).reduce((n,[a,b])=>n+b-a,0)>=.97*(w.end-w.start));}}
 return out;}
// Persist summary facts once per recording/character. Never add different copies of one recording.
let achExtraReportCache=new WeakMap();
function achStoreExtra(r,p){const id=r.sessionStart??r.bundleIdentity?.id??r.sourceFingerprint??r.archiveDigest;if(id==null||id==='')return achExtraReport(r,p);const name=String(p.name||'').trim().toLowerCase();if(!name)return achExtraReport(r,p);const facts=state.achievementCombatFacts||={},key=JSON.stringify([name,String(id)]),cacheKey=JSON.stringify([name,r.damageHitEvents?.length,r.skillUseEvents?.length,r.skillObservations?.length,window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order]),cached=achExtraReportCache.get(r),next=cached?.key===cacheKey?JSON.parse(JSON.stringify(cached.value)):achExtraReport(r,p),old=facts[key];if(cached?.key!==cacheKey)achExtraReportCache.set(r,{key:cacheKey,value:JSON.parse(JSON.stringify(next))});if(old){for(const k of ['impact','hits','bossDamage','lifetime','nineBurst'])next[k]=Math.max(Number(old[k])||0,next[k]);for(const k of ['oath','oathChain','pallOpening','nineOpening','deathless','perfectDay'])next[k]||=!!old[k];next.roster=next.roster||old.roster;for(const [k,n] of Object.entries(old.arcs||{}))next.arcs[k]=Math.max(next.arcs[k]||0,n);}next.recordingDate=achRecordingDate(r)??achAbsoluteDate(old?.recordingDate);facts[key]=next;return next;}
function achExtraCombat(){const gen=achExtraSteps();let next=gen.next();while(!next.done)next=gen.next(next.value);return next.value;}
function* achExtraSteps(){
 const empty=()=>({impact:0,hits:0,bossDamage:0,lifetime:0,oath:false,oathChain:false,pallOpening:false,nineOpening:false,nineBurst:0,deathless:false,perfectDay:false,roster:0,arcana:0});
 const out=empty(),name=String(state.characterName||'').trim().toLowerCase();out.timeline=[];if(!name)return out;
 const before=JSON.stringify(state.achievementCombatFacts||{}),rows=[];
 for(const entry of state.reports||[]){if(entry.archiveCompact)continue;const r=yield entry;const p=chosenPlayer(r);if(!p)continue;const next=achStoreExtra(r,p);if(!(r.sessionStart??r.bundleIdentity?.id??r.sourceFingerprint??r.archiveDigest))rows.push({date:achRecordingDate(r),value:next,banked:false});}
 const reportDates=new Map((state.reports||[]).map(r=>[String(r.sessionStart??r.bundleIdentity?.id??r.sourceFingerprint??r.archiveDigest),achRecordingDate(r)]));
 for(const [key,value] of Object.entries(state.achievementCombatFacts||{})){let identity;try{identity=JSON.parse(key)}catch{continue}if(identity[0]!==name||!value)continue;
  rows.push({date:achAbsoluteDate(value.recordingDate)??reportDates.get(identity[1])??null,value,banked:true});
 }
 for(const entry of state.burstComparisons||[]){if(entry.backupFileOmitted)continue;for(const p of window.MIDIR_BURST_COMPARISON?.windows(window.MIDIR_BURST_COMPARISON.cache.get(entry.id))||[]){if(String(p.name).trim().toLowerCase()!==name||p.targets?.length!==1||p.targets[0].raceId==null)continue;rows.push({date:achBurstDate(p),value:{impact:achLinkedImpact(p.hits.map(h=>({...h,playerId:name,targetId:'single-boss',relativeMs:h.t})))},banked:false});}}
 const arcTotals={},rosters={};for(const {date,value:v,banked} of rows.sort(achDatedOrder)){
  if(banked){out.lifetime+=Number(v.lifetime)||0;if(v.roster)rosters[v.roster]=(rosters[v.roster]||0)+1;for(const [k,n] of Object.entries(v.arcs||{}))arcTotals[k]=(arcTotals[k]||0)+Number(n||0);}
  for(const k of ['impact','hits','bossDamage','nineBurst'])out[k]=Math.max(out[k],Number(v[k])||0);for(const k of ['oath','oathChain','pallOpening','nineOpening','deathless','perfectDay'])out[k]||=!!v[k];
  out.roster=Math.max(0,...Object.values(rosters));out.arcana=Math.max(0,...Object.values(arcTotals));
  if(date!=null){const {timeline,...facts}=out;timeline.push({date,value:facts});}
 }
 if(JSON.stringify(state.achievementCombatFacts||{})!==before)save();return out;
}

let achievementCombatCache=null,rhBackground=null,rhBoundedJob=null,rhBoundedFallback=false,vaultIndexedJob=null,vaultIndexedFallback=false;
function achCombatSnapshot(){
 const name=String(state.characterName||'').trim().toLowerCase(),reports=state.reports||[],comparisons=state.burstComparisons||[];
 const key=JSON.stringify([state.characterName,name,reports.map(r=>[r.id,r.archiveCompact,r.archived,r.archiveDigest,r.sessionStart,r.damageHitEvents?.length,r.players?.length,r.skillUseEvents?.length,r.skillObservations?.length]),comparisons,window.MIDIR_BURST_COMPARISON?.cache?.size]);
 const refs=[state,...reports,...comparisons.map(x=>window.MIDIR_BURST_COMPARISON?.cache?.get(x.id))];
 return {key,refs};
}
function achSameSnapshot(a,b){return !!a&&!!b&&a.key===b.key&&a.refs.length===b.refs.length&&a.refs.every((r,i)=>r===b.refs[i]);}
function achCombat(){const snapshot=achCombatSnapshot();if(achSameSnapshot(achievementCombatCache,snapshot))return achievementCombatCache.value;const gen=achCombatSteps();let next=gen.next();while(!next.done)next=gen.next(next.value);achievementCombatCache={...snapshot,value:next.value};return next.value;}
function* achCombatSteps(precomputed=null){
 const name=String(state.characterName||'').trim().toLowerCase(),reports=state.reports||[],comparisons=state.burstComparisons||[];
 const rhRows=[],rhDps={best:0,repeatable:0},coordTimeline=[],coord={...achNewCoord(),ts:false,pall:false,both:false,overlap:0,full:false,encounters:0,peak:false,music:false,uptime:0,march:0,strength:0};
 if(!name)return {rhRows,rhDps,coord,coordTimeline};
 const original=state.arcana;
 const prepared=precomputed??(typeof rhBackgroundResult==='function'?rhBackgroundResult('awards'):null);
 try{if(prepared)rhRows.push(...prepared);else for(const arc of Object.keys(RH_ARCANA)){state.arcana=arc;if(rhEligible(arc).length)rhRows.push(rhBuild(true,true));}}finally{state.arcana=original;}
 for(const x of rhRows)for(const mode of ['best','repeatable'])for(const d of [10,30,60]){const w=x[mode][d];if(w?.precise&&w.score>0)rhDps[mode]=Math.max(rhDps[mode],w.score/d);}
 const encounterKeys=new Set(), masterySeen={renewals:new Set(),tuanBoth:new Set(),walkG2:new Set()};
 const processReport=r=>{if(r.archiveCompact){if(r.provenance==='companion-v1'&&!r.burstWindow)for(const evidence of r.archiveSummary?.tuanEvidence||[])if(String(evidence.name||'').trim().toLowerCase()===name)achTuanApply(r,evidence,coord,masterySeen);return;}const p=chosenPlayer(r);if(!p)return;achMasteryReport(r,p,coord,masterySeen);const ts=achIntervals(p.conditions,[487]),music=achIntervals(p.conditions,[680,192]),march=achIntervals(p.conditions,[193]);coord.march=Math.max(coord.march,...achIntersect(music,march).map(([a,b])=>b-a));
  for(const a of window.MIDIR_ANALYSIS?.encounters(r)||[]){if(!a.clear||!a.spawnObserved||!(a.end>a.start)||!(r.damageHitEvents||[]).some(h=>String(h.playerId)===String(p.entityId)&&a.targetIds.map(String).includes(String(h.targetId))&&h.relativeMs/1000>=a.start&&h.relativeMs/1000<a.end&&Number(h.damage)>0))continue;const coverage=achIntersect(music,[[a.start,a.end]]),covered=coverage.reduce((n,[s,e])=>n+e-s,0);coord.uptime=Math.max(coord.uptime,coverage.length===1&&coverage[0][0]===a.start&&coverage[0][1]===a.end?1:Math.min(.999999999,covered/(a.end-a.start)));}
  for(const w of rhEncounter({r,p})){const bounds=[[w.start,w.end]];
   for(const target of r.targets||[]){if(!w.targetIds.map(String).includes(String(target.entityId)))continue;const hits=(r.damageHitEvents||[]).filter(h=>String(h.playerId)===String(p.entityId)&&String(h.targetId)===String(target.entityId)&&Number(h.damage)>0).map(h=>Number(h.relativeMs)/1000).filter(t=>t>=w.start&&t<w.end);if(!hits.length)continue;
    const pall=achIntersect(achIntervals(target.conditions,[803]),bounds),both=achIntersect(achIntersect(ts,pall),bounds),hitIn=rows=>hits.some(t=>achContains(rows,t));
    coord.ts ||= hitIn(ts);coord.pall ||= hitIn(pall);coord.both ||= hitIn(both);coord.music ||= hitIn(achIntersect(both,music));
    for(const span of both)if(hitIn([span])){coord.overlap=Math.max(coord.overlap,span[1]-span[0]);encounterKeys.add(JSON.stringify([r.sessionStart||r.bundleIdentity?.id||r.archiveDigest||r.id,w.start,w.end]));}
    for(const [a,b] of achIntervals(target.conditions,[803]))if(a>=w.start&&b<=w.end&&ts.some(([s,e])=>s<=a&&e>=b)&&hitIn([[a,b]]))coord.full=true;
    for(const x of rhRows){const peak=x.best[10];if(peak?.r?.id===r.id&&!peak.r.burstWindow&&peak.precise&&peak.targetIds?.length===1&&peak.targetIds.map(String).includes(String(target.entityId))&&both.some(([a,b])=>a<=peak.start&&b>=peak.start+10)&&peak.details.some(h=>hits.includes(h.time)))coord.peak=true;}
   }
  }
 };
 // A timed burst can certify recipient strength and a Time Shift hit, but aggregate Pall uptime cannot establish an overlap.
 const processBurst=p=>{coord.strength=Math.max(coord.strength,achMusicStrength(p.music));const start=Number(p.startAtMs);if(p.startAtMs!=null&&Number.isFinite(start)&&p.targets?.length===1&&p.targets[0].raceId!=null){const hits=(p.hits||[]).map(h=>({t:h.t,damage:h.damage}));const spans=(p.timeShift?.conditionIntervals||[]).map(([a,b])=>[Math.max(0,a-start),Math.min((p.windowSeconds||30)*1000,b-start)]).filter(([a,b])=>b>a);coord.damage.ts=Math.max(coord.damage.ts,achMaxDamage(hits,spans));}if(p.startAtMs!=null&&Number.isFinite(start)&&p.hits?.some(h=>Number(h.damage)>0&&p.timeShift?.conditionIntervals?.some(([a,b])=>a<=start+h.t&&b>start+h.t)))coord.ts=true;};
 const sources=reports.map(r=>({date:achRecordingDate(r),entry:r}));
 for(const entry of comparisons){if(entry.backupFileOmitted)continue;const data=window.MIDIR_BURST_COMPARISON?.cache?.get(entry.id);if(!data)continue;for(const p of window.MIDIR_BURST_COMPARISON.windows(data)){if(String(p.name).trim().toLowerCase()!==name)continue;sources.push({date:achBurstDate(p),run:()=>processBurst(p)});}}
 for(const source of sources.sort(achDatedOrder)){if(source.entry)processReport(yield source.entry);else source.run();coord.encounters=encounterKeys.size;if(source.date!=null)coordTimeline.push({date:source.date,value:{...coord,damage:{...coord.damage},tuan:{...coord.tuan},walk:{...coord.walk,phases:new Set(coord.walk.phases)}}});}
 return {rhRows,rhDps,coord,coordTimeline};
}
function achImportedRewards({rhRows,rhDps,coord,extra},reward){
 reward("combat-impact-10",extra.impact>=10e6);
 reward("combat-impact-50",extra.impact>=50e6);
 reward("combat-impact-100",extra.impact>=100e6);
 reward("combat-thousand-hits",extra.hits>=1000);
 reward("combat-billion",extra.bossDamage>=1e9);
 reward("combat-lifetime-100m",extra.lifetime>=100000000);
 reward("combat-lifetime-500m",extra.lifetime>=500000000);
 reward("combat-lifetime-1b",extra.lifetime>=1000000000);
 reward("combat-lifetime-5b",extra.lifetime>=5000000000);
 reward("combat-lifetime-10b",extra.lifetime>=10000000000);
 reward("combat-lifetime-50b",extra.lifetime>=50000000000);
 reward("combat-lifetime-100b",extra.lifetime>=100000000000);
 reward("combat-lifetime-500b",extra.lifetime>=500000000000);
 reward("combat-lifetime-1t",extra.lifetime>=1000000000000);
 reward("combat-oath-prep",extra.oath);
 reward("combat-oath-chain",extra.oathChain);
 reward("combat-pall-opening",extra.pallOpening);
 reward("combat-nine-opening",extra.nineOpening);
 reward("combat-perfect-burst",extra.nineBurst>=50e6);
 reward("combat-party-deathless",extra.deathless);
 reward("combat-perfect-day",extra.perfectDay);
 reward("combat-roster-25",extra.roster>=25);
 reward("combat-roster-100",extra.roster>=100);
 reward("combat-arcana-100",extra.arcana>=100);

 reward("burst-ts-1m", coord.damage.ts>=1e6);
 reward("burst-ts-3m", coord.damage.ts>=3e6);
 reward("burst-ts-5m", coord.damage.ts>=5e6);
 reward("burst-ts-10m", coord.damage.ts>=10e6);
 reward("burst-ts-20m", coord.damage.ts>=20e6);
 reward("burst-ts-30m", coord.damage.ts>=30e6);
 reward("burst-ts-50m", coord.damage.ts>=50e6);
 reward("burst-ts-69m", coord.damage.ts>=69e6);
 reward("burst-ts-70m", coord.damage.ts>=70e6);
 reward("burst-ts-90m", coord.damage.ts>=90e6);
 reward("burst-ts-100m", coord.damage.ts>=100e6);
 reward("burst-ts-150m", coord.damage.ts>=150e6);
 reward("burst-ts-200m", coord.damage.ts>=200e6);
 reward("burst-pall-1m", coord.damage.pall>=1e6);
 reward("burst-pall-3m", coord.damage.pall>=3e6);
 reward("burst-pall-5m", coord.damage.pall>=5e6);
 reward("burst-pall-10m", coord.damage.pall>=10e6);
 reward("burst-pall-20m", coord.damage.pall>=20e6);
 reward("burst-pall-30m", coord.damage.pall>=30e6);
 reward("burst-pall-50m", coord.damage.pall>=50e6);
 reward("burst-pall-69m", coord.damage.pall>=69e6);
 reward("burst-pall-70m", coord.damage.pall>=70e6);
 reward("burst-pall-90m", coord.damage.pall>=90e6);
 reward("burst-pall-100m", coord.damage.pall>=100e6);
 reward("burst-pall-150m", coord.damage.pall>=150e6);
 reward("burst-pall-200m", coord.damage.pall>=200e6);
 reward("burst-both-1m", coord.damage.both>=1e6);
 reward("burst-both-3m", coord.damage.both>=3e6);
 reward("burst-both-5m", coord.damage.both>=5e6);
 reward("burst-both-10m", coord.damage.both>=10e6);
 reward("burst-both-20m", coord.damage.both>=20e6);
 reward("burst-both-30m", coord.damage.both>=30e6);
 reward("burst-both-50m", coord.damage.both>=50e6);
 reward("burst-both-69m", coord.damage.both>=69e6);
 reward("burst-both-70m", coord.damage.both>=70e6);
 reward("burst-both-90m", coord.damage.both>=90e6);
 reward("burst-both-100m", coord.damage.both>=100e6);
 reward("burst-both-150m", coord.damage.both>=150e6);
 reward("burst-both-200m", coord.damage.both>=200e6);
 reward("burst-partyPall-50m", coord.damage.partyPall>=50e6);
 reward("burst-partyPall-100m", coord.damage.partyPall>=100e6);
 reward("burst-partyPall-200m", coord.damage.partyPall>=200e6);
 reward("burst-partyPall-300m", coord.damage.partyPall>=300e6);
 reward("burst-partyPall-500m", coord.damage.partyPall>=500e6);
 reward("burst-partyPall-700m", coord.damage.partyPall>=700e6);
 reward("burst-partyPall-900m", coord.damage.partyPall>=900e6);
 reward("burst-partyPall-1000m", coord.damage.partyPall>=1000e6);
 reward("burst-partyPall-1500m", coord.damage.partyPall>=1500e6);
 reward("burst-partyPall-2000m", coord.damage.partyPall>=2000e6);
 reward("burst-partyBoth-50m", coord.damage.partyBoth>=50e6);
 reward("burst-partyBoth-100m", coord.damage.partyBoth>=100e6);
 reward("burst-partyBoth-200m", coord.damage.partyBoth>=200e6);
 reward("burst-partyBoth-300m", coord.damage.partyBoth>=300e6);
 reward("burst-partyBoth-500m", coord.damage.partyBoth>=500e6);
 reward("burst-partyBoth-700m", coord.damage.partyBoth>=700e6);
 reward("burst-partyBoth-900m", coord.damage.partyBoth>=900e6);
 reward("burst-partyBoth-1000m", coord.damage.partyBoth>=1000e6);
 reward("burst-partyBoth-1500m", coord.damage.partyBoth>=1500e6);
 reward("burst-partyBoth-2000m", coord.damage.partyBoth>=2000e6);
 reward("tuan-encore", coord.tuan.music>=1);
 reward("tuan-march", coord.tuan.march>=1);
 reward("tuan-triple", coord.tuan.total>=1);
 reward("tuan-double", coord.tuan.both>=1);
 reward("tuan-10", coord.tuan.total>=10);
 reward("tuan-50", coord.tuan.total>=50);
 reward("tuan-music-300", coord.tuan.musicBest>=300);
 reward("tuan-music-600", coord.tuan.musicBest>=600);
 reward("tuan-march-600", coord.tuan.marchBest>=600);
 reward("tuan-tour", coord.tuan.both>=25);
 reward("walk-1-70", coord.walk.phases.has("1-70"));
 reward("walk-1-25", coord.walk.phases.has("1-25"));
 reward("walk-2-50", coord.walk.phases.has("2-50"));
 reward("walk-3-80", coord.walk.phases.has("3-80"));
 reward("walk-3-40", coord.walk.phases.has("3-40"));
 reward("walk-g1-both", coord.walk.g1Both);
 reward("walk-g3-both", coord.walk.g3Both);
 reward("walk-all-phases", coord.walk.allPhases);
 reward("walk-g2-clear", coord.walk.g2Clear);
 reward("walk-unaccompanied", coord.walk.noDamageMusic);
 reward("walk-silence", coord.walk.silence);
 reward("walk-route", coord.walk.route);
 reward("walk-ten", coord.walk.g2Count>=10);
 reward("walk-current", coord.walk.g2Alive);
 reward("rh-dps-best-30000",rhDps.best>=30000);
 reward("rh-dps-best-42000",rhDps.best>=42000);
 reward("rh-dps-best-60000",rhDps.best>=60000);
 reward("rh-dps-best-69000",rhDps.best>=69000);
 reward("rh-dps-best-90000",rhDps.best>=90000);
 reward("rh-dps-best-180000",rhDps.best>=180000);
 reward("rh-dps-best-300000",rhDps.best>=300000);
 reward("rh-dps-best-420000",rhDps.best>=420000);
 reward("rh-dps-best-500000",rhDps.best>=500000);
 reward("rh-dps-best-666000",rhDps.best>=666000);
 reward("rh-dps-best-700000",rhDps.best>=700000);
 reward("rh-dps-best-900000",rhDps.best>=900000);
 reward("rh-dps-best-1000000",rhDps.best>=1000000);
 reward("rh-dps-best-1210000",rhDps.best>=1210000);
 reward("rh-dps-best-1337000",rhDps.best>=1337000);
 reward("rh-dps-best-3000000",rhDps.best>=3000000);
 reward("rh-dps-best-5000000",rhDps.best>=5000000);
 reward("rh-dps-best-6900000",rhDps.best>=6900000);
 reward("rh-dps-best-7000000",rhDps.best>=7000000);
 reward("rh-dps-best-9000000",rhDps.best>=9000000);
 reward("rh-dps-best-10000000",rhDps.best>=10000000);
 reward("rh-dps-repeatable-30000",rhDps.repeatable>=30000);
 reward("rh-dps-repeatable-42000",rhDps.repeatable>=42000);
 reward("rh-dps-repeatable-60000",rhDps.repeatable>=60000);
 reward("rh-dps-repeatable-69000",rhDps.repeatable>=69000);
 reward("rh-dps-repeatable-90000",rhDps.repeatable>=90000);
 reward("rh-dps-repeatable-180000",rhDps.repeatable>=180000);
 reward("rh-dps-repeatable-300000",rhDps.repeatable>=300000);
 reward("rh-dps-repeatable-420000",rhDps.repeatable>=420000);
 reward("rh-dps-repeatable-500000",rhDps.repeatable>=500000);
 reward("rh-dps-repeatable-666000",rhDps.repeatable>=666000);
 reward("rh-dps-repeatable-700000",rhDps.repeatable>=700000);
 reward("rh-dps-repeatable-900000",rhDps.repeatable>=900000);
 reward("rh-dps-repeatable-1000000",rhDps.repeatable>=1000000);
 reward("rh-dps-repeatable-1210000",rhDps.repeatable>=1210000);
 reward("rh-dps-repeatable-1337000",rhDps.repeatable>=1337000);
 reward("rh-dps-repeatable-3000000",rhDps.repeatable>=3000000);
 reward("rh-dps-repeatable-5000000",rhDps.repeatable>=5000000);
 reward("rh-dps-repeatable-6900000",rhDps.repeatable>=6900000);
 reward("rh-dps-repeatable-7000000",rhDps.repeatable>=7000000);
 reward("rh-dps-repeatable-9000000",rhDps.repeatable>=9000000);
 reward("rh-dps-repeatable-10000000",rhDps.repeatable>=10000000);
 reward("rh-repeat-10",rhRows.some(x=>x.repeatable[10]?.score>0));
 reward("rh-repeat-30",rhRows.some(x=>x.repeatable[30]?.score>0));
 reward("rh-repeat-60",rhRows.some(x=>x.repeatable[60]?.score>0));
 reward("rh-all-peaks",rhRows.some(x=>[10,30,60].every(d=>x.best[d]?.score>0)));
 reward("rh-ratio",rhRows.some(x=>[10,30,60].some(d=>x.best[d]?.score>0&&x.repeatable[d]?.score>=.95*x.best[d].score)));
 reward("rh-adept",rhRows.filter(x=>[10,30,60].some(d=>x.repeatable[d]?.score>0)).length>=3);
 reward("rh-specialist",rhRows.filter(x=>[10,30,60].every(d=>x.repeatable[d]?.score>0)).length>=5);
 reward("rh-master",rhRows.filter(x=>[10,30,60].every(d=>x.repeatable[d]?.score>0)).length>=10);
 reward("rh-refined",rhRows.some(x=>x.improved));
 reward("coord-ts",coord.ts);
 reward("coord-pall",coord.pall);
 reward("coord-both",coord.both);
 reward("coord-five",coord.overlap>=5);
 reward("coord-ten",coord.overlap>=10);
 reward("coord-full",coord.full);
 reward("coord-ten-enc",coord.encounters>=10);
 reward("coord-peak",coord.peak);
 reward("coord-music",coord.music);
 reward("music-97",coord.uptime>=.97);
 reward("music-perfect",coord.uptime>=1);
 reward("music-march",coord.march>=300);
 reward("music-strength-50",coord.strength>=50);
 reward("music-strength-70",coord.strength>=70);
 reward("music-strength-90",coord.strength>=90);
 reward("music-strength-100",coord.strength>=100);
}
function achImportedDates(combat,extra){
 const dates=new Map(),coordRows=combat.coordTimeline||[],extraRows=extra.timeline||[],events=new Map();
 const at=(date)=>{if(!events.has(date))events.set(date,[]);return events.get(date)};
 let coord={...achNewCoord()},facts={},rhRows=combat.rhRows.map(()=>({best:{},repeatable:{},improved:false}));
 for(const x of coordRows)at(x.date).push(()=>{coord=x.value});for(const x of extraRows)at(x.date).push(()=>{facts=x.value});
 combat.rhRows.forEach((row,i)=>{for(const [date,value] of row.datedScores||[])at(date).push(()=>{const r=rhRows[i];for(const mode of ['best','repeatable'])for(const [d,w] of Object.entries(value[mode]))if(!r[mode][d]||w.score>r[mode][d].score)r[mode][d]=w;});if(row.improvedDate!=null)at(row.improvedDate).push(()=>{rhRows[i].improved=true});});
 for(const [date,updates] of [...events].sort((a,b)=>a[0]-b[0])){updates.forEach(f=>f());const rhDps={best:0,repeatable:0};for(const row of rhRows)for(const mode of ['best','repeatable'])for(const [d,w] of Object.entries(row[mode]))if(w.precise)rhDps[mode]=Math.max(rhDps[mode],w.score/Number(d));
  achImportedRewards({rhRows,rhDps,coord,extra:facts},(id,ok)=>{if(ok&&!dates.has(id))dates.set(id,date)});
 }return dates;
}
function hpIntervals(target,percent){if(!target||!Array.isArray(target.hp)||target.hp.length<2)return null;let a=target.hp.map(h=>({t:h.time,p:100*h.currentHp/h.maxHp})).sort((x,y)=>x.t-y.t);const eps=.25;let intervals=[],begin=null,last=null;for(let i=0;i<a.length;i++){let hit=Math.abs(a[i].p-percent)<=eps;if(hit){if(begin===null)begin=a[i].t;last=a[i].t}else if(begin!==null){if(last>begin)intervals.push([begin,last]);begin=null;last=null}}if(begin!==null&&last>begin)intervals.push([begin,last]);return intervals.length?intervals:null}
function gateForTarget(r,gate){const targets=r.targets||[];
 if(r.encounters?.length){return r.encounters.filter(e=>{const races=(e.entityIds||[]).map(id=>targets.find(t=>t.entityId===id)?.raceId).map(Number).concat((e.phases||[]).map(p=>Number(p.raceId)));const label=String(e.label||'');return gate===1?(races.some(v=>v===7600||v===7601)||/vertrag|gate\s*1/i.test(label)):gate===2?(races.includes(7602)||/bronntanas|gate\s*2/i.test(label)):(races.includes(7603)||/midir the beloved|gate\s*3/i.test(label));}).map((e,i)=>{const ts=targets.filter(t=>e.entityIds.includes(t.entityId));return {key:e.id||'canonical-'+i,complete:e.completion==='observed-zero-hp',entry:e,targets:ts,boss:ts.find(t=>t.hp?.length)||ts[0]};});}
if(gate===1){const a=(r.logicalEncounters||[]).filter(x=>x.type==='bri-gate-1-vertrag');return a.map((entry,i)=>({key:'g1-'+i,complete:entry.completion==='verified-clear',entry,targets:targets.filter(t=>entry.entityIds.includes(t.entityId)),boss:targets.find(t=>t.entityId===entry.replacementEntityId)||targets.find(t=>t.entityId===entry.firstEntityId)}))}if(gate===2){return targets.filter(t=>Number(t.raceId)===7602).map(t=>({key:t.entityId,complete:!!t.zeroHpObserved&&t.defeatEvidence==='zero-hp-and-death-flag',boss:t,targets:[t]}))}if(gate===3){return targets.filter(t=>Number(t.raceId)===7603).map(t=>({key:t.entityId,complete:!!t.zeroHpObserved&&t.defeatEvidence==='zero-hp-and-death-flag',boss:t,targets:[t]}))}return []}
// Gate 1 phases belong to different Vertrag entities: 70% to 7600,
// 25% to 7601. A plateau has a start sample near the threshold and a
// subsequent lower-HP sample after the damage-immune giant wave. Treat the
// interval conservatively as HP-observed rather than an exact spawn timestamp.
function gate1PhaseWindow(target,percent){
 if(!target||!Array.isArray(target.hp))return null;
 const samples=target.hp.filter(h=>h.maxHp>0&&Number.isFinite(h.time))
  .map(h=>({time:h.time,p:100*h.currentHp/h.maxHp})).sort((a,b)=>a.time-b.time);
 const at=samples.findIndex(h=>Math.abs(h.p-percent)<=0.27);
 if(at<0)return null;
 const first=samples[at];
 const after=samples.slice(at+1).find(h=>h.p<percent-0.28&&h.time>first.time);
 return after&&after.time>first.time?[first.time,after.time]:null;
}
function chosenPlayer(r){const name=state.characterName.trim().toLocaleLowerCase();if(!name)return null;return (r.players||[]).find(p=>String(p.name||'').trim().toLocaleLowerCase()===name)||null}
function save(){return true;}
window.MIDIR_SG_OATH={exportState:()=>({checklist:{order:state?.checklistOrder}})};
const RH_ARCANA={as:'Alchemic Sharpshooter',dd:'Dark Diviner',ek:'Elemental Knight',hs:'Harmonic Saint',sg:'Sacred Guardian',ev:'Explosive Vanguard',ag:'Arsenal Gunner',fa:'Forbidden Alchemist',mp:'Melodic Puppeteer',bb:'Blazing Brawler'};
const rhSafe=x=>Number.isFinite(Number(x))?Number(x):0;
const rhKey=x=>String(x||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');
function rhArcana(value){const v=rhKey(value);return Object.keys(RH_ARCANA).find(k=>v===k||v===rhKey(RH_ARCANA[k]))||null}
// Arcana is fixed within a single encounter, but NOT across a whole export.
// Strong actor-attributed use or damage evidence for an exclusive Arcana skill
// overrides session Arcana. Shared basic skills are not Arcana identifiers.
const RH_ARCANA_SIGNATURE_SKILLS={
 as:['Hermetic Harmony','Ignis Plume','Aqua Volley','Tri-Assault','Terra Scourge','Ventus Howl'],
 dd:['Render Dorcha','Render Mana','Seething Mana','Thunderblight','Hexshroud','Shadow Flare','Polar Vortex','Twilight Surge'],
 ek:['Instill Flame','Instill Frost','Instill Thunder','Instill Elements','Dauntless Defense','Dynavolt Smash','Shattering Windmill','Blazing Assault Slash','Flashing Steel'],
 hs:['Blessing of Protection','Echoes of Salvation','Hand of Restoration','Hymn of Resurrection','Pall of Ruination','Pulse of Purification','Voice of Vitality','Resonant Litany','Polyphonic Melody','Song of Harmonic Minor'],
 sg:['Pledge of Penance','Provoke','Martyr’s Consecration','Ardent Advance','Rend Armor','Zealous Conviction','Deliver Judgment','Divine Retribution','Virtuous Oath'],
 ev:['Recharge Shells','Relentless Thrust','Arc Impact','Blast Zone','Drill Charge','Dreadnought Burst','Blaze of Glory'],
 ag:['Bullet Barrage','Heavy Artillery','Tracer Pod','Detonation Field',"Gunner's Crest",'Fatal Scope','Calamity Cannon'],
 fa:['Compound Catalyst','Elemental Amplification','Elemental Compounding','Fangs of Stone','Serpentcall','Chemical Carnival'],
 mp:['Cutting Chorus','Downbeat Drop','Relentless Tempo','Showstopper','Live Wire','Wireless Connection','Moving Performance','Downbeat Drop AI','Relentless Tempo AI','Showstopper AI'],
 bb:['Ignite: Hammerblow','Ignite: Flurry of Fists','Ignite: Cyclone Drive','Radiant Storm','Piercing Gale','Earthshaker','Fire Within',"Berserker's Fury",'Raging Rebound']
};
// Exact recorded skill IDs from the bundled registry. Historic Arcana skills
// remain recognizable; ordinary registry IDs cannot be promoted by a label.
const RH_ARCANA_SKILL_IDS={"59000":"hs","59001":"hs","59002":"hs","59003":"hs","59004":"hs","59005":"hs","59006":"hs","59007":"hs","59008":"hs","59009":"hs","59020":"ek","59021":"ek","59022":"ek","59023":"ek","59024":"ek","59025":"ek","59026":"ek","59027":"ek","59028":"ek","59040":"dd","59041":"dd","59042":"dd","59043":"dd","59044":"dd","59045":"dd","59046":"dd","59047":"dd","59060":"as","59061":"as","59062":"as","59063":"as","59064":"as","59065":"as","59080":"sg","59081":"sg","59082":"sg","59083":"sg","59084":"sg","59085":"sg","59086":"sg","59087":"sg","59088":"sg","59100":"ev","59101":"ev","59102":"ev","59103":"ev","59104":"ev","59105":"ev","59106":"ev","59120":"ag","59121":"ag","59122":"ag","59123":"ag","59124":"ag","59125":"ag","59126":"ag","59140":"fa","59141":"fa","59142":"fa","59143":"fa","59144":"fa","59145":"fa","59160":"mp","59161":"mp","59162":"mp","59163":"mp","59164":"mp","59165":"mp","59166":"mp","59167":"mp","59168":"mp","59169":"mp","59180":"bb","59181":"bb","59182":"bb","59183":"bb","59184":"bb","59185":"bb","59186":"bb","59187":"bb","59188":"bb"};
const RH_NON_ARCANA_ID_SPANS=[[10001,10016],[10020,10046],[10100,10104],[20001,20022],[21001,21016],[22001,22011],[23001,23019],[23021,23055],[23057,23058],[23060,23064],[23101,23111],[24001,24001],[24101,24103],[24201,24202],[24301,24302],[25000,25001],[26000,26007],[27000,27012],[27100,27104],[27200,27217],[30003,30022],[30101,30106],[30201,30205],[30301,30302],[30304,30307],[30401,30401],[30450,30453],[30460,30464],[30470,30473],[30480,30482],[35001,35025],[35101,35101],[35111,35131],[40001,40004],[40011,40013],[41001,41002],[41011,41013],[41021,41023],[42001,42002],[43001,43002],[43011,43013],[43021,43023],[44001,44002],[44011,44013],[44021,44023],[45001,45010],[46001,46008],[50001,50027],[50029,50061],[50063,50079],[50081,50086],[50101,50140],[50142,50277],[50279,50284],[50300,50313],[50400,50405],[50431,50436],[50480,50485],[50500,50529],[50650,50651],[50700,50702],[50900,50900],[51001,51007],[51100,51112],[52000,52131],[52133,52188],[52200,52227],[52300,52308],[52350,52362],[52400,52424],[52500,52504],[53001,53003],[53101,53107],[53200,53200],[54001,54001],[54081,54082],[54101,54106],[54151,54156],[54201,54202],[54302,54307],[54401,54402],[55001,55007],[55100,55100],[56001,56001],[57001,57005],[58000,58018],[58100,58104],[58200,58202],[60000,60007],[65001,65007]];
function rhArcanaSkillEvidence(id,label,specific){
 const key=String(id??'');if(Object.hasOwn(RH_ARCANA_SKILL_IDS,key))return RH_ARCANA_SKILL_IDS[key];
 const n=Number(key);if(key&&Number.isInteger(n)&&RH_NON_ARCANA_ID_SPANS.some(([lo,hi])=>n>=lo&&n<=hi))return null;
 const arcs=specific.get(rhCanonicalName(label));return arcs?.size===1?[...arcs][0]:null;
}
function rhArcanaSkillMap(){
 const names=new Map();for(const [arc,skills] of Object.entries(RH_ARCANA_SIGNATURE_SKILLS))for(const name of skills){
  const key=rhCanonicalName(name);if(!names.has(key))names.set(key,new Set());names.get(key).add(arc);
 }
 return names;
}
function rhActorAction(o){return [31014,31030].includes(Number(o.opcode))&&o.actorVerified===true&&(Number(o.opcode)===31014||(Number(o.actionType)&2)!==0);}
function rhActionId(o){return Number(o.skillId)>0?o.skillId:o.candidateSkillId;}
function rhEncounterArcana(r,p,win){
 const specific=rhArcanaSkillMap(),byId=new Map();
 for(const sk of p.skills||[])if(sk.name&&sk.skillId!=null)byId.set(String(sk.skillId),String(sk.name));
 for(const u of r.skillUseEvents||[])if(String(u.playerId)===String(p.entityId)&&u.skillName&&u.skillId!=null)byId.set(String(u.skillId),String(u.skillName));
 for(const o of r.skillObservations||[])if(String(o.playerId)===String(p.entityId)&&rhActorAction(o)&&o.skillName&&rhActionId(o))byId.set(String(rhActionId(o)),String(o.skillName));
 const scores=new Map();const add=(id,label,weight)=>{
  const arc=rhArcanaSkillEvidence(id,label||byId.get(String(id))||'',specific);
  if(arc)scores.set(arc,(scores.get(arc)||0)+weight);
 };
 const within=t=>Number.isFinite(Number(t))&&Number(t)>=Number(win.start)&&Number(t)<=Number(win.end);
 const pid=String(p.entityId);
 // Explicit actor-attributed use packets are strongest. Some exports have
 // these only for the recording player; boss damage remains valid evidence.
 for(const u of r.skillUseEvents||[])if(String(u.playerId)===pid&&within(Number(u.relativeMs)/1000))add(u.skillId,u.skillName,4);
 const bosses=new Set((win.targetIds||[]).map(String));
 for(const h of r.damageHitEvents||[])if(String(h.playerId)===pid&&within(Number(h.relativeMs)/1000)&&bosses.has(String(h.targetId)))add(h.skillId,h.skillName,1);
 // Older damage-only exports still identify Arcana skills by per-second hits.
 if(!(r.damageHitEvents||[]).some(h=>String(h.playerId)===pid&&within(Number(h.relativeMs)/1000)))for(const bucket of p.damageEvents||[])if(within(bucket.time))for(const hit of bucket.skills||[])add(hit.skillId,hit.name,Math.max(1,Number(hit.hits)||1));
 // Only actor-verified observations can identify the player as a caster.
 for(const o of r.skillObservations||[])if(String(o.playerId)===pid&&rhActorAction(o)&&within(Number(o.relativeMs)/1000))add(rhActionId(o),o.skillName,4);
 if(scores.size===1)return {arc:[...scores.keys()][0],evidence:'encounter-skill'};
 if(scores.size>1)return {arc:null,evidence:'conflicting-encounter-skills'};
 // Absence of an exclusive ability is not proof that the session label is
 // correct; keep the previous session fallback for older sparse recordings.
 return {arc:p.arcanaEvidence?.status==='mixed'?null:rhArcana(p.arcana|| (p.arcanaEvidence?.names?.length===1?p.arcanaEvidence.names[0]:null)),evidence:'session-fallback'};
}
function rhEncounterArcanaLabel(r,p){
 const windows=rhEncounter({r,p});if(!windows.length)return p.arcanaEvidence?.status==='mixed'?'Multiple Arcanas: '+p.arcanaEvidence.names.join(', '):p.arcana||p.arcanaEvidence?.names?.[0]||'Arcana unknown';
 const items=windows.map(w=>{const identified=rhEncounterArcana(r,p,w);const arc=identified.arc?RH_ARCANA[identified.arc]:'Unresolved Arcana';return `Gate ${w.gate||'?'}: ${arc}${identified.evidence==='session-fallback'?' (session label)':''}`;});
 return [...new Set(items)].join(' · ');
}
function rhEligible(key=state.arcana,includeBursts=true){return rhEligibleFrom(state.reports,state.burstComparisons,String(state.characterName||'').trim().toLowerCase(),key,includeBursts);}
function rhEligibleFrom(records,comparisons,name,key,includeBursts=true,options=null){
 if(!name)return [];
 const reports=(records||[]).flatMap((r,i)=>(r.players||[]).filter(p=>String(p.name||'').trim().toLowerCase()===name&&
  (r.damageHitEvents?.some(e=>String(e.playerId)===String(p.entityId))||r.skillUseEvents?.some(e=>String(e.playerId)===String(p.entityId))||r.skillObservations?.some(e=>String(e.playerId)===String(p.entityId)&&rhActorAction(e))||Array.isArray(p.damageEvents)&&p.damageEvents.length)
 ).map((p,j)=>({r,p,...(options?{order:[0,options.reportOrder[i],j]}:{})})));
 const bursts=includeBursts?(window.MIDIR_BURST_COMPARISON?.rotationSources(comparisons,reports,name,options)||[]):[];
 return [...reports,...bursts].filter(x=>rhEncounter(x).some(win=>rhEncounterArcana(x.r,x.p,win).arc===key));
}
function rhEncounter(x){
 const r=x.r;
 if(r.encounters?.length){return r.encounters.map(e=>{const race=(e.phases||[]).map(p=>Number(p.raceId));const named=(e.label||'').toLowerCase();const gate=race.includes(7602)||/gate\s*2|bronntanas/.test(named)?2:race.includes(7603)||/gate\s*3|midir the beloved/.test(named)?3:race.some(n=>n===7600||n===7601)||/gate\s*1|vertrag/.test(named)?1:0;
  return {gate,start:e.start,end:e.end,target:e.label||'Boss',targetIds:e.entityIds||[],canonical:true,completion:e.completion};}).filter(e=>e.end>e.start&&e.targetIds.length);}
 const targets=r.targets||[];
 const gate=n=>targets.filter(t=>Number(t.raceId)===n&&Array.isArray(t.hp)&&t.hp.length>=2);
 const order=[[2,gate(7602)],[1,targets.filter(t=>[7600,7601].includes(Number(t.raceId))&&t.hp?.length>=2)],[3,gate(7603)]];
 for(const [g,ts] of order){if(!ts.length)continue;
  return ts.map(t=>{const hp=t.hp.filter(h=>Number.isFinite(Number(h.time))).map(h=>Number(h.time)).sort((a,b)=>a-b);const start=Math.max(0,hp[0],Number(t.firstSeen)||0),end=Math.min(Number(r.duration)||1e12,hp[hp.length-1]);return {gate:g,start,end,target:t.name||'Boss',targetIds:[t.entityId]}}).filter(w=>w.end>w.start);
 }return [];
}
function rhSkillId(s){const id=String(s.skillId??s.id??'');return id==='9999'?'':id}
// Rotation Highlights: user-supplied lowest possible ordinary cooldowns (seconds).
const RH_MIN_COOLDOWNS={"as": {"Magnum Shot": 0, "Urgent Shot": 6, "Ignis Plume": 6, "Aqua Volley": 10, "Tri-Assault": 36, "Golden Time": 162, "Terra Scourge": 24, "Ventus Howl": 10, "Crash Shot": 3.75, "Mirage Missile": 1, "Arrow Revolver": 0.5, "Final Shot": 140, "Support Shot": 6}, "ek": {"Bash": 0, "Rage Impact": 6, "Smash": 0, "Assault Slash": 0.6, "Windmill": 0.3, "Counterattack": 2.4, "Charge": 6, "Instill Elements": 0, "Dauntless Defense": 28, "Dynavolt Smash": 14, "Shattering Windmill": 8, "Blazing Assault Slash": 3, "Flashing Steel": 5}, "dd": {"Thunder": 0, "Thunderblight": 15, "Shadow Flare": 10, "Seething Mana": 0, "Render Dorcha": 10, "Twilight Surge": 30, "Render Mana": 0, "Hexshroud": 30, "Polar Vortex": 20, "Fireball": 0, "Ice Spear": 0, "Meteor Strike": 500}, "mp": {"Wire Pull": 0, "Act 6: Crisis": 0, "Act 2: Threshold Cutter": 0, "Act 7: Climactic Crash": 0, "Act 4: Rising Action": 0, "Death Mark": 0, "Cutting Chorus": 2, "Downbeat Drop": 4, "Relentless Tempo": 10, "Showstopper": 45, "Live Wire": 10}, "sg": {"Bash": 0, "Defense": 0, "Counterattack": 2.4, "Charge": 6, "Pledge of Penance": 40, "Provoke": 20, "Ardent Advance": 3, "Rend Armor": 0, "Zealous Conviction": 0, "Deliver Judgment": 9, "Divine Retribution": 0, "Virtuous Oath": 0}, "ag": {"Shooting Rush": 4.8, "Grapple Shot": 8, "Way of the Gun": 144, "Bullet Storm": 12, "Reload": 0, "Bullet Barrage": 8, "Heavy Artillery": 9, "Tracer Pod": 0, "Detonation Field": 0, "Gunner's Crest": 0, "Fatal Scope": 25, "Calamity Cannon": 8}, "bb": {"Charging Strike": 0, "Spinning Uppercut": 0, "Pummel": 0, "Focused Fist": 0, "Ignite: Hammerblow": 7.2, "Ignite: Flurry of Fists": 7.2, "Ignite: Cyclone Drive": 7.2, "Radiant Storm": 21, "Piercing Gale": 15.4}, "ev": {"Lance Charge": 0, "Lance Leap": 4.2, "Lance Impact": 2.1, "Lance Counter": 3.5, "Charge": 6, "Recharge Shells": 0, "Relentless Thrust": 0, "Arc Impact": 8, "Blast Zone": 6, "Drill Charge": 0, "Dreadnought Burst": 7, "Blaze of Glory": 30}, "fa": {"Water Cannon": 0, "Flame Burst": 0, "Wind Blast": 4.4, "Sand Burst": 2.1, "Hydra Transmutation": 8.3, "Compound Catalyst": 0, "Elemental Amplification": 20, "Elemental Compounding": 0, "Fangs of Stone": 0, "Serpentcall": 42}, "hs": {"Healing": 0, "Party Healing": 0, "Blessing of Protection": 120, "Echoes of Salvation": 3, "Hand of Restoration": 3, "Hymn of Resurrection": 4, "Pall of Ruination": 180, "Pulse of Purification": 60, "Voice of Vitality": 240}};
const RH_EXTRA_COOLDOWNS={"Final Hit": 120, "Evasion": 0, "Stampede": 9, "Lightning Rod": 21, "Shockwave": 0, "Spell Walk": 0, "Flash Launcher": 4.8, "Bullet Slide": 4, "Somersault Kick": 0, "Drop Kick": 0, "Chemical Carnival": 0, "Heat Buster": 0, "Frozen Blast": 15.4, "Rain Casting": 48, "Resonana Litany": 1};
const rhCanonicalName=n=>String(n||'').toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
// Only explicit skill-ID metadata on boss conditions with a recorded source
// can corroborate remote skill activity. Other condition IDs and effect-recipient
// associations cannot establish the caster. Interval starts have second precision.
function rhConditionHints(r,playerId,start,end,targetIds){
 const bosses=new Set((targetIds||[]).map(String)),rows=[];
 for(const t of r.targets||[]){
  if(!bosses.has(String(t.entityId)))continue;
  for(const c of t.conditions||[]){
   if(String(c.attackerId||'')!==String(playerId)||!Number.isFinite(Number(c.start)))continue;
   const time=Number(c.start);if(time<start||time>end)continue;
   const meta=String(c.metadata||'');
   // Explicit skill ID carried by a known Midir condition metadata field.
   const matched=meta.match(/(?:^|;)MNEI:2:(\d+)(?:;|$)/)||meta.match(/(?:^|;)MCDCASI:2:(\d+)(?:;|$)/);
   if(!matched||matched[1]==='9999')continue;
   rows.push({skillId:matched[1],relativeMs:time*1000,conditionId:c.conditionId,targetId:String(t.entityId),source:'source-attributed-target-condition'});
  }
 }
 return rows.sort((a,b)=>a.relativeMs-b.relativeMs);
}
// Companion 224 — evidence-limited cooldown-relative scoring.
// A remote player does NOT have 0x6988 use packets. Verified action stages are
// timing hints, not casts; recipient effects never establish who cast a skill.
// Previously one unknown cooldown invalidated every window for the entire fight.
// Instead, score only boss-hit skills with a known minimum cooldown and report
// everything that cannot be audited as unscored context.
// Skill-specific usage budgets. The recognized use timeline runs across the
// *whole attempt*, so starting a 10s/60s viewing window never resets cooldowns.
// Companion 276: editable skill-shape defaults for cooldown-audited windows only.
// Durations are provisional; damage outside a known duration may imply another use.
// Keep them separate from RH_MIN_COOLDOWNS so rules can be corrected independently.
const RH_SKILL_SHAPES={
 'thunderblight':{duration:16,maxHits:45,dot:true},
 'pledge of penance':{duration:40,maxHits:120,dot:true},
 'terra scourge':{duration:23,maxHits:24,dot:true},
 'pulse of purification':{duration:20,maxHits:100,dot:true},
 'hydra transmutation':{duration:18,maxHits:100,dot:true},
 'live wire':{duration:12,maxHits:90,dot:true},
 'resonant litany':{duration:4,maxHits:7},
 'tri assault':{duration:3,maxHits:6},
 'thunder':{duration:3.5,maxHits:35}
};
function rhCooldownEvidence(part,skillNames,arcana,rhRule,strikes){
 const credits=new Map(),groups=new Map();let capped=0;
 // Cooldown resets are player-specific epochs. Keep ongoing hit budgets, but
 // only compare cooldowns between activations in the same epoch.
 const resets=part.bachramResets||[];
 const epochAt=time=>{let lo=0,hi=resets.length;while(lo<hi){const mid=(lo+hi)>>1;if(resets[mid]*1000<=time+1e-7)lo=mid+1;else hi=mid;}return lo;};
 const table=RH_MIN_COOLDOWNS[arcana]||{};
 const cooldowns=new Map([...Object.entries(table),...Object.entries(RH_EXTRA_COOLDOWNS)].map(([name,seconds])=>[rhCanonicalName(name),Number(seconds)]));
 const getRule=id=>{
  const name=skillNames.get(String(id))||'';
  const base=window.MIDIR_SKILL_USES?.ruleFor(id,name)||{cooldown:0,maxHits:1,hitWindow:2};
  const shape=RH_SKILL_SHAPES[rhCanonicalName(name)]||{};
  const cd=cooldowns.get(rhCanonicalName(name));
  // Without an explicit multi-hit/area/duration rule, each positive boss hit
  // is provisionally its own use. A generic default 2s packet window is not
  // sufficient evidence for grouping hits into a single activation.
  const shaped=Object.keys(shape).length>0||Number(base.maxHits)>1||Number(base.hitWindow)!==2;
  return {...base,...shape,cooldown:Number.isFinite(cd)?cd:base.cooldown,
   hitWindow:shape.duration??(shaped?base.hitWindow:0)};
 };
 // Recognized timestamps are candidate activations. Collapse closely repeated
 // packets and reject a too-early new use without discarding the original
 // activation's ongoing damage-over-time ticks.
 for(const u of part.cooldownUseEvents||part.useEvents||[]){const id=String(u.skillId),arr=groups.get(id)||[],t=Number(u.relativeMs);
  if(!Number.isFinite(t))continue;
  const epoch=epochAt(t);
  if(!arr.length||epoch!==arr[arr.length-1].epoch||t-arr[arr.length-1].time>300)arr.push({time:t,epoch,credited:0,observed:true,accepted:null});
  groups.set(id,arr);
 }
 for(const arr of groups.values())arr.sort((a,b)=>a.time-b.time);
 for(const e of part.events){
  const id=String(e.id),rule=getRule(id),time=e.time*1000,epoch=epochAt(time);
  const arr=groups.get(id)||[];
  let lastAccepted=null;
  for(const a of arr){if(a.time>time+150||a.epoch>epoch)break;
   if(a.accepted!==null) {if(a.accepted)lastAccepted=a;continue}
   const cd=Number(rule.cooldown)||0;
   a.accepted=!lastAccepted||a.epoch!==lastAccepted.epoch||a.time-lastAccepted.time>=cd*1000-150;
   if(a.accepted)lastAccepted=a;
  }
  let anchor=null;
  for(let i=arr.length-1;i>=0;i--){const a=arr[i],delta=time-a.time;
   if(a.accepted===true&&a.epoch<=epoch&&delta>=-150&&delta<=rule.hitWindow*1000&&a.credited<rule.maxHits){anchor=a;break}
  }
  let violates=false;
  if(!anchor){
   const cd=Number(rule.cooldown)||0;
   violates=!!lastAccepted&&lastAccepted.epoch===epoch&&time-lastAccepted.time<cd*1000-150;
   anchor={time,epoch,credited:0,observed:false,accepted:!violates};
   arr.push(anchor);arr.sort((a,b)=>a.time-b.time);groups.set(id,arr);
  }
  const hits=Math.max(0,e.precise?1:strikes(e));
  const credit=violates?0:Math.min(hits,Math.max(0,rule.maxHits-anchor.credited));
  anchor.credited+=credit;capped+=hits-credit;
  credits.set(e,{credit,reason:violates?'cooldown-conflict':credit?'skill-shape':'hit-limit',
   cd:rule.cooldown,anchored:anchor.observed});
 }
 return {credits,capped,unknownIds:new Set(),anchored:(part.cooldownUseEvents||part.useEvents||[]).length};
}
// Time Shift (487) excludes its active interval. Bachram Boost (428) is
// a one-time cooldown reset at condition onset, not an active override.
// Times are session-relative seconds, just like encounter and hit windows.
function rhOverrideIntervals(player){
 return (Array.isArray(player?.conditions)?player.conditions:[]).filter(c=>c&&String(c.conditionId)==='487' &&c.start!=null&&c.start!==''&&c.end!=null&&c.end!==''&&Number.isFinite(Number(c.start))&&Number.isFinite(Number(c.end))&&Number(c.end)>=Number(c.start)).map(c=>({start:Number(c.start),end:Number(c.end)}));
}
function rhOverrideOverlaps(intervals,start,end){
 return intervals.some(c=>c.start===c.end?c.start>=start&&c.start<end:c.start<end&&c.end>start);
}
function rhBachramResets(player){
 const rows=(Array.isArray(player?.conditions)?player.conditions:[]).filter(c=>c&&String(c.conditionId)==='428'&&c.start!=null&&c.start!==''&&Number.isFinite(Number(c.start))&&(c.end==null||c.end===''||Number.isFinite(Number(c.end))&&Number(c.end)>=Number(c.start)));
 return [...new Set(rows.map(c=>Number(c.start)))].sort((a,b)=>a-b);
}
function rhCrossesReset(resets,start,end){
 // End is exclusive; an onset at the start belongs to the new epoch.
 return resets.some(t=>t>start&&t<end);
}
// The encounter events are sorted once at construction. Preserve the exact
// half-open window and original tie order; malformed legacy times fall back
// to the previous filter rather than assuming they are sorted.
function rhEventRange(events){
 const sorted=events.every((e,i)=>Number.isFinite(e.time)&&(!i||events[i-1].time<=e.time));
 const lower=t=>{let lo=0,hi=events.length;while(lo<hi){const m=(lo+hi)>>>1;if(events[m].time<t)lo=m+1;else hi=m;}return lo;};
 return (start,end)=>sorted&&Number.isFinite(start)&&Number.isFinite(end)?events.slice(lower(start),lower(end)):events.filter(e=>e.time>=start&&e.time<end);
}
// Descriptors retain only raw evidence references and encounter boundaries. Materialize
// hit/activation scratch for one encounter at a time; shared baselines still span all.
function rhWindowEvents(x,win,precise,referenceTarget=false){
 const events=[];const hits=x.r.damageHitEvents||[],bossIds=new Set(win.targetIds.map(String));
 const preciseAvailable=precise;
  if(preciseAvailable){for(const h of hits){const time=h.relativeMs/1000;if(String(h.playerId)!==String(x.p.entityId)||String(h.skillId)==='9999'||!bossIds.has(String(h.targetId))||time<win.start||time>win.end)continue;
   events.push({time,id:h.skillId,hits:1,crits:h.critical?1:0,damage:h.damage,critical:h.critical,precise:true,...(referenceTarget?{targetId:String(h.targetId)}:{})});
  }}else{for(const group of x.p.damageEvents||[]){const time=Number(group.time);if(!Number.isFinite(time)||time<win.start||time>win.end)continue;
   for(const sk of group.skills||[]){const id=rhSkillId(sk),hits=rhSafe(sk.hits??sk.hitCount);if(!id||!hits)continue;
    events.push({time,id,hits,crits:Math.min(hits,rhSafe(sk.crits??sk.critCount))});
   }}}
 return events.sort((a,b)=>a.time-b.time);
}
function rhWindowUses(win){return window.MIDIR_SKILL_USES?.recognize(win.r,win.p.entityId,{start:win.start,end:win.end,targetIds:win.targetIds})||[];}
function rhMaterialize(win,excludedIds){
 const x=win,events=rhWindowEvents(x,win,win.precise).filter(e=>!excludedIds.has(String(e.id)));
 const scopeEvidence=window.MIDIR_SKILL_EVIDENCE?.collect(x.r,x.p.entityId,win.start,win.end);
 const useEvents=rhWindowUses(win),bachramResets=rhBachramResets(x.p);
 const cooldownUseEvents=bachramResets.some(t=>t<=win.end)?(window.MIDIR_SKILL_USES?.recognize(x.r,x.p.entityId,{start:win.start,end:win.end,targetIds:win.targetIds,resetTimes:bachramResets})||[]):useEvents;
 // Keep public result field ordering stable for exact differential tests.
 const {precise,...descriptor}=win;
 return {...descriptor,events,precise,uses:(x.r.skillUseEvents||[]).filter(u=>u.playerId===x.p.entityId&&u.relativeMs/1000>=win.start&&u.relativeMs/1000<=win.end),useEvents,cooldownUseEvents,actionBursts:window.MIDIR_SKILL_EVIDENCE?.actionBursts(scopeEvidence?.actions||[])||[],conditionHints:rhConditionHints(x.r,x.p.entityId,win.start,win.end,win.targetIds),overrideIntervals:rhOverrideIntervals(x.p),bachramResets};
}
// Sufficient statistics for a damage reference: separate ordinary and critical
// counts and exact damage totals. Never average per-record means equally.
function rhSampleRow(map,id){if(!map.has(id))map.set(id,{n:0,d:0,c:0,cd:0});return map.get(id);}
function rhMergeSamples(into,from){for(const [id,o] of from){const dst=rhSampleRow(into,id);dst.n+=o.n;dst.d+=o.d;dst.c+=o.c;dst.cd+=o.cd;}return into;}
// Use existing recording provenance. Unknown dates sort before all proven dates;
// never substitute the import time. Each recording retains whole sample totals.
function rhReferenceIdentity(r){
 const start=Number(r.sessionStart)*1000;
 return r.burstWindow?(r.burstIdentity||r):(r.sessionStart!=null&&Number.isFinite(start)&&start>0?String(start):r);
}
function rhReferenceDate(r){
 const n=r.burstWindow?Number(r.recordingDate):Number(r.sessionStart)*1000;
 return Number.isFinite(n)&&n>0?n:-Infinity;
}
function rhReferenceGroups(entries){
 const groups=new Map();
 for(const entry of entries){const key=rhReferenceIdentity(entry.r);let g=groups.get(key);
  if(!g){g={key,date:rhReferenceDate(entry.r),tie:String(typeof key==='string'?key:entry.r.id??''),entries:[],samples:new Map()};groups.set(key,g);}
  const date=rhReferenceDate(entry.r);if(date!==-Infinity)g.date=g.date===-Infinity?date:Math.min(g.date,date);g.entries.push(entry);
 }
 return [...groups.values()];
}
// Keep a chronological suffix of whole recording summaries, not a fractional
// estimate of an old recording. The capacity is per skill and counts both hit
// types: max(100, twice the largest deduplicated recording contribution).
function rhRecentReference(groups){
 const perSkill=new Map(),observed=new Map();
 for(const g of groups)for(const [id,o] of g.samples){if(o.n+o.c<=0)continue;const rows=perSkill.get(id)||[];rows.push({date:g.date,tie:g.tie,o});perSkill.set(id,rows);}
 for(const [id,rows] of perSkill){
  rows.sort((a,b)=>a.date===b.date?(a.tie<b.tie?-1:a.tie>b.tie?1:0):a.date<b.date?-1:1);
  // Replay chronological additions so an evicted old group cannot reappear
  // merely because a newer large contribution expands the capacity later.
  let first=0,count=0,largest=0;
  for(let i=0;i<rows.length;i++){
   const added=rows[i].o.n+rows[i].o.c;count+=added;largest=Math.max(largest,added);
   while(count>Math.max(100,2*largest)&&first<i){const dropped=rows[first++].o,weight=dropped.n+dropped.c;count-=weight;
    if(weight===largest){largest=0;for(let j=first;j<=i;j++)largest=Math.max(largest,rows[j].o.n+rows[j].o.c);}
   }
  }
  const total=rhSampleRow(observed,id);for(let i=first;i<rows.length;i++){const o=rows[i].o;total.n+=o.n;total.d+=o.d;total.c+=o.c;total.cd+=o.cd;}
 }
 return observed;
}
// Reconcile only potentially overlapping source windows within a recording.
// The temporary multiplicity table is released before processing the next session.
function rhPreciseGroups(selected,excludedIds,selectedSkillIds){
 const groups=rhReferenceGroups(selected.filter(e=>e.precise));
 for(const g of groups){
  // Full reports establish known target identities before synthetic burst scopes.
  g.entries.sort((a,b)=>Number(!!a.r.burstWindow)-Number(!!b.r.burstWindow));
  const ranges=g.entries.map(e=>{const offset=e.r.burstWindow?e.r.burstOffset:e.r.sessionStart!=null?Number(e.r.sessionStart)*1000:null;return offset!=null&&Number.isFinite(Number(offset))?[Math.round(Number(offset)+e.start*1000),Math.round(Number(offset)+e.end*1000),Number(offset)]:null;});
  const overlapping=ranges.map((r,i)=>r?ranges.filter((other,j)=>j!==i&&other&&r[0]<=other[1]&&r[1]>=other[0]):[]);
  const seen=new Map(),fullSeen=new Map();
  for(let i=0;i<g.entries.length;i++){const entry=g.entries[i],local=new Map(),range=ranges[i];
   for(const h of rhWindowEvents(entry,entry,true,true)){
    if(excludedIds.has(String(h.id)))continue;selectedSkillIds.add(String(h.id));
    if(entry.r.burstWindow&&h.critical==null)continue;
    const stamp=range?Math.round(range[2]+h.time*1000):null;
    if(stamp!=null&&overlapping[i].some(([a,b])=>stamp>=a&&stamp<=b)){
     const k=JSON.stringify([stamp,String(h.id),h.damage,h.critical]);
     const exact=entry.r.burstWindow?k:JSON.stringify([k,h.targetId]);
     const n=(local.get(exact)||0)+1;local.set(exact,n);
     if(entry.r.burstWindow){if(n<=(seen.get(k)||0))continue;seen.set(k,n);}
     else{if(n<=(fullSeen.get(exact)||0))continue;fullSeen.set(exact,n);seen.set(k,(seen.get(k)||0)+1);}
    }
    const o=rhSampleRow(g.samples,h.id);if(h.critical){o.c++;o.cd+=h.damage;}else{o.n++;o.d+=h.damage;}
   }
  }
 }
 return groups;
}
function rhPreciseReference(selected,excludedIds,selectedSkillIds){return rhRecentReference(rhPreciseGroups(selected,excludedIds,selectedSkillIds));}
// Interactive shortlist only. Reuse source provenance; never store a second hit ledger.
// Unversioned legacy sources are not safe to mark evaluated across revisions.
function rhShortlistSource(e){
 const r=e.r,revision=r.burstWindow?r.id:(r.bundleFileHash||r.bundleIdentity?.payloadHash||r.archiveDigest);
 if(!r.id||!revision)return null;
 return JSON.stringify([r.id,revision,r.burstWindow?r.burstIdentity:r.sessionStart,r.burstOffset??null,r.burstSeconds??null,String(e.p.entityId),e.start,e.end,e.targetIds.map(String).sort()]);
}
function rhShortlistGroup(e){const k=rhReferenceIdentity(e.r);return typeof k==='string'?k:String(e.r.id||rhShortlistSource(e)||'');}
function rhShortlistPlan(prior,selected){
 const valid=prior?.version===1&&Array.isArray(prior.known)&&prior.known.every(k=>typeof k==='string')&&prior.rows&&typeof prior.rows==='object';
 const known=new Set(valid?prior.known:[]),current=new Set(),allowed=new Map(),ranked={};
 for(const e of selected){const k=rhShortlistSource(e);if(k)current.add(k);}
 if(valid)for(const mode of ['best','repeatable'])for(const seconds of [10,30,60]){
  const bucket=mode+':'+seconds;const rows=prior.rows[bucket];if(!Array.isArray(rows))continue;
  for(const row of rows.slice(0,3)){if(typeof row?.source!=='string'||!current.has(row.source)||!Number.isFinite(row.start))continue;const key=JSON.stringify([row.source,bucket]);if(!allowed.has(key))allowed.set(key,new Set());allowed.get(key).add(row.start);}
 }
 const isKnown=e=>{const k=rhShortlistSource(e);return k!=null&&known.has(k);};
 const permits=(e,mode,seconds,start)=>!isKnown(e)||allowed.get(JSON.stringify([rhShortlistSource(e),mode+':'+seconds]))?.has(start)===true;
 const starts=(e,seconds,all)=>{if(!isKnown(e))return all;const key=rhShortlistSource(e);return new Set(['best','repeatable'].flatMap(mode=>[...(allowed.get(JSON.stringify([key,mode+':'+seconds]))||[]) ]).filter(t=>all.has(t)));};
 const has=e=>!isKnown(e)||['best','repeatable'].some(mode=>[10,30,60].some(seconds=>allowed.has(JSON.stringify([rhShortlistSource(e),mode+':'+seconds]))));
 const add=(e,mode,seconds,start,score)=>{if(!(score>0))return;const bucket=mode+':'+seconds,source=rhShortlistSource(e),group=rhShortlistGroup(e),rows=ranked[bucket]??=[];const old=rows.findIndex(r=>r.group===group);if(old>=0){if(rows[old].score>=score)return;rows.splice(old,1);}rows.push({source,group,start,score});rows.sort((a,b)=>b.score-a.score);if(rows.length>3)rows.length=3;};
 const finish=()=>({version:1,known:[...current].sort(),rows:Object.fromEntries(Object.entries(ranked).map(([key,rows])=>[key,rows.filter(r=>r.source!=null).map(({source,start})=>({source,start}))]))});
 return {permits,starts,has,add,finish};
}
function rhPieces(eligible,arcana=state.arcana){const pieces=[];
 for(const x of eligible)for(const [wi,win] of rhEncounter(x).entries()){
  if(rhEncounterArcana(x.r,x.p,win).arc!==arcana)continue;
  const precise=x.r.damageHitSchemaVersion===1||(x.r.damageHitEvents||[]).length>0;
  if(rhWindowEvents(x,win,precise).length)pieces.push({...win,r:x.r,p:x.p,precise,...(x.order?{order:[...x.order,wi]}:{})});
 }
 return pieces;
}
function rhSelect(pieces){
 // A precise boss-recipient hit is stronger scope evidence than a Gate 2 label.
 // Consider every qualifying gate with actual boss-target hits. Only fall back
 // to Gate 2 when there are no such precise windows anywhere in the reports.
 const bossOnly=pieces.some(p=>p.precise);
 const gate2=!bossOnly&&pieces.some(p=>p.gate===2);
 const selected=bossOnly?pieces.filter(p=>p.precise):gate2?pieces.filter(p=>p.gate===2):pieces;
 return {selected,bossOnly,gate2};
}
function rhReferenceInputs(selected){
 const observed=new Map(),skillNames=new Map();
 for(const entry of selected)for(const s of entry.p.skills||[]){const id=rhSkillId(s);if(!id)continue;
  const hits=rhSafe(s.hitCount??s.hits),crits=Math.min(hits,rhSafe(s.criticalHits??s.critCount));const non=hits-crits,damage=rhSafe(s.nonCriticalDamage),critDamage=rhSafe(s.criticalDamage);
  if(!observed.has(id))observed.set(id,{n:0,d:0,c:0,cd:0});const o=observed.get(id);o.n+=non;o.d+=damage;o.c+=crits;o.cd+=critDamage;
  if(s.name)skillNames.set(id,String(s.name));
 }
 // Passive chance procs must not be treated as deliberate rotation actions.
 const excludedName=name=>/^(redoubled offensive|flare|blast)$/.test(String(name||'').trim().toLowerCase());
 const excludedIds=new Set([...skillNames].filter(([,name])=>excludedName(name)).map(([id])=>String(id)));
 const selectedSkillIds=new Set();
  // Prefer actual boss-recipient hit observations for shared non-crit reference values.
 // This prevents damage to summoned enemies from influencing the skill baseline.
 if(selected.some(x=>x.precise)){
  observed.clear();rhMergeSamples(observed,rhPreciseReference(selected,excludedIds,selectedSkillIds));
 }
 for(const entry of selected){
  if(!entry.precise)for(const e of rhWindowEvents(entry,entry,false))if(!excludedIds.has(String(e.id)))selectedSkillIds.add(String(e.id));
  for(const u of rhWindowUses(entry))if(u.skillName&&!skillNames.has(u.skillId))skillNames.set(u.skillId,u.skillName);
 }
 return {observed,skillNames,excludedIds,selectedSkillIds};
}
function rhBuild(includeBursts=true,collectAchievementComparisons=false,retention=undefined){
 const eligible=rhEligible(state.arcana,includeBursts),{selected,bossOnly,gate2}=rhSelect(rhPieces(eligible));
 const gen=rhScorePrepared({eligibleCount:eligible.length,selected,bossOnly,gate2,...rhReferenceInputs(selected)},collectAchievementComparisons,retention);
 let next=gen.next();while(!next.done)next=gen.next(next.value);return next.value;
}
// The same scorer drives both in-memory and bounded readers. Only a descriptor
// selected by the existing shortlist is requested from the reader.
function* rhScorePrepared(prepared,collectAchievementComparisons=false,retention=undefined,compact=false){
 const {eligibleCount,selected,bossOnly,gate2,observed,skillNames,excludedIds,selectedSkillIds}=prepared;
 const baseline=new Map();

 // The character has one critical-damage multiplier shared across skills.
 // Infer that multiplier from skills with BOTH ordinary and critical evidence.
 // Weighted median resists noisy small samples; this is an estimate, not proof.
 const critRatios=[];
 for(const [id,o] of observed){
  if(excludedIds.has(String(id))||!selectedSkillIds.has(String(id)))continue;
  if(o.n>0&&o.d>0){
   const ordinary=o.d/o.n;baseline.set(id,{value:ordinary,estimated:false});
   if(o.c>0&&o.cd>0){
    const ratio=(o.cd/o.c)/ordinary;
    if(Number.isFinite(ratio)&&ratio>0)critRatios.push({ratio,weight:Math.min(o.n,o.c)});
   }
  }
 }
 critRatios.sort((a,b)=>a.ratio-b.ratio);
 const totalWeight=critRatios.reduce((sum,r)=>sum+r.weight,0);
 let criticalMultiplier=null,accumulatedWeight=0;
 for(const r of critRatios){accumulatedWeight+=r.weight;
  if(accumulatedWeight>=totalWeight/2){criticalMultiplier=r.ratio;break;}
 }
 // A crit-only skill can still contribute. Normalize its observed critical
 // damage by this same player's measured multiplier, with no crit-score bonus.
 if(criticalMultiplier){for(const [id,o] of observed){
  if(excludedIds.has(String(id))||!selectedSkillIds.has(String(id))||baseline.has(id)||o.c<=0||o.cd<=0)continue;
  const estimatedNormal=(o.cd/o.c)/criticalMultiplier;
  if(Number.isFinite(estimatedNormal)&&estimatedNormal>0)baseline.set(id,{value:estimatedNormal,estimated:true});
 }}
 // Only enforce constraints verified for a specific skill. A fixed cooldown must
 // never be inferred from the generic rotation-crafter default for all skills.
 const RH_RULES={
  'tri-assault':{maxStrikesPerAppearance:3,maxAppearances:3,windowSeconds:36},
  'resonant litany':{maxStrikesPerAppearance:7},
  'ignis plume':{maxStrikesPerAppearance:3},
  'act 2: threshold cutter':{maxStrikesPerAppearance:3},
  'act 7: climatic clash':{maxStrikesPerAppearance:3},
  'act 7: climactic clash':{maxStrikesPerAppearance:3},
  'act 7: climactic crash':{maxStrikesPerAppearance:3},
  'explosive kunai':{maxStrikesPerAppearance:8,expectedStrikes:5},
  'sakura abyss':{maxStrikesPerAppearance:5},
  'heat buster':{maxStrikesPerAppearance:3},
  'meridian sweep':{maxStrikesPerAppearance:3},
  'somersault kick':{maxStrikesPerAppearance:3},
  'relentless tempo':{maxStrikesPerAppearance:7},
  'rend armor':{cooldownException:'Parry reset'},
  'shooting rush':{cooldownException:'Spirit reset'},
  'rage impact':{cooldownException:'Spirit reset'},
  'bullet barrage':{unrestrictedHits:true},
  'bullet storm':{unrestrictedHits:true},
  'live wire':{dot:true},
  'pulse of purification':{dot:true},
  'pledge of penance':{dot:true}
 };
 const bb=state.arcana==='bb';
 function rhRule(id){const name=(skillNames.get(id)||'').toLowerCase();return Object.entries(RH_RULES).find(([key])=>name.includes(key))?.[1]||null;}
 function strikes(entry){if(entry.precise)return entry.hits;const label=(skillNames.get(entry.id)||'').toLowerCase();if(bb)return entry.hits;
  const rule=rhRule(entry.id);if(rule?.unrestrictedHits||rule?.dot)return entry.hits;if(rule?.maxStrikesPerAppearance)return Math.min(entry.hits,rule.maxStrikesPerAppearance+(state.arcana==='ag'?1:0));if(state.arcana==='ag')return Math.min(entry.hits,2);
  // Single-target equivalent: group multi-target collisions to one observed hit by default.
  return Math.min(entry.hits,1);
 }
 function invalidByVerifiedRule(events,uses=[]){if(bb)return false;
  // When observed skill-use packets exist, check their timestamps, not damage hits.
  // Packet observations are not a cast counter; do not reject a valid boss segment
  // because extra 0x6988 packets occurred in the same activation.
  if(uses.length)return false;
  for(const [name,rule] of Object.entries(RH_RULES)){
   if(rule.cooldownException||!rule.maxAppearances)continue;
   const observed=events.filter(e=>(skillNames.get(e.id)||'').toLowerCase().includes(name)).sort((a,b)=>a.time-b.time);
   for(let i=0;i<observed.length;i++){let count=0,prior=null;
    for(let j=i;j<observed.length&&observed[j].time<observed[i].time+rule.windowSeconds;j++){
     if(observed[j].time!==prior){count++;prior=observed[j].time;}
    }
    if(count>rule.maxAppearances)return true;
   }
  }
  return false;
 }
 const shortlist=retention===undefined||collectAchievementComparisons?null:rhShortlistPlan(retention,selected);
 const best={10:null,30:null,60:null},repeatable={10:null,30:null,60:null},achievementRecords=new Map(),datedScores=new Map(),distinctionScores=new Map();
 let distinctionMeta=null;
 const dateScore=(stamp,mode,seconds,score,precise,start)=>{if(precise&&score>0&&distinctionMeta){const {source,arc}=distinctionMeta,k=JSON.stringify([source,arc,mode,seconds]);const old=distinctionScores.get(k);if(!old||score/seconds>old.value)distinctionScores.set(k,{...distinctionMeta,mode,seconds,value:score/seconds,start,date:stamp});}if(stamp==null||!(score>0))return;let row=datedScores.get(stamp);if(!row){row={best:{},repeatable:{}};datedScores.set(stamp,row)}const old=row[mode][seconds];if(!old||score>old.score)row[mode][seconds]={score,precise};};
 const overrideFiltered={10:0,30:0,60:0},uncertainFiltered={10:0,30:0,60:0};
 const skillNameById=Object.fromEntries(skillNames);
 for(const summary of selected){
  if(shortlist&&!shortlist.has(summary))continue;
  const descriptor=yield summary;
  const win=rhMaterialize(descriptor,excludedIds);
  if(collectAchievementComparisons){const a=rhEncounterArcana(win.r,win.p,win),source=String(win.r.burstWindow?(win.r.burstIdentity||win.r.id):win.r.sessionStart??win.r.bundleIdentity?.id??win.r.id);distinctionMeta={source,reportId:win.r.id,reportName:win.r.name,context:win.target||'Recorded boss',arc:a.evidence==='encounter-skill'?a.arc:null,player:win.p.name,scope:'normalized-boss',low:!win.r.burstWindow&&win.r.targetScope==='all-targets'&&window.MIDIR_ANALYSIS?.encounters(win.r).some(e=>e.clear&&e.spawnObserved&&e.start===win.start&&e.end===win.end)};}else distinctionMeta=null;
  // Only a single encounter's scratch credit map is needed at a time.
  // Winning windows retain the same public result fields as before.
  win.cooldownEvidence=rhCooldownEvidence(win,skillNames,state.arcana,rhRule,strikes);
  win.skillNameById=skillNameById;
  win.timeShiftUses=(win.r.skillUseEvents||[]).filter(u=>String(u.playerId)===String(win.p.entityId)&&String(u.skillId)==='58005'&&u.relativeMs!=null&&Number.isFinite(Number(u.relativeMs))).map(u=>Number(u.relativeMs)/1000);
  const eventRange=rhEventRange(win.events),usesBySkill=new Map(),activationByEvent=new Map();
  for(const u of win.uses||[]){const k=String(u.skillId);if(!usesBySkill.has(k))usesBySkill.set(k,[]);usesBySkill.get(k).push(u)}
  // Activation identity is independent of candidate start; only the count
  // resets per candidate. Preserve the original packet order, including ties.
  if(!bb)for(const e of win.events){if(!e.precise)continue;const rule=rhRule(e.id);if(rule?.unrestrictedHits||rule?.dot)continue;
   const uses=usesBySkill.get(String(e.id))||[];let use;for(let i=uses.length-1;i>=0;i--){const u=uses[i],t=u.relativeMs/1000;if(t<=e.time&&t>=e.time-30){use=u;break;}}
   const group=use?`use:${use.atMs||use.relativeMs}`:`second:${Math.floor(e.time)}`;
   activationByEvent.set(e,{key:String(e.id)+':'+group,max:(rule?.maxStrikesPerAppearance??1)+(state.arcana==='ag'?1:0)});
  }
  const unresolvedUse=t=>!win.overrideIntervals.some(c=>c.end>c.start&&t>=c.start-1&&t<c.end);
  const overrides=[...(win.uses||[]).map(u=>({skillId:u.skillId,skillName:u.skillName,time:Number(u.relativeMs)/1000})),...(win.actionBursts||[]).map(a=>({skillId:a.skillId,skillName:a.skillName,time:Number(a.relativeMs)/1000}))];
  const unresolvedTimes=[...overrides.filter(u=>(String(u.skillId)==='58005'||/time shift/i.test(String(u.skillName||skillNames.get(String(u.skillId))||'')))&&unresolvedUse(u.time)).map(u=>u.time),...win.timeShiftUses.filter(unresolvedUse)];
  for(const seconds of [10,30,60]){
  if(win.end-win.start<seconds)continue;
  const recordingDate=collectAchievementComparisons?achRecordingDate(win.r):null;
  const candidates=new Set([win.start,win.end-seconds]);for(const e of win.events){candidates.add(Math.max(win.start,Math.min(win.end-seconds,e.time)));candidates.add(Math.max(win.start,Math.min(win.end-seconds,e.time-seconds+0.0001)));}
  const repeatStarts=new Set(candidates);
  // Include the edges of clean regions so an otherwise eligible window is
  // not missed simply because there is no hit at the condition boundary.
  for(const c of win.overrideIntervals){for(const t of [c.start-seconds,c.end])if(t>=win.start&&t<=win.end-seconds)repeatStarts.add(t);}
  for(const reset of win.bachramResets){for(const t of [reset-seconds,reset])if(t>=win.start&&t<=win.end-seconds)repeatStarts.add(t);}
  for(const start of shortlist?shortlist.starts(descriptor,seconds,repeatStarts):repeatStarts){const events=eventRange(start,start+seconds);if(!events.length||invalidByVerifiedRule(events,win.uses?.filter(u=>u.relativeMs/1000>=start&&u.relativeMs/1000<start+seconds)))continue;
   // For precise hits, a grouped bucket/use can strike a boss more than once.
   // Credit up to the verified hit budget per inferred skill activation, but do
   // not let additional targets or repeat packets masquerade as extra casts.
   const perActivation=new Map();
   const preciseAllowance=e=>{
     const activation=activationByEvent.get(e);if(!activation)return 1;
     const {key,max}=activation,count=perActivation.get(key)||0;perActivation.set(key,count+1);
     return count<max?1:0;
   };

   let score=0,hasEstimate=false;const details=[];for(const e of events){const ref=baseline.get(e.id);if(!ref)continue;const credited=e.precise?preciseAllowance(e):strikes(e);if(credited<=0)continue;score+=credited*ref.value;hasEstimate ||= ref.estimated;details.push({...e,credited,normalized:credited*ref.value,name:skillNames.get(e.id)||'Unidentified skill',estimated:ref.estimated});}
   if(recordingDate!=null)dateScore(recordingDate,'best',seconds,score,win.precise,start);
   if(score>0&&(!shortlist||shortlist.permits(descriptor,'best',seconds,start)||shortlist.permits(descriptor,'repeatable',seconds,start))){
    shortlist?.add(descriptor,'best',seconds,start,score);
    if(!best[seconds]||score>best[seconds].score)best[seconds]=rhKeepWindow({...win,start,seconds,score,details,hasEstimate},compact);
   }
   // Rank a separate cooldown-respecting *candidate*. Unknown cooldowns do
   // not erase useful evidence from known skills such as Hand of Restoration.
   // This is NOT a verified cast sequence and deliberately omits unscored hits.
   if(win.r.burstUncertain){uncertainFiltered[seconds]++;continue;}
   if(rhOverrideOverlaps(win.overrideIntervals,start,start+seconds)||rhCrossesReset(win.bachramResets,start,start+seconds)){overrideFiltered[seconds]++;continue;}
   const constrained=win.cooldownEvidence;
   let repeatScore=0,repeatEstimate=false;
   const repeatDetails=[],unscoredHits=[];
   for(const e of events){
    const ref=baseline.get(e.id),budget=constrained.credits.get(e);
    const credit=budget?.credit||0;
    if(!ref||!credit){
     unscoredHits.push({...e,name:skillNames.get(String(e.id))||'Unidentified skill',
      reason:!ref?'no-noncritical-baseline':budget?.reason||'unresolved'});
     continue;
    }
    repeatScore+=credit*ref.value;repeatEstimate ||= ref.estimated;
    repeatDetails.push({...e,credited:credit,normalized:credit*ref.value,
     name:skillNames.get(String(e.id))||'Unidentified skill',estimated:ref.estimated,
     evidence:budget.anchored?'timing-observation-and-hits':'damage-hit-inferred'});
   }
   const hasOverride=unresolvedTimes.some(t=>t>=start-60&&t<start+seconds);
   if(collectAchievementComparisons&&!hasOverride&&repeatScore>0&&win.precise){const stamp=win.r.burstWindow?Number(win.r.burstIdentity):Number(win.r.sessionStart)*1000;if(Number.isFinite(stamp)&&stamp>1e12){const a=achievementRecords.get(stamp)||{};a[seconds]=Math.max(a[seconds]||0,repeatScore);achievementRecords.set(stamp,a);}}
   if(recordingDate!=null&&!hasOverride)dateScore(recordingDate,'repeatable',seconds,repeatScore,win.precise,start);
   if(!hasOverride&&repeatScore>0&&(!shortlist||shortlist.permits(descriptor,'repeatable',seconds,start))){
    // A cooldown-qualified window is also recorded evidence. When its verified
    // activation budgets credit more than the coarse peak grouping, carry the
    // actual credited hits into the peak (not a fabricated score clamp).
    if(repeatScore>score){if(recordingDate!=null)dateScore(recordingDate,'best',seconds,repeatScore,win.precise,start);shortlist?.add(descriptor,'best',seconds,start,repeatScore);if(!best[seconds]||repeatScore>best[seconds].score)best[seconds]=rhKeepWindow({...win,useEvents:win.cooldownUseEvents,start,seconds,score:repeatScore,details:repeatDetails,hasEstimate:repeatEstimate},compact);}
    shortlist?.add(descriptor,'repeatable',seconds,start,repeatScore);
    if(!repeatable[seconds]||repeatScore>repeatable[seconds].score)repeatable[seconds]=rhKeepWindow({...win,useEvents:win.cooldownUseEvents,start,seconds,score:repeatScore,details:repeatDetails,
     unscoredHits,hasEstimate:repeatEstimate,timeShiftPolicy:3,evidenceTier:'hit-inferred-cooldown-budget'},compact);
   }
  }
  }
  // Candidate results shallow-copy their winning map; discard the scratch
  // reference on the encounter itself before processing the next encounter.
  delete win.cooldownEvidence;
 }
 let improved=false,improvedDate=null;const prior={};for(const [stamp,row] of [...achievementRecords].sort((a,b)=>a[0]-b[0]))for(const seconds of [10,30,60]){if(prior[seconds]>0&&row[seconds]>=1.1*prior[seconds]){improved=true;improvedDate??=stamp;}prior[seconds]=Math.max(prior[seconds]||0,row[seconds]||0);}
 return {best,repeatable,bossOnly,gate2,eligible:eligibleCount,encounters:selected.length,baseline,overrideFiltered,uncertainFiltered,improved,improvedDate,datedScores,...(collectAchievementComparisons?{distinctionScores:[...distinctionScores.values()]}:{}),...(shortlist?{shortlist:shortlist.finish()}:{})};
}
// Keep only the fields consumed by interactive display; do not retain a full
// report or encounter scratch through a winning candidate.
function rhKeepWindow(w,compact){if(!compact)return w;if(compact==='awards')return {score:w.score,precise:w.precise,start:w.start,targetIds:w.targetIds,r:{id:w.r.id,burstWindow:w.r.burstWindow},details:w.details.map(h=>({time:h.time}))};return {score:w.score,precise:w.precise,start:w.start,target:w.target,gate:w.gate,r:{name:w.r.name,burstWindow:w.r.burstWindow,burstSeconds:w.r.burstSeconds},details:w.details,hasEstimate:w.hasEstimate,useEvents:w.useEvents,skillNameById:w.skillNameById,unscoredHits:w.unscoredHits};}
// Derived recording-group summaries are rebuildable, not profile evidence.
// Preserve full-source then comparison order, including equal-score ties.
function rhOrder(a,b){for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]??-1)-(b[i]??-1);if(d)return d;}return 0;}
function rhGroupKey(identity){return 'session:'+String(identity||'');}
function rhResolveDescriptor(pieces,descriptor){const detail=pieces.find(e=>rhOrder(e.order,descriptor.order)===0);if(!detail||rhShortlistSource(detail)!==rhShortlistSource(descriptor)||detail.start!==descriptor.start||detail.end!==descriptor.end||detail.precise!==descriptor.precise)throw Error('Saved recording changed during analysis');return detail;}
function rhBoundedGroups(entries,comparisons,name,comparisonCache=window.MIDIR_BURST_COMPARISON?.cache){
 const groups=new Map(),get=key=>{if(!groups.has(key))groups.set(key,{key,entries:[],orders:[],comparison:false});return groups.get(key);};
 for(const [i,r] of entries.entries()){if(r.archiveCompact)continue;const t=Number(r.sessionStart)*1000,key=r.sessionStart!=null&&Number.isFinite(t)&&t>0?rhGroupKey(t):'report:'+r.id;const g=get(key);g.entries.push(r);g.orders.push(i);}
 const api=window.MIDIR_BURST_COMPARISON;
 for(const entry of comparisons||[]){if(entry.backupFileOmitted)continue;for(const row of api.windows(comparisonCache?.get(entry.id))){if(String(row.name||'').trim().toLowerCase()!==name||!row.hits?.length)continue;const identity=row.sessionStartMs!=null?String(row.sessionStartMs):row.recordingId||row.sessionId||'';get(rhGroupKey(identity)).comparison=true;}}
 return [...groups.values()];
}
function rhFirstNames(rows){const names=new Map();for(const [id,name] of rows)if(!names.has(id))names.set(id,name);return names;}
function rhDescriptorSummary(e){
 const r=e.r;return {order:e.order,precise:e.precise,start:e.start,end:e.end,targetIds:e.targetIds,gate:e.gate,
  r:{id:r.id,sessionStart:r.sessionStart,burstWindow:r.burstWindow,burstIdentity:r.burstIdentity,burstOffset:r.burstOffset,burstSeconds:r.burstSeconds,recordingDate:r.recordingDate,bundleFileHash:r.bundleFileHash,bundleIdentity:r.bundleIdentity?{payloadHash:r.bundleIdentity.payloadHash}:null,archiveDigest:r.archiveDigest},p:{entityId:e.p.entityId},
  skills:(e.p.skills||[]).map(s=>({skillId:s.skillId,id:s.id,name:s.name,hitCount:s.hitCount,hits:s.hits,criticalHits:s.criticalHits,critCount:s.critCount,nonCriticalDamage:s.nonCriticalDamage,criticalDamage:s.criticalDamage})),
  uses:[...rhFirstNames(rhWindowUses(e).filter(u=>u.skillName).map(u=>[u.skillId,u.skillName]))],legacyIds:e.precise?[]:[...new Set(rhWindowEvents(e,e,false).map(h=>String(h.id)))]};
}
function rhGroupSummary(eligible,pieces){
 const ids=new Set(),groups=rhPreciseGroups(pieces.filter(e=>e.precise),new Set(),ids);
 return {version:1,eligible:eligible.length,pieces:pieces.map(rhDescriptorSummary),preciseGroups:groups.map(g=>({date:g.date,tie:g.tie,order:g.entries.map(e=>e.order).sort(rhOrder)[0],samples:g.samples})),preciseIds:[...ids],craftNames:eligible.map(({r,p,order})=>({order,names:[...new Map([...(p.skills||[]).filter(s=>(s.skillId??s.id)!=null&&s.name).map(s=>[String(s.skillId??s.id),s.name]),...(r.skillUseEvents||[]).filter(u=>u.skillName&&u.skillId!=null).map(u=>[String(u.skillId),u.skillName])])]}))};
}
function rhMergeGroupSummaries(summaries){
 const pieces=summaries.flatMap(({summary,group})=>summary.pieces.map(e=>({...e,group:group.key}))).sort((a,b)=>rhOrder(a.order,b.order));
 const {selected,bossOnly,gate2}=rhSelect(pieces),observed=new Map(),skillNames=new Map(),selectedSkillIds=new Set();
 for(const e of selected)for(const s of e.skills){const id=rhSkillId(s);if(!id)continue;const hits=rhSafe(s.hitCount??s.hits),crits=Math.min(hits,rhSafe(s.criticalHits??s.critCount)),o=rhSampleRow(observed,id);o.n+=hits-crits;o.d+=rhSafe(s.nonCriticalDamage);o.c+=crits;o.cd+=rhSafe(s.criticalDamage);if(s.name)skillNames.set(id,String(s.name));}
 const excludedIds=new Set([...skillNames].filter(([,name])=>/^(redoubled offensive|flare|blast)$/.test(String(name||'').trim().toLowerCase())).map(([id])=>String(id)));
 if(bossOnly){observed.clear();const groups=summaries.flatMap(x=>x.summary.preciseGroups).sort((a,b)=>rhOrder(a.order,b.order)).map(g=>({...g,samples:new Map([...g.samples].filter(([id])=>!excludedIds.has(String(id))))}));rhMergeSamples(observed,rhRecentReference(groups));for(const {summary} of summaries)for(const id of summary.preciseIds)if(!excludedIds.has(String(id)))selectedSkillIds.add(String(id));}
 for(const e of selected){for(const id of e.legacyIds)if(!excludedIds.has(id))selectedSkillIds.add(id);for(const [id,name] of e.uses)if(!skillNames.has(id))skillNames.set(id,name);}
 const craftNames=new Map();for(const row of summaries.flatMap(x=>x.summary.craftNames).sort((a,b)=>rhOrder(a.order,b.order)))for(const [id,name] of row.names)craftNames.set(id,name);
 return {selected,bossOnly,gate2,observed,skillNames,excludedIds,selectedSkillIds,eligibleCount:summaries.reduce((n,x)=>n+x.summary.eligible,0),craftNames};
}
// One recording identity at a time (all overlapping scopes for that identity).
// No permanent per-hit ledger; cache misses, legacy identities and changed
// sources are rebuilt from structured evidence. No mutation of global reports.
async function rhBoundedCompute({entries,comparisons,name,arcana,retention,read,cacheRead,cacheWrite,signature,current,pause,referenceOnly=false,scoreWorker=null}){
 const groups=name?rhBoundedGroups(entries,comparisons,name):[],byKey=new Map(groups.map(g=>[g.key,g])),summaries=[];
 const check=()=>{if(!current())throw Error('Rotation calculation cancelled');};
 const load=async g=>{const records=[];for(const entry of g.entries){check();const r=await read(entry);check();if(!r||r.id!==entry.id||r.sessionStart!==entry.sessionStart||(entry.rhRevision&&r.rhRevision!==entry.rhRevision)||(entry.bundleFileHash&&r.bundleFileHash!==entry.bundleFileHash)||r.archiveCompact||!Array.isArray(r.players)||!Array.isArray(r.targets))throw Error('Saved recording is unavailable or changed');records.push(r);}const eligible=rhEligibleFrom(records,comparisons,name,arcana,true,{reportOrder:g.orders,accept:id=>rhGroupKey(id)===g.key});return {eligible,pieces:rhPieces(eligible,arcana)};};
 for(const g of groups){check();const key=await signature(g);check();let summary=key?await cacheRead(g,key):null;check();if(!summary||summary.version!==1){const loaded=await load(g);summary=rhGroupSummary(loaded.eligible,loaded.pieces);if(key){check();await cacheWrite(g,key,summary);}}summaries.push({group:g,summary});await pause();}
 check();const prepared=rhMergeGroupSummaries(summaries);
 if(referenceOnly)return {eligible:prepared.eligibleCount};
 const readGroup=async key=>{check();const group=byKey.get(key);if(!group)throw Error('Unknown recording group');const loaded=await load(group);check();return loaded.pieces;};
 if(scoreWorker){try{const result=await scoreWorker(prepared,retention,readGroup);check();return {...result,craftNames:prepared.craftNames};}catch(error){check();console.warn('Bounded combat worker unavailable; using bounded local scorer',error);}}
 const gen=rhScorePrepared(prepared,false,retention,true);let next=gen.next(),loaded=null,last=null;
 while(!next.done){check();const descriptor=next.value;if(last!==descriptor.group){loaded=null;last=descriptor.group;loaded=await readGroup(last);}check();next=gen.next(rhResolveDescriptor(loaded,descriptor));await pause();}
 check();return {...next.value,craftNames:prepared.craftNames};
}
// Historical award scoring never uses the interactive shortlist. Group summaries
// retain the exact source order and the globally selected baseline for each Arcana.
// The read callback is supplied by the worker transport or an indexed reader.
function rhValidSharedSummary(value){
 return value?.version===1&&Array.isArray(value.arcs)&&value.arcs.length<=Object.keys(RH_ARCANA).length&&new Set(value.arcs.map(x=>x?.[0])).size===value.arcs.length&&value.arcs.every(x=>{const a=x?.[0],s=x?.[1];return Array.isArray(x)&&x.length===2&&Object.hasOwn(RH_ARCANA,a)&&s?.version===1&&Number.isSafeInteger(s.eligible)&&s.eligible>0&&Array.isArray(s.pieces)&&Array.isArray(s.preciseGroups)&&s.preciseGroups.every(g=>g?.samples instanceof Map)&&Array.isArray(s.preciseIds)&&Array.isArray(s.craftNames);});
}
async function rhBoundedAwards(entries,comparisons,name,read,pause=async()=>{},shared=null){
 if(!name)return [];
 const groups=rhBoundedGroups(entries,comparisons,name),byKey=new Map(groups.map(g=>[g.key,g])),arcs=Object.keys(RH_ARCANA),summaries=new Map(arcs.map(a=>[a,[]]));
 const load=async g=>{const records=[];for(const e of g.entries){const r=await read(e);if(!r||r.id!==e.id)throw Error('Saved recording changed during award calculation');records.push(r);}return records;};
 const pieces=(g,records,arc)=>{const eligible=rhEligibleFrom(records,comparisons,name,arc,true,{reportOrder:g.orders,accept:id=>rhGroupKey(id)===g.key});return {eligible,pieces:rhPieces(eligible,arc)};};
 for(const g of groups){let value=shared?await shared.read(g.key):null;
  if(!rhValidSharedSummary(value)){const records=await load(g),rows=[];for(const arc of arcs){const x=pieces(g,records,arc);if(x.eligible.length)rows.push([arc,rhGroupSummary(x.eligible,x.pieces)]);}value={version:1,arcs:rows};if(shared)await shared.write(g.key,value);}
  for(const [arc,summary] of value.arcs)summaries.get(arc).push({group:g,summary});await pause();}
 const rows=[],original=state.arcana;
 try{for(const arc of arcs){const list=summaries.get(arc);if(!list.length)continue;state.arcana=arc;const prepared=rhMergeGroupSummaries(list),gen=rhScorePrepared(prepared,true,undefined,'awards');let next=gen.next(),loaded=null,last=null;
  while(!next.done){const descriptor=next.value;if(last!==descriptor.group){loaded=null;last=descriptor.group;const g=byKey.get(last);loaded=pieces(g,await load(g),arc).pieces;}next=gen.next(rhResolveDescriptor(loaded,descriptor));await pause();}
  rows.push(next.value);
 }}finally{state.arcana=original;}
 return rows;
}
// Job-local conservative working-set estimate, not a persistent report store.
// Bound record count and estimated cost; oversized records stream as before.
function achReadReuse(limit=8*1024*1024,maxEntries=8){
 const records=new Map();let used=0;
 function estimate(value,budget,depth=0){
  if(depth>32||budget<64)return Infinity;
  let cost=64;if(typeof value==='string')return cost+value.length*2;
  if(value===null||typeof value==='number'||typeof value==='boolean'||value===undefined)return cost;
  if(typeof value!=='object')return Infinity;
  if(Array.isArray(value)){for(let i=0;i<value.length;i++){cost+=estimate(value[i],budget-cost,depth+1);if(cost>budget)return Infinity;}return cost;}
  const proto=Object.getPrototypeOf(value);if(proto!==null&&proto!==Object.prototype)return Infinity;
  for(const key in value){if(!Object.prototype.hasOwnProperty.call(value,key))continue;cost+=32+key.length*2+estimate(value[key],budget-cost-32-key.length*2,depth+1);if(cost>budget)return Infinity;}
  return cost;
 }
 function remove(id){const hit=records.get(id);if(!hit)return;records.delete(id);used-=hit.cost;return hit.record;}
 return {put(record){if(!record||typeof record.id!=='string')return;remove(record.id);const cost=estimate(record,limit);if(!Number.isFinite(cost)||cost>limit)return;while(records.size&&(records.size>=maxEntries||used+cost>limit))remove(records.keys().next().value);if(maxEntries<1)return;records.set(record.id,{record,cost});used+=cost;},
 get(id){const hit=records.get(id);if(!hit)return;records.delete(id);records.set(id,hit);return hit.record;},take:remove,clear(){records.clear();used=0;},stats:()=>({entries:records.size,estimatedBytes:used})};
}
async function achStreamProjection(read,pause=async()=>{},shared=null){
 const reuse=achReadReuse(),source=read;
 read=async entry=>{const hit=reuse.get(entry.id);if(hit)return hit;const record=await source(entry);if(record?.id===entry.id)reuse.put(record);return record;};
 try{
 const drive=async gen=>{let next=gen.next();while(!next.done){next=gen.next(await read(next.value));await pause();}return next.value;};
 const name=String(state.characterName||'').trim().toLowerCase(),rhRows=await rhBoundedAwards(state.reports,state.burstComparisons,name,read,pause,shared),combat=await drive(achCombatSteps(rhRows)),extra=await drive(achExtraSteps()),dates=achImportedDates(combat,extra),rows=[];
 achImportedRewards({...combat,extra},(id,ok)=>{if(ok)rows.push([id,dates.get(id)??null]);});return {rows,facts:state.achievementCombatFacts||{},distinctions:rhRows.flatMap(r=>r.distinctionScores||[])};
 }finally{reuse.clear();}
}

function archiveMedian(values){const a=values.filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b);if(!a.length)return null;const m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2}
function archiveSkillBaseline(r,p,arcana){
 const out={};const bossIds=new Set((r.encounters||[]).flatMap(e=>e.entityIds||[]).map(String));const windows=arcana?rhEncounter({r,p}).filter(w=>rhEncounterArcana(r,p,w).arc===arcana):[];const hits=(r.damageHitEvents||[]).filter(h=>String(h.playerId)===String(p.entityId)&&h.critical===false&&Number(h.damage)>0&&bossIds.has(String(h.targetId))&&(!arcana||windows.some(w=>Number(h.relativeMs)/1000>=w.start&&Number(h.relativeMs)/1000<=w.end)));
 const bySkill={};for(const h of hits)(bySkill[String(h.skillId)]??=[]).push(Number(h.damage));
 const matchingIds=new Set(windows.flatMap(w=>{const out=[];for(const h of r.damageHitEvents||[])if(String(h.playerId)===String(p.entityId)&&Number(h.relativeMs)/1000>=w.start&&Number(h.relativeMs)/1000<=w.end)out.push(String(h.skillId));for(const bucket of p.damageEvents||[])if(Number(bucket.time)>=w.start&&Number(bucket.time)<=w.end)for(const sk of bucket.skills||[])out.push(String(sk.skillId));return out;}));
 for(const sk of p.skills||[]){const id=String(sk.skillId??sk.id??'');if(!id||id==='9999'||arcana&&!matchingIds.has(id))continue;
  const samples=bySkill[id]||[];let median=archiveMedian(samples);
  if(median===null){const non=Math.max(0,Number(sk.hitCount||0)-Number(sk.criticalHits||0));const amount=Number(sk.nonCriticalDamage);if(non>0&&Number.isFinite(amount)&&amount>0)median=amount/non;}
  if(median!==null&&Number.isFinite(median)&&median>0)out[id]={value:median,name:String(sk.name||id)};
 }
 return out;
}
function archiveScore(seq,medians){return (seq?.hits||[]).reduce((sum,h)=>sum+Math.max(0,Number(h.count)||0)*Math.max(0,Number(medians[h.id]?.value)||0),0)}
function archiveOverrideLabel(policy){return policy===3?'':policy===2?'Older Bachram Boost interval rule':policy===1?'Bachram Boost not checked (older result)':'Time Shift and Bachram Boost not checked (older result)';}
function archiveCandidate(w,arc,mode,seconds){
 if(!w?.details?.length)return null;
 const hits=w.details.filter(e=>Number(e.credited)>0).map(e=>({id:String(e.id),name:String(e.name||e.id),time:Math.max(0,Number(e.time)-Number(w.start)),count:Number(e.credited)}));
 return hits.length?{arc,mode,seconds,hits,source:String(w.r?.id||''),title:String(w.r?.title||w.r?.name||''),gate:w.gate||null,...(mode==='repeatable'&&[1,2,3].includes(w.timeShiftPolicy)?{timeShiftPolicy:w.timeShiftPolicy}:{})}:null;
}
function archiveRotationProjection(r,p){
 const summary={medians:{},rotations:[]}; if(p&&typeof rhBuild==='function'){
  const oldReports=state.reports,oldArcana=state.arcana,oldSauce=state.settings?.secretSauce;
  try{state.settings??={};state.settings.secretSauce=true;state.reports=[r];const arcs=Object.keys(RH_ARCANA).filter(arc=>rhEligible(arc,false).some(x=>x.r===r&&x.p.entityId===p.entityId));for(const arc of arcs){state.arcana=arc;const base=archiveSkillBaseline(r,p,arc);const result=rhBuild(false);for(const [id,ref] of result.baseline||[]){if(!base[id]&&Number(ref.value)>0)base[id]={value:Number(ref.value),name:String(ref.name||id),estimated:true}}summary.medians[arc]=base;for(const mode of ['best','repeatable'])for(const seconds of [10,30,60]){const c=archiveCandidate(result[mode]?.[seconds],arc,mode,seconds);if(c)summary.rotations.push(c)}}}
  catch(error){console.warn('Archive highlight extraction skipped',error)}finally{state.reports=oldReports;state.arcana=oldArcana;state.settings.secretSauce=oldSauce;}
 }
 return summary;
}

// Return only fields consumed by the requesting view. No cloned full reports or encounter scratch maps.
function projectWindow(w,kind){if(!w)return w;const out={score:w.score,precise:w.precise};if(kind==='awards')return {...out,start:w.start,targetIds:w.targetIds,r:{id:w.r.id,burstWindow:w.r.burstWindow},details:w.details.map(h=>({time:h.time}))};return {...out,start:w.start,target:w.target,gate:w.gate,r:{name:w.r.name,burstWindow:w.r.burstWindow,burstSeconds:w.r.burstSeconds},details:w.details,hasEstimate:w.hasEstimate,useEvents:w.useEvents,skillNameById:w.skillNameById,unscoredHits:w.unscoredHits};}
function project(row,kind){const {best,repeatable,datedScores,improved,improvedDate,baseline,eligible,encounters,bossOnly,gate2,overrideFiltered,uncertainFiltered,shortlist}=row;const windows=x=>Object.fromEntries(Object.entries(x).map(([d,w])=>[d,projectWindow(w,kind)]));return {best:windows(best),repeatable:windows(repeatable),...(kind==='awards'?{datedScores,improved,improvedDate}:{baseline,eligible,encounters,bossOnly,gate2,overrideFiltered,uncertainFiltered,...(shortlist?{shortlist}:{})})};}
// Feed one eligible record or comparison per acknowledged message, then score the complete pool.
let kind=null,boundedIterator=null,boundedNeed=null,boundedPieces=null,boundedGroup=null,projectionNeed=null,projectionRunning=false;
function projectionRead(entry){if(projectionNeed)throw Error('Concurrent award read');return new Promise((resolve,reject)=>{projectionNeed={id:entry.id,resolve,reject};self.postMessage({protocol:1,release:'0.4.3',needReport:entry.id});});}
function projectionSummary(op,group,value){if(projectionNeed)throw Error('Concurrent award read');return new Promise((resolve,reject)=>{projectionNeed={group,op,resolve,reject};self.postMessage({protocol:1,release:'0.4.3',summaryGroup:group,summaryOp:op,value});});}
function projectionFinish(result,error){state=null;projectionRunning=false;projectionNeed=null;window.MIDIR_BURST_COMPARISON.cache.clear();self.postMessage({protocol:1,release:'0.4.3',...(error?{error:error.message||String(error)}:{result})});}
function boundedAdvance(next){
 while(!next.done){const descriptor=next.value;if(descriptor.group!==boundedGroup||!boundedPieces){boundedPieces=null;boundedGroup=null;boundedNeed=descriptor;self.postMessage({protocol:1,release:'0.4.3',need:descriptor.group});return;}next=boundedIterator.next(rhResolveDescriptor(boundedPieces,descriptor));}
 self.postMessage({protocol:1,release:'0.4.3',result:next.value});boundedIterator=null;boundedNeed=null;boundedPieces=null;boundedGroup=null;state=null;
}
self.onmessage=({data:m})=>{try{
 if(m.protocol!==1||m.release!=='0.4.3')throw Error('Combat worker protocol mismatch');
 const cache=window.MIDIR_BURST_COMPARISON.cache;
 if(m.op==='bounded-start'){if(state||!m.prepared)throw Error('Invalid bounded worker start');state={arcana:m.arcana};kind='bounded';boundedIterator=rhScorePrepared(m.prepared,false,m.retention,true);boundedAdvance(boundedIterator.next());return;}
 else if(m.op==='bounded-group'){if(kind!=='bounded'||!boundedIterator||m.group!==boundedNeed?.group||!Array.isArray(m.pieces))throw Error('Invalid bounded recording group');boundedGroup=m.group;boundedPieces=m.pieces;boundedAdvance(boundedIterator.next(rhResolveDescriptor(boundedPieces,boundedNeed)));return;}
 else if(m.op==='start'){if(state||!['awards','highlights','projection','archive'].includes(m.kind))throw Error('Invalid combat worker start');kind=m.kind;state={...m.state,reports:[]};cache.clear();}
 else if(!state)throw Error('Combat worker not initialized');
 else if(m.op==='projection-record'){if(!projectionRunning||!projectionNeed||m.record?.id!==projectionNeed.id)throw Error('Unexpected award recording');const pending=projectionNeed;projectionNeed=null;pending.resolve(m.record);return;}
 else if(m.op==='projection-summary'){if(!projectionRunning||!projectionNeed||m.group!==projectionNeed.group||m.summaryOp!==projectionNeed.op)throw Error('Unexpected summary response');const pending=projectionNeed;projectionNeed=null;pending.resolve(m.value);return;}
 else if(m.op==='record'){if(kind==='projection')throw Error('Projection must stream on demand');state.reports.push(m.record);}
 else if(m.op==='comparison')cache.set(m.entry[0],m.entry[1]);
 else if(m.op==='run'){
  if(kind==='projection'){if(projectionRunning||!Array.isArray(state.reportIndex))throw Error('Invalid award projection start');state.reports=state.reportIndex;delete state.reportIndex;projectionRunning=true;achStreamProjection(projectionRead,undefined,state.sharedSummaries?{read:group=>projectionSummary('read',group),write:(group,value)=>projectionSummary('write',group,value)}:null).then(result=>projectionFinish(result),error=>projectionFinish(null,error));return;}
  let result;if(kind==='archive'){const record=state.reports[0];result=archiveRotationProjection(record,chosenPlayer(record));}else if(kind==='awards'){result=[];for(const arc of Object.keys(RH_ARCANA)){state.arcana=arc;if(rhEligible(arc).length)result.push(project(rhBuild(true,true),'awards'));}}else result=project(rhBuild(true,false,state.rotationShortlist),'highlights');
  self.postMessage({protocol:1,release:'0.4.3',result});state=null;cache.clear();return;
 }else throw Error('Unsupported combat worker operation');
 self.postMessage({protocol:1,release:'0.4.3',ack:true});
 }catch(e){if(projectionRunning){const pending=projectionNeed;projectionNeed=null;if(pending){pending.reject(e);return;}projectionFinish(null,e);return;}state=null;boundedIterator=null;boundedNeed=null;boundedPieces=null;boundedGroup=null;window.MIDIR_BURST_COMPARISON.cache.clear();self.postMessage({protocol:1,release:'0.4.3',error:e.message||String(e)});}};
