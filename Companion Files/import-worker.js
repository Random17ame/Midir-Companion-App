/* Generated canonical report parser; regenerate with tools/build-import-worker.py. */
'use strict';self.window=self;importScripts('session-import.js');
const safeNum=n=>Number.isFinite(Number(n))?Number(n):null;
function decodeObservationFieldTypes(value){
 if(Array.isArray(value))return value.map(t=>Number(t)||0);
 if(typeof value==='string'&&value&&/^[A-Za-z0-9+/]*={0,2}$/.test(value)){
  try{return Array.from(atob(value),ch=>ch.charCodeAt(0));}catch{return [];}
 }
 return [];
}
function cleanExport(comp,outer,filename){
 if(!comp||comp.format!=='midir-companion'||comp.version!==1)throw Error('Unsupported companion version or format');
 const session=comp.session||{};
 const playerHealthSchemaVersion=comp.playerHealthSchemaVersion===1?1:null;
 const healthTimeline=h=>{
  if(!playerHealthSchemaVersion||!h||typeof h!=='object')return null;
  const hp=(Array.isArray(h.hp)?h.hp:[]).filter(e=>e&&Number.isFinite(e.time)&&(e.source==='disappear'||Number.isFinite(e.currentHp)&&Number.isFinite(e.maxHp)&&e.maxHp>0)).map(e=>({time:e.time,currentHp:e.source==='disappear'?null:e.currentHp,maxHp:e.source==='disappear'?null:e.maxHp,source:String(e.source||''),timePrecision:e.timePrecision}));
  const overshield=(Array.isArray(h.overshield)?h.overshield:[]).filter(e=>e&&Number.isFinite(e.time)&&(e.active===true||e.active===false||e.source==='disappear')).map(e=>({time:e.time,active:e.source==='disappear'?null:e.active,capacity:Number.isFinite(e.capacity)&&e.capacity>=0?e.capacity:null,damageReduction:Number.isFinite(e.damageReduction)?e.damageReduction:null,attackerId:typeof e.attackerId==='string'?e.attackerId:null,source:String(e.source||''),timePrecision:e.timePrecision}));
  return {hp,overshield,hpEvidence:h.hpEvidence,overshieldEvidence:h.overshieldEvidence};
 };
 const players=(comp.players||[]).map(p=>({name:String(p.name||'Unknown'),entityId:String(p.entityId||''),arcana:p.arcana||null,arcanaEvidence:p.arcanaEvidence&&typeof p.arcanaEvidence.status==='string'?{status:p.arcanaEvidence.status,names:Array.isArray(p.arcanaEvidence.names)?p.arcanaEvidence.names.map(String):[]}:null,
  ...(playerHealthSchemaVersion&&p.health?{health:healthTimeline(p.health)}:{}),
  deathTimes:Array.isArray(p.deathTimes)?p.deathTimes.filter(Number.isFinite):null,
  reviveTimes:Array.isArray(p.reviveTimes)?p.reviveTimes.filter(Number.isFinite):[],
  conditions:Array.isArray(p.conditions)?p.conditions:[],
  conditionCoverage:Array.isArray(p.conditions)&&Array.isArray(p.conditionCoverage)?p.conditionCoverage.filter(c=>c?.complete===true&&typeof c.start==='number'&&typeof c.end==='number'&&Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.end>c.start).map(c=>({start:c.start,end:c.end,complete:true})):[],
  skills:Array.isArray(p.skills)?p.skills.map(sk=>{const source=outer?.players?.find(op=>op.name===p.name)?.skills?.find(os=>os.name&&os.name===sk.name);return source?.biggest>0?{...sk,biggest:source.biggest}:sk}):[],
  damageTaken:p.damageTaken!=null&&Number.isFinite(Number(p.damageTaken))?Number(p.damageTaken):null,
  damageEvents:Array.isArray(p.damageEvents)?p.damageEvents:[]}));
 const targets=(comp.targets||[]).map(t=>({entityId:String(t.entityId||''),name:String(t.name||''),raceId:t.raceId,
  firstSeen:t.firstSeen==null?null:safeNum(t.firstSeen),lastSeen:t.lastSeen==null?null:safeNum(t.lastSeen),seenAppear:t.seenAppear===true,
  hp:(t.hp||[]).filter(h=>Number.isFinite(h.time)&&Number.isFinite(h.currentHp)&&Number.isFinite(h.maxHp)&&h.maxHp>0),
  conditions:Array.isArray(t.conditions)?t.conditions:[],zeroHpObserved:t.zeroHpObserved===true,defeatEvidence:t.defeatEvidence||'unverified'}));
 // Incoming hits are optional version-1 Midir evidence, independent of outgoing
 // damage, original HTML, and selected target presentation. Never round IDs.
 const takenSchema=outer?.damageTakenSchemaVersion===1?1:null;
 const takenPlayers=takenSchema&&Array.isArray(outer.damageTakenPlayers)?outer.damageTakenPlayers.filter(x=>x&&typeof x.id==='string'&&x.id).map(x=>({id:x.id,name:String(x.name||'')})):[];
 const recipientIds=new Set(takenPlayers.map(x=>x.id));
 const takenRaw=takenSchema&&Array.isArray(outer.damageTakenEvents)?outer.damageTakenEvents:[];
 const takenEvents=takenRaw.filter(e=>e&&typeof e.playerId==='string'&&recipientIds.has(e.playerId)&&typeof e.attackerId==='string'&&Number.isFinite(e.relativeMs)&&Number.isFinite(e.damage)&&Number.isFinite(e.manaDamage)&&e.damage>=0&&e.manaDamage>=0&&['millisecond','second'].includes(e.timestampPrecision)).map(e=>({
  playerId:e.playerId,attackerId:e.attackerId,attackerName:String(e.attackerName||''),skillId:String(e.skillId??0),skillName:String(e.skillName||''),eventIndex:Number.isSafeInteger(e.eventIndex)?e.eventIndex:null,atMs:Number.isFinite(e.atMs)?e.atMs:null,relativeMs:e.relativeMs,timestampPrecision:e.timestampPrecision,damage:e.damage,manaDamage:e.manaDamage,critical:e.critical===true,delayed:e.delayed===true,...(e.petRaceId!=null?{petRaceId:e.petRaceId,petName:String(e.petName||'')}:{})}));
 const takenEvidence=takenSchema&&outer.damageTakenEvidence==='recorded'&&Array.isArray(outer.damageTakenEvents)&&Array.isArray(outer.damageTakenPlayers)&&takenEvents.length===takenRaw.length?'recorded':'unavailable';
 // Midir 64.o: exact owned-entity identities are session-local. Do not
 // coerce protocol IDs to numbers; the owner is distinct from the source.
 const ownedSchema=comp.ownedEntitiesSchemaVersion===1?1:null;
 const ownedId=v=>typeof v==='string'&&v!==''&&v!=='0'?v:null;
 const ownedEntities=ownedSchema&&Array.isArray(comp.ownedEntities)?comp.ownedEntities.filter(e=>e&&ownedId(e.entityId)).map(e=>({
  entityId:e.entityId,name:String(e.name||''),raceId:Number.isSafeInteger(e.raceId)?e.raceId:null,raceName:String(e.raceName||''),
  ownerId:ownedId(e.ownerId),ownerName:String(e.ownerName||''),secondaryOwnerId:ownedId(e.secondaryOwnerId),secondaryOwnerName:String(e.secondaryOwnerName||''),
  entityType:Number.isSafeInteger(e.entityType)?e.entityType:null,ownershipAmbiguous:e.ownershipAmbiguous!==false,
  firstObservedAt:Number.isFinite(e.firstObservedAt)?e.firstObservedAt:null,lastObservedAt:Number.isFinite(e.lastObservedAt)?e.lastObservedAt:null,evidence:String(e.evidence||'')
 })):[];
 const ownedEntityEvidence=ownedSchema&&typeof comp.ownedEntityEvidence==='string'?comp.ownedEntityEvidence:null;
 const reportPlayers=(Array.isArray(outer?.players)?outer.players:[]).map(p=>({name:p.name,color:p.color,damage:p.damage,dps:p.dps,deaths:p.deaths,skills:p.skills||[]}));
 return {name:filename,version:1,playerHealthSchemaVersion,provenance:'companion-v1',playerScope:typeof session.scope==='string'&&session.scope?session.scope:null,targetScope:session.targetScope||'all-targets',
  targetEntityIds:session.targetEntityIds||[],title:session.title||filename,encounter:(targets.some(t=>Number(t.raceId)===7600)&&targets.some(t=>Number(t.raceId)===7602)?'Multiple encounters · Bri Leith Gates 1 & 2':outer?.encounter==='Human'&&targets.some(t=>Number(t.raceId)===7603)?'Bri Leith · Gate 3 — Midir the Beloved':outer?.encounter)||session.title||filename,
  duration:Number(session.durationSeconds)||0,sessionStart:session.startUnixSeconds??null,players,targets,
  ownedEntitiesSchemaVersion:ownedSchema,ownedEntityEvidence,ownedEntities,
  damageTakenSchemaVersion:takenSchema,damageTakenEvidence:takenEvidence,damageTakenPlayers:takenPlayers,damageTakenEvents:takenEvents,
  logicalEncounters:Array.isArray(comp.logicalEncounters)?comp.logicalEncounters:[],
  encounters:(Array.isArray(outer?.encounters)?outer.encounters:Array.isArray(comp.encounters)?comp.encounters:[]).map(e=>({id:String(e.id||''),label:String(e.label||''),entityIds:(e.entityIds||[]).map(String),start:Number(e.start),end:Number(e.end),completion:e.completion||'unverified',phases:e.phases||[]})).filter(e=>Number.isFinite(e.start)&&Number.isFinite(e.end)&&e.end>e.start),
  skillUseEvents:(Array.isArray(outer?.skillUseEvents)?outer.skillUseEvents:[]).filter(e=>Number.isFinite(Number(e.relativeMs))&&e.playerId!=null&&e.skillId!=null).map(e=>({playerId:String(e.playerId),playerName:String(e.playerName||''),skillId:String(e.skillId),skillName:String(e.skillName||''),atMs:Number.isFinite(Number(e.atMs))?Number(e.atMs):null,relativeMs:Number(e.relativeMs),targetId:e.targetId==null?null:String(e.targetId)})),
  damageHitEvents:(Array.isArray(outer?.damageHitEvents)?outer.damageHitEvents:[]).filter(e=>Number.isFinite(Number(e.relativeMs))&&Number(e.damage)>0&&e.playerId!=null&&e.skillId!=null).map(e=>({playerId:String(e.playerId),skillId:String(e.skillId),targetId:e.targetId==null?null:String(e.targetId),atMs:Number.isFinite(Number(e.atMs))?Number(e.atMs):null,relativeMs:Number(e.relativeMs),damage:Number(e.damage),critical:e.critical===true,delayed:e.delayed===true,...(e.petRaceId!=null?{petRaceId:e.petRaceId,petName:String(e.petName||'')}:{}) ,...(ownedId(e.petEntityId)?{petEntityId:e.petEntityId}:{}),...(ownedId(e.petOwnerId)?{petOwnerId:e.petOwnerId}:{}),...(typeof e.petEntityName==='string'?{petEntityName:e.petEntityName}:{})})),
  // Midir 45: preserve typed, source/recipient-distinguished evidence as supplied.
  // Numeric protocol fields intentionally remain strings (some are uint64 IDs).
  skillObservations:(outer?.skillObservationSchemaVersion===1&&Array.isArray(outer.skillObservations)?outer.skillObservations:[])
   .filter(e=>e&&e.playerId!=null&&Number.isFinite(Number(e.relativeMs))&&[31014,31030,37011,37013].includes(Number(e.opcode)))
   .map(e=>({playerId:String(e.playerId),playerName:e.playerName==null?'':String(e.playerName),
    atMs:Number.isFinite(Number(e.atMs))?Number(e.atMs):null,relativeMs:Number(e.relativeMs),opcode:Number(e.opcode),
    skillId:String(e.skillId??0),skillName:e.skillName==null?null:String(e.skillName),candidateSkillId:String(e.candidateSkillId??0),
    subtype:Number(e.subtype)||0,actionType:Number(e.actionType)||0,actorVerified:e.actorVerified===true,
    fields:Array.isArray(e.fields)?e.fields.map(f=>String(f??'')):[],
    fieldTypes:decodeObservationFieldTypes(e.fieldTypes)})),
  skillObservationSchemaVersion:outer?.skillObservationSchemaVersion===1?1:null,
  unsupportedSkillObservationSchemaVersion:outer?.skillObservationSchemaVersion!=null&&outer.skillObservationSchemaVersion!==1?outer.skillObservationSchemaVersion:null,
  skillUseEvidence:typeof outer?.skillUseEvidence==='string'?outer.skillUseEvidence:null,
  sourceProvenance:{filename,reportTitle:String(outer?.title||session.title||''),hasCanonicalEncounters:Array.isArray(outer?.encounters),hasPreciseHits:outer?.damageHitSchemaVersion===1},
  reviveEvents:(Array.isArray(outer?.reviveEvents)?outer.reviveEvents:[]).filter(e=>Number.isFinite(Number(e.relativeTime))&&e.playerId!=null).map(e=>({playerId:String(e.playerId),playerName:String(e.playerName||''),at:Number.isFinite(Number(e.at))?Number(e.at):null,relativeTime:Number(e.relativeTime)})),
  skillUseSchemaVersion:outer?.skillUseSchemaVersion===1?1:null,damageHitSchemaVersion:outer?.damageHitSchemaVersion===1?1:null,encounterSchemaVersion:outer?.encounterSchemaVersion===1?1:null,
  evidenceVersion:outer?.skillObservationSchemaVersion===1?'midir-45-skill-observation-v1':outer?.skillUseSchemaVersion===1?'midir-45-observed-use':'companion-v1',
  boss:outer?.boss||null,reportPlayers}
}
function parseReport(source,filename){let root;if(/\.html?$/i.test(filename)){
 // Read only the JSON script from the HTML source. DOMParser duplicates huge HTML
 // documents and dramatically increases peak memory for extended multi-gate reports.
 const match=/<script\b[^>]*\bid=["']data["'][^>]*>/i.exec(source);
 if(!match)throw Error('No structured #data payload in this HTML report.');
 const from=match.index+match[0].length,to=source.indexOf('</script>',from);
 if(to<0)throw Error('Report JSON script is not closed.');
 root=JSON.parse(source.slice(from,to));
 }else root=JSON.parse(source);if(root.format==='midir-companion')return cleanExport(root,null,filename);if(root.companion)return cleanExport(root.companion,root,filename);if(!Array.isArray(root.players))throw Error('Unrecognized Midir report format');return{name:filename,version:null,provenance:'legacy-report',title:root.title||filename,encounter:root.encounter||'Unknown',duration:Number(root.duration)||0,sessionStart:null,boss:root.boss||null,players:root.players.map(p=>({name:p.name,entityId:'',arcana:null,deathTimes:null,skills:p.skills||[],damageEvents:p.hits||[]})),targets:[],logicalEncounters:[],reportPlayers:root.players||[]}}
// Worker protocol
self.onmessage=({data:m})=>{
 if(m?.release!=='0.4.1a'||m.protocol!==1){self.postMessage({protocol:1,release:'0.4.1a',error:'Import worker protocol mismatch'});return;}
 try{const record=/\.ndjson$/i.test(m.filename)?cleanExport(window.MIDIR_SESSION_IMPORT.convert(m.source,m.filename).comp,null,m.filename):parseReport(m.source,m.filename);self.postMessage({protocol:1,release:'0.4.1a',record});}
 catch(e){self.postMessage({protocol:1,release:'0.4.1a',invalid:true,error:e.message||String(e)});}
};
