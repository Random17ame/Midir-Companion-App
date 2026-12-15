(()=>{'use strict';
const D=window.MIDIR_DATA,$=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=n=>Number(n||0).toLocaleString(),safeNum=n=>Number.isFinite(Number(n))?Number(n):null;
let contentView='menu';
const perfBoot=performance.now();let perfFirstRender=null,perfHydrated=null;
const storeKey='midir-companion-01';let state,profileLoadError=null,profileSaveError=null;try{state=JSON.parse(localStorage.getItem(storeKey)||'{}')}catch(e){profileLoadError=e;state={}};state={arcana:'as',page:'vault',reports:[],drillHistory:[],academyHistory:[],marks:[],settings:{ddStage:0,ddMinutes:2,ddInterval:20,asDuration:60},asSkillSettings:{},asSequence:'3 1 2 1 4 1 3 4 5',...state};if(!Array.isArray(state.reports))state.reports=[];if(!Array.isArray(state.metricMilestones))state.metricMilestones=[];if(!Array.isArray(state.academySetAside))state.academySetAside=[];if(!state.archiveLedger||typeof state.archiveLedger!=='object')state.archiveLedger={version:1,awards:{},skillMedians:{},winners:{},sources:{}};state.page=state.settings?.lightweightStartup===true?'settings':'vault';if(typeof state.characterName!=='string')state.characterName='';const runtime={timers:[],drill:null,as:null,scenario:0,answer:null,academy:0,academyChoice:null,academyReveal:false,position:0,attack:'cone',facing:0,reportSelection:0};
function save(){profileSaveError=null;if(profileLoadError){profileSaveError=profileLoadError;message('Saved profile could not be read. Reload Companion before saving.');return false}if(reportStorageBlocked){message('Report storage needs recovery; profile saves are paused to protect existing reports.');return false}try{const payload=reportDbReady?{...state,reports:state.reports.map(reportIndexEntry),reportStorage:'indexeddb-v2'}:state;localStorage.setItem(storeKey,JSON.stringify(payload));window.MIDIR_ACHIEVEMENT_DELIVERY?.progress();window.MIDIR_DISTINCTIONS?.saved();return true}catch(e){profileSaveError=e;message('Storage is full or unavailable. Export a backup of your profile.');return false}}function message(s){let el=$('notice');if(el){el.textContent=s;el.hidden=false;}else console.info(s)}function later(fn,ms){const t=setTimeout(fn,ms);runtime.timers.push(t);return t}function interval(fn,ms){const t=setInterval(fn,ms);runtime.timers.push(t);return t}function stopTimers(){runtime.timers.forEach(t=>{clearTimeout(t);clearInterval(t)});runtime.timers=[];runtime.as=null}
function pane(title,body,extra=''){return `<section class="card ${extra}"><h2>${title}</h2>${body}</section>`}function buttons(arr){return '<div class="button-row">'+arr.map(([label,fn,cls=''])=>`<button class="${cls}" data-act="${fn}">${label}</button>`).join('')+'</div>'}function notice(){return '<div class="notice" id="notice" hidden></div>'}function page(name){if(name==='content')contentView='menu';if(name==='encounter')name='vault';if(name!==state.page)finishInteractivePractice();stopTimers();state.page=name;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===name));render()}
function render(){const p=state.page;const views={home,imports,rotation,content:contentSimulation,debuff,encounter,records,vault,settings:settingsPage};$('app').innerHTML=(views[p]||home)()+notice();bind();window.MIDIR_THETA?.mount?.();window.MIDIR_I18N?.apply(document);}
function contentSimulation(){window.MIDIR_CONTENT_MOVEMENT?.setArcana(state.arcana);const tr=x=>esc(window.MIDIR_I18N?.t(x)||x);if(contentView==='pizza'&&window.MIDIR_PIZZA_UI){window.MIDIR_VERTRAG.setArcana(state.arcana);return '<div class="rotation-back"><button data-act="page:content">← '+tr('Content Simulation')+'</button></div>'+window.MIDIR_PIZZA_UI.view();}if(contentView==='ddr'&&window.MIDIR_DDR_UI){return '<div class="rotation-back"><button data-act="page:content">← '+tr('Content Simulation')+'</button></div>'+window.MIDIR_DDR_UI.view();}if(contentView==='rush'&&window.MIDIR_RUSH_UI){return '<div class="rotation-back"><button data-act="page:content">← '+tr('Content Simulation')+'</button></div>'+window.MIDIR_RUSH_UI.view();}if(contentView==='vertrag'&&window.MIDIR_VERTRAG){window.MIDIR_VERTRAG.setArcana(state.arcana);return '<div class="rotation-back"><button data-act="page:content">← '+tr('Content Simulation')+'</button></div>'+window.MIDIR_VERTRAG.view();}return `<h2>${tr('Content Simulation')}</h2><p class="hint">${tr('Practice encounter mechanics independently of your Arcana.')}</p><div class="grid"><section class="card"><h3>Brí Leith</h3><h4>${tr('Gate 1 · Vertrag Giant Survival')}</h4><p>${tr('Survive giant stomps and manage Vertrag’s attacks.')}</p><button class="primary" data-act="content:vertrag">${tr('Open Vertrag practice')}</button><h4>${tr('Gate 1 · Pizza pattern and aggro catch')}</h4><button class="primary" data-act="content:pizza">${tr('Open Pizza practice')}</button><h4>${tr('Gate 2 · Storm Rush')}</h4><button class="primary" data-act="content:rush">${tr('Open Rush practice')}</button><h4>${tr('Gate 2 · 50% Horse DDR')}</h4><button class="primary" data-act="content:ddr">${tr('Open Horse DDR practice')}</button><p class="hint">${tr('Planned drills (not yet available)')}</p><p>${tr('Gate 3 · Anchor Rush timing, lasers and dangerous circles')}</p></section></div>`;}
function home(){return `<h2>Your practice space</h2><p class="muted">Train away from the encounter, then bring the decisions back into the game. You decide whether a drill was good enough.</p><div class="grid">${[['Arcana Simulators','DD Subject Theta rhythm or AS keyboard fluency','rotation'],['Debuff Academy','Guided rotation, effect library, flashcards, and missing-debuff drills','debuff'],['Personal Records','Progress notes and verified-only collectibles','records'],['Midir Reports',state.reports.length+' imported report(s)','imports']].map(c=>`<section class="card"><h3>${c[0]}</h3><p class="muted">${c[1]}</p>${buttons([['Open','page:'+c[2],'primary']])}</section>`).join('')}</div>${pane('Ground rules','<p>These tools offer snapshot builder, not a performance verdict. Hit events are not automatically cast counts; unobserved deaths, mechanics, casts, and debuffs remain unknown. Find your rhythm and build confidence.</p>')}`}
function imports(){let rs=state.reports;return `<h2>Imported Midir reports</h2><p class="muted">Read Midir-45 standalone HTML (also accepts earlier structured Midir reports) (embedded <code>script#data</code>). Legacy HTML reports remain useful for damage and HP but cannot verify deaths or collectibles. Files stay in this browser.</p><div class="card drop" id="drop"><h3>Drop Midir export files here</h3><p>.json or offline .html · select multiple</p>${buttons([['Choose files','pick','primary'],['Backup','backup']])}</div><div class="grid">${rs.map((r,i)=>`<div class="card"><div class="row between"><h3>${esc(r.name)}</h3><span class="pill">${r.version?'v'+r.version:'legacy'}</span></div><p>${esc(r.encounter)} · ${fmt(r.duration)}s</p><p class="hint">${r.players.length} player(s) · ${r.targets.length} target(s) · ${r.provenance==='companion-v1'?'Structured companion':'Report-only, limited evidence'}</p>${buttons([['Inspect','inspect:'+i],['Remove','remove:'+i,'danger']])}</div>`).join('')||'<div class="card"><p>No reports yet. Training modules work without imports.</p></div>'}</div><div id="report-detail"></div>`}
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
 const players=(comp.players||[]).map(p=>({name:String(p.name||'Unknown'),entityId:String(p.entityId||''),arcana:p.arcana||null,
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
 const reportPlayers=(Array.isArray(outer?.players)?outer.players:[]).map(p=>({name:p.name,color:p.color,damage:p.damage,dps:p.dps,deaths:p.deaths,skills:p.skills||[]}));
 return {name:filename,version:1,provenance:'companion-v1',playerScope:typeof session.scope==='string'&&session.scope?session.scope:null,targetScope:session.targetScope||'all-targets',
  targetEntityIds:session.targetEntityIds||[],title:session.title||filename,encounter:(targets.some(t=>Number(t.raceId)===7600)&&targets.some(t=>Number(t.raceId)===7602)?'Multiple encounters · Bri Leith Gates 1 & 2':outer?.encounter==='Human'&&targets.some(t=>Number(t.raceId)===7603)?'Bri Leith · Gate 3 — Midir the Beloved':outer?.encounter)||session.title||filename,
  duration:Number(session.durationSeconds)||0,sessionStart:session.startUnixSeconds??null,players,targets,
  logicalEncounters:Array.isArray(comp.logicalEncounters)?comp.logicalEncounters:[],
  encounters:(Array.isArray(outer?.encounters)?outer.encounters:Array.isArray(comp.encounters)?comp.encounters:[]).map(e=>({id:String(e.id||''),label:String(e.label||''),entityIds:(e.entityIds||[]).map(String),start:Number(e.start),end:Number(e.end),completion:e.completion||'unverified',phases:e.phases||[]})).filter(e=>Number.isFinite(e.start)&&Number.isFinite(e.end)&&e.end>e.start),
  skillUseEvents:(Array.isArray(outer?.skillUseEvents)?outer.skillUseEvents:[]).filter(e=>Number.isFinite(Number(e.relativeMs))&&e.playerId!=null&&e.skillId!=null).map(e=>({playerId:String(e.playerId),playerName:String(e.playerName||''),skillId:String(e.skillId),skillName:String(e.skillName||''),atMs:Number.isFinite(Number(e.atMs))?Number(e.atMs):null,relativeMs:Number(e.relativeMs),targetId:e.targetId==null?null:String(e.targetId)})),
  damageHitEvents:(Array.isArray(outer?.damageHitEvents)?outer.damageHitEvents:[]).filter(e=>Number.isFinite(Number(e.relativeMs))&&Number(e.damage)>0&&e.playerId!=null&&e.skillId!=null).map(e=>({playerId:String(e.playerId),skillId:String(e.skillId),targetId:e.targetId==null?null:String(e.targetId),atMs:Number.isFinite(Number(e.atMs))?Number(e.atMs):null,relativeMs:Number(e.relativeMs),damage:Number(e.damage),critical:e.critical===true,delayed:e.delayed===true})),
  // Midir 45: preserve typed, source/recipient-distinguished evidence as supplied.
  // Numeric protocol fields intentionally remain strings (some are uint64 IDs).
  skillObservations:(outer?.skillObservationSchemaVersion===1&&Array.isArray(outer.skillObservations)?outer.skillObservations:[])
   .filter(e=>e&&e.playerId!=null&&Number.isFinite(Number(e.relativeMs))&&[31014,37011,37013].includes(Number(e.opcode)))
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
async function filesSelected(files){let ok=0,fail=[];for(const f of files){if(f.size>90*1024*1024){fail.push(f.name+': file too large for browser memory safety');continue}try{let r=parseReport(await f.text(),f.name);const fingerprint=JSON.stringify([r.sessionStart,r.title,r.duration,r.players.map(p=>[p.entityId,p.name,p.skills.length]),r.targets.map(t=>t.entityId)]);
   r.archiveDigest=await archiveParsedFingerprint(r);r.archiveFileDigest=await archiveFileFingerprint(content);r.id='r'+hash(fingerprint);if(state.reports.some(p=>p.id===r.id)){fail.push(f.name+': appears already imported');continue}state.reports.push(r);ok++}catch(e){fail.push(f.name+': '+e.message)}}save();render();message(`${ok} imported. ${fail.length?fail.join(' · '):''}`)}function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(16)}// Skill evidence inspector: player entity IDs and canonical attempt windows are
// independent selectors. Typed recipient effects NEVER become player cast counts.
let skillInspectReportId='',skillInspectPlayerId='',skillInspectAttempt='session';
function inspectReport(i){
 const r=state.reports[i];if(!r)return;
 if(typeof reportDetailsDeferred!=='undefined'&&reportDetailsDeferred){skillInspectReportId=r.id;const host=$('report-detail'),owner=state; if(!host)return;host.innerHTML=localLoadingMarkup('Loading saved data…');void readIndexedDetail(r).then(detail=>{if(state!==owner||state.reports[i]!==r||skillInspectReportId!==r.id||!host.isConnected||state.page!=='vault')return;const selection={player:'',attempt:'session'},draw=()=>{if(host.isConnected)renderReportInspection(detail,host,selection,next=>{Object.assign(selection,next);draw();});};draw();}).catch(e=>{if(host.isConnected&&skillInspectReportId===r.id)host.textContent=window.MIDIR_I18N?.t('Saved data could not be opened. Reload Companion to retry.')||'Saved data could not be opened. Reload Companion to retry.';});return;}
 if(skillInspectReportId!==r.id){skillInspectReportId=r.id;skillInspectPlayerId='';skillInspectAttempt='session';}
 return renderReportInspection(r,$('report-detail'),{player:skillInspectPlayerId,attempt:skillInspectAttempt},selection=>{skillInspectPlayerId=selection.player;skillInspectAttempt=selection.attempt;inspectReport(i)});
}
function renderReportInspection(r,host,selection,onChange){
 if(!host)return;
 let target=null,maxHp=-1;for(const t of r.targets){if(!t.hp?.length)continue;const hp=t.hp.reduce((n,h)=>Math.max(n,Number(h.maxHp)||0),0);if(hp>maxHp){target=t;maxHp=hp;}}
 const players=r.players.filter(p=>p.entityId);const player=players.find(p=>p.entityId===selection.player)||players[0];
 const attempts=Array.isArray(r.encounters)?r.encounters:[];
 const attemptIndex=selection.attempt==='session'?-1:Number(selection.attempt);
 const attempt=Number.isInteger(attemptIndex)&&attemptIndex>=0?attempts[attemptIndex]:null;
  const scopeOptions='<option value="session">Entire session</option>'+attempts.map((a,i)=>`<option value="${i}" ${attempt===a?'selected':''}>${esc(a.label||'Encounter '+(i+1))} · ${a.completion==='observed-zero-hp'?'Cleared':'Attempted'}</option>`).join('');
 const personOptions=players.map(p=>`<option value="${esc(p.entityId)}" ${p===player?'selected':''}>${esc(p.name)}</option>`).join('');
 const names=new Map();for(const sk of player?.skills||[]){const id=String(sk.skillId??sk.id??'');if(id&&sk.name)names.set(id,sk.name)};
 for(const use of r.skillUseEvents||[])if(use.playerId===player?.entityId&&use.skillName)names.set(use.skillId,use.skillName);
 for(const row of r.skillObservations||[])if(row.playerId===player?.entityId&&row.skillName){const id=String(row.skillId||row.candidateSkillId||'');if(id&&id!=='0')names.set(id,row.skillName)}
 const recognized=window.MIDIR_SKILL_USES?.summary(r,player?.entityId||'',attempt?{start:attempt.start,end:attempt.end}:{})||{uses:[],skills:[]};
 const rowHtml=x=>`<tr><td>${esc(names.get(x.skillId)||x.name)}</td><td>${fmt(x.count)}</td><td>${fmt(x.hits)}</td><td>${fmt(Math.round(x.damage))}</td><td>${fmt(x.cooldown)}s</td><td>${fmt(x.maxHits)}</td></tr>`;
 const eventRows=recognized.uses.slice(0,300).map(u=>`<div class="rh-hit"><span class="rh-time">${(u.relativeMs/1000).toFixed(3)}s</span><span>${esc(names.get(u.skillId)||u.skillName)}</span><span>${fmt(u.hitCount)} hit${u.hitCount===1?'':'s'} · ${fmt(Math.round(u.damage))} damage</span></div>`).join('');
 const stats=`<p class="hint">${fmt(r.skillObservations?.length||0)} skill observations · ${fmt(r.damageHitEvents?.length||0)} damage hits · ${attempts.length} encounters</p>`;
 const inspect=`<h3>Skill Uses · ${fmt(recognized.uses.length)}</h3><p class="hint">Skill-specific rules combine action patterns, effects and damage. Unconfigured skills use 0s cooldown and 1 hit per use. Use counts are adjustable as further captures establish each skill's behavior.</p>`+
  `<div class="row"><label>Player <select id="skill-evidence-player">${personOptions}</select></label><label>Attempt / scope <select id="skill-evidence-attempt">${scopeOptions}</select></label></div>`+
  `<div class="scroll"><table><thead><tr><th>Skill</th><th>Uses</th><th>Hits</th><th>Damage</th><th>Cooldown</th><th>Hits/use</th></tr></thead><tbody>${recognized.skills.slice(0,150).map(rowHtml).join('')||'<tr><td colspan="6">No skill activity identified in this selection.</td></tr>'}</tbody></table></div>`+
  `<details><summary>Skill Uses Timeline · ${fmt(recognized.uses.length)}</summary><div class="rh-sequence">${eventRows||'<p>No skill uses found.</p>'}</div>${recognized.uses.length>300?'<p class="hint">Showing the first 300 uses.</p>':''}</details>`;
 const html=pane('Report inspection: '+esc(r.name),`<p>${esc(r.encounter)} · ${r.duration}s</p>${stats}<p class="hint">Skill timelines and encounter windows use session-relative timestamps; HTML chart control labels do not determine imports.</p><div class="scroll"><table><tr><th>Player</th><th>Damage skills</th><th>Recorded deaths</th></tr>${r.players.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.skills.length}</td><td>${p.deathTimes===null?'unknown':p.deathTimes.length}</td></tr>`).join('')}</table></div><h3>Boss HP samples</h3><p>${target?esc(target.name)+' · '+target.hp.length+' samples · observed zero: '+(target.zeroHpObserved?'yes':'no'):(r.boss?.hp?.length||0)+' legacy percentage samples'}</p>${player?inspect:'<p class="hint">Structured player IDs unavailable; this report supports legacy damage viewing only.</p>'}`);
 host.innerHTML=html;
 host.querySelector('#skill-evidence-player')?.addEventListener('change',e=>onChange({...selection,player:e.target.value}));
 host.querySelector('#skill-evidence-attempt')?.addEventListener('change',e=>onChange({...selection,attempt:e.target.value}));
 host.scrollIntoView({block:'nearest'});
}
function rotation(){if(state.arcana==='future')return pane('Future Arcana modules','<p>More adventures coming soon.</p>');return state.arcana==='dd'?dd():as()}
function dd(){return window.MIDIR_THETA?.view?.()||'<p>Containment module is unavailable.</p>'}

function as(){const a=D.arcana.as,skills=a.skills,settings=state.asSkillSettings;return `<h2>Alchemic Sharpshooter · Arcana Simulators</h2><p class="muted">Decisiveness and fluent execution. Configure your actual keybinds, practice a sequence, then experiment with positioning.</p><div class="cols"><div>${pane('Keyboard practice',`<p>Click <strong>Begin</strong>, then use your keyboard. Cooldown and action-lock timers are simulated, not measured gameplay latency.</p><div class="skillbar" id="as-skillbar">${skills.map(s=>skillTile(s,settings)).join('')}</div><label>Practice sequence (keys, separated by spaces or commas)<input style="width:100%" id="as-sequence" value="${esc(state.asSequence)}"></label><div class="row"><label>Session length (seconds)<input type="number" id="as-duration" min="15" max="600" value="${state.settings.asDuration}"></label></div>${buttons([['Begin keyboard practice','as-start','primary'],['Finish and reflect','as-stop']])}<p class="hint">Only keyboard events while this page is focused. A key press inside an input is ignored. This is snapshot builder, not an exact combat simulator.</p><div id="as-live"><div class="log" id="as-log">Ready to begin.</div></div>`)}${pane('Build a rotation',`<p>Skill interactions and cooldowns use documented baselines. Configure the simulated inputs below.</p><div class="scroll"><table><tr><th>Skill</th><th>Key</th><th>CD (s)</th><th>Action time (s)</th></tr>${skills.map(s=>{const c=settings[s.id]||{};return `<tr><td>${esc(s.name)}</td><td><input aria-label="${esc(s.name)} key" data-sk="${s.id}" data-field="key" maxlength="10" value="${esc(c.key??s.key)}" style="width:65px"></td><td><input type="number" data-sk="${s.id}" data-field="cd" value="${c.cd??s.cd}" min="0" step=".1" style="width:75px"></td><td><input type="number" data-sk="${s.id}" data-field="lock" value="${c.lock??s.lock}" min="0" step=".1" style="width:75px"></td></tr>`}).join('')}</table></div>${buttons([['Save practice settings','as-config'],['Load Magnum → Urgent → Volley','as-pattern:0'],['Load Fire/Water cycle','as-pattern:1']])}`)}</div><div>${pane('Skill knowledge',skills.map(s=>`<div class="lesson">${window.MIDIR_ICONS?.skills?.[s.id]?`<img class="midir-inline-icon" src="${esc(window.MIDIR_ICONS.skills[s.id])}" alt="">`:``}<strong>${esc(s.name)}</strong> · ${s.cd}s base CD<p class="hint">${esc(s.note)}</p></div>`).join(''))}${positionLab()}${pane('Rotational experiment',`<p>Use the patterns you practice in-game, then compare the resulting imported skill damage. More button presses are only useful if projected effective damage also improves.</p><p class="hint">This version does not infer casts from multi-hit damage events or assume a critical multiplier. Session comparison is limited to directly reported hit and damage statistics.</p>`)}</div></div>`}
function positionLab(){const pos=[[40,150],[100,185],[180,185]],p=pos[runtime.position]||pos[0],enemies=[[145,65],[198,87],[230,55],[268,104],[218,150],[305,146]],attack=runtime.attack;const dx=attack==='line'?260:240;let shape=attack==='line'?`<rect x="${p[0]}" y="${p[1]-22}" width="${Math.min(320-p[0],dx)}" height="44" fill="#2fbab0" fill-opacity=".20" stroke="#6be5d9"/>`:`<path d="M${p[0]} ${p[1]} L${p[0]+200} ${p[1]-125} L${p[0]+200} ${p[1]+125} Z" fill="#2fbab0" fill-opacity=".20" stroke="#6be5d9"/>`;let hit=enemies.filter(e=>{const x=e[0]-p[0],y=e[1]-p[1];return attack==='line'?x>=0&&x<260&&Math.abs(y)<22:x>=0&&x<240&&Math.abs(y)<x*.625}).length;return pane('Positioning Lab · Where do you want to be?',`<p>Switch positions and visualize a simplified line or cone attack. These are illustrative, not calibrated Mabinogi hitboxes.</p><svg class="scenario-svg" viewBox="0 0 340 220" role="img" aria-label="Six enemies and your selected attack coverage">${shape}${enemies.map(e=>`<circle cx="${e[0]}" cy="${e[1]}" r="10" fill="#b64b65" stroke="#f5b6c4"/>`).join('')}<circle cx="${p[0]}" cy="${p[1]}" r="12" fill="#2864cc" stroke="#e6ecfb"/><text x="${p[0]}" y="${p[1]+27}" text-anchor="middle" fill="#fff" font-size="11">You</text></svg><div class="button-row">${['Left approach','Center flank','Lower flank'].map((label,i)=>`<button class="${runtime.position===i?'primary':''}" data-act="pos:${i}">${label}</button>`).join('')}</div><div class="button-row"><button class="${attack==='cone'?'primary':''}" data-act="shape:cone">Cone</button><button class="${attack==='line'?'primary':''}" data-act="shape:line">Line</button></div><p><strong>Illustrative coverage: ${hit} / 6 targets.</strong></p><p>What do you do next—attack immediately or spend time improving coverage? Your choice depends on cooldowns and the encounter, not a single correct answer.</p>${buttons([['Commit: attack now','position-commit:attack'],['Commit: reposition first','position-commit:move']])}<p id="position-feedback" class="hint">Choose deliberately, then reflect.</p>`)}
function skillTile(s,settings){const c=settings[s.id]||{};return `<div class="skill" data-skill="${s.id}"><div class="kbd">${esc(c.key??s.key)}</div>${window.MIDIR_ICONS?.skills?.[s.id]?`<img class="midir-skill-icon" src="${esc(window.MIDIR_ICONS.skills[s.id])}" alt="" loading="lazy">`:``}<strong>${esc(s.name)}</strong><small>${c.cd??s.cd}s CD</small><span class="cool">Ready</span></div>`}
function startAS(){stopTimers();const seconds=Math.min(600,Math.max(15,Number($('as-duration').value)||60));state.settings.asDuration=seconds;state.asSequence=$('as-sequence').value;save();const sk=D.arcana.as.skills.map(s=>({...s,...(state.asSkillSettings[s.id]||{})}));runtime.as={begin:performance.now(),end:performance.now()+seconds*1000,skills:sk,ready:{},lock:0,actions:[],sequence:state.asSequence.split(/[\s,]+/).filter(Boolean),index:0};const log=$('as-log');if(log)log.textContent='Active. Use configured keys.';interval(()=>{const a=runtime.as;if(!a)return;const now=performance.now();for(const s of a.skills){const node=document.querySelector(`[data-skill="${s.id}"] .cool`);if(node){let remain=Math.max(0,(a.ready[s.id]||0)-now)/1000;node.textContent=remain>0?remain.toFixed(1)+'s':'Ready';node.closest('.skill').classList.toggle('ready',!remain)}}if(now>=a.end)stopAS()},140)}function logAS(s){const el=$('as-log');if(el){el.textContent=s+'\n'+el.textContent;el.scrollTop=0}}function asKey(e){const a=runtime.as;if(!a||e.repeat||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;const sk=a.skills.find(s=>String(s.key).toLowerCase()===e.key.toLowerCase());if(!sk)return;e.preventDefault();const now=performance.now();if((a.ready[sk.id]||0)>now){logAS(sk.name+': on cooldown');return}if(a.lock>now){logAS(sk.name+': simulated action lock');return}a.ready[sk.id]=now+Number(sk.cd)*1000;a.lock=now+Number(sk.lock)*1000;a.actions.push({skill:sk.id,time:(now-a.begin)/1000});let expected=a.sequence[a.index%Math.max(1,a.sequence.length)];if(expected&&expected===sk.key){a.index++;logAS('✓ '+sk.name+' · '+((now-a.begin)/1000).toFixed(1)+'s')}else logAS(sk.name+' · '+((now-a.begin)/1000).toFixed(1)+'s (expected key '+(expected||'any')+')')}
function stopAS(){let a=runtime.as;if(!a)return;let elapsed=Math.max(1,(performance.now()-a.begin)/1000);state.drillHistory.push({type:'as',date:Date.now(),actions:a.actions.length,seconds:elapsed,sequence:state.asSequence});stopTimers();save();const box=$('as-live');if(box)box.innerHTML=`<div class="notice ok"><strong>Practice finished.</strong><p>${a.actions.length} accepted simulated actions in ${elapsed.toFixed(1)} seconds (${(a.actions.length*60/elapsed).toFixed(1)} actions/min). This measures keyboard practice only, not observed gameplay APM or quality.</p><p>Did the pattern feel fluent? Edit, repeat, or test it in game. You make the assessment.</p></div>`}
const debuffCards=[
 {id:'phys',name:'Defense/Protection Decreased',category:'Defense/Protection Decreased',symbol:'↘',desc:'A shared boss status category for physical Defense and Protection reductions. Spinning Uppercut, Smokescreen, and Fateweaver may contribute here. An icon does not prove which skill applied it.',why:'Check this category rather than demanding a separate Uppercut icon. Stronger applications and longer durations take priority within the type.'},
 {id:'magic',name:'Magic Defense/Magic Protection Decreased',category:'Magic Defense/Magic Protection Decreased',symbol:'♨',desc:'A shared status category for reductions to Magic Defense and Magic Protection. Hydra Transmutation, Smokescreen, and Fateweaver may contribute. The icon is a category, not a specific caster or skill.',why:'Look for the magic-defense reduction category; Hydra is one possible source, not an independent mandatory status slot.'},
 {id:'amp',name:'Increased Damage Taken',category:'Increased Damage Taken',symbol:'✦',desc:'The shared damage-amplification status. Support Shot, Death Mark and applicable other effects can contribute. A visible category icon does not tell you which skill applied the strongest effect.',why:'The strongest effect and longest duration take priority among applications of the same type.'},
 {id:'deathmark',name:'Death Mark',category:'Death Mark · separate status',symbol:'✧',desc:'Death Mark now has a separate Death Mark status icon as well as its Increased Damage Taken contribution. Practice recognizing the mark itself separately from the shared damage-amplification indicator.',why:'A Death Mark icon and an Increased Damage Taken icon convey different pieces of status information.'},
 {id:'uppercut',name:'Spinning Uppercut',category:'Source skill → physical reduction',symbol:'↘',desc:'Combo: Spinning Uppercut reduces Defense and Protection. After the April 2026 update, teach its contribution via the shared Defense/Protection Decreased status rather than treating its original condition icon as an always-independent layer.',why:'At highest Human rank, the notes list 22% Defense then 103 flat, and 11% Protection then 23 flat.'},
 {id:'hydra',name:'Hydra Transmutation',category:'Source skill → magic reduction',symbol:'♨',desc:'Hydra applies Magic Defense and Magic Protection reduction. After the update it contributes to the shared magic-reduction category, so seeing this category is not proof Hydra specifically was used.',why:'At highest Human rank, the notes list 22% then 105 Magic Defense, and 11% then 31 Magic Protection reductions.'},
 {id:'smoke',name:'Smokescreen',category:'Source skill → both reduction categories',symbol:'☁',desc:'Smokescreen provides area coverage for both physical and magical defensive reductions, and can populate both shared reduction categories. You may recognize the reduction icons without a unique Smokescreen icon.',why:'Percentage-based reductions are applied before flat reductions. Strongest effects and longest durations prevail within each status category.'},
 {id:'support',name:'Support Shot',category:'Source skill → increased damage taken',symbol:'➶',desc:'Support Shot contributes to Increased Damage Taken, not a unique required amplification icon. The April notes list 48% increased damage dealt to the target at the stated reference rank.',why:'A shared damage-taken icon can come from more than one source. Do not infer the specific skill from the status alone.'},
 {id:'kartbomb',name:'Kart Bomb',category:'Unique defense reduction · condition 598',symbol:'💣',desc:'Kart Bomb applies its own defense reduction, shown by the Water Balloon condition icon. Look for that specific icon on the boss rather than the generic damage amplification icon.',why:'Its dedicated Water Balloon status counts separately toward Full Party Coverage, regardless of who applied it.'},
 {id:'mark',name:'Death Mark · damage amplification',category:'Source skill → increased damage taken',symbol:'✦',desc:'Death Mark supplies an Increased Damage Taken effect and also has its own Death Mark status icon. The two should be recognized separately.',why:'The April notes list a 53% increased damage taken value for Death Mark at the stated reference rank.'},
 {id:'reversal',name:'Aspect of Reversal',category:'Fateweaver · healing on hit',symbol:'✚',desc:'Each hit on the afflicted target returns 100 HP to the attacker. Its distinct status shows that Fateweaver was used.',why:'Not damage amplification and not defense reduction. Aspect of Reversal status is the icon to look for.'},
 {id:'fate',name:'Fateweaver · five aspects',category:'Fateweaver · distinct aspects',symbol:'⌛',desc:'Fateweaver has Reversal, Might, Swiftness, Fortification and Focus. Reversal gives the attacker 100 HP back each time they hit the affected target; its icon confirms Fateweaver appeared in the fight. Focus is rarely chosen.',why:'Aspect of Reversal (condition 515) is healing-on-hit, not amplification or defense reduction; it independently satisfies Fateweaver’s Full Party Coverage slot.'},
 {id:'astrology',name:'Astrology support effects',category:'Conditional shared reductions / amplification',symbol:'✳',desc:'Selected Celestial Conjunction board effects may contribute reduction or increased-damage-taken categories. These depend on the character’s actual board setup.',why:'The April update revised lower-defense and increased-damage-taken aspects. Do not assume a specific option is equipped.'},
 {id:'pet1',name:'Ceraunus / Mir Dragon · Lightning Debuff',category:'Pet condition · Ceraunus / Mir Dragon',symbol:'⚡',desc:'Lightning Wave (504) from Ceraunus and Lightning Breath (392) from Mir Dragon use the identical status artwork and represent one shared Lightning Debuff effect.',why:'Recognize Lightning Wave and Lightning Breath as the same effect, despite their different names and source pets. Either condition counts for the single pet-defense slot; simultaneous applications do not create two coverage slots.'},
 {id:'bonedash',name:'Bone Dragon · Devil’s Dash',category:'Pet condition · Bone Dragon',symbol:'Ⅱ',desc:'Bone Dragon’s Devil’s Dash status is named Bone Dragon Devil’s Dash. Learn its own artwork as a pet-condition recognition cue, without treating it as proof of an extra independent April reduction category.',why:'Exact artwork from Bone Dragon’s Devil’s Dash status. A condition icon does not by itself establish the precise magnitude or independent stacking of the defense reduction.'},
 {id:'purrcharge',name:'Purrling · Furious Charge',category:'Pet condition · Purrling',symbol:'🐾',desc:'Purrling’s Furious Charge status is named Purrling’s Furious Charge. Its status art is distinct from the shared physical-reduction category.',why:'Exact Purrling’s Furious Charge status icon. The April update addresses stronger/weaker Bone Dragon and Purrling effects; do not assume simultaneous applications add together.'},
 {id:'clover',name:'Bunbun · Lucky Clover',category:'Pet mark · Bunbun / Foxyquinn',symbol:'♣',desc:'Lucky Clover (condition 1138) is Bunbun’s version of the shared pet mark effect. Foxyquinn’s Mark (716) is equivalent for debuff tracking, despite its different condition ID and visual artwork.',why:'Either Lucky Clover or Foxyquinn’s Mark fulfills the same pet damage-amplification coverage slot. Observing both does not grant two independent slots or achievement credits; individual stack-strength interactions may still matter in-game.'},
 {id:'foxy',name:'Foxyquinn’s Mark',category:'Pet mark · Foxyquinn / Bunbun',symbol:'✿',desc:'Foxyquinn’s Mark (condition 716) is Foxyquinn’s version of the shared pet mark effect. Lucky Clover (1138) from Bunbun fulfills the same debuff requirement even though the status icons differ.',why:'Recognize either icon as the same tracked pet damage-amplification slot. Two pet marks do not count as two independent debuff groups; strength and stacking behavior must be evaluated separately.'},
 {id:'pet2',name:'Bone Dragon / Purrling interactions',category:'Pet source interaction · strength priority',symbol:'Ⅱ',desc:'Review the distinct Devil’s Dash and Furious Charge icons, then decide how the April shared-effect priority rules affect the combined result.',why:'Source interactions are not an extra independently stacking category; see the individually mapped Bone Dragon and Purrling cards.'},
 {id:'petamp',name:'Lucky Clover / Foxyquinn’s Mark interactions',category:'Pet mark interaction · strength priority',symbol:'♥',desc:'Lucky Clover and Foxyquinn’s Mark are two source-specific indicators of one debuff group, not two required effects. Account for the in-game override rules separately.',why:'Foxyquinn’s Mark overrides one Clover Sign stack, but not two or more according to the April update.'},
 {id:'protectionmax',name:'Protection Max Decreased',category:'Protection ceiling reduction · Brionac/Fragarach',symbol:'🛡',desc:'A distinct maximum-Protection reduction condition used when learning Brionac/Fragarach protection peeling. Look for the distinct status icon.',why:'Recognize the specific Protection Max Decreased icon separately from the April shared Defense/Protection Decreased category. The icon alone does not prove which weapon or skill applied it.'},
 {id:'magicprotectionmax',name:'Magic Protection Max Decreased',category:'Magic Protection ceiling reduction · Brionac/Fragarach',symbol:'◇',desc:'A distinct maximum-Magic-Protection reduction status. Look for the distinct status icon.',why:'This is not the same as the April shared Magic Defense/Magic Protection Decreased category. Match the actual status artwork, not just the words Protection Decreased.'},
 {id:'peel',name:'Brionac / Seal: Fragarach',category:'Protection peeling · distinct mechanic',symbol:'⚔',desc:'Repeated-hit Protection peeling is a separate kind of mechanic from identifying an April 2026 shared status category.',why:'Do not count it as an extra shared debuff icon merely because Protection is involved.'},
 {id:'pall',name:'Pall of Ruination',category:'Harmonic Saint · special burst effect',symbol:'♫',desc:'A short party-controlled burst opportunity. A brief party-wide damage window. Recognize it, communicate it, and make those moments count.',why:'Coordinate this moment with the party before committing your strongest attacks.'}
];
const debuffTracks=[
 {title:'Learn the three status categories',body:'Since the April 2026 update, multiple skills feed the same three visible debuff categories. Identify which category is absent instead of treating each applying skill as a separate stacking icon.',tags:['phys','magic','amp']},
 {title:'Several skills, one category',body:'Spinning Uppercut contributes to physical reduction; Hydra to magical reduction; Smokescreen can contribute to both. The category icons do not identify which source applied them.',tags:['phys','magic','uppercut','hydra','smoke']},
 {title:'Recognize damage amplification and Death Mark',body:'Support Shot and Death Mark can contribute to Increased Damage Taken. Death Mark also has a distinct Mark status. Kart Bomb is a separate defense reduction with its own icon, not damage amplification.',tags:['amp','deathmark','support','kartbomb','mark']},
 {title:'Other contributions and pet effects',body:'Fateweaver and selected Astrology aspects can contribute shared categories. Aspect of Reversal has its own healing-on-hit icon and coverage slot. Lightning Wave and Lightning Breath are interchangeable, as are the Bone Dragon/Purrling effects and Lucky Clover/Foxyquinn’s Mark.',tags:['fate','reversal','astrology','pet1','bonedash','purrcharge','clover','foxy']},
 {title:'Read paired pet status icons',body:'Lucky Clover (Bunbun) and Foxyquinn’s Mark (Foxyquinn) have distinct status icons but fill one pet-mark slot. Devil’s Dash (Bone Dragon) and Furious Charge (Purrling) fill one pet-defense slot. Lightning Wave (Ceraunus) and Lightning Breath (Mir Dragon) share the same icon and fill one Lightning slot.',tags:['clover','foxy','bonedash','purrcharge','pet1']},
 {title:'Protection ceiling effects',body:'Brionac/Fragarach protection peeling can show distinct maximum-Protection indicators. Identify Protection Max Decreased and Magic Protection Max Decreased separately from the April shared defensive reduction categories.',tags:['protectionmax','magicprotectionmax','phys','magic','peel']},
 {title:'What is actually missing?',body:'A missing skill name is not necessarily a missing category. If physical and magical reductions are showing but increased damage taken is absent, consider an available source of that category. Check strength and duration before replacing.',tags:['phys','magic','amp']},
 {title:'Complete the nine coverage groups',body:'Death Mark supports Increased Damage Taken rather than creating a tenth requirement. The Brionac/Fragarach slot needs both maximum-Protection statuses. Kart Bomb adds its own separate defense reduction, while Fateweaver Aspect of Reversal has a distinct healing-on-hit status that counts as the ninth coverage group. Pall of Ruination is an important burst skill, not one of the nine.',tags:['amp','deathmark','kartbomb','protectionmax','magicprotectionmax','reversal','pall']}
];
/* Source-choice Academy: nine coverage groups; pet alternatives are interchangeable; the two max-Protection conditions must co-occur. */
const MISSING_GROUPS={
 phys:['phys'],magic:['magic'],amp:['amp'],
 lightning:['pet1'],petdefense:['bonedash','purrcharge'],petmark:['clover','foxy'],
 protectionPair:['protectionmax','magicprotectionmax'],kart:['kartbomb'],reversal:['reversal']
};
const MISSING_GROUP_NAMES={phys:'Defense/Protection Decreased',magic:'Magic Defense/Magic Protection Decreased',amp:'Increased Damage Taken (including Death Mark)',lightning:'Lightning Debuff',petdefense:'Pet defense · Bone Dragon / Purrling',petmark:'Pet mark · Lucky Clover / Foxyquinn’s Mark',protectionPair:'Protection Max Decreased + Magic Protection Max Decreased',kart:'Kart Bomb · own defense reduction',reversal:'Fateweaver · Aspect of Reversal (healing on hit)'};
const MISSING_SOURCES=[
 {id:'uppercut',name:'Spinning Uppercut',skill:'24201',groups:['phys'],note:'Source of shared physical defensive reduction'},
 {id:'hydra',name:'Hydra Transmutation',skill:'35024',groups:['magic'],note:'Source of shared magical defensive reduction'},
 {id:'smoke',name:'Smokescreen',skill:'26006',groups:['phys','magic'],note:'One skill can cover both shared defensive reduction groups'},
 {id:'support',name:'Support Shot',skill:'21006',groups:['amp'],note:'Source of increased-damage-taken category'},
 {id:'kartbomb',name:'Kart Bomb',symbol:'💣',groups:['kart'],note:'Own defense reduction effect; represented by the Water Balloon status icon'},
 {id:'deathmark',name:'Death Mark',skill:'27010',groups:['amp'],note:'Death Mark contributes to Increased Damage Taken; not an extra required category'},
 {id:'fate',name:'Fateweaver (debuff aspects)',skill:'58011',groups:['phys','magic','reversal'],conditional:true,note:'Aspect of Reversal restores 100 HP to the attacker per hit on its target; distinct from defense reduction and damage amplification. Other aspects include Might, Swiftness, Fortification and Focus.'},
 {id:'astro',name:'Celestial Conjunction',skill:'27208',groups:['phys','magic','amp'],conditional:true,note:'Specific board aspects determine which categories it can apply'},
 {id:'brionac',name:'Brionac',symbol:'⚔',groups:['protectionPair'],note:'Protection peeling family; pair is treated as inseparable in this trainer'},
 {id:'fragarach',name:'Seal: Fragarach',skill:'58018',groups:['protectionPair'],note:'Protection peeling family; pair is treated as inseparable in this trainer'},
 {id:'ceraunus',name:'Ceraunus',symbol:'⚡',groups:['lightning'],note:'Lightning Wave · condition 504 · same effect as Lightning Breath'},
 {id:'mir',name:'Mir Dragon',symbol:'🐉',groups:['lightning'],note:'Lightning Breath · condition 392 · same effect as Lightning Wave'},
 {id:'bone',name:'Bone Dragon',symbol:'🐉',groups:['petdefense'],note:'Devil’s Dash; either Bone Dragon or Purrling satisfies one shared pet-defense slot'},
 {id:'purr',name:'Purrling',symbol:'🐈',groups:['petdefense'],note:'Furious Charge; either Purrling or Bone Dragon satisfies one shared pet-defense slot'},
 {id:'bunbun',name:'Bunbun',symbol:'♣',groups:['petmark'],note:'Lucky Clover · condition 1138 · same tracked effect as Foxyquinn’s Mark'},
 {id:'foxy',name:'Foxyquinn',symbol:'🦊',groups:['petmark'],note:'Foxyquinn’s Mark · condition 716 · same tracked effect as Lucky Clover'}
];
/* Procedural scenarios use the nine coverage slots. Pet alternatives are OR; Brionac/Fragarach max-protection pair is AND. */
const MISSING_POOL=Object.keys(MISSING_GROUPS);
const missingPractice={current:null,recent:[],count:0};
function shuffled(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function generateMissingScenario(){
 let result=null,signature='';
 for(let tries=0;tries<50;tries++){
  const shuffledGroups=shuffled(MISSING_POOL);
  const count=1+Math.floor(Math.random()*3);
  const missing=shuffledGroups.slice(0,count);
  const rest=shuffledGroups.slice(count);
  // Show a varied subset of the other conditions, never merely omit part of the max-decrease pair.
  const present=rest.slice(0,2+Math.floor(Math.random()*(rest.length-1)));
  signature=[missing.slice().sort().join(','),present.slice().sort().join(',')].join('|');
  result={title:'Read the boss conditions',present,missing,
    hint:`${count} ${count===1?'debuff group is':'debuff groups are'} missing from this example. Select one or more sources that can fill the gaps.`};
  if(!missingPractice.recent.includes(signature))break;
 }
 missingPractice.recent.push(signature);
 if(missingPractice.recent.length>25)missingPractice.recent.shift();
 missingPractice.current=result;
 missingPractice.count++;
 return result;
}
function missingSkillIcon(src){const icon=src.skill&&MISSING_SKILL_ICONS[src.skill];return icon?`<img class="missing-source-image" src="${esc(icon)}" alt="" loading="lazy">`:`<span class="missing-source-placeholder" aria-hidden="true">${src.symbol||'?'}</span>`}
const MISSING_SKILL_ICONS={"24201": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_002_2_4.png")||"assets/icons/skills/gui_icon_skill_002_2_4.png"), "35024": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_003_0_2.png")||"assets/icons/skills/gui_icon_skill_003_0_2.png"), "26006": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_003_0_5.png")||"assets/icons/skills/gui_icon_skill_003_0_5.png"), "21006": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_000_0_7.png")||"assets/icons/skills/gui_icon_skill_000_0_7.png"), "27010": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_003_1_15.png")||"assets/icons/skills/gui_icon_skill_003_1_15.png"), "58011": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_004_7_6.png")||"assets/icons/skills/gui_icon_skill_004_7_6.png"), "27208": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_005_7_11.png")||"assets/icons/skills/gui_icon_skill_005_7_11.png"), "58018": (window.MIDIR_ICON_URL?.("assets/icons/skills/gui_icon_skill_005_1_0.png")||"assets/icons/skills/gui_icon_skill_005_1_0.png")};
function missingCovered(selected){const out=new Set;for(const id of selected){const src=MISSING_SOURCES.find(s=>s.id===id);if(src)for(const group of src.groups)out.add(group)}return out}
function missingScenario(){return missingPractice.current||generateMissingScenario()}
function renderMissing(){const u=academyUI,q=missingScenario(),picked=new Set(u.missingSelected||[]),covered=missingCovered(picked),uncovered=q.missing.filter(g=>!covered.has(g));const possibleSources=MISSING_SOURCES;
 const visible=[...new Set(q.present)].flatMap(g=>{const ids=MISSING_GROUPS[g];return (g==='petdefense'||g==='petmark')?[ids[(missingPractice.count+['petdefense','petmark'].indexOf(g))%ids.length]]:ids});
 const sourceCards=possibleSources.map(src=>`<button type="button" class="missing-source-card ${picked.has(src.id)?'is-selected':''}" aria-pressed="${picked.has(src.id)}" data-act="acad-source:${src.id}">${missingSkillIcon(src)}<span class="missing-source-copy"><strong>${esc(src.name)}</strong><small>${esc(src.groups.map(g=>MISSING_GROUP_NAMES[g]).join(' · '))}</small></span>${src.conditional?'<span class="missing-conditional">Config dependent</span>':''}</button>`).join('');
 const coverage=q.missing.map(group=>`<div class="missing-coverage-row"><span>${covered.has(group)?'✓':'○'} ${esc(MISSING_GROUP_NAMES[group])}</span><span class="hint">${covered.has(group)?'Covered by selection':'Not selected'}</span></div>`).join('');
 const answerGuide=q.missing.map(group=>`<div class="missing-answer-group"><strong>${esc(MISSING_GROUP_NAMES[group])}</strong><div class="hint">${esc(MISSING_SOURCES.filter(src=>src.groups.includes(group)).map(src=>src.name+(src.conditional?' (configuration dependent)':'')).join(' · '))}</div></div>`).join('');
 return `<h2>New Debuff, Who This?</h2>${buttons([['← Academy menu','acad-mode:home']])}<p class="muted">Read the boss's condition icons, then choose one or more skills or pet sources that could add the missing groups. More than one answer may work; select multiple sources if you like.</p>${pane('Situation '+missingPractice.count+' · '+esc(q.title),`<p class="academy-narrative">${esc(q.hint)}</p><h3>Already showing on the boss</h3><div class="debuff-strip">${visible.map(statusToken).join('')}</div><p class="hint">Paired pet alternatives each count as one group: Bone Dragon or Purrling, Ceraunus or Mir Dragon, and Bunbun or Foxyquinn. Death Mark belongs to Increased Damage Taken. The two Max Decreased indicators must BOTH be present for their shared protection-peel group. Source icons are possible applications, not proof of a particular caster.</p><h3>Choose source skills or pets</h3><div class="missing-source-grid">${sourceCards}</div><p class="hint">Known skill icons are shown where available. Pet summons and Brionac use labeled placeholders, not invented skill artwork.</p><div class="button-row"><button data-act="acad-explain" class="primary">Reveal missing groups & sources</button><button data-act="acad-source-clear">Clear selections</button><button data-act="acad-missing-next">Next situation →</button></div>${u.shown?`<div class="lesson"><h3>Missing groups</h3>${coverage}<p class="hint">${uncovered.length?'Still missing from your selections: '+uncovered.length+' group(s).':'Your selected sources cover every missing group in this example.'} Conditional skill aspects and source availability must be checked in-game. </p><h3>Source reference — all applicable choices</h3>${answerGuide}${buttons([['Save practice reflection','acad-reflect']])}</div>`:''}`)}`;
}
const iconCardIds=debuffCards.filter(c=>Boolean(window.MIDIR_ICONS?.conditions?.[c.id])).map(c=>c.id);
const validIconIds=new Set(iconCardIds);
let academyUI={missingSelected:[],mode:'home',lesson:0,card:0,flip:false,quizType:'identify',question:0,answer:null,shown:false,seed:0,deck:[],deckPos:0,round:0,lastId:null};
function activeIconIds(){const excluded=new Set(state.academySetAside);return iconCardIds.filter(id=>!excluded.has(id))}
function shuffleDeck(ids,avoid){const deck=ids.slice();for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}if(deck.length>1&&deck[0]===avoid){const i=1+Math.floor(Math.random()*(deck.length-1));[deck[0],deck[i]]=[deck[i],deck[0]]}return deck}
function resetFlashRound(avoid=null){academyUI.deck=shuffleDeck(activeIconIds(),avoid);academyUI.deckPos=0;academyUI.flip=false;academyUI.round+=1}
function currentFlashId(){return academyUI.deck[academyUI.deckPos]||null}
function startFlashDeck(preferred=null){academyUI.round=0;academyUI.lastId=null;resetFlashRound();if(preferred&&academyUI.deck.includes(preferred)){const i=academyUI.deck.indexOf(preferred);[academyUI.deck[0],academyUI.deck[i]]=[academyUI.deck[i],academyUI.deck[0]]}}
function nextFlashCard(){academyUI.lastId=currentFlashId();academyUI.deckPos++;academyUI.flip=false;if(academyUI.deckPos>=academyUI.deck.length)resetFlashRound(academyUI.lastId)}
function setAsideFlashCard(){const id=currentFlashId();if(!id)return;if(!state.academySetAside.includes(id))state.academySetAside.push(id);save();const pending=academyUI.deck.slice(academyUI.deckPos+1).filter(x=>!state.academySetAside.includes(x));if(pending.length){academyUI.deck=pending;academyUI.deckPos=0;academyUI.flip=false;academyUI.lastId=id}else resetFlashRound(id)}
function restoreFlashCard(id){if(!validIconIds.has(id))return;state.academySetAside=state.academySetAside.filter(x=>x!==id);save();const cur=currentFlashId();resetFlashRound(cur)}

window.MIDIR_CUSTOM_CONDITION_ICONS=Object.assign({kartbomb:(window.MIDIR_ICON_URL?.('assets/icons/conditions/gui_condition_change03_1_7.png')||'assets/icons/conditions/gui_condition_change03_1_7.png'),reversal:(window.MIDIR_ICON_URL?.('assets/icons/conditions/gui_condition_change02_2_3.png')||'assets/icons/conditions/gui_condition_change02_2_3.png')},window.MIDIR_CUSTOM_CONDITION_ICONS||{});
function academyIcon(id){return window.MIDIR_ICONS?.conditions?.[id]||window.MIDIR_CUSTOM_CONDITION_ICONS?.[id]||null}
function academySourceIcons(ids){return `<div class="academy-source-icons">${ids.map(id=>{const src=MISSING_SOURCES.find(s=>s.id===id);if(!src)return '';const file=src.skill&&MISSING_SKILL_ICONS[src.skill];return `<span class="academy-source-icon" title="${esc(src.name)}">${file?`<img src="${esc(file)}" alt="" loading="lazy">`:`<span class="academy-source-fallback">${esc(src.symbol||'•')}</span>`}<small>${esc(src.name)}</small></span>`}).join('')}</div>`}
const ACADEMY_LESSON_SKILLS=[['uppercut','hydra','smoke','support','deathmark'],['uppercut','hydra','smoke','fate'],['support','deathmark'],['fate','astro','ceraunus','mir'],['bone','purr','bunbun','foxy'],['brionac','fragarach'],['smoke','support','deathmark'],['deathmark','fragarach','fate']];
function academyLibrarySourceIcons(id){const sources={phys:['uppercut','smoke','fate'],magic:['hydra','smoke','fate'],amp:['support','deathmark','astro'],deathmark:['deathmark'],uppercut:['uppercut'],hydra:['hydra'],smoke:['smoke'],support:['support'],mark:['deathmark'],fate:['fate'],astrology:['astro'],peel:['brionac','fragarach'],protectionmax:['brionac','fragarach'],magicprotectionmax:['brionac','fragarach'],pall:[]};return academySourceIcons(sources[id]||[])}
function statusToken(id){const c=debuffCards.find(x=>x.id===id);if(!c)return '';const icon=academyIcon(id);return `<span class="debuff-token" title="${icon?'Status icon':'Effect reference'} · ${esc(c.name)}">${icon?`<img class="midir-condition-icon" src="${esc(icon)}" alt="${esc(c.name)} status icon">`:`<span class="debuff-glyph">${c.symbol}</span>`}<span class="debuff-token-label">${esc(c.category)}</span></span>`}
const FIELD_GUIDE_GROUPS=[
 {name:'Defense reduction',ids:['phys'],summary:'Shared Defense/Protection Decreased status; multiple skills may apply it.'},
 {name:'Magic defense reduction',ids:['magic'],summary:'Shared Magic Defense/Magic Protection Decreased status.'},
 {name:'Damage amplification',ids:['amp'],summary:'Increased Damage Taken status; Death Mark, Support Shot and other sources contribute to the same slot.'},
 {name:'Protection peeling',ids:['protectionmax','magicprotectionmax'],summary:'Both maximum-Protection statuses are required together.'},
 {name:'Pet defense · Bone Dragon / Purrling',ids:['bonedash','purrcharge'],summary:'Either pet effect satisfies this coverage slot.'},
 {name:'Pet defense · Ceraunus / Mir Dragon',ids:['pet1'],summary:'Lightning Wave (Ceraunus, 504) and Lightning Breath (Mir Dragon, 392) count as one effect.'},
 {name:'Pet damage amplification · Bunbun / Foxyquinn',ids:['clover','foxy'],summary:'Lucky Clover (1138) or Foxyquinn’s Mark (716) satisfies the same slot. Both together count once.'},
 {name:'Kart Bomb',ids:['kartbomb'],summary:'Its Water Balloon status is a separate defense-reduction slot.'},
 {name:'Fateweaver · Aspect of Reversal',ids:['reversal'],summary:'Healing on hit; a distinct slot, not damage amplification.'}
];
function academyGuideEntry(c){const index=debuffCards.indexOf(c);return `<button class="debuff-entry ${index===academyUI.card?'selected':''}" data-act="acad-card-home:${index}">${statusToken(c.id)}<span><strong>${esc(c.name)}</strong></span></button>`}
function academyLandingLibrary(){
 const primary=new Set(FIELD_GUIDE_GROUPS.flatMap(g=>g.ids));
 const sourceCards=debuffCards.filter(c=>!primary.has(c.id));
 const selected=debuffCards[academyUI.card]||debuffCards[0];
 return `<section class="card academy-reference"><div class="academy-reference-heading"><div><h2>Debuff Field Guide</h2><p class="muted">Nine distinct groups are used by the Full Party Coverage achievement. Identify the boss's status icons; more than one skill or pet can fulfill some groups.</p></div><span class="academy-reference-count">9 coverage groups</span></div>
 <div class="academy-guide-groups">${FIELD_GUIDE_GROUPS.map((group,i)=>`<section class="academy-guide-group"><h3><span class="academy-group-number">${i+1}</span> ${esc(group.name)}</h3><p class="hint">${esc(group.summary)}</p><div class="academy-group-entries">${group.ids.map(id=>debuffCards.find(c=>c.id===id)).filter(Boolean).map(academyGuideEntry).join('')}</div></section>`).join('')}</div>
 <details class="academy-guide-extra"><summary>Skill sources and additional effects</summary><p class="hint">These explain which skills can apply the groups above. They are not additional Full Party Coverage slots.</p><div class="academy-library academy-library-inline">${sourceCards.map(academyGuideEntry).join('')}</div></details>
 <div class="academy-reference-detail">${pane(selected.name,`<p class="academy-narrative">${esc(selected.desc)}</p>${academyLibrarySourceIcons(selected.id)}<p class="hint">${esc(selected.why)}</p>`)}</div></section>`;
}

function debuff(){let u=academyUI;let back=buttons([['← Return to Debuff Academy','acad-mode:home']]);if(u.mode==='home')return `<h2>Debuff Academy</h2><p class="muted">Spot the debuffs. Set up your burst.</p><details class="ui-more-help"><summary>How it works</summary><p>Practice an opening, learn effect icons, or find the missing debuff. The Field Guide has more details.</p></details><div class="rotation-shortcuts academy-shortcuts"><button class="rotation-shortcut" data-act="acad-mode:rotation"><strong>Build the Debuff Opening</strong><span>Build your party’s opening.</span></button><button class="rotation-shortcut" data-act="open-academy-flash"><strong>Flash Cards</strong><span>Know them at a glance.</span></button><button class="rotation-shortcut" data-act="acad-mode:missing"><strong>New Debuff, Who This?</strong><span>Find what’s missing.</span></button></div>${academyLandingLibrary()}<section class="card"><h3>Your practice</h3><p class="muted">${state.academyHistory.length} practice rounds completed.</p></section>`;
if(u.mode==='rotation'){const l=debuffTracks[u.lesson];return `<h2>Build the Debuff Opening</h2>${back}<div class="academy-progress"><div class="academy-progress-bar" style="width:${100*(u.lesson+1)/debuffTracks.length}%"></div></div><div class="academy-lesson-steps">${debuffTracks.map((step,i)=>`<button type="button" class="academy-lesson-step ${i===u.lesson?'current':''}" data-act="acad-lesson:${i}" title="${esc(step.title)}">${i+1}</button>`).join('')}</div>${pane('Step '+(u.lesson+1)+' of '+debuffTracks.length+' · '+l.title,`<p class="academy-narrative">${esc(l.body)}</p><div class="debuff-strip">${l.tags.map(statusToken).join('')}</div><h3>Who brings this to the fight?</h3>${academySourceIcons(ACADEMY_LESSON_SKILLS[u.lesson]||[])}<p class="hint">Watch the boss. Time your refresh.</p>${buttons([['← Earlier step','acad-prev'],['Next step →','acad-next','primary'],['I practiced this step','acad-reviewed']])}`)}${pane('Big picture',`<p>Layer your debuffs, then make your move.</p>`)}`}
if(u.mode==='flash'){const id=currentFlashId(),c=debuffCards.find(x=>x.id===id),available=activeIconIds(),setAside=state.academySetAside.map(id=>debuffCards.find(x=>x.id===id)).filter(Boolean);
const management=`<details class="card academy-deck-management"><summary>Set-aside cards (${setAside.length}) · Manage deck</summary><p class="hint">Bring back cards whenever you like.</p>${setAside.length?`<div class="academy-deck-pile">${setAside.map(c=>`<div class="academy-deck-entry">${statusToken(c.id)}<span>${esc(c.name)}</span><button data-act="acad-restore:${esc(c.id)}">Return to deck</button></div>`).join('')}</div>${buttons([['Return all cards to deck','acad-restore-all']])}`:'<p class="hint">No cards set aside yet.</p>'}</details>`;
return `<h2>Flash Cards</h2>${back}<p class="muted">Name that debuff! Set aside cards you know.</p><div class="card academy-flash">${c?`<small>Round ${u.round} · Card ${u.deckPos+1} of ${u.deck.length} · ${available.length} in deck</small><div class="debuff-large has-icon"><img class="flash-condition-icon" src="${esc(academyIcon(c.id))}" alt="Status effect to identify" loading="eager"></div><p class="hint">Know this icon?</p>${u.flip?`<h2>${esc(c.name)}</h2><p>${esc(c.why)}</p>`:'<h3>Which effect does this icon represent?</h3>'}${buttons([[u.flip?'Hide answer':'Reveal answer','acad-flip','primary'],['Next card →','acad-flash-next'],['Set aside · I know this icon','acad-set-aside']])}`:`<h3>All icon cards are set aside.</h3><p>You can bring back individual cards below, or restore the whole deck when you're ready to practice again.</p>${buttons([['Return all cards to deck','acad-restore-all','primary']])}`}</div>${management}<p class="hint">${debuffCards.length-iconCardIds.length} Broader skill and mechanic references are available in the Academy Field Guide.</p>`}

if(u.mode==='missing')return renderMissing();
return back}

function encounter(){return `<h2>Encounter Study · Bri Leith</h2><p class="muted">Prepare for the mechanics with the greatest consequences. Rehearse critical windows without clearing earlier gates.</p><div class="grid">${D.encounters.map((e,i)=>`<div class="card"><h3>${esc(e.name)}</h3><p>${esc(e.description)}</p>${buttons([['View focus','encounter:'+i]])}</div>`).join('')}</div><div id="encounter-extra"></div>${pane('Teaching priorities',`<p><strong>Gate 3 80%:</strong> Learn the three-halo coordination. <strong>Gate 3 40%:</strong> Repeat disciplined execution across five halo kills; a single loss may cascade into a wipe. <strong>Gate 3 60%:</strong> Learn the group's strategy in context; death here is not a Halo Badge penalty.</p><p class="hint">This is encounter preparation, not a 3D mechanic simulator. HP percentages alone do not prove detailed mechanic boundaries when telemetry is sparse.</p>`)}`}
function records(){const r=state.reports;return `<h2>Personal Records & Achievements</h2><p class="muted">Celebrations are separate from drills. Every run has something worth remembering.</p><div class="grid">${D.collectibles.map(c=>{const events=computeCollectibleEvents(c);const balance=events.reduce((sum,x)=>sum+x.delta,0);return `<section class="card record"><small>BRI LEITH · GATE ${c.gate}</small><h3 class="gold">${esc(c.name)}</h3><div class="stat">${recordedShell?'—':(balance>=0?'+':'')+balance}</div><p><em>${esc(c.flavor)}</em></p><p class="hint">${recordedShell?'—':events.filter(e=>e.delta!==null).length} recorded result(s). No floor-at-zero assumption.</p>${buttons([['See Awards','evidence:'+c.id]])}</section>`}).join('')}</div>${pane('Player-owned milestones',`<p>Mark an improvement you recognized yourself. These are personal notes, not tool-certified records.</p><div class="row"><input id="milestone" placeholder="e.g. Thunderblight rhythm feels automatic" style="flex:1;min-width:230px">${buttons([['Save milestone','milestone-save','primary']])}</div>${state.marks.slice().reverse().map(m=>`<div class="lesson">${esc(m.text)} <small>${new Date(m.date).toLocaleDateString()}</small></div>`).join('')||'<p class="hint">No personal notes yet.</p>'}`)}${pane('Recent training',`<div class="scroll"><table><tr><th>When</th><th>Experience</th><th>Note</th></tr>${state.drillHistory.slice(-10).reverse().map(d=>`<tr><td>${new Date(d.date).toLocaleDateString()}</td><td>${d.type==='dd'?'DD legacy stage '+(d.stage+1):'AS key practice'}</td><td>${d.type==='dd'?esc(d.mode):d.actions+' simulated actions'}</td></tr>`).join('')||'<tr><td colspan="3">No drill history yet</td></tr>'}</table></div>`)}<div id="record-evidence"></div>`}
/* Reward engine is intentionally strict: only complete evidence permits ±1. Each import is deduplicated and each distinct verified attempt is counted once. */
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
function awardFor(r,c,player,attempt){if(!Array.isArray(player.deathTimes))return{delta:null,note:'Death timestamps unavailable'};if(!attempt.complete)return{delta:null,note:'No verified clear (failed or unclear attempts make no collection change)'};const boss=attempt.boss;if(!boss)return{delta:null,note:'Boss HP history unavailable'};let sets=c.gate===1
  ? [gate1PhaseWindow(attempt.targets.find(t=>Number(t.raceId)===7600),70),gate1PhaseWindow(attempt.targets.find(t=>Number(t.raceId)===7601),25)].map(x=>x?[x]:null)
  : c.phases.map(percent=>hpIntervals(boss,percent));if(sets.some(x=>x===null))return{delta:null,note:'Cannot bound every required HP phase'};const intervals=sets.flat();if(intervals.some(([a,b])=>a>=b))return{delta:null,note:'Incomplete phase interval'};const died=player.deathTimes.some(d=>intervals.some(([a,b])=>d>=a&&d<=b));return{delta:died?-1:1,note:died?'Recorded death inside designated HP plateau':'No recorded deaths inside designated HP plateaus'}}
function computeCollectibleEvents(c){const out=[];const historical=archiveLedger().collectibles[c.id];if(historical?.qualified){out.push({run:'Lifetime archive',reportId:null,player:state.characterName||'Archived character',delta:historical.delta,note:historical.qualified+' previously evaluated archived attempts'});}const indexed=typeof vaultIndexedResult==='function'?vaultIndexedResult():null;if(indexed){for(const r of state.reports){if(r.archiveCompact||archiveLedger().sources[r.id])continue;out.push(...(indexed.facts.get(r.id)?.collectibles[c.id]||[]));}return out;}const seen=new Set;for(const r of state.reports){if(r.archiveCompact||archiveLedger().sources[r.id])continue;if(r.provenance!=='companion-v1')continue;const attempts=gateForTarget(r,c.gate);for(const a of attempts)for(const p of (chosenPlayer(r)?[chosenPlayer(r)]:[])){const key=[r.id,c.id,a.key,p.entityId||p.name].join('|');if(seen.has(key))continue;seen.add(key);const result=awardFor(r,c,p,a);out.push({run:r.title,reportId:r.id,player:p.name,...result})}}return out}
let openAwardId=null;
const AWARD_RULES={
  1:'Giant Boots celebrate clearing Vertrag of the Deep Roots while staying standing through the 70% and 25% Ancient Giant waves.',
  2:'Bottled Horsepower celebrates defeating Bronntanas and staying on your feet through the 50% phase.',
  3:'Halo Badges celebrate defeating Midir the Beloved and surviving the 80% and 40% halo phases.'
};
function awardDescription(delta){return delta===1?'You earned one! A victorious run through the special challenge.':delta===-1?'A brave clear, but the challenge caught you this time. One collectible slips away.':'No change this time — keep adventuring!'}
function evidence(id){
 const area=$('record-evidence');if(!area)return;
 if(openAwardId===id && area.innerHTML){openAwardId=null;area.innerHTML='';document.querySelectorAll('[data-act^="evidence:"]').forEach(b=>b.setAttribute('aria-expanded','false'));return}
 openAwardId=id;const c=D.collectibles.find(x=>x.id===id);if(!c)return;
 const events=computeCollectibleEvents(c);
 document.querySelectorAll('[data-act^="evidence:"]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.act==='evidence:'+id)));
 area.innerHTML=pane('Awards · '+esc(c.name),`<div class="row between"><p class="hint award-rule">${esc(AWARD_RULES[c.gate])}</p><button data-act="evidence:${esc(id)}" aria-label="Close awards">Close ×</button></div><p class="hint">A clear and the right moments of the fight earn a collectible. When a run cannot be confirmed, your collection stays unchanged.</p><div class="scroll"><table><tr><th>Adventure</th><th>Player</th><th>Award</th><th>Celebration</th></tr>${events.map(e=>`<tr><td>${e.reportId?`<button class="award-run-link" data-act="award-find:${esc(e.reportId)}" title="Find this run among your saved reports">${esc(e.run)} ↘</button>`:esc(e.run)}</td><td>${esc(e.player)}</td><td>${e.delta===null?'No change':e.delta>0?'+'+fmt(e.delta):fmt(e.delta)}</td><td>${esc(e.reportId?awardDescription(e.delta):'Banked lifetime archive awards')}</td></tr>`).join('')||'<tr><td colspan="4">Your next adventure could be your first award!</td></tr>'}</table></div>`);
}
function focusAwardRun(reportId){
 const entry=[...document.querySelectorAll('.vault-report-entry')].find(x=>x.dataset.reportId===reportId);
 if(!entry){message('This report is no longer in your Vault.');return}
 document.querySelectorAll('.vault-report-entry.award-highlight').forEach(x=>x.classList.remove('award-highlight'));
 entry.classList.add('award-highlight');entry.scrollIntoView({behavior:'smooth',block:'center'});
 entry.setAttribute('tabindex','-1');entry.focus({preventScroll:true});
}

// Rendered and dynamically inserted actions share one click handler.
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-act]');if(b&&!b.disabled)action(b.dataset.act)});
function bind(){if(state.page==='imports'){const drop=$('drop');drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over')});drop.addEventListener('dragleave',()=>drop.classList.remove('over'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');filesSelected([...e.dataTransfer.files])})}}
function action(s){if(['content:vertrag','content:pizza','content:rush','content:ddr'].includes(s)&&state.page==='content'){contentView=s.split(':')[1];return render();}let [cmd,arg]=s.split(':');if(cmd==='page')return page(arg);if(cmd==='acad-card-home'){academyUI.card=Math.max(0,Math.min(debuffCards.length-1,Number(arg)||0));return render()}if(cmd==='acad-lesson'){academyUI.lesson=Math.max(0,Math.min(debuffTracks.length-1,Number(arg)||0));return render()}if(cmd==='pick')return $('reports-picker').click();if(cmd==='inspect')return inspectReport(Number(arg));if(cmd==='remove'){state.reports.splice(Number(arg),1);save();return render()}if(cmd==='backup'){const blob=new Blob([JSON.stringify({type:'midir-companion-backup',data:state},null,2)],{type:'application/json'});download(blob,'midir-companion-backup.json');return}if(cmd==='restore')return $('backup-picker').click();if(cmd==='pos'){runtime.position=+arg;return render()}if(cmd==='shape'){runtime.attack=arg;return render()}if(cmd==='position-commit'){const el=$('position-feedback');if(el)el.textContent=arg==='attack'?'You committed to immediate execution. Reflect: how much damage opportunity would movement have cost?':'You committed to improving position. Reflect: do the extra potential targets justify the travel?';return}if(cmd==='as-start')return startAS();if(cmd==='as-stop')return stopAS();if(cmd==='as-config'){for(const input of document.querySelectorAll('[data-sk]')){const id=input.dataset.sk,key=input.dataset.field;state.asSkillSettings[id]??={};state.asSkillSettings[id][key]=key==='key'?input.value:Number(input.value)||0}save();return render()}if(cmd==='as-pattern'){const pattern=D.arcana.as.patterns[Number(arg)];state.asSequence=pattern.steps.map(id=>{const skill=D.arcana.as.skills.find(s=>s.id===id);return state.asSkillSettings[id]?.key||skill.key}).join(' ');save();return render()}if(cmd==='acad-mode'){academyUI.mode=arg;academyUI.answer=null;academyUI.missingSelected=[];academyUI.shown=false;if(arg==='flash')startFlashDeck();if(arg==='missing'&&!missingPractice.current)generateMissingScenario();return render()}if(cmd==='acad-prev'){academyUI.lesson=Math.max(0,academyUI.lesson-1);return render()}if(cmd==='acad-next'){academyUI.lesson=Math.min(debuffTracks.length-1,academyUI.lesson+1);return render()}if(cmd==='acad-reviewed'){state.academyHistory.push({kind:'review',lesson:academyUI.lesson,date:Date.now()});save();return message('Practice noted.')}if(cmd==='acad-card'){academyUI.card=+arg;return render()}if(cmd==='acad-flash-card'){academyUI.card=+arg;academyUI.flip=false;academyUI.mode='flash';startFlashDeck(debuffCards[academyUI.card]?.id);return render()}if(cmd==='acad-flip'){academyUI.flip=!academyUI.flip;return render()}if(cmd==='acad-flash-next'){nextFlashCard();return render()}if(cmd==='acad-shuffle'){resetFlashRound(currentFlashId());return render()}if(cmd==='acad-set-aside'){setAsideFlashCard();return render()}if(cmd==='acad-restore'){restoreFlashCard(arg);return render()}if(cmd==='acad-restore-all'){state.academySetAside=[];save();resetFlashRound(currentFlashId());return render()}if(cmd==='acad-source'){const v=new Set(academyUI.missingSelected||[]);v.has(arg)?v.delete(arg):v.add(arg);academyUI.missingSelected=[...v];academyUI.shown=false;return render()}if(cmd==='acad-source-clear'){academyUI.missingSelected=[];academyUI.shown=false;return render()}if(cmd==='acad-explain'){const q=missingScenario();if(!q.achievementChecked){q.achievementChecked=true;const m=state.academyMastery||={correct:0,streak:0,bestStreak:0,groups:[]},covered=missingCovered(academyUI.missingSelected||[]);if(q.missing.every(g=>covered.has(g))&&(academyUI.missingSelected||[]).every(id=>MISSING_SOURCES.find(x=>x.id===id)?.groups.some(g=>q.missing.includes(g)))){m.correct++;m.streak++;m.bestStreak=Math.max(m.bestStreak,m.streak);m.groups=[...new Set([...m.groups,...q.missing])];}else m.streak=0;save();}academyUI.shown=true;return render()}if(cmd==='acad-missing-next'){academyUI.question++;generateMissingScenario();academyUI.missingSelected=[];academyUI.shown=false;return render()}if(cmd==='acad-reflect'){state.academyHistory.push({kind:'missing-debuff',question:academyUI.question,selectedSources:[...academyUI.missingSelected],missingGroups:[...missingScenario().missing],date:Date.now()});save();return message('Practice reflection saved without a grade.')}if(cmd==='debuff-prev'){runtime.academy=Math.max(0,runtime.academy-1);return render()}if(cmd==='debuff-next'){runtime.academy=Math.min(D.debuffLessons.length-1,runtime.academy+1);return render()}if(cmd==='debuff-mark'){state.academyHistory.push({kind:'review',lesson:runtime.academy,date:Date.now()});save();return render()}if(cmd==='debuff-choice'){runtime.academyChoice=+arg;runtime.academyReveal=false;return render()}if(cmd==='debuff-reveal'){runtime.academyReveal=true;return render()}if(cmd==='debuff-scenario-next'){runtime.scenario=(runtime.scenario+1)%D.debuffScenarios.length;runtime.academyChoice=null;runtime.academyReveal=false;return render()}if(cmd==='debuff-save'){state.academyHistory.push({kind:'scenario',scenario:runtime.scenario,choice:runtime.academyChoice,date:Date.now()});save();return message('Reflection saved without a grade.')}if(cmd==='encounter')return $('encounter-extra').innerHTML=pane('Encounter focus',`<h3>${esc(D.encounters[+arg].name)}</h3><p>${esc(D.encounters[+arg].description)}</p><p>Discuss the decision you would make when the phase begins. For repeated-critical phases, rehearse the same decision several times.</p>`);if(cmd==='evidence')return evidence(arg);if(cmd==='milestone-save'){const input=$('milestone');if(input.value.trim()){state.marks.push({text:input.value.trim().slice(0,240),date:Date.now()});save();render()}return}}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}$('reports-picker').addEventListener('change',e=>{filesSelected([...e.target.files]);e.target.value='' });document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));document.addEventListener('keydown',asKey);document.addEventListener('change',async e=>{if(e.target.id!=='backup-picker'||!e.target.files[0])return;const f=e.target.files[0];e.target.value='';await restoreProfileBackup(f);});
async function restoreProfileBackup(f){
 const advancedAtRestore=companionPrefs().secretSauce;if(backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy||reportDetailsLoading){backupFeedbackUpdate('Finish the current operation before restoring.');return false;}
 if(!(await companionMobileImportCheck([f],'backup')))return;
 backupBusy=true;backupController=new AbortController();backupRestoring=true;const signal=backupController.signal,checkRestore=()=>{if(signal.aborted)throw Error('Restore cancelled.');};backupProgressAt=0;backupFeedbackUpdate('Reading profile backup…');let stageDb=null,stageToken=null,stageIds=[],stageDetailIds=[];
 try{
  await backupWait(reportStorageReady);checkRestore();await window.MIDIR_LAZY_FEATURES?.all();checkRestore();const b=await MIDIR_PROFILE_BACKUP.read(f,{lazyFiles:true,lazyDetails:true,signal,onProgress:({done,total})=>backupProgress('Reading structured records',done,total)}),d=b?.data,archived=b?.archivedHtml||{},trainingExtras=b?.trainingExtras,L=MIDIR_PROFILE_BACKUP.limits;
  checkRestore();const lazy=typeof b?.readArchived==='function',lazyDetails=typeof b?.readDetail==='function',fileIds=lazy?b.archivedIds:Object.keys(archived),fileSet=new Set(fileIds),hasArchived=id=>fileSet.has(id);
  if(b?.type!=='midir-companion-backup'||![undefined,1,2,3].includes(b.version)||!d||typeof d!=='object'||Array.isArray(d)||!Array.isArray(d.reports)||!Array.isArray(d.marks||[])||!Array.isArray(d.metricMilestones||[]))throw Error('Invalid backup structure.');
  if(b.version===3&&!['standard','transfer'].includes(b.mode))throw Error('Unsupported backup mode.');
  if(trainingExtras!==undefined&&(!trainingExtras||typeof trainingExtras!=='object'||Array.isArray(trainingExtras)||new Blob([JSON.stringify(trainingExtras)]).size>L.extras))throw Error('Invalid training extras in backup.');
  const recordLimit=lazyDetails?(L.largeReports||L.reports):L.reports;
  if(!archived||typeof archived!=='object'||Array.isArray(archived)||fileIds.length>recordLimit+20)throw Error('Invalid archived report backup.');
  if(d.reports.length>recordLimit||(d.metricMilestones||[]).length>L.milestones||(d.marks||[]).length>L.marks)throw Error('Backup exceeds record safety limits.');
  const ids=new Set(),validId=id=>typeof id==='string'&&id.length>0&&id.length<=160&&!['__proto__','constructor','prototype'].includes(id);let total=0;
  const validateDetail=r=>{if(!r||typeof r!=='object'||!validId(r.id)||(!r.archiveCompact&&(!Array.isArray(r.players)||!Array.isArray(r.targets)||r.players.length>200||r.targets.length>5000)))throw Error('Backup contains an invalid report.');};
  for(const r of d.reports){const id=lazyDetails?r:r?.id;if(!validId(id)||ids.has(id))throw Error('Backup contains an invalid report.');if(!lazyDetails)validateDetail(r);ids.add(id);}
  const comparisons=d.burstComparisons||[];if(!Array.isArray(comparisons)||comparisons.length>20||comparisons.some(c=>!c||!validId(c.id)||!c.id.startsWith('burst-')||ids.has(c.id)||(ids.add(c.id),false)))throw Error('Invalid comparison records in backup.');
  for(const id of fileIds)if(!ids.has(id))throw Error('Invalid archived report file identity.');
  for(const [id,html] of Object.entries(archived)){const bytes=typeof html==='string'?new Blob([html]).size:Infinity;if(!ids.has(id)||!html||bytes>L.entry||(total+=bytes)>L.total)throw Error('Invalid archived report file.');}
  if(b.version===3&&b.mode==='standard'&&(fileIds.length||d.reports.some(r=>!r.archiveCompact)))throw Error('Invalid Standard backup.');
  const normalizeDetail=r=>{validateDetail(r);if(r.htmlSaved&&!hasArchived(r.id)){if(b.version===3)throw Error('Transfer backup is missing a promised report file.');r.htmlSaved=false;}if(b.mode==='transfer'&&r.isHtml&&r.htmlSaved&&!r.archiveCompact)r.retainOriginalHtml=true;};
  if(!lazyDetails)for(const r of d.reports)normalizeDetail(r);
  for(const c of comparisons){if(!hasArchived(c.id)){if(b.version===3&&b.mode==='transfer'&&!c.backupFileOmitted)throw Error('Transfer backup is missing comparison evidence.');c.backupFileOmitted=true;}else c.backupFileOmitted=false;}
  if(!confirm(advancedAtRestore?`Restore this Companion backup?\n\nReports: ${d.reports.length}\nStored report files: ${fileIds.length}\n${b.mode==='standard'?'Standard does not include original reports. Keep those files separately.\n':''}This replaces current profile progress. Continue?`:'Restore this Companion backup?\n\nThis replaces current profile progress. Continue?'))return backupFeedbackUpdate('Restore cancelled.');
  const allowedPages=new Set(['vault','rotation','content','debuff','settings']),previous=state,oldIndex=localStorage.getItem(storeKey);
  const replacedDetails=(previous.reports||[]).map(r=>r.id).filter(id=>!ids.has(id));
  const replacedFiles=[...(previous.reports||[]),...(previous.burstComparisons||[])].map(r=>r.id).filter(id=>!ids.has(id));
  const next={asSkillSettings:{},asSequence:'3 1 2 1 4 1 3 4 5',...d,settings:d.settings||{},reports:d.reports,marks:d.marks||[],metricMilestones:d.metricMilestones||[],drillHistory:d.drillHistory||[],academyHistory:d.academyHistory||[],academySetAside:d.academySetAside||[],characterName:typeof d.characterName==='string'?d.characterName:'',arcana:d.arcana||'as',burstComparisons:comparisons,page:allowedPages.has(d.page)?d.page:'vault',reportStorage:'indexeddb-v2',rhCacheEpoch:Date.now()+'-'+Math.random().toString(36).slice(2)};
  // A backup can restore hidden data, but ordinary mode must not reveal advanced tools.
  if(!advancedAtRestore)next.settings={...next.settings,secretSauce:false};
  next.settings={...next.settings,achievementPopups:Array.from({length:5},(_,i)=>previous.settings?.achievementPopups?.[i]!==false),achievementRestorePopups:previous.settings?.achievementRestorePopups!==false};
  // Stage both stores in one transaction. If profile-index writing fails, abort before committing files.
  if(lazyDetails||lazy&&fileIds.length){
   stageDb=await backupWait(openVaultDb());stageToken=Date.now()+'-'+Math.random().toString(36).slice(2);
   for(const [i,id] of fileIds.entries()){checkRestore();const html=await b.readArchived(id);checkRestore();if(typeof html!=='string'||!html)throw Error('Invalid archived report file.');stageIds.push(id);await backupStageWrite(stageDb,stageToken,id,html);backupProgress('Validating and staging files',i+1,fileIds.length);await MIDIR_BUNDLE.pause();}
  }
  const originals=lazy?(id=>hasArchived(id)?backupStageRead(stageDb,stageToken,id):null):archived;
  if(lazyDetails){
   // Walk newest to oldest to preserve the same active-cap ordering as reportAutoArchive.
   const indexes=new Array(d.reports.length);let active=0;
   for(let i=d.reports.length-1;i>=0;i--){checkRestore();const r=await b.readDetail(i);checkRestore();normalizeDetail(r);await repairBundleScopes([r],originals);checkRestore();
    if(r.archived==null&&!reportIsFull(r)){r.archived=true;r.archiveReason='legacy-incomplete';}
    if(r.archived!==true&&++active>companionActiveReportLimit()){r.archived=true;r.archiveReason='active-cap';}
    indexes[i]=reportIndexEntry(r);stageDetailIds.push(r.id);await backupStageWrite(stageDb,stageToken+'-details',r.id,r);backupProgress('Reading structured records',d.reports.length-i,d.reports.length);await MIDIR_BUNDLE.pause();}
   next.reports=indexes;
   // Very large libraries restore without immediately entering a full-evidence view.
   if(b.structuredBytes>L.detailTotal||d.reports.length>L.reports){next.page='settings';if(next.settings.secretSauce===true)next.settings.lightweightStartup=true;}
  }else{await repairBundleScopes(next.reports,originals);checkRestore();state=next;try{reportAutoArchive()}finally{state=previous}}
  checkRestore();const index=JSON.stringify({...next,reports:next.reports.map(reportIndexEntry)}),db=await backupWait(openVaultDb());let indexWritten=false;
  // Once replacement begins, finish or roll back atomically; cancellation is preparation-only.
  if(signal.aborted){db.close();checkRestore();}backupController=null;backupFeedbackUpdate('Finalizing restore…');
  try{await new Promise((resolve,reject)=>{const tx=db.transaction(['details','reports','cold'],'readwrite'),details=tx.objectStore('details'),files=tx.objectStore('reports'),cold=tx.objectStore('cold');
   tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Backup storage transaction failed.'));
   const fail=err=>{try{tx.abort()}catch{}reject(err)};
   const commitIndex=()=>{try{if(localStorage.getItem(storeKey)!==oldIndex)throw Error('Profile changed during restore. Try again.');localStorage.setItem(storeKey,index);indexWritten=true;}catch(err){fail(err)}};
   try{
    // Remove only records referenced by the replaced profile, inside the same transaction.
    // Never sweep unrelated keys, abandoned staging entries or a different profile's data.
    for(const id of replacedDetails)details.delete(id);for(const id of replacedFiles)files.delete(id);
    for(const id of ids)if(!hasArchived(id))files.delete(id);
    // Queue one record at a time even for legacy JSON, to avoid a second full set of queued clones.
    let i=0,j=0;const copyFiles=()=>{if(i===fileIds.length){commitIndex();return;}const id=fileIds[i++];if(!lazy){files.put(archived[id],id).onsuccess=copyFiles;return;}const key=backupStageKey(stageToken,id),q=cold.get(key);q.onsuccess=()=>{try{if(typeof q.result!=='string'||!q.result)throw Error('Staged backup file missing');const put=files.put(q.result,id);cold.delete(key);put.onsuccess=copyFiles;}catch(err){fail(err)}};};
    const copyDetails=()=>{if(!lazyDetails){if(j===next.reports.length){copyFiles();return;}const r=next.reports[j++];details.put(r,r.id).onsuccess=copyDetails;return;}if(j===stageDetailIds.length){copyFiles();return;}const id=stageDetailIds[j++],key=backupStageKey(stageToken+'-details',id),q=cold.get(key);q.onsuccess=()=>{try{if(!q.result||q.result.id!==id)throw Error('Staged backup detail missing');const put=details.put(q.result,id);cold.delete(key);put.onsuccess=copyDetails;}catch(err){fail(err)}};};copyDetails();
   }catch(err){fail(err)}
  })}catch(err){if(indexWritten){if(oldIndex===null)localStorage.removeItem(storeKey);else localStorage.setItem(storeKey,oldIndex)}throw err}finally{db.close()}
  state=next;achInvalidateDerived();reportDbReady=true;reportStorageBlocked=false;
  if(typeof rhCachePrune==='function')await rhCachePrune(null);
  reportDetailsDeferred=lazyDetails||!advancedAtRestore;
  if(reportDetailsDeferred)releaseReportDetails();
  else await hydrateBurstRotationEvidence();
  // Optional in new backups; older backups must not reset an existing herb chest or practice records.
  if(trainingExtras?.herbs)window.MIDIR_HERBS?.importState(trainingExtras.herbs);
  if(trainingExtras?.pig)window.MIDIR_PIG?.importState(trainingExtras.pig);
  if(trainingExtras?.mpRhythm)window.MIDIR_MP_RHYTHM?.importState(trainingExtras.mpRhythm);
  if(trainingExtras?.frames)window.MIDIR_FRAMES?.importState?.(trainingExtras.frames);
  if(trainingExtras?.reforge)window.MIDIR_REFORGE?.importState(trainingExtras.reforge);
  if(trainingExtras?.erg)window.MIDIR_ERG?.importState?.(trainingExtras.erg);if(trainingExtras?.specialUpgrade)window.MIDIR_SPECIAL_UPGRADE?.importState?.(trainingExtras.specialUpgrade);
  if(trainingExtras?.bb)window.MIDIR_BB?.importState(trainingExtras.bb);
  if(trainingExtras?.evTower)window.MIDIR_EV_DEFENSE?.importState?.(trainingExtras.evTower);
  if(trainingExtras?.theta)window.MIDIR_THETA?.importState?.(trainingExtras.theta);
  if(trainingExtras?.vertrag)window.MIDIR_VERTRAG?.importState?.(trainingExtras.vertrag);
  if(trainingExtras?.pizza)window.MIDIR_PIZZA_UI?.importState?.(trainingExtras.pizza);
  if(trainingExtras?.rush)window.MIDIR_RUSH_UI?.importState?.(trainingExtras.rush);
  if(trainingExtras?.ddr)window.MIDIR_DDR_UI?.importState?.(trainingExtras.ddr);
  if(trainingExtras?.sgOath)window.MIDIR_SG_OATH?.importState?.(trainingExtras.sgOath);
  if(trainingExtras?.asInvaders)window.MIDIR_AS_INVADERS?.importState?.(trainingExtras.asInvaders);if(trainingExtras?.asBonuses)try{localStorage.setItem('midir-as-crom-global-bonuses-v1',JSON.stringify(trainingExtras.asBonuses))}catch{}
  if(['en','ko','es'].includes(trainingExtras?.language))window.MIDIR_I18N?.set(trainingExtras.language);
  if(['analog','dpad'].includes(trainingExtras?.movement)&&window.MIDIR_MOBILE_MOVE?.current()!==trainingExtras.movement)window.MIDIR_MOBILE_MOVE?.toggle();
  // Transfer is non-destructive: do not compact newly restored originals during restore.
  window.MIDIR_ACHIEVEMENT_DELIVERY?.restored();
  render();const largeDetails=lazyDetails&&(b.structuredBytes>L.detailTotal||d.reports.length>L.reports)&&companionPrefs().secretSauce;backupFeedbackUpdate(largeDetails?'Profile restored. Large recording library kept on disk; analysis may require substantial memory.':'Profile restored.');message(largeDetails?'Profile restored. Large recording library kept on disk; analysis may require substantial memory.':companionPrefs().secretSauce?'Profile restored. '+fileIds.length+' stored report files restored.':'Profile restored.');return true;
 }catch(err){const msg=signal.aborted?'Restore cancelled.':'Backup restore failed: '+err.message;backupFeedbackUpdate(msg);message(msg);return false;}finally{backupController=null;backupRestoring=false;if(stageDb){try{await backupStageCleanup(stageDb,stageToken,stageIds);await backupStageCleanup(stageDb,stageToken+'-details',stageDetailIds)}catch(e){console.warn('Temporary restore cleanup deferred',e)}stageDb.close();}backupBusy=false;backupFeedbackUpdate(backupFeedback);if(typeof requestReportRouteDetails==='function')requestReportRouteDetails()}
}
/* Vault v0.3: imported HTML is the primary artifact. JSON remains an optional data-only input.
   An independent IndexedDB object store holds full HTML reports outside localStorage.
   Metrics are computed conservatively from actual exporter fields. */
const vaultDbName='midir-vault-archive-v1';
let reportDbReady=false,reportStorageBlocked=false,reportPageNumber=0,reportStorageError=null;
// An indexed profile can run ordinary features without reading any report details.
let reportDetailsDeferred=state.reportStorage==='indexeddb-v2',reportDetailsLoading=null,reportStartupPending=state.settings?.secretSauce===true;
const reportPageSize=10;let reportArchivePage=0,showReportArchive=false;
let archiveSelectionOwner=null,archiveBulkBusy=false,archiveBulkFeedback='';const archiveSelection=new Set(),activeArchiveSelection=new Set();
const archiveTr=x=>window.MIDIR_I18N?.t(x)||x;
function archiveSelectedRows(){if(archiveSelectionOwner!==state){archiveSelection.clear();activeArchiveSelection.clear();archiveBulkFeedback='';archiveSelectionOwner=state;}const rows=state.reports.filter(reportIsArchived);const ids=new Set(rows.map(r=>r.id));for(const id of archiveSelection)if(!ids.has(id))archiveSelection.delete(id);return rows.filter(r=>archiveSelection.has(r.id));}
function activeArchiveSelectedRows(){archiveSelectedRows();const rows=state.reports.filter(r=>!reportIsArchived(r));const ids=new Set(rows.map(r=>r.id));for(const id of activeArchiveSelection)if(!ids.has(id))activeArchiveSelection.delete(id);return rows.filter(r=>activeArchiveSelection.has(r.id));}
function activeArchiveSelectionMarkup(rows){const count=activeArchiveSelectedRows().length;return `<div class="card archive-selection"><div class="button-row"><button type="button" data-act="active-select-all" ${!rows.length||archiveBusy||archiveBulkBusy?'disabled':''}>${count===rows.length&&count?'Clear selection':'Select all active reports'}</button><span class="hint" role="status"><span data-archive-selection-count>${fmt(count)} / ${fmt(rows.length)}</span> <span>Selected reports</span></span><button type="button" data-act="archive-active-selected" ${!count||archiveBusy||archiveBulkBusy?'disabled':''}>Archive selected reports</button></div>${archiveBulkFeedback?`<p class="hint" role="status">${esc(archiveBulkFeedback)}</p>`:''}</div>`;}
function archiveCanBulkReturn(r){return r.retainOriginalHtml&&!r.archiveCompact;}
function archiveSelectionMarkup(rows){const selected=archiveSelectedRows(),count=selected.length,eligible=selected.filter(archiveCanBulkReturn).length;return `<div class="card archive-selection"><div class="button-row"><button type="button" data-act="archive-select-all" ${!rows.length||archiveBusy||archiveBulkBusy?'disabled':''}>${count===rows.length&&count?'Clear selection':'Select all archived reports'}</button><span class="hint" role="status"><span data-archive-selection-count>${fmt(count)} / ${fmt(rows.length)}</span> <span>Selected reports</span></span></div><div class="button-row"><button type="button" data-act="archive-return-selected" ${!eligible||archiveBusy||archiveBulkBusy?'disabled':''}>Return selected to active</button><button type="button" class="danger" data-act="archive-delete-selected" ${!count||archiveBusy||archiveBulkBusy?'disabled':''}>Delete selected reports</button></div><p class="hint">Active report limits still apply. Compact archives require the original export to return to active.</p>${archiveBulkFeedback?`<p class="hint" role="status">${esc(archiveBulkFeedback)}</p>`:''}</div>`;}
function refreshArchiveSelectionUi(){
 const archived=showReportArchive,rows=state.reports.filter(r=>reportIsArchived(r)===archived),selected=archived?archiveSelectedRows():activeArchiveSelectedRows(),count=selected.length,busy=archiveBusy||archiveBulkBusy,ids=new Set(selected.map(r=>r.id)),attr=archived?'data-archive-select':'data-active-select';
 for(const el of document.querySelectorAll('[data-archive-selection-count]'))el.textContent=fmt(count)+' / '+fmt(rows.length);
 const select=document.querySelector('[data-act="'+(archived?'archive-select-all':'active-select-all')+'"]');if(select){select.textContent=archiveTr(count&&count===rows.length?'Clear selection':archived?'Select all archived reports':'Select all active reports');select.disabled=busy||!rows.length;}
 for(const [action,allowed] of [['archive-active-selected',count],['archive-delete-selected',count],['archive-return-selected',selected.some(archiveCanBulkReturn)]]){const el=document.querySelector('[data-act="'+action+'"]');if(el)el.disabled=busy||!allowed;}
 for(const el of document.querySelectorAll('['+attr+']')){el.checked=ids.has(el.getAttribute(attr));el.disabled=busy;}
}
async function archiveBulk(mode,single=null){
 if(!companionPrefs().secretSauce||(!single&&(mode==='archive'?showReportArchive:!showReportArchive))||state.page!=='vault'||archiveBusy||archiveBulkBusy||backupBusy||bundleImportBusy||bundleSelectionBusy||reportDetailsLoading||reportStartupPending||reportStorageBlocked)return;
 const selected=single?[single]:mode==='archive'?activeArchiveSelectedRows():archiveSelectedRows();if(!selected.length)return;
 const eligible=selected.filter(archiveCanBulkReturn),limit=companionActiveReportLimit();
 const chosen=mode==='return'?eligible.slice(-limit):selected;if(!chosen.length)return;
 const count=chosen.length,question=mode==='archive'?'Archive selected active reports? Protected originals are retained. Legacy imports may require the original export to reactivate if compacted.':mode==='return'?'Return selected reports to Active? The newest eligible reports take priority; the active limit remains in force. Compact archives stay archived.':'Permanently delete selected archived reports? Banked achievements and rotation records remain. Deleted evidence requires an external backup to recover.';
 if((mode!=='archive'||!single)&&!confirm(`${archiveTr(question)}\n${fmt(count)} / ${fmt(selected.length)}`))return;
 const owner=state,oldRows=state.reports,oldMilestones=state.metricMilestones,ids=new Set(chosen.map(r=>r.id));archiveBusy=true;archiveBulkBusy=true;let feedback='',committed=false;
 for(const el of document.querySelectorAll('[data-archive-select],[data-active-select],.archive-selection button,[data-act^="vault-archive:"]'))el.disabled=true;
 archiveBulkFeedback=archiveTr('Updating selected reports…');render();
 try{
  if(mode==='delete'){
   state.reports=oldRows.filter(r=>!ids.has(r.id));state.metricMilestones=oldMilestones.filter(e=>!ids.has(e.reportId));
   // Archived sources do not participate in active milestone regeneration. Preserve banked ledger facts.
   achInvalidateDerived();if(!save()){state.reports=oldRows;state.metricMilestones=oldMilestones;throw Error(archiveTr('Profile storage is full; archived entry kept.'));}
   // Only purge bytes after the new index commits. One transaction per source bounds the queue.
   committed=true;let failed=0;if(reportDbReady)for(const id of ids){try{await archiveDeleteAllBytes(id);}catch{failed++;}await MIDIR_BUNDLE.pause();}
   if(vaultViewerId&&ids.has(vaultViewerId))vaultViewerId=null;
   for(const id of ids)archiveSelection.delete(id);
   feedback=archiveTr(failed?'Some removed report files could not be cleared from storage.':'Selected archived reports deleted.');return;
  }
  // Reorder only the requested intact sources, then apply the existing active cap.
  const candidates=mode==='archive'?oldRows:[...oldRows.filter(r=>!ids.has(r.id)),...chosen];const next=candidates.map(r=>ids.has(r.id)?{...r,archived:mode==='archive',archiveReason:mode==='archive'?'manual':null}:r);
  let active=0;for(let i=next.length-1;i>=0;i--){const row=next[i];if(!reportIsArchived(row)&&++active>limit)next[i]={...row,archived:true,archiveReason:'active-cap'};}
  const changed=next.filter((row,i)=>row!==candidates[i]);
  // Save the index only after storing the changed detail flags, never store a lightweight index as detail.
  const written=[];try{if(reportDbReady)for(const row of changed){const old=oldRows.find(r=>r.id===row.id),detail=reportDetailsDeferred?await readIndexedDetail(old):old;await reportDbWriteBatch([{...detail,archived:row.archived,archiveReason:row.archiveReason}]);written.push(old);await MIDIR_BUNDLE.pause();}
   if(state!==owner)throw Error('Saved recordings changed during milestone rebuild');state.reports=next;achInvalidateDerived();if(!save())throw Error(archiveTr('Profile storage is full; archived entry kept.'));
  }catch(e){state.reports=oldRows;for(const old of written){try{const detail=reportDetailsDeferred?await readIndexedDetail(old):old;await reportDbWriteBatch([{...detail,archived:old.archived,archiveReason:old.archiveReason}]);}catch(error){console.warn('Archive flag rollback failed',error);reportStorageBlocked=true;}}throw e;}
  committed=true;for(const id of ids){archiveSelection.delete(id);activeArchiveSelection.delete(id);}
  feedback=archiveTr(mode==='archive'?(single?'Report archived.':'Selected reports archived.'):'Selected eligible reports returned to active.');
 }catch(e){feedback=archiveTr('Archive operation could not be completed.')+' '+e.message;}
 finally{
  if(committed&&state===owner){try{
   if(mode==='delete'&&state.characterName.trim()){const previous=state.metricMilestones;if(reportDetailsDeferred)await rebuildOwnedMilestonesBounded(await vaultReadHistory());else rebuildOwnedMilestones();if(!save()){state.metricMilestones=previous;throw Error('Milestone refresh could not be saved');}}
   if((mode==='return'||mode==='archive')&&reportDbReady){if(reportDetailsDeferred){if(mode==='archive'&&chosen.some(r=>!r.retainOriginalHtml&&!r.archiveCompact)){archiveBusy=false;if(!await ensureReportDetails())throw Error('Local report storage needs recovery');}else{const history=await vaultReadHistory();archiveBusy=false;await archiveProtectedBounded(history);}}else{archiveBusy=false;await archiveCompactAll();}}
  }catch(e){feedback+=' '+archiveTr('Archive maintenance will need to be retried.')+' '+e.message;}}
  archiveBusy=false;archiveBulkBusy=false;archiveBulkFeedback=feedback;reportArchivePage=Math.min(reportArchivePage,Math.max(0,Math.ceil(state.reports.filter(reportIsArchived).length/reportPageSize)-1));
  if(typeof reportPageNumber!=='undefined')reportPageNumber=Math.min(reportPageNumber,Math.max(0,Math.ceil(state.reports.filter(r=>!reportIsArchived(r)).length/reportPageSize)-1));
  if(state===owner&&state.page==='vault'){render();message(feedback);}else if(feedback)message(feedback);
 }
}
async function archiveDeleteAllBytes(id){const db=await openVaultDb();try{await new Promise((resolve,reject)=>{const tx=db.transaction(['details','cold','reports'],'readwrite');for(const name of ['details','cold','reports'])tx.objectStore(name).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('Archive deletion failed'));tx.onabort=()=>reject(tx.error||Error('Archive deletion aborted'));});}finally{db.close();}}
function reportIsArchived(r){return r.archived===true}
function reportIsFull(r){
 const observations=Array.isArray(r.skillObservations)&&r.skillObservations.length>0;
 const encounters=Array.isArray(r.encounters)&&r.encounters.some(e=>Array.isArray(e.entityIds)&&e.entityIds.length);
 const bossIds=new Set((r.encounters||[]).flatMap(e=>e.entityIds||[]).map(String));
 const bossHits=(r.damageHitEvents||[]).some(h=>bossIds.has(String(h.targetId))&&Number(h.damage)>0);
 return observations&&encounters&&bossHits;
}
function companionMobileMode(){const ua=navigator.userAgent||'';return !!(navigator.userAgentData?.mobile||/iPhone|iPod|Android.*Mobile/i.test(ua)||(/Android/i.test(ua)&&matchMedia('(pointer: coarse) and (max-width: 900px)').matches))}
function companionActiveReportLimit(){return companionMobileMode()?10:30}
function reportAutoArchive(){let changed=false;for(const r of state.reports){if(r.archived==null&&!reportIsFull(r)){r.archived=true;r.archiveReason='legacy-incomplete';changed=true}}const active=state.reports.filter(r=>!reportIsArchived(r)).reverse();for(const r of active.slice(companionActiveReportLimit())){r.archived=true;r.archiveReason='active-cap';changed=true}return changed}

// Companion 278 — canonical identity survives re-selection and filename changes.
// SHA-256 covers the parsed report's evidence, not mutable Vault display/award fields.
function archiveIdentityPayload(r){return [r.provenance||'',r.sessionStart??null,r.duration??null,
 r.players||[],r.targets||[],r.encounters||[],r.logicalEncounters||[],r.damageHitEvents||[],
 r.skillUseEvents||[],r.skillObservations||[],r.reviveEvents||[],r.reportPlayers||[]];}
async function archiveDigest(value){
 if(!globalThis.crypto?.subtle)return MIDIR_BUNDLE.sha(value);
 const bytes=new TextEncoder().encode(value);
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
async function archiveParsedFingerprint(r){return archiveDigest(JSON.stringify(archiveIdentityPayload(r)));}
async function archiveFileFingerprint(contents){return archiveDigest(contents);}
function reportIndexEntry(r){return {...(r.rhRevision?{rhRevision:r.rhRevision}:{}),id:r.id,name:r.name,encounter:r.encounter,importedAt:r.importedAt,isHtml:r.isHtml,htmlSaved:r.htmlSaved,sourceFingerprint:r.sourceFingerprint,sessionStart:r.sessionStart,provenance:r.provenance,duration:r.duration,version:r.version,archived:r.archived===true,archiveReason:r.archiveReason,archiveCompact:r.archiveCompact===true,archiveSummary:r.archiveSummary||null,archiveDigest:r.archiveDigest||null,archiveFileDigest:r.archiveFileDigest||null,bundleIdentity:r.bundleIdentity||null,playerScope:r.playerScope||null,retainOriginalHtml:r.retainOriginalHtml===true,bundleFileHash:r.bundleFileHash||null};}
async function reportDbWriteBatch(reports){achInvalidateDerived();const db=await openVaultDb();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('details','readwrite'),os=tx.objectStore('details');for(const r of reports)os.put(r,r.id);tx.oncomplete=()=>resolve(true);tx.onerror=e=>reject(e.target?.error||tx.error||Error('Report storage transaction failed'));tx.onabort=()=>reject(tx.error||Object.assign(Error('Report storage transaction aborted'),{name:'AbortError'}));})}finally{db.close()}}
async function reportDbRead(id){const db=await openVaultDb();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('details'),q=tx.objectStore('details').get(id);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}finally{db.close()}}
// Startup needs the same full reports, but not one database open/transaction per report.
async function reportDbReadBatch(entries){if(!entries.length)return [];const db=await openVaultDb();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('details','readonly'),os=tx.objectStore('details'),rows=new Array(entries.length);let failure=null;tx.oncomplete=()=>failure?reject(failure):resolve(rows);tx.onerror=()=>reject(failure||tx.error||Error('Report storage read failed'));tx.onabort=()=>reject(failure||tx.error||Error('Report storage read aborted'));for(const [i,entry] of entries.entries()){const q=os.get(entry.id);q.onsuccess=()=>{if(!q.result){failure=Error('Missing stored report '+entry.id);try{tx.abort()}catch{reject(failure)}return;}rows[i]=q.result;};q.onerror=()=>{failure=q.error||Error('Report storage read failed');};}})}finally{db.close()}}
async function reportDbRemove(id){achInvalidateDerived();const db=await openVaultDb();try{await new Promise((resolve,reject)=>{const tx=db.transaction('details','readwrite');tx.objectStore('details').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}finally{db.close()}}
// Repair pre-0.3.16e Midir 51 identities only from their verified original HTML.
async function repairBundleScopes(reports,originals=null){let changed=false;for(const r of reports){if(r.playerScope||!r.bundleIdentity||!(Number.parseInt(r.bundleIdentity.exporterVersion,10)>=51)||!r.htmlSaved||r.archiveCompact)continue;try{const html=typeof originals==='function'?await originals(r.id):originals?originals[r.id]:await readHtml(r.id);if(typeof html!=='string')continue;const id=await MIDIR_BUNDLE.identify(html);if(!id||id.id!==r.bundleIdentity.id||id.payloadHash!==r.bundleIdentity.payloadHash)continue;const session=JSON.parse(MIDIR_BUNDLE.extract(html)).companion.session;r.playerScope=session.scope||null;r.bundleIdentity=id;r.bundleHistory=(r.bundleHistory||[]).map(x=>x.payloadHash===id.payloadHash?id:x);changed=true;}catch(e){console.warn('Stored report scope repair deferred:',e.message)}}return changed;}
async function reportStorageInitialize(force=false){
 const stored=state.reports.slice();
 try{
  if(profileLoadError)throw storageFailure("profile-read",profileLoadError);
  if(state.reportStorage==='indexeddb-v2'){
   if(!force){reportDbReady=true;reportDetailsDeferred=true;return;}
   const hydrated=await reportDbReadBatch(stored);
   state.reports=hydrated;reportDbReady=true;reportDetailsDeferred=false;const repaired=await repairBundleScopes(state.reports);if(reportAutoArchive()||repaired){await reportDbWriteBatch(state.reports);save()}await archiveCompactAll();if(state.characterName.trim()){rebuildOwnedMilestones();save()}return;
  }
  if(stored.length){await repairBundleScopes(stored);await reportDbWriteBatch(stored);for(const entry of stored){if(!await reportDbRead(entry.id))throw Error('Migration verification failed')}}
  reportDbReady=true;reportDetailsDeferred=false;reportAutoArchive();await reportDbWriteBatch(state.reports);
  if(!save()){reportDbReady=false;throw storageFailure('profile-write',profileSaveError||Error('Could not commit report index'))}await archiveCompactAll();if(state.characterName.trim()){rebuildOwnedMilestones();save()}
 }catch(err){reportStorageError=storageFailure('initialize',err);reportDbReady=false;state.reports=stored;reportStorageBlocked=state.reportStorage==='indexeddb-v2'||!!profileLoadError;reportDetailsDeferred=reportStorageBlocked;message(storageExplanation(reportStorageError)+' '+(reportStorageBlocked?'Profile writes blocked to protect the report index.':'Original local records were not deleted.'));}
}
// Single flight: ordinary profile activation must not race another evidence load.
async function ensureReportDetails(){
 if(reportDetailsLoading)return reportDetailsLoading;
 if(!reportDetailsDeferred)return !reportStorageBlocked;
 if(reportStorageBlocked)return false;
 reportDetailsLoading=(async()=>{await reportStorageInitialize(true);if(reportStorageBlocked)return false;await hydrateBurstRotationEvidence();await achPreparePersistentProjection();return true;})();
 try{return await reportDetailsLoading;}finally{reportDetailsLoading=null;}
}
// The backup snapshot is an index, not a second copy of all report evidence.
async function backupReadDetail(entry,deferred){
 if(!deferred)return entry;
 const r=await backupWait(reportDbRead(entry.id));
 if(!r||r.id!==entry.id)throw Error('Missing stored report '+entry.id+'. Backup was not completed.');
 if(!!entry.htmlSaved!==!!r.htmlSaved)throw Error('Stored report index changed. Reload Companion before backing up.');
 return r;
}
function releaseReportDetails(){
 if(!reportDbReady||reportStorageBlocked)return;
 state.reports=state.reports.map(reportIndexEntry);reportDetailsDeferred=true;
 window.MIDIR_BURST_COMPARISON?.cache?.clear();achInvalidateDerived();
}
// Reference is navigation-only; only Highlights and Crafter consume recorded damage evidence.
function reportRouteNeedsEvidence(page,view,advanced){
 if(!advanced)return false;
 if(page==='settings'||page==='debuff')return false;
 if(page==='rotation')return !['reference','position','ag-position','litany','music-lie','music-calc','special','reforge','rhythm','erg','herbs','pig','bb-bandit','oath','theta','drill','as-invaders','ev-defense','vertrag','ogham'].includes(view);
 return true;
}
function reportCurrentRouteNeedsEvidence(){return reportRouteNeedsEvidence(state.page,lastHubArcana===state.arcana?rotationView:'reference',state.settings?.secretSauce===true);}
let reportRouteRequest=null;
function requestReportRouteDetails(){
 if(reportRouteRequest||reportStorageBlocked||!reportCurrentRouteNeedsEvidence()||!reportDetailsDeferred)return;
 // Recheck after synchronous navigation (the Overview menu can render the
 // reference page and immediately select a self-contained simulator).
 reportRouteRequest=Promise.resolve().then(async()=>{
  await reportStorageReady;
  if(!reportCurrentRouteNeedsEvidence()||!reportDetailsDeferred||reportStorageBlocked||backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy)return false;
  if(typeof rhBoundedRoute==='function'&&rhBoundedRoute()&&!rhBoundedJob?.failed)return false;
  if(typeof vaultIndexedRoute==='function'&&vaultIndexedRoute()&&!vaultIndexedFallback)return false;
  return await ensureReportDetails();
 }).catch(error=>{reportStorageBlocked=true;message('Saved data could not be opened. Reload Companion to retry.');console.warn(error);return false;}).then(loaded=>{
  reportRouteRequest=null;
  if(reportCurrentRouteNeedsEvidence()&&(loaded||reportStorageBlocked))render();
 });
}
// Read-only recording browser: keep the index in state, never substitute partial
// evidence into global scoring. At most one detail read in flight, one inspected
// record retained by the currently connected panel's selection handlers.
let libraryDetailBusy=false;
function recordingLibraryPage(entries,query,page,size=10){
 const q=String(query||'').trim().toLocaleLowerCase(),matches=entries.filter(r=>!q||[r.name,r.encounter,r.sessionStart?new Date(Number(r.sessionStart)*1000).toLocaleDateString():''].some(v=>String(v||'').toLocaleLowerCase().includes(q))).reverse();
 const pages=Math.max(1,Math.ceil(matches.length/size)),current=Math.max(0,Math.min(pages-1,page));
 return {rows:matches.slice(current*size,(current+1)*size),count:matches.length,pages,current};
}
async function recordingLibraryRead(id){
 if(libraryDetailBusy||!companionPrefs().secretSauce||state.page!=='settings'||reportStorageBlocked||backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy||reportDetailsLoading)throw Error('Saved data is busy. Try again.');
 libraryDetailBusy=true;
 try{
  await reportStorageReady;
  if(!companionPrefs().secretSauce||state.page!=='settings'||reportStorageBlocked||backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy||reportDetailsLoading)throw Error('Saved data is busy. Try again.');
  const profile=state,entry=state.reports.find(r=>r.id===id);if(!entry||entry.archiveCompact)throw Error('Detailed recording is not available.');
  const record=reportDetailsDeferred?await backupWait(reportDbRead(id)):entry;
  if(state!==profile||state.page!=='settings'||!companionPrefs().secretSauce||state.reports.find(r=>r.id===id)!==entry||backupBusy||reportDetailsLoading)throw Error('Saved data changed. Try again.');
  if(!record||record.id!==id||record.archiveCompact||!Array.isArray(record.players)||!Array.isArray(record.targets))throw Error('Detailed recording is not available.');
  return record;
 }finally{libraryDetailBusy=false;}
}
function recordingLibraryMarkup(){return `<section class="card settings-section recording-library"><h3>Saved recordings</h3><p class="hint">Browse or inspect one recording without loading the full library. Cross-record analysis remains in the Vault.</p><details id="recording-library"><summary>Browse saved recordings</summary><div class="recording-library-search"><label for="recording-library-query">Search recordings</label><input type="search" id="recording-library-query" maxlength="160" autocomplete="off"></div><div id="recording-library-list"></div><p id="recording-library-status" class="hint" role="status" aria-live="polite"></p><div id="recording-library-inspect"></div></details></section>`;}
function recordingLibraryMount(){
 const panel=$('recording-library');if(!panel||!companionPrefs().secretSauce)return;
 const list=$('recording-library-list'),host=$('recording-library-inspect'),status=$('recording-library-status'),query=$('recording-library-query');let page=0,revision=0,loaded=false;
 const tr=x=>window.MIDIR_I18N?.t(x)||x;
 const clear=()=>{revision++;host.replaceChildren();status.textContent='';};
 const draw=()=>{clear();const result=recordingLibraryPage(state.reports,query.value,page);page=result.current;list.innerHTML=`<p class="hint">${fmt(result.count)} · ${page+1} / ${result.pages}</p>${result.rows.map(r=>`<article class="recording-library-row"><strong>${esc(r.name||r.encounter)}</strong><span class="hint">${esc(r.encounter||'')} · ${esc(r.sessionStart?new Date(Number(r.sessionStart)*1000).toLocaleString():tr('Unknown session date'))}</span><div class="button-row">${r.archiveCompact?`<span class="hint">${esc(tr('Compact archive · original export required to reactivate'))}</span>`:`<button type="button" data-library-inspect="${esc(r.id)}">Inspect data</button>${r.htmlSaved?`<button type="button" data-library-open="${esc(r.id)}">Open saved report</button>`:''}`}</div></article>`).join('')||'<p class="hint">No matching recordings.</p>'}<div class="button-row"><button type="button" data-library-page="-1" ${page===0?'disabled':''}>Previous</button><button type="button" data-library-page="1" ${page+1>=result.pages?'disabled':''}>Next</button></div>`;window.MIDIR_I18N?.apply(list);};
 panel.addEventListener('toggle',()=>{if(!panel.open){clear();list.replaceChildren();loaded=false;}else if(!loaded){loaded=true;draw();}});
 query.addEventListener('input',()=>{page=0;draw()});
 list.addEventListener('click',async e=>{const button=e.target.closest('button');if(!button||button.disabled||!panel.open||!companionPrefs().secretSauce)return;
  if(button.dataset.libraryPage){page+=Number(button.dataset.libraryPage);draw();return;}
  if(button.dataset.libraryOpen){clear();return openMobileReportReader(button.dataset.libraryOpen);}
  if(!button.dataset.libraryInspect)return;
  if(libraryDetailBusy){status.textContent=tr('Saved data is busy. Try again.');return;}
  clear();const token=revision;status.textContent=tr('Loading saved data…');
  try{const record=await recordingLibraryRead(button.dataset.libraryInspect);if(!panel.isConnected||!panel.open||token!==revision)return;status.textContent='';const show=selection=>{if(!panel.isConnected||!panel.open||token!==revision)return;renderReportInspection(record,host,selection,show);window.MIDIR_I18N?.apply(host);};show({player:'',attempt:'session'});}
  catch(err){if(panel.isConnected&&panel.open&&token===revision)status.textContent=tr(err.message);}
 });
}
function storageSize(bytes){return Number.isFinite(bytes)?(bytes/1024/1024).toFixed(1)+' MB':'Unavailable'}
async function refreshStorageStatus(){const target=$('storage-status');if(!target)return;const quota=await navigator.storage?.estimate?.().catch(()=>null);const db=await openVaultDb().catch(()=>null);let htmlCount='unavailable';if(db){try{htmlCount=await new Promise((resolve,reject)=>{const tx=db.transaction('reports'),q=tx.objectStore('reports').count();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}catch{}db.close()}
 target.textContent=`${state.reports.length} structured reports · ${htmlCount} report HTML / comparison evidence files · ${reportStorageBlocked?'Report storage needs recovery':reportDbReady?'IndexedDB report storage active':'Report storage unavailable'} · Browser usage ${storageSize(quota?.usage)} / quota ${storageSize(quota?.quota)}. Storage limits are browser-controlled.`}
async function refreshPerformanceStatus(){const el=$('performance-status');if(!el)return;let quota=null,persisted=null;try{quota=await navigator.storage?.estimate?.();persisted=await navigator.storage?.persisted?.()}catch{}if(!el.isConnected)return;const tr=x=>window.MIDIR_I18N?.t(x)||x,timing=n=>Number.isFinite(n)?Math.round(n)+' ms':tr('Pending');el.textContent=tr('First interface')+': '+timing(perfFirstRender)+' · '+tr('Startup data')+': '+timing(perfHydrated)+' · '+tr('Browser storage')+': '+storageSize(quota?.usage)+' / '+storageSize(quota?.quota)+' · '+tr('Persistent storage')+': '+tr(persisted===true?'Granted':persisted===false?'Not granted':'Unavailable')+' · '+tr('Direct file save')+': '+tr(typeof window.showSaveFilePicker==='function'?'Available':'Unavailable');}
// Keep prepared backup available for a fresh user gesture. Dialog lives outside the page renderer.
let backupBusy=false,backupFeedback='',backupUrl='',backupName='Companion-Profile-Backup.json',backupController=null,backupTemp=null,backupMigrationTemp=null,backupRestoring=false,backupProgressAt=0;
function backupProgress(label,done,total,bytes){const now=performance.now();if(done!==total&&now-backupProgressAt<250)return;backupProgressAt=now;const suffix=Number.isFinite(bytes)?' · '+storageSize(bytes):'';if(!companionPrefs().secretSauce){backupFeedbackUpdate(window.MIDIR_I18N?.t('Processing backup…')||'Processing backup…');return;}backupFeedbackUpdate((window.MIDIR_I18N?.t(label)||label)+' · '+done+' / '+total+suffix);}
async function releasePreparedBackup(){if(backupUrl)URL.revokeObjectURL(backupUrl);backupUrl='';if(backupTemp){const t=backupTemp;backupTemp=null;try{await t.dir.removeEntry(t.name)}catch{}}}
async function releaseMigrationBackup(){if(backupMigrationTemp){const t=backupMigrationTemp;backupMigrationTemp=null;try{await t.dir.removeEntry(t.name)}catch{}}}
async function openBackupSpool(){if(!navigator.storage?.getDirectory)return null;let dir,name;try{dir=await (await navigator.storage.getDirectory()).getDirectoryHandle('midir-backup-temp-v1',{create:true});name='backup-'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.zip';const handle=await dir.getFileHandle(name,{create:true});if(typeof handle.createWritable!=='function')throw Error('Disk-backed backup unavailable');const sink=await handle.createWritable();return {dir,name,handle,sink};}catch{if(dir&&name)try{await dir.removeEntry(name)}catch{}return null;}}
const backupExportHelp='Includes game and training progress, achievements, workshop inventories, notes and settings.';
const backupStandardHelp='Includes progress, achievements, settings and report history. Original reports and detailed evidence must be supplied again.';
const backupTransferHelp='Recommended when moving to a new device. Includes all progress and all reports and detailed evidence still stored here. Previously compacted reports still need their original files.';
function backupStatusMarkup(){return `<div class="profile-backup-status" ${!backupFeedback&&!backupUrl?'hidden':''}><p class="hint" role="status" aria-live="polite">${esc(backupFeedback)}</p>${backupController?`<button type="button" data-backup-cancel ${backupController.signal.aborted?'disabled':''}>${backupRestoring?'Cancel restore':'Cancel backup'}</button>`:''}${backupUrl?`<a class="profile-backup-link" href="${esc(backupUrl)}" download="${esc(backupName)}">Download prepared backup</a>`:''}</div>`;}
function backupFeedbackUpdate(text){backupFeedback=text;document.querySelectorAll('.profile-backup-status').forEach(el=>{el.outerHTML=backupStatusMarkup()});document.querySelectorAll('#profile-backup-dialog [data-backup-operation],#profile-backup-dialog [data-backup-close],#backup-picker').forEach(el=>{el.disabled=backupBusy});window.MIDIR_I18N?.apply($('profile-backup-dialog')||document);}
function syncBackupDialogMode(){const dlg=$('profile-backup-dialog');if(!dlg)return;
 const advanced=companionPrefs().secretSauce,mode=advanced?'advanced':'basic';if(dlg.dataset.backupMode===mode)return;
 if(dlg.dataset.backupMode){releasePreparedBackup();backupFeedback='';}
 dlg.dataset.backupMode=mode;
 const options=advanced?[['standard','Standard',backupStandardHelp],['transfer','Transfer',backupTransferHelp],...(typeof window.showSaveFilePicker==='function'?[['transfer-direct','Save Transfer directly','Write the archive to a selected file without retaining the full ZIP in memory.']]:[])]:[['standard','Export',backupExportHelp]];
 dlg.querySelector('.profile-backup-options').innerHTML=options.map(([mode,label,help])=>`<div class="profile-backup-option"><button type="button" class="${mode==='transfer'?'primary':''}" data-backup-operation="${mode}" title="${esc(help)}" aria-describedby="backup-${mode}-help">${label}</button><button type="button" class="subtle profile-backup-info" aria-label="${label} information" aria-expanded="false" data-backup-info="${mode}">ⓘ</button><small id="backup-${mode}-help" class="profile-backup-tip" role="tooltip">${esc(help)}</small></div>`).join('');
 backupFeedbackUpdate(backupFeedback);
}
function openBackupDialog(){let dlg=$('profile-backup-dialog');if(!dlg){dlg=document.createElement('dialog');dlg.id='profile-backup-dialog';dlg.className='profile-backup-dialog';dlg.setAttribute('aria-labelledby','profile-backup-title');dlg.innerHTML=`<div class="profile-backup-heading"><h2 id="profile-backup-title">Backup</h2><button type="button" class="subtle" data-backup-close aria-label="Close">×</button></div><label for="backup-picker">Restore from backup</label><input id="backup-picker" type="file" accept=".json,.zip,application/json,application/zip"><small class="hint">Restoring replaces current progress after confirmation.</small><h3>Export backup</h3><div class="profile-backup-options"></div>${backupStatusMarkup()}`;document.body.appendChild(dlg);dlg.addEventListener('cancel',e=>{if(backupBusy)e.preventDefault()});dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-backup-close')){if(!backupBusy)dlg.close();return;}if(b.hasAttribute('data-backup-cancel')){backupController?.abort();b.disabled=true;backupFeedbackUpdate(backupRestoring?'Cancelling restore…':'Cancelling backup…');return;}if(b.dataset.backupOperation)return vaultFullBackup(b.dataset.backupOperation);if(b.dataset.backupInfo){const on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(on));b.closest('.profile-backup-option').classList.toggle('show-tip',on)}});}
 // Recovery page uses the same picker without creating a duplicate id.
 syncBackupDialogMode();if(!dlg.open)dlg.showModal();backupFeedbackUpdate(backupFeedback);
}
function backupWait(promise){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Local storage is not responding. Try again after closing other Companion tabs.')),30000)})]).finally(()=>clearTimeout(timer));}
async function vaultFullBackup(mode='transfer'){return prepareProfileBackup(mode==='transfer-direct'?'transfer':mode,false,mode==='transfer-direct');}
async function prepareProfileBackup(mode,migration,direct=false){
 if(backupBusy||reportDetailsLoading)return;if(!['standard','transfer'].includes(mode)||(!companionPrefs().secretSauce&&mode==='transfer'&&!migration))return;
 if(bundleImportBusy||bundleSelectionBusy||archiveBusy){backupFeedbackUpdate('Finish the current operation before exporting a backup.');return;}
 backupBusy=true;backupController=migration?null:new AbortController();backupProgressAt=0;let zip=null,sink=null,spool=null;const checkCancel=()=>{if(backupController?.signal.aborted)throw Error('Backup cancelled.');};backupFeedbackUpdate('Preparing profile backup…');
 try{
  // Native picker must run synchronously from the user gesture, before storage awaits.
  const releaseOld=migration?releaseMigrationBackup():releasePreparedBackup();
  if(direct){const handle=await window.showSaveFilePicker({suggestedName:'Companion-Transfer-Backup.zip',types:[{description:'ZIP backup',accept:{'application/zip':['.zip']}}]});sink=await handle.createWritable();}
  await releaseOld;checkCancel();await window.MIDIR_LAZY_FEATURES?.all();checkCancel();
  await backupWait(reportStorageReady);if(reportStorageBlocked)throw Error('Local report storage needs recovery. Your saved data has not been changed.');
  const L=MIDIR_PROFILE_BACKUP.limits,source=state.reports.slice(),deferred=reportDetailsDeferred;
  const data={type:'midir-companion-backup',version:3,mode,data:JSON.parse(JSON.stringify({...state,reports:[]})),trainingExtras:{specialUpgrade:window.MIDIR_SPECIAL_UPGRADE?.exportState(),herbs:window.MIDIR_HERBS?.exportState(),pig:window.MIDIR_PIG?.exportState(),reforge:window.MIDIR_REFORGE?.exportState(),erg:window.MIDIR_ERG?.exportState?.(),bb:window.MIDIR_BB?.exportState(),mpRhythm:window.MIDIR_MP_RHYTHM?.exportState(),frames:window.MIDIR_FRAMES?.exportState?.(),evTower:window.MIDIR_EV_DEFENSE?.exportState?.(),theta:window.MIDIR_THETA?.exportState?.(),vertrag:window.MIDIR_VERTRAG?.exportState?.(),pizza:window.MIDIR_PIZZA_UI?.exportState?.(),rush:window.MIDIR_RUSH_UI?.exportState?.(),ddr:window.MIDIR_DDR_UI?.exportState?.(),sgOath:window.MIDIR_SG_OATH?.exportState?.(),asInvaders:window.MIDIR_AS_INVADERS?.exportState?.(),asBonuses:window.MIDIR_AS_INVADERS?.bonuses?.(),language:window.MIDIR_I18N?.language?.(),movement:window.MIDIR_MOBILE_MOVE?.current?.()}};
  data.trainingExtras=JSON.parse(JSON.stringify(data.trainingExtras));
  const comparisons=data.data.burstComparisons||[];
  if(source.length>(mode==='transfer'?(L.largeReports||L.reports):L.reports)||(data.data.metricMilestones||[]).length>L.milestones||(data.data.marks||[]).length>L.marks||new Blob([JSON.stringify(data.trainingExtras)]).size>L.extras||comparisons.length>20)throw Error('Profile exceeds backup restore safety limits.');
  let blob;
  if(mode==='standard'){
   // Compute summaries and bank credits only on a detached profile, never on live records.
   for(const [i,entry] of source.entries()){checkCancel();const r=await backupReadDetail(entry,deferred);let compact;if(r.archiveCompact){compact={...r,htmlSaved:false};}else{
    const digest=r.archiveDigest||await MIDIR_BUNDLE.sha(JSON.stringify(archiveIdentityPayload(r)));const prepared=!r.archiveSummary&&typeof archiveRotationAsync==='function'?await archiveRotationAsync(r,data.data.characterName,backupController?.signal):null;checkCancel();const original=state;let summary;
    try{state={...data.data,reports:[r]};summary=r.archiveSummary?{...r.archiveSummary,tuanEvidence:achTuanArchiveEvidence(r)}:archiveExtract(r,prepared);}finally{state=original}
    compact={...reportIndexEntry(r),bundleHistory:r.bundleHistory||[],archived:true,archiveCompact:true,archiveReason:'standard-backup',archiveSummary:summary,archiveDigest:digest,htmlSaved:false};}
    data.data.reports.push(compact);const original=state;try{state=data.data;archiveCredit(compact);state.metricMilestones=(state.metricMilestones||[]).filter(e=>e.reportId!==compact.id)}finally{state=original}backupProgress('Preparing profile summaries',i+1,source.length);await MIDIR_BUNDLE.pause();}
   comparisons.forEach(c=>c.backupFileOmitted=true);data.archivedHtml={};blob=new Blob([JSON.stringify(data)],{type:'application/json'});if(blob.size>L.legacy)throw Error('Standard backup exceeds 200 MiB.');backupName=companionPrefs().secretSauce?'Companion-Standard-Backup.json':'Companion-Backup.json';
  }else{
   if(!direct){spool=await openBackupSpool();if(spool)sink=spool.sink;}
   if(!sink&&source.length>L.reports)throw Error('This recording collection requires a disk-backed Transfer backup.');
   const files=[...source.filter(r=>r.htmlSaved),...comparisons.filter(c=>!c.backupFileOmitted)],count=source.length+files.length+1;
   zip=await MIDIR_PROFILE_BACKUP.writer({sink,signal:backupController?.signal,onProgress:({entries,bytes})=>backupProgress('Writing backup',entries,count,bytes)});data.files=[];
   for(let i=0;i<source.length;i++){checkCancel();const r=await backupReadDetail(source[i],deferred);await zip.add(`details/${i}.json`,JSON.stringify(r));data.data.reports.push(r.id);}
   for(const r of files){checkCancel();const html=await backupWait(readHtml(r.id));if(typeof html!=='string'||!html)throw Error('Stored file missing: '+r.name+'. Backup was not completed.');await zip.add(`files/${data.files.length}.txt`,html);data.files.push(r.id);}
   await zip.add('profile.json',JSON.stringify(data));backupFeedbackUpdate('Finalizing backup…');blob=await zip.finish();backupName='Companion-Transfer-Backup.zip';
   if(direct){backupFeedbackUpdate('Backup saved to selected file.');return;}
   if(spool){blob=await spool.handle.getFile();checkCancel();if(migration)backupMigrationTemp=spool;else backupTemp=spool;spool=null;}

  }
  checkCancel();if(migration){backupFeedbackUpdate('Backup ready.');return blob;}
  backupUrl=URL.createObjectURL(blob);backupFeedbackUpdate('Backup ready. If the download does not start, use the link below.');try{document.querySelector('#profile-backup-dialog .profile-backup-link')?.click()}catch{}
 }catch(err){try{if(zip)await zip.abort();else if(sink)await sink.abort();}catch{}if(spool)try{await spool.dir.removeEntry(spool.name)}catch{}backupFeedbackUpdate(backupController?.signal.aborted||err?.name==='AbortError'?'Backup cancelled.':'Backup unavailable: '+(err?.message||String(err)));}finally{backupController=null;backupBusy=false;backupFeedbackUpdate(backupFeedback);if(typeof requestReportRouteDetails==='function')requestReportRouteDetails();}
}
// Dedicated migration only; ordinary backup menu and restore visibility rules remain unchanged.
window.MIDIR_DESKTOP_PROFILE=Object.freeze({prepare:()=>location.protocol==='file:'&&!companionMobileMode()?prepareProfileBackup('transfer',true):null,prepareHosted:()=>location.protocol!=='file:'&&window.isSecureContext?prepareProfileBackup('transfer',true):null,releaseMigration:releaseMigrationBackup,restore:restoreProfileBackup,openRestore:openBackupDialog,feedback:()=>backupFeedback});
async function storagePersistentRequest(){try{if(!navigator.storage?.persist)throw Error('Persistent storage is not supported here');const ok=await navigator.storage.persist();message(ok?'Persistent storage was granted by the browser.':'Browser did not grant persistent storage. Your data remains available under normal browser retention rules.');refreshStorageStatus();refreshPerformanceStatus()}catch(e){message('Storage request unavailable: '+e.message)}}

// Temporary restore entries use array keys; real archive IDs are strings. No schema/key migration.
const backupStageKey=(token,id)=>['midir-backup-stage-v1',token,id];
function backupStageWrite(db,token,id,html){return new Promise((resolve,reject)=>{const tx=db.transaction('cold','readwrite');tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Backup staging failed'));tx.objectStore('cold').put(html,backupStageKey(token,id));});}
function backupStageRead(db,token,id){return new Promise((resolve,reject)=>{const tx=db.transaction('cold','readonly'),q=tx.objectStore('cold').get(backupStageKey(token,id));q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
function backupStageCleanup(db,token,ids){return new Promise((resolve,reject)=>{const tx=db.transaction('cold','readwrite'),os=tx.objectStore('cold');tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Backup staging cleanup failed'));for(const id of ids)os.delete(backupStageKey(token,id));});}
// Explicit recovery for abandoned temporary data, not live report files or downloaded backups.
async function cleanupOldBackupData(){if(backupBusy||archiveBusy||bundleImportBusy||bundleSelectionBusy)return message('Finish the current operation first.');if(!confirm('Remove temporary backup data older than seven days? Saved progress and downloaded backups are not affected.'))return;const cutoff=Date.now()-7*86400000;let db=null;
 try{db=await openVaultDb();await new Promise((resolve,reject)=>{const tx=db.transaction('cold','readwrite'),os=tx.objectStore('cold'),q=os.openKeyCursor();tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Temporary data cleanup failed'));q.onsuccess=()=>{const cur=q.result;if(!cur)return;const k=cur.key;if(Array.isArray(k)&&k.length===3&&k[0]==='midir-backup-stage-v1'&&/^\d+-[a-z0-9]+(?:-details)?$/.test(k[1])&&Number(k[1].split('-')[0])<cutoff)os.delete(k);cur.continue()};});}catch(e){return message('Temporary data cleanup unavailable: '+e.message)}finally{db?.close()}
 try{if(navigator.storage?.getDirectory){const root=await navigator.storage.getDirectory(),dir=await root.getDirectoryHandle('midir-backup-temp-v1');for await(const [name,h] of dir.entries()){const m=/^backup-(\d+)-[a-z0-9]+\.zip$/.exec(name);if(h.kind==='file'&&m&&Number(m[1])<cutoff&&name!==backupTemp?.name&&name!==backupMigrationTemp?.name)await dir.removeEntry(name)}}}catch(e){if(e.name!=='NotFoundError')return message('Temporary file cleanup unavailable: '+e.message)}message('Old temporary backup data cleared.');refreshPerformanceStatus();}
// Local diagnostic only. No report names, contents or profile data are sent anywhere.
function storageFailure(stage,cause){if(cause?.vaultStorageFailure)return cause;const error=new Error(String(cause?.message||cause||'Unknown storage error'));error.name=String(cause?.name||'Error');error.vaultStorageFailure=true;error.stage=stage;return error;}
function storageExplanation(error){const e=storageFailure('storage',error),tr=x=>window.MIDIR_I18N?.t(x)||x;let advice;
 const msg=e.message||'';
 if(e.name==='QuotaExceededError')advice='Browser storage quota exceeded. Check free disk space and browser storage limits; back up before removing data.';
 else if(e.name==='SecurityError'||e.name==='NotAllowedError'||e.name==='NotSupportedError'||e.name==='StorageUnavailable')advice='Browser storage access is unavailable or restricted. Open the hosted app in a regular browser window and check site storage permissions.';
 else if(e.name==='BlockedError'||e.name==='TimeoutError')advice='Browser storage is blocked or not responding. Close other Companion tabs or windows, reload and retry.';
 else if(e.name==='VersionError')advice='The local database version is incompatible. Update Companion, close other Companion tabs and reload. Do not delete the database.';
 else if(e.stage==='profile-read')advice='The saved profile could not be read. Reload Companion; keep any existing backups and do not clear browser data.';
 else if(e.name==='AbortError'||e.name==='UnknownError'||e.name==='InvalidStateError'||e.name==='NotFoundError')advice='The browser could not complete a database operation. Check free disk space and browser storage permissions, then restart the browser and retry.';
 else advice='Local storage could not be used. Reload Companion and run the storage diagnostic in Settings. Keep your original exports and do not clear browser data.';
 return tr(advice)+' ['+e.stage+' / '+e.name+']'+(msg?': '+msg.replace(/\s+/g,' ').slice(0,240):'');
}
function openVaultDb(){return new Promise((resolve,reject)=>{let q,done=false,timer;const fail=e=>{if(done)return;done=true;clearTimeout(timer);reject(storageFailure('database-open',e));};try{if(!window.indexedDB)throw Object.assign(Error('IndexedDB is unavailable'),{name:'StorageUnavailable'});q=window.indexedDB.open(vaultDbName,3);}catch(e){fail(e);return;}
 timer=setTimeout(()=>fail(Object.assign(Error('Database open timed out after 10 seconds'),{name:'TimeoutError'})),10000);
 q.onupgradeneeded=()=>{if(done){try{q.transaction.abort()}catch{}return;}try{for(const name of ['reports','details','cold'])if(!q.result.objectStoreNames.contains(name))q.result.createObjectStore(name);}catch(e){try{q.transaction.abort()}catch{}fail(e)}};
 q.onsuccess=()=>{const db=q.result;if(done){db.close();return;}done=true;clearTimeout(timer);db.onversionchange=()=>db.close();resolve(db)};q.onerror=()=>fail(q.error||Error('Database open failed'));q.onblocked=()=>fail(Object.assign(Error('Another connection is preventing database access'),{name:'BlockedError'}));})}
// A small round trip in a single transaction; no saved report is modified or retained.
async function probeReportStorage(){if(profileLoadError)throw storageFailure('profile-read',profileLoadError);const key='midir-storage-probe-'+Date.now()+'-'+Math.random().toString(36).slice(2);let added=false;
 try{if(localStorage.getItem(key)!==null)throw Error('Diagnostic key collision');localStorage.setItem(key,key);added=true;if(localStorage.getItem(key)!==key)throw Error('Profile storage read-back failed');}catch(e){throw storageFailure('profile-write',e)}finally{if(added)try{localStorage.removeItem(key)}catch(e){throw storageFailure('profile-cleanup',e)}}
 const db=await openVaultDb();try{await new Promise((resolve,reject)=>{let tx,timer,done=false,problem=null;const finish=e=>{if(done)return;done=true;clearTimeout(timer);e?reject(storageFailure('database-probe',e)):resolve()};try{tx=db.transaction(['reports','details'],'readwrite');tx.oncomplete=()=>finish(problem);tx.onabort=()=>finish(problem||tx.error||Object.assign(Error('Diagnostic transaction aborted'),{name:'AbortError'}));tx.onerror=e=>{problem=problem||e.target?.error||tx.error;};timer=setTimeout(()=>{problem=Object.assign(Error('Diagnostic transaction timed out'),{name:'TimeoutError'});try{tx.abort()}catch{}finish(problem)},10000);for(const name of ['reports','details']){const store=tx.objectStore(name);store.add(key,key);const read=store.get(key);read.onsuccess=()=>{if(read.result!==key){problem=Error('Diagnostic read-back failed: '+name);tx.abort();}};store.delete(key);}}catch(e){problem=e;try{tx?.abort()}catch{}finish(e)}})}finally{db.close()}
}
async function requireImportStorage(){if(reportStorageBlocked)throw reportStorageError||storageFailure('recovery',Error('Saved data could not be opened; reload to retry'));await probeReportStorage();if(!reportDbReady){await reportStorageInitialize();if(!reportDbReady||reportStorageBlocked)throw reportStorageError||storageFailure('initialize',Error('Report storage initialization failed'));}reportStorageError=null;}
async function runStorageDiagnostic(){const el=$('storage-diagnostic');if(!el)return;const tr=x=>window.MIDIR_I18N?.t(x)||x;if(backupBusy||archiveBusy||bundleImportBusy||bundleSelectionBusy||reportDetailsLoading||reportStartupPending){el.textContent=tr('Saved data is busy. Try again.');return;}el.textContent=tr('Checking local storage…');try{await probeReportStorage();el.textContent=tr('Profile storage and local database read/write checks passed.')+(reportStorageBlocked||!reportDbReady?' '+tr('Saved data still needs recovery. Reload Companion before importing.')+(reportStorageError?' '+storageExplanation(reportStorageError):''):'');}catch(e){el.textContent=storageExplanation(e);} }

async function storeHtml(id,html){const db=await openVaultDb();return new Promise((resolve,reject)=>{const tx=db.transaction('reports','readwrite');tx.objectStore('reports').put(html,id);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
async function readHtml(id){const db=await openVaultDb();return new Promise((resolve,reject)=>{const tx=db.transaction('reports');const req=tx.objectStore('reports').get(id);req.onsuccess=()=>{db.close();resolve(req.result)};req.onerror=()=>{db.close();reject(req.error)}})}
async function removeHtml(id){try{const db=await openVaultDb();await new Promise((resolve,reject)=>{const tx=db.transaction('reports','readwrite');tx.objectStore('reports').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.warn(e)}}
const vaultPlayers=r=>r.players.filter(p=>p.skills?.some(x=>Number(x.totalDamage??x.total)>0));
function participantStats(r,p){const report=r.reportPlayers?.find(x=>x.name===p.name);const skills=p.skills||[];const damage=skills.reduce((n,x)=>n+(Number(x.totalDamage??x.total??0)||0),0);const hasReportDamage=report?.damage!=null&&Number.isFinite(Number(report.damage)),hasReportDps=report?.dps!=null&&Number.isFinite(Number(report.dps));return {damage:hasReportDamage?Number(report.damage):damage,dps:hasReportDps?Number(report.dps):r.duration>0?damage/r.duration:null,deathCount:Array.isArray(p.deathTimes)?p.deathTimes.length:report?.deaths!=null&&Number.isFinite(Number(report.deaths))?Number(report.deaths):null,damageTaken:p.damageTaken??null,topHit:Math.max(0,...(report?.skills||skills).map(x=>Number(x.biggest??x.maxHit??0)||0)),duration:r.duration}}
function verifiedBossClear(r){if(r.provenance!=='companion-v1')return false;return [1,3].some(g=>gateForTarget(r,g).some(a=>a.complete===true))}
function skillRecordMap(p){const out=new Map();for(const sk of p.skills||[]){const name=String(sk.skillId??sk.id??sk.name??'').trim();if(!name)continue;const amount=Number(sk.biggest??sk.maxHit??0);if(Number.isFinite(amount)&&amount>0)out.set(name,Math.max(out.get(name)||0,amount))}return out}
function vaultDate(r){const n=Number(r.sessionStart);return n>1000000000?new Date(n*1000).toLocaleString():r.importedAt?new Date(r.importedAt).toLocaleString():'Unknown session date'}
function vaultArcana(p){return p.arcana?String(p.arcana):'Arcana unknown'}
// Bri survivor awards rely on exported death events, never negative HP / Deadly.
// One normal revival per gate; a second death is the normal permanent-down threshold.
// Harmonic Saint's exceptional self-revival is not inferred from death counts.
function briSurvivalEvidence(r,a,selected){
 if(!a.clear||!['bri-g1','bri-g2','bri-g3'].includes(a.group))return null;
 const people=(r.players||[]).filter(p=>p&&p.name&&p.entityId&&Array.isArray(p.deathTimes));
 if(!selected||!Array.isArray(selected.deathTimes)||people.length<2||people.length!==(r.players||[]).length)return null;
 const key=p=>String(p.entityId||p.name);
 if(new Set(people.map(key)).size!==people.length)return null;
 const self=people.find(p=>key(p)===key(selected));if(!self)return null;
 const count=p=>p.deathTimes.filter(t=>Number.isFinite(t)&&t>=a.start&&t<=a.end).length;
 const others=people.filter(p=>key(p)!==key(self));
 const encounterArcana=p=>{
  const matching=rhEncounter({r,p}).find(w=>w.start<a.end&&w.end>a.start);
  return matching?rhEncounterArcana(r,p,matching).arc:rhArcana(p.arcana);
 };
 const isSaint=p=>encounterArcana(p)==='hs';
 const arcanaKnown=p=>!!encounterArcana(p);
 return {selfDeaths:count(self),others,counts:others.map(count),isSaint,arcanaKnown,
   // Last One Standing permits a still-standing HS, but must *prove* each
   // other player is a non-HS who has used the normal revive and died again.
   finalDps:others.every(p=>arcanaKnown(p)&&(isSaint(p)||count(p)>=2))
     &&others.some(p=>arcanaKnown(p)&&!isSaint(p)&&count(p)>=2)};
}
// Compact, character-scoped attempt facts. Only the current report needs deep evidence.
function vaultAttemptBurst(player,attempt){const samples=(player.damageEvents||[]).filter(e=>Number.isFinite(Number(e.time))&&e.time>=attempt.start&&e.time<=attempt.end).map(e=>({t:Number(e.time),d:Math.max(0,Number(e.totalDamage)||0)})).sort((x,y)=>x.t-y.t);let best=0,rolling=0,left=0;for(let right=0;right<samples.length;right++){rolling+=samples[right].d;while(samples[right].t-samples[left].t>10)rolling-=samples[left++].d;best=Math.max(best,rolling)}return best}
function vaultHistoryRecord(r){
 const A=window.MIDIR_ANALYSIS,p=chosenPlayer(r);if(!A||!p)return null;
 const attempts=A.encounters(r),meta={id:r.id,sessionStart:r.sessionStart,importedAt:r.importedAt,targetScope:r.targetScope,burstWindow:r.burstWindow,recordingDate:r.recordingDate},recordStats=participantStats(r,p),skillRecords=skillRecordMap(p),clear=verifiedBossClear(r);
 return {r:meta,p:{name:p.name,deathTimes:Array.isArray(p.deathTimes)},recordStats,skillRecords,clear,attemptCount:attempts.length,attempts:attempts.map(a=>({a:{group:a.group,origin:a.origin,name:a.name,start:a.start,end:a.end,duration:a.duration,clear:a.clear},deaths:p.deathTimes?.filter(t=>t>=a.start&&t<=a.end).length??null,support:!!A.debuffs(r,a).players.get(p.entityId)?.categories.length,burst:vaultAttemptBurst(p,a),personal:A.personalWindow(r,a,p)}))};
}
function vaultHistoryEarlier(r,history){const earlier=[];for(const row of history){if(!row||row.r.id===r.id||achDateOrder(row.r)>achDateOrder(r))continue;for(const a of row.attempts)earlier.push({...a,r:row.r,p:row.p,recordStats:row.recordStats,skillRecords:row.skillRecords,clear:row.clear,attemptCount:row.attemptCount});}return earlier;}
function vaultEventsForImport(r,priorHistory=null,milestones=state.metricMilestones){
 const A=window.MIDIR_ANALYSIS;if(!A)return [];
 const p=chosenPlayer(r);if(!p)return [];
 const events=[];const attempts=A.encounters(r);
 const earlier=vaultHistoryEarlier(r,priorHistory??state.reports.map(vaultHistoryRecord));
 for(let i=0;i<attempts.length;i++){
  const a=attempts[i],stats=A.personalWindow(r,a,p),coverage=A.debuffs(r,a),owned=coverage.players.get(p.entityId);
  const common={reportId:r.id,encounter:a.name,attemptKey:a.key,player:p.name,date:achRecordingDate(r),dateSource:achRecordingDate(r)==null?'unknown':'recording'};
  const deaths=p.deathTimes?.filter(t=>t>=a.start&&t<=a.end).length??null;
  const prev=earlier.filter(x=>x.a.group===a.group&&x.a.origin===a.origin&&x.r.targetScope===r.targetScope)
   .sort((x,y)=>achDateOrder(y.r)-achDateOrder(x.r))[0];
  if(a.clear&&deaths===0&&!events.some(x=>x.type==='first-deathless'&&x.encounter===a.name)&&!earlier.some(x=>x.a.group===a.group&&x.a.clear&&x.deaths===0)){
   events.push({...common,type:'first-deathless',title:'Untouchable!',detail:`A verified deathless ${a.name} clear (attempt ${a.attempt})!`,magnitude:30,evidence:'attempt clear and recorded deaths'});
  }
  // A first clear requires explicit defeat/clear evidence, not just a target disappearing.
  if(a.clear&&!earlier.some(x=>x.a.group===a.group&&x.a.clear)&&!events.some(x=>x.type==='first-clear'&&x.encounter===a.name)){
   events.push({...common,type:'first-clear',title:'First boss clear!',detail:`Your first verified ${a.name} clear in the Vault. A real defeat, not just a disappearing target.`,magnitude:32,evidence:'verified attempt clear and selected character present'});
  }
  const survivor=briSurvivalEvidence(r,a,p);
  if(survivor&&survivor.selfDeaths===0&&!A.partialParty(r)){
   if(survivor.counts.every(n=>n>=1))events.push({...common,type:'sole-survivor',title:'Sole Survivor!',detail:`You completed ${a.name} without a recorded death while every other recorded party member fell at least once.`,magnitude:35,evidence:'verified Bri Leith gate clear and complete party death timestamps, scoped to this gate'});
   if(survivor.finalDps)events.push({...common,type:'last-one-standing',title:'Last One Standing!',detail:`The others have fallen, but you weren't finished yet. You brought ${a.name} home.`,magnitude:55,evidence:'verified gate clear, player deathless; every other identified non-Harmonic Saint used their normal revival and died again; Harmonic Saints exempt'});
  }
  if(survivor&&survivor.others.filter(o=>survivor.arcanaKnown(o)&&!survivor.isSaint(o)&&o.deathTimes.filter(t=>t>=a.start&&t<=a.end).length>=2).length>=2){
   events.push({...common,type:'against-all-odds',title:'Against All Odds!',detail:`Your party finished ${a.name} after at least two other fighters exhausted their normal revives.`,magnitude:40,evidence:'verified Bri Leith gate clear, identified non-Harmonic Saint teammates and two in-gate recorded deaths each'});
  }
  // Count distinct attributed status groups, never raw repeat applications.
  if(owned?.categories.length>=2){
   const named=owned.categories.map(id=>A.categories.find(c=>c.id===id)?.name||id);
   events.push({...common,type:'debuff-variety',title:'More than one way to help!',detail:`You contributed ${named.length} distinct tracked debuff groups in ${a.name}: ${named.join(', ')}. Attribution includes identified attackers or unique nearby hit evidence; this is not uptime or a cast count.`,magnitude:16,evidence:'distinct attributed boss status categories'});
  }
  if(owned?.categories.length){
   const supportHistory=earlier.filter(v=>v.a.group===a.group&&v.support);
   if(supportHistory.length>=2&&[3,5,10].includes(supportHistory.length+1))events.push({...common,type:'debuff-regular',title:'Debuff Regular!',detail:`Contributed a tracked boss debuff in ${supportHistory.length+1} separate ${a.name} attempts.`,magnitude:(supportHistory.length+1)*5,tier:supportHistory.length+1,evidence:'observed statuses with player attribution or unique hit correlation'});
   const names=owned.categories.map(id=>A.categories.find(c=>c.id===id)?.name||id);
   events.push({...common,type:'debuff-contributor',title:'Every debuff helps!',detail:`You contributed ${names.join(', ')} against ${a.name} (attempt ${a.attempt}). Attribution: ${owned.credits.some(c=>c.method==='recorded-attacker')?'recorded attacker and/or':'only'} nearby skill-hit correlation; see the evidence panel.`,magnitude:12,evidence:'boss status and player attacker ID / correlated skill damage'});
  }
  if(owned?.early.some(x=>x.time>=a.spawnAt&&x.time-a.spawnAt<=10)){
   const first=owned.early.find(x=>x.time>=a.spawnAt&&x.time-a.spawnAt<=10),after=first.time-a.spawnAt;
   events.push({...common,type:'early-debuff',title:'Quick on the draw!',detail:`You helped apply ${first.name} ${after.toFixed(1)}s after boss appearance in ${a.name} (attempt ${a.attempt}).`,magnitude:20,evidence:'boss appearance, condition start, supported player attribution'});
  }
  // Party achievement: the nine required boss icons appeared at least once.
  // No source attribution and no claim of simultaneous coverage.
  const complete=A.fullCoverage(r,a);
  if(a.clear&&complete.complete){events.push({...common,type:'full-party-coverage',title:'Full Party Coverage!',detail:`All ${complete.required} debuff slots appeared on ${a.name} during a verified clear: ${complete.slots.map(s=>s.name).join(', ')}. Checks recorded boss icons, regardless of source; not a continuous-uptime award.`,magnitude:90,evidence:'nine independent condition-icon slots across verified boss attempt'});}
  // To the Nines: 7/9 simultaneous slot uptime for >=97% of a verified clear.
  const nines=A.toTheNines(r,a);
  if(a.clear&&nines.eligible&&nines.qualified){events.push({...common,type:'to-the-nines',title:'To the Nines!',detail:`You kept the boss dressed up: at least seven of nine effects were active simultaneously for ${(nines.fraction*100).toFixed(2)}% of the ${a.name} fight (${nines.coveredSeconds.toFixed(1)} of ${nines.duration.toFixed(1)} seconds).`,magnitude:97,evidence:'timed boss condition intervals, 7/9 concurrent icons, >=97% verified combat window'});}
  // Six minutes of all nine simultaneously active, with no refresh gap.
  const dressed=A.perfectlyDressed(r,a);
  if(a.clear&&dressed.qualified)events.push({...common,type:'perfectly-dressed',title:'Perfectly Dressed!',detail:`All nine debuff effects stayed active together for ${(dressed.longestRun/60).toFixed(2)} uninterrupted minutes during ${a.name}.`,magnitude:360,evidence:'nine distinct concurrent boss debuff slots, continuous interval coverage and verified clear'});
  // Gate mission timers are 20/20/30 minutes. Evidence is boss-combat time,
  // not total mission elapsed time; don't represent it as a mission clear timer.
  const gateLimit=a.group==='bri-g1'||a.group==='bri-g2'?1200:a.group==='bri-g3'?1800:null;
  if(a.clear&&gateLimit){
   if((a.group==='bri-g1'||a.group==='bri-g2'?a.duration>=1020:a.duration>1500))events.push({...common,type:'long-haul',title:'The Long Haul!',detail:`That ${a.name} fight took a very long time, but you saw it through and cleared it.`,magnitude:a.duration,evidence:'verified clear and observed boss-combat duration, not full mission timer'});
   const clears=earlier.filter(x=>x.a.clear&&['bri-g1','bri-g2','bri-g3'].includes(x.a.group)&&x.r.targetScope===r.targetScope&&x.p.name===p.name).map(x=>({group:x.a.group,seconds:x.a.duration,reportId:x.r.id}));
   // Distinct sessions only: one verified gate combat under half its mission limit.
   if(a.duration<gateLimit/2){
    const eligible=new Map();for(const e of clears){const limit=e.group==='bri-g3'?1800:1200;if(e.seconds<limit/2)eligible.set(e.reportId,e)}
    eligible.set(r.id,{group:a.group,seconds:a.duration,reportId:r.id});
    if(eligible.size>=5&&!milestones.some(x=>x.type==='clockwork'&&x.player===p.name))events.push({...common,type:'clockwork',title:'Clockwork!',detail:'Five distinct verified Bri Leith gate fights, each finished in less than half that gate’s mission time allowance. Fast fights, consistent results.',magnitude:5,evidence:'five distinct verified gate boss-combat intervals, each below half of 20/30-minute mission allowance; not total mission duration'});
   }
  }
  // Burst is measured from timestamped personal hit groups, not cast counts.
  const thisBurst=vaultAttemptBurst(p,a),priorBurst=Math.max(0,...earlier.filter(x=>x.a.group===a.group&&x.a.origin===a.origin&&x.r.targetScope===r.targetScope).map(x=>x.burst));
  if(a.clear&&priorBurst>0&&thisBurst>priorBurst)events.push({...common,type:'burst-brilliance',title:'Burst of Brilliance!',detail:`New personal best for recorded damage within ten seconds during ${a.name}: ${fmt(Math.round(thisBurst))}.`,magnitude:Math.round(thisBurst),evidence:'timestamped all-target personal damage-hit groups in a ten-second attempt window; not boss-only damage'});
  // Never Off Duty: consecutive matched *verified clears* with attributable
  // debuff evidence in each, not mere presence of an effect on the boss.
  if(a.clear&&owned?.categories.length){const priorClears=earlier.filter(x=>x.a.group===a.group&&x.a.clear&&x.r.targetScope===r.targetScope).sort((u,v)=>achDateOrder(v.r)-achDateOrder(u.r));let streak=1;for(const x of priorClears){if(!x.support)break;streak++;}if(streak>=3&&!milestones.some(x=>x.type==='never-off-duty'&&x.encounter===a.name&&x.player===p.name))events.push({...common,type:'never-off-duty',title:'Never Off Duty!',detail:`You personally contributed an attributable boss debuff in ${streak} successive verified ${a.name} clears.`,magnitude:streak,evidence:'attributed status contributions across distinct verified boss clears'});}
  // Consistent performance milestones use prior verified attempt history.
  const history=earlier.filter(x=>x.a.group===a.group&&x.a.origin===a.origin&&x.a.clear&&x.p.deathTimes&&x.r.targetScope===r.targetScope).sort((x,y)=>achDateOrder(x.r)-achDateOrder(y.r));
  if(a.clear&&deaths===0&&history.length){let streak=1;for(let k=history.length-1;k>=0;k--){if(history[k].deaths===0)streak++;else break;}
    if([3,5,10].includes(streak))events.push({...common,type:'reliable-finisher',title:`Reliable Finisher · ${streak} clears`,detail:`${streak} consecutive recorded verified deathless clears of ${a.name}.`,magnitude:streak*10,evidence:'verified clear flags and in-attempt death timestamps',tier:streak});
  }
  if(a.clear&&history.length){const fastest=Math.min(...history.map(v=>v.a.duration));
   if(a.duration<fastest){let streak=1;const sorted=history.map(v=>v.a.duration);for(let k=sorted.length-1;k>0&&sorted[k]<Math.min(...sorted.slice(0,k));k--)streak++;
    if(streak>=2)events.push({...common,type:'personal-best-streak',title:'Personal Best Streak!',detail:`Another verified ${a.name} combat-time record; ${streak} successive record-setting clears.`,magnitude:streak*12,evidence:'verified combat durations, not dungeon clear times',tier:streak});
   }
  }
  const priorAttempts=earlier.filter(v=>v.a.group===a.group&&v.a.origin===a.origin&&v.p.deathTimes&&v.r.targetScope===r.targetScope).sort((u,v)=>achDateOrder(v.r)-achDateOrder(u.r));
  if(a.clear&&priorAttempts.length){const last=priorAttempts[0],oldD=last.deaths;
    if((!last.a.clear||oldD>0)&&deaths===0&&(a.duration<last.a.duration||!last.a.clear))events.push({...common,type:'the-comeback',title:'The Comeback!',detail:`After an unfinished or death-marked ${a.name} attempt, you returned with a verified deathless clear.`,magnitude:44,evidence:'prior attempt result and current verified deathless clear'});
  }
  if(a.clear){const record=earlier.filter(v=>v.a.group===a.group&&v.a.clear&&v.a.origin===a.origin);if(record.length){const best=Math.min(...record.map(v=>v.a.duration));if(a.duration<best){const improvement=Math.round(100*(best-a.duration)/best);if(improvement>=5)events.push({...common,type:'speedrunner-journey',title:'Speedrunner’s Journey!',detail:`New verified ${a.name} combat record: ${best.toFixed(1)}s → ${a.duration.toFixed(1)}s (−${improvement}%).`,magnitude:improvement,evidence:'comparable verified boss combat times, not dungeon times',tier:improvement>=25?3:improvement>=10?2:1});}}}
  if(!prev)continue;
  const prevDeaths=prev.deaths;
  if(prevDeaths!==null&&deaths!==null&&deaths<prevDeaths){
   events.push({...common,type:'fewer-deaths',title:'Fewer falls!',detail:`Recorded deaths improved from ${prevDeaths} to ${deaths} in individual ${a.name} attempts.`,magnitude:50,evidence:'time-bounded death event counts'});
   if(deaths===0&&a.clear)events.push({...common,type:'deathless',title:'Deathless improvement!',detail:`You improved from ${prevDeaths} recorded deaths to a verified deathless ${a.name} clear.`,magnitude:100,evidence:'verified attempt clear and time-bounded death events'});
  }else if(a.clear&&prev.a.clear&&deaths===0&&prevDeaths===0){
   events.push({...common,type:'fewer-deaths',title:'Fewer Falls · Zero maintained!',detail:`Another verified deathless ${a.name} clear. You kept your falls at zero.`,magnitude:100,evidence:'successive verified clears and time-bounded death events'});
  }
  if(a.clear&&prev.a.clear&&a.duration<prev.a.duration){
   const pct=100*(1-a.duration/prev.a.duration);
   events.push({...common,type:'faster-combat',title:'Faster boss attempt!',detail:`Verified ${a.name} combat shortened from ${prev.a.duration.toFixed(1)}s to ${a.duration.toFixed(1)}s (−${pct.toFixed(1)}%). This is not dungeon-clear time.`,magnitude:pct,evidence:'verified boss clear + per-attempt boundaries'});
  }
  // Same encounter group, export scope and bounded windows; observed hit groups
  // can include other targets, so describe the achievement as recorded damage only.
  const old=prev.personal;
  if(stats&&old&&stats.damage>0&&old.damage>0&&stats.damage>=old.damage*1.2&&r.targetScope===prev.r.targetScope){
   const pct=100*(stats.damage/old.damage-1);
   events.push({...common,type:'attempt-damage',title:'More damage in the fight!',detail:`Recorded personal damage within the ${a.name} attempt increased ${pct.toFixed(1)}% (${fmt(Math.round(old.damage))} → ${fmt(Math.round(stats.damage))}). This is damage-hit evidence, not boss-only damage or a rotation grade.`,magnitude:pct,evidence:'personal timestamped damage-hit groups in two matched attempt windows'});
  }
  if(stats&&old&&stats.dps>old.dps+10000&&old.dps>0&&r.targetScope==='all-targets'){
   const pct=100*(stats.dps/old.dps-1);
   events.push({...common,type:'dps',title:'Active-window damage improved!',detail:`Observed all-target damage per second during ${a.name} increased ${pct.toFixed(1)}% between attempts. Not boss-only DPS or rotation quality.`,magnitude:pct,evidence:'all-target damage-hit groups inside matched encounter windows'});
  }
 }
 // Preserve report-wide largest-hit achievements only for two single-encounter
 // recordings of the same boss and export scope. Do not attribute a peak to a
 // particular boss phase or cast without event/target evidence.
 if(attempts.length===1){
  const a=attempts[0];
  const prev=earlier.filter(x=>x.a.group===a.group&&x.r.targetScope===r.targetScope&&x.attemptCount===1)
   .sort((x,y)=>achDateOrder(y.r)-achDateOrder(x.r))[0];
  if(prev){
   const common={reportId:r.id,encounter:a.name,attemptKey:a.key,player:p.name,date:achRecordingDate(r),dateSource:achRecordingDate(r)==null?'unknown':'recording'};
   const now=participantStats(r,p),was=prev.recordStats;
   if(now.topHit>0&&was.topHit>0&&now.topHit>was.topHit){
    const pct=100*(now.topHit/was.topHit-1);
    events.push({...common,type:'hit',title:'New biggest recording hit!',detail:`Your largest skill hit in a comparable ${a.name} report increased ${pct.toFixed(1)}%. The report may include supporting enemies; this is not proven boss-only damage.`,magnitude:pct,evidence:'HTML skill-summary biggest hit, report scope'});
   }
   const oldSkills=prev.skillRecords,newSkills=skillRecordMap(p);const wins=[];
   for(const [id,value] of newSkills){const prevVal=oldSkills.get(id);if(prevVal>0&&value>prevVal)wins.push({id,value,prevVal,pct:100*(value/prevVal-1)})}
   wins.sort((a,b)=>b.pct-a.pct);
   if(wins.length>=2)events.push({...common,type:'skill-specialist',title:'Skill Specialist!',detail:`${wins.length} distinct skills set new recorded single-hit peaks in comparable ${a.name} reports.`,magnitude:wins.length*8,tier:wins.length>=5?3:wins.length>=3?2:1,evidence:'per-skill reported highest hits, report scoped'});
   if(wins.length){const x=wins[0];const sk=p.skills.find(s=>String(s.skillId??s.name)===x.id);
    events.push({...common,type:'skill-hit',title:'Skill-specific peak!',detail:`${sk?.name||'Unidentified skill'} reached a new largest reported single hit (+${x.pct.toFixed(1)}%) in comparable ${a.name} recordings. Report-scope, not proven boss-only.`,magnitude:x.pct,evidence:'HTML per-skill biggest hit',additionalSkillRecords:wins.length});
   }
   if(now.damage>0&&was.damage>0&&now.damage>=was.damage*1.1){
    const pct=100*(now.damage/was.damage-1);
    events.push({...common,type:'total-damage',title:'More damage dealt!',detail:`Your total reported damage grew ${pct.toFixed(1)}% across comparable ${a.name} recordings. Raw report total, not rotation efficiency or boss-only damage.`,magnitude:pct,evidence:'report damage totals'});
   }
   if(now.damageTaken!==null&&was.damageTaken!==null&&(was.damageTaken>0&&now.damageTaken<was.damageTaken||(now.damageTaken===0&&was.damageTaken===0&&verifiedBossClear(r)&&prev.clear))){
    const held=now.damageTaken===0&&was.damageTaken===0;const pct=held?100:100*(1-now.damageTaken/was.damageTaken);
    events.push({...common,type:'taken',title:held?'Stronger Defense · Untouched again!':'Stronger defense!',detail:held?`Another verified ${a.name} clear with zero recorded damage taken.`:`You took ${pct.toFixed(1)}% less recorded damage in the comparable ${a.name} report.`,magnitude:pct,evidence:held?'verified clears and recorded damage taken':'recorded damage taken'});
   }
  }
 }
 return events;
}
function celebration(events){window.MIDIR_ACHIEVEMENT_DELIVERY?.refresh();}
let vaultViewerId=null;
function isolatedReportHtml(html){const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src \'none\'; object-src \'none\'; frame-src \'none\'; base-uri \'none\'; form-action \'none\'">';const prefix=/^(?:\uFEFF)?\s*(?:<!doctype\s+html[^>]*>\s*)?(?:<html\b[^>]*>\s*)?<head\b[^>]*>/i.exec(html);if(prefix)return html.slice(0,prefix[0].length)+policy+html.slice(prefix[0].length);const doctype=/^(?:\uFEFF)?\s*<!doctype\s+html[^>]*>/i.exec(html);return doctype?html.slice(0,doctype[0].length)+policy+html.slice(doctype[0].length):policy+html;}
async function viewReportInline(id){
  const r=state.reports.find(x=>x.id===id);
  if(!r)return;
  // Mobile reports deserve a full-height reader rather than a miniature inline frame.
  // Desktop preserves the original inline report experience.
  if(companionMobileMode())return openMobileReportReader(id);
  vaultViewerId=id;
  render();
  const host=$('vault-inline-content');
  if(!host)return;
  host.innerHTML=localLoadingMarkup('Loading archived report…');
  try{
    const html=await readHtml(id);
    if(vaultViewerId!==id||!$('vault-inline-content'))return;
    if(!html){host.innerHTML='<p class="hint">The original HTML is not archived for this entry. Re-import the original HTML file to attach it without duplicating your report.</p>';return}
    // The original self-contained Midir export carries its own plots, controls and data.
    // Sandbox report scripts so imported HTML cannot access Companion profile/storage.
    const frame=document.createElement('iframe');
    frame.className='vault-report-frame';
    frame.title='Midir report — '+r.name;
    frame.setAttribute('sandbox','allow-scripts allow-downloads');
    frame.setAttribute('referrerpolicy','no-referrer');
    frame.srcdoc=isolatedReportHtml(html);
    host.replaceChildren(frame);
    host.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){host.textContent='Unable to load archived HTML: '+e.message}
}
// The report is an unmodified saved export. Adapt only the in-memory viewing copy:
// injected script executes within the same opaque-origin sandbox as the report itself,
// never with access to Companion storage or its DOM.
function mobileReportViewingHtml(html){
 const helper=`<style id="midir-mobile-report-style">
 @media(max-width:760px){body{padding:10px!important;max-width:none!important;font-size:15px!important;overflow-wrap:anywhere}h1{font-size:1.3rem!important}.panel,.tile{padding:10px!important}#chart-wrap{overflow-x:auto;overflow-y:visible;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;border-radius:8px}#chart{display:block;max-width:none!important;height:auto!important;min-height:0!important}#tip{max-width:min(290px,80vw)!important;overflow-wrap:anywhere}button,select,input{min-height:40px!important} .top{grid-template-columns:repeat(2,minmax(0,1fr))!important} .hp-search,.controls{flex-wrap:wrap!important}}
 </style><script id="midir-mobile-report-helper">(function(){'use strict';
 let factor=1;const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function chart(){return document.getElementById('chart')}
 function wrap(){return document.getElementById('chart-wrap')}
 function resize(){const w=wrap(),svg=chart();if(!w||!svg)return;const base=w.clientWidth;if(base<40){setTimeout(resize,80);return}svg.style.width=Math.round(base*factor)+'px';svg.style.maxWidth='none';svg.style.height=Math.round(Math.max(190,Math.min(520,base*factor*.39)))+'px';}
 function action(cmd){const w=wrap(),svg=chart();if(cmd==='chart'){if(svg){svg.scrollIntoView({behavior:'instant',block:'start'});window.scrollBy(0,-12)}return}
 if(cmd==='fit')factor=1;else if(cmd==='in')factor=clamp(Math.round((factor+.5)*10)/10,1,3);else if(cmd==='out')factor=clamp(Math.round((factor-.5)*10)/10,1,3);
 resize();if(w&&cmd==='fit')w.scrollLeft=0;}
 window.addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.midirMobileReport!==1)return;action(e.data.command)});
 // iOS Safari and Android can change viewport size at different stages of rotation.
 // Reflow only the viewer copy; never reload the report or reset its chart zoom/scroll.
 let pending=false;function reflow(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;resize()})}
 window.addEventListener('resize',reflow);window.addEventListener('orientationchange',reflow);
 window.visualViewport?.addEventListener('resize',reflow);
 document.addEventListener('DOMContentLoaded',()=>{reflow();requestAnimationFrame(reflow);setTimeout(reflow,150);const w=wrap();if(w&&'ResizeObserver' in window)new ResizeObserver(reflow).observe(w);const svg=chart();if(svg){svg.addEventListener('click',e=>{if(!e.isTrusted)return;try{svg.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:e.clientX,clientY:e.clientY,pointerType:'mouse'}))}catch{}})}});
 })();<\/script>`;
 // Never write the helper back to the original archived HTML.
 return /<\/head\s*>/i.test(html)?html.replace(/<\/head\s*>/i,helper+'</head>'):html.replace(/<body([^>]*)>/i,(_m,attrs)=>'<body'+attrs+'>'+helper);
}
let mobileReportOverlay=null,mobileReportBlobUrl=null,mobileReportReflowQueued=false;
function mobileReportReflow(){
 if(!mobileReportOverlay||mobileReportReflowQueued)return;
 mobileReportReflowQueued=true;
 requestAnimationFrame(()=>{mobileReportReflowQueued=false;if(!mobileReportOverlay)return;
  // Visual viewport follows Android browser bars and iOS Safari rotation settling.
  // CSS uses dynamic viewport height; the message refreshes the chart in its sandbox.
  mobileReportOverlay.querySelector('iframe')?.contentWindow?.postMessage({midirMobileReport:1,command:'layout'},'*');
 });
}
function closeMobileReportReader(){
 if(!mobileReportOverlay)return;
 mobileReportOverlay.remove();mobileReportOverlay=null;
 if(mobileReportBlobUrl){URL.revokeObjectURL(mobileReportBlobUrl);mobileReportBlobUrl=null}
 document.body.classList.remove('midir-report-reading');
 document.removeEventListener('keydown',mobileReportEscape,true);
 window.removeEventListener('resize',mobileReportReflow);
 window.removeEventListener('orientationchange',mobileReportReflow);
 window.visualViewport?.removeEventListener('resize',mobileReportReflow);
}
function mobileReportEscape(e){if(e.key==='Escape'&&mobileReportOverlay){e.preventDefault();e.stopPropagation();closeMobileReportReader()}}
async function openMobileReportReader(id){
 const r=state.reports.find(x=>x.id===id);if(!r)return;
 closeMobileReportReader();
 const overlay=document.createElement('div');overlay.className='midir-report-reader';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Imported report full-screen reader');
 overlay.innerHTML=`<div class="midir-report-reader-head"><div class="midir-report-reader-title"><strong>${esc(r.encounter)}</strong><small>${esc(r.name)}</small></div><button class="midir-report-close" type="button" data-report-reader="close" aria-label="Close full-screen report">Close ✕</button></div><div class="midir-report-reader-controls" role="toolbar" aria-label="Report navigation and chart zoom"><button type="button" data-report-reader="chart">Jump to scatter</button><button type="button" data-report-reader="out" aria-label="Zoom chart out">−</button><button type="button" data-report-reader="fit">Fit</button><button type="button" data-report-reader="in" aria-label="Zoom chart in">+</button><span class="midir-report-zoom-label" aria-live="polite">100%</span></div><p class="midir-report-reader-hint">Pan or drag the scatter to explore time; tap data points for details. Zoom changes chart size, not report data.</p><div class="midir-report-reader-body">Loading report…</div>`;
 document.body.appendChild(overlay);mobileReportOverlay=overlay;document.body.classList.add('midir-report-reading');document.addEventListener('keydown',mobileReportEscape,true);
 window.addEventListener('resize',mobileReportReflow);window.addEventListener('orientationchange',mobileReportReflow);
 window.visualViewport?.addEventListener('resize',mobileReportReflow);
 const close=overlay.querySelector('[data-report-reader="close"]');close.focus({preventScroll:true});
 let level=1;const send=command=>overlay.querySelector('iframe')?.contentWindow?.postMessage({midirMobileReport:1,command},'*');
 overlay.addEventListener('click',e=>{const cmd=e.target.closest('[data-report-reader]')?.dataset.reportReader;if(!cmd)return;if(cmd==='close'){closeMobileReportReader();return}if(cmd==='in')level=Math.min(3,level+.5);else if(cmd==='out')level=Math.max(1,level-.5);else if(cmd==='fit')level=1;overlay.querySelector('.midir-report-zoom-label').textContent=Math.round(level*100)+'%';send(cmd)});
 try{const html=await readHtml(id);if(mobileReportOverlay!==overlay)return;const body=overlay.querySelector('.midir-report-reader-body');if(!html){body.textContent='The original interactive HTML is not retained. Re-import the original report to view its charts.';return}
 const frame=document.createElement('iframe');frame.className='midir-report-reader-frame';frame.title='Full-screen Midir report — '+r.name;frame.setAttribute('sandbox','allow-scripts allow-downloads');frame.setAttribute('referrerpolicy','no-referrer');// A blob URL avoids holding a multi-megabyte srcdoc attribute in the live DOM.
 mobileReportBlobUrl=URL.createObjectURL(new Blob([isolatedReportHtml(mobileReportViewingHtml(html))],{type:'text/html;charset=utf-8'}));
 frame.src=mobileReportBlobUrl;body.replaceChildren(frame);mobileReportReflow();
 }catch(err){if(mobileReportOverlay===overlay)overlay.querySelector('.midir-report-reader-body').textContent='Unable to load report: '+err.message}
}
function closeReportInline(){vaultViewerId=null;render()}
function openReport(id){
  if(companionMobileMode())return openMobileReportReader(id);
  // Open on the synchronous click stack before any async IndexedDB operation;
  // otherwise Chrome/Edge can block the new tab as a popup.
  const win=window.open('about:blank','_blank');
  if(!win){message('Your browser blocked the report tab. Allow popups for this file, then try again.');return;}
  win.document.title='Loading Midir report (safe preview)…';const policy=win.document.createElement('meta');policy.httpEquiv='Content-Security-Policy';policy.content="frame-src blob: about: data:; object-src 'none'";win.document.head.prepend(policy);
  win.document.body.textContent='Opening saved Midir report…';
  readHtml(id).then(html=>{
    if(!html){win.document.body.textContent='Original HTML not stored. Please re-import this report.';return;}
    const url=URL.createObjectURL(new Blob([isolatedReportHtml(html)],{type:'text/html;charset=utf-8'}));
    win.document.body.textContent='';const frame=win.document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts allow-downloads');frame.setAttribute('referrerpolicy','no-referrer');frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0';frame.src=url;win.document.body.appendChild(frame);
    setTimeout(()=>URL.revokeObjectURL(url),5*60*1000);
  }).catch(e=>{try{win.document.body.textContent='Unable to open: '+e.message}catch{} });
}
// Companion 279 — safety prompts before loading memory-heavy Discord exports.
// Browser quota estimates are advisory and cannot guarantee sufficient RAM.
async function companionMobileImportCheck(files,kind){
 if(!companionMobileMode())return true;
 const total=files.reduce((sum,file)=>sum+(Number(file.size)||0),0);
 if(!total)return true;
 const quota=await navigator.storage?.estimate?.().catch(()=>null);
 const used=Number(quota?.usage),max=Number(quota?.quota);
 const remaining=Number.isFinite(used)&&Number.isFinite(max)&&max>0?Math.max(0,max-used):null;
 const bulky=total>=12*1024*1024;
 const lowStorage=remaining!==null&&(remaining<100*1024*1024||total*3>remaining);
 const overflow=kind==='reports'&&state.reports.filter(r=>!reportIsArchived(r)).length+files.length>companionActiveReportLimit();
 if(!bulky&&!lowStorage&&!overflow)return true;
 const words=['Mobile '+kind+' caution:',`${files.length} file(s), ${storageSize(total)} selected.`,
  kind==='backup'&&files.every(f=>/\.zip$/i.test(f.name))?'ZIP restores stage records individually and may require substantial temporary device storage. Large individual records still require memory.':kind==='backup'?'JSON backups can require several times their file size in memory while restoring.':'Large HTML files can require several times their file size in memory while parsing.',
  overflow?'This import may move older active reports to the compact Archive (maximum 10 detailed active reports on mobile). ZIP and identified HTML imports keep their original HTML; older imports may require the original export for reactivation.':'',
  remaining===null?'Free browser storage could not be estimated.':`Browser-reported free storage: ${storageSize(remaining)} (estimate only).`,
  kind==='backup'&&!companionPrefs().secretSauce?'Very large backups can stress phone RAM; if restore fails, try desktop.':'Back up your profile and keep original exports before proceeding. Very large files can stress phone RAM; if import fails, try desktop or export a shorter recording.',
  'Continue?'];
 return confirm(words.join('\n\n'));
}
// 0.3.13: one individual-report pipeline for standalone and ZIP HTML.
function bundleScopeCovers(a,b){if(!a||!b)return false;const ids=s=>s.playerIds|| (s.playerId===null?null:[s.playerId]);const ap=ids(a.scope),bp=ids(b.scope);return (ap===null||bp!==null&&bp.every(id=>ap.includes(id)))&&(a.scope.targetId===null||a.scope.targetId===b.scope.targetId&&JSON.stringify(a.scope.targetEntityIds)===JSON.stringify(b.scope.targetEntityIds));}
async function bundleWriteRecord(r,html,prior){
 r.rhRevision=Date.now()+"-"+Math.random().toString(36).slice(2);
 if(!reportDbReady){if(reportStorageBlocked||r.retainOriginalHtml||prior?.retainOriginalHtml)throw reportStorageError||storageFailure('initialize',Error('Original HTML storage is unavailable; no report committed'));const index=prior?state.reports.indexOf(prior):-1;if(html!==null){r.htmlSaved=!!prior?.htmlSaved&&prior.bundleFileHash===r.bundleFileHash;}if(prior)state.reports[index]=r;else state.reports.push(r);if(!save()){if(prior)state.reports[index]=prior;else state.reports.pop();throw storageFailure('profile-write',profileSaveError||Error('Profile storage unavailable; no report committed'))}return;}
 const deferred=reportDetailsDeferred,slot=prior?state.reports.findIndex(x=>x.id===prior.id):-1,oldIndex=slot>=0?state.reports[slot]:null;
 if(prior&&slot<0)throw Error('Saved recording changed during import');
 const db=await openVaultDb();let oldHtml;
 try{if(prior&&html!==null){try{oldHtml=await readHtml(prior.id)}catch(e){throw storageFailure('report-read',e)}}
  const write=(record,body,remove=false)=>new Promise((res,rej)=>{const tx=db.transaction(['details','reports'],'readwrite'),details=tx.objectStore('details'),reports=tx.objectStore('reports');let failure=null;tx.oncomplete=res;tx.onerror=e=>{failure=failure||e.target?.error||tx.error};tx.onabort=()=>rej(failure||tx.error||Object.assign(Error('Report storage transaction failed'),{name:'AbortError'}));try{if(remove){details.delete(r.id);reports.delete(r.id)}else{details.put(record,r.id);if(body!==null){if(body===undefined)reports.delete(r.id);else reports.put(body,r.id)}}}catch(e){failure=e;try{tx.abort()}catch{rej(e)}}});
  try{await write(r,html)}catch(e){throw storageFailure('report-write',e)}const entry=deferred?{...reportIndexEntry(r),archived:r.archived}:r;if(prior)state.reports[slot]=entry;else state.reports.push(entry);
  if(!save()){const reason=profileSaveError||Error('Profile index could not be saved; report not committed');if(prior)state.reports[slot]=oldIndex;else state.reports.pop();try{await write(prior,html===null?null:oldHtml,!prior)}catch(e){reportStorageBlocked=true;reportStorageError=storageFailure('rollback',e);throw reportStorageError;}throw storageFailure('profile-write',reason)}
 }finally{db.close()}
}
function bundleHistory(prior,identity){const list=[...(prior?.bundleHistory||[])];for(const i of [prior?.bundleIdentity,identity])if(i&&!list.some(x=>x.scopeKey===i.scopeKey&&x.payloadHash===i.payloadHash))list.push(i);return list;}
function bundleCounts(){return {imported:0,duplicate:0,revised:0,variant:0,unsupported:0,rejected:0,errors:[],changed:false};}
function bundleStatus(c){const lang=window.MIDIR_I18N?.language?.()||'en';const labels=lang==='ko'?['가져옴','중복','수정본','범위 변형','지원되지 않음','거부됨']:lang==='es'?['importados','duplicados','revisiones','variantes','no compatibles','rechazados']:['imported','duplicates','revisions','scope variants','unsupported','rejected'];return ['imported','duplicate','revised','variant','unsupported','rejected'].map((k,i)=>`${c[k]} ${labels[i]}`).join(' · ')+(c.errors.length?' — '+c.errors.slice(0,30).join(' · ')+(c.errors.length>30?` (+${c.errors.length-30})`:''):'');}
async function parseRecordingAsync(source,filename){
 const local=()=>/\.ndjson$/i.test(filename)?cleanExport(window.MIDIR_SESSION_IMPORT.convert(source,filename).comp,null,filename):parseReport(source,filename);
 const worker=window.MIDIR_IMPORT_WORKER;
 if(!worker?.available())return local();
 try{return await worker.parse(source,filename);}catch(error){if(error?.recordingInvalid)throw error;console.warn('Report worker unavailable; using local parser',error);return local();}
}
async function bundlePrior(entry){if(!entry||!reportDetailsDeferred)return entry;let r;try{r=await reportDbRead(entry.id)}catch(e){throw storageFailure('report-read',e)}if(!r||r.id!==entry.id)throw storageFailure('report-read',Error('An indexed report is missing from the local database'));return r;}
async function importVaultReport(f,c){
 if(f.error)throw Error(f.error);if(f.unsupported){c.unsupported++;c.errors.push(f.name+': unsupported archive entry');return}
 const htmlFile=/\.html?$/i.test(f.name),content=f.html??(htmlFile?MIDIR_BUNDLE.decode(new Uint8Array(await f.arrayBuffer())):await f.text());
 if(/\.ndjson$/i.test(f.name)){let lines=1;for(let i=0;i<content.length;i++){if(content.charCodeAt(i)===10&&++lines>250000)break}if(lines>250000)throw Error('Session exceeds 250,000 events')}
 const identity=htmlFile?(f.fromZip?f.identity:await MIDIR_BUNDLE.identify(content)):null;
 const r=await parseRecordingAsync(content,f.name);
 if(!Array.isArray(r.players)||!Array.isArray(r.targets)||r.players.length>200||r.targets.length>5000)throw Error('Report exceeds entity safety limits');
 const fingerprint=JSON.stringify([r.sessionStart,r.title,r.duration,r.players.map(p=>[p.entityId,p.name,p.skills.length]),r.targets.map(t=>t.entityId)]);r.sourceFingerprint=hash(fingerprint);
 r.bundleIdentity=identity;r.bundleHistory=identity?[identity]:[];r.retainOriginalHtml=htmlFile&&(!!f.fromZip||!!identity);r.bundleFileHash=htmlFile?(f.fileHash??await MIDIR_BUNDLE.sha(content)):null;
 let stableOutcome=null;let prior=identity?state.reports.find(x=>x.bundleIdentity?.id===identity.id):null;
 if(prior){prior=await bundlePrior(prior);const chosen=prior.bundleIdentity,known=bundleHistory(prior).some(x=>x.scopeKey===identity.scopeKey&&x.payloadHash===identity.payloadHash);const same=chosen.scopeKey===identity.scopeKey;const upgrade=!same&&bundleScopeCovers(identity,chosen)&&!bundleScopeCovers(chosen,identity);const repairExact=!prior.playerScope&&chosen.payloadHash===identity.payloadHash;const attach=(same||repairExact)&&chosen.payloadHash===identity.payloadHash&&!prior.htmlSaved;
  if(!upgrade&&!attach){if(known){c.duplicate++;return}const next={...prior,bundleHistory:bundleHistory(prior,identity)};await bundleWriteRecord(next,null,prior);if(bundleHistory(prior).some(x=>x.scopeKey===identity.scopeKey))c.revised++;else c.variant++;return}
  r.bundleHistory=bundleHistory(prior,identity);stableOutcome=upgrade?'variant':'duplicate';
 }else{
  // Durable IDs are authoritative; heuristic matching is only for unidentified legacy reports.
  const exact=htmlFile&&state.reports.find(x=>x.bundleFileHash===r.bundleFileHash||x.archiveFileDigest===r.bundleFileHash);if(exact){if(exact.htmlSaved&&!exact.archiveCompact){if(r.retainOriginalHtml&&!exact.retainOriginalHtml){const detail=await bundlePrior(exact);await bundleWriteRecord({...detail,retainOriginalHtml:true},null,detail);}c.duplicate++;return}prior=exact;stableOutcome='duplicate';}
  const candidates=state.reports.filter(x=>(!identity||!x.bundleIdentity)&&(x.sourceFingerprint===r.sourceFingerprint||(!x.archiveCompact&&window.MIDIR_ANALYSIS.possibleRepeat(x,r))));
  if(!prior&&!identity&&state.reports.some(x=>x.archiveCompact&&x.archiveDigest)){const digest=await archiveParsedFingerprint(r);const verified=state.reports.find(x=>x.archiveCompact&&x.archiveDigest===digest);if(verified){prior=verified;stableOutcome='duplicate';}}
  if(!prior&&candidates.length){const old=candidates[0];if(old.bundleIdentity&&!identity){if(!confirm(`This older report may overlap with "${old.name}", but lacks a durable recording ID. Import it as a separate recording anyway? It may duplicate statistics. Cancel keeps the identified recording only.`)){c.rejected++;c.errors.push(f.name+': unverified legacy overlap; existing report retained');return}}
   else {if(old.archiveCompact){if(!old.archiveDigest||old.archiveDigest!==await archiveParsedFingerprint(r))throw Error('Compact archive requires a verified original export');}
   if(!confirm(`This session may already exist in your Vault as "${old.name}". Replace it with the selected report? Cancel retains the existing report.`)){c.rejected++;c.errors.push(f.name+': unverified legacy overlap; existing report retained');return}prior=old;}
  }
 }
 if(prior&&reportDetailsDeferred&&!Array.isArray(prior.players)&&!prior.archiveCompact)prior=await bundlePrior(prior);else if(prior&&reportDetailsDeferred&&prior.archiveCompact)prior=await bundlePrior(prior);
 r.id=prior?.id||(identity?'bundle-'+identity.id:'r'+hash(fingerprint+'|'+Date.now()+'|'+Math.random()));if(identity&&!prior&&state.reports.some(x=>x.id===r.id))throw Error('Conflicting local recording key');while(!prior&&state.reports.some(x=>x.id===r.id))r.id='r'+hash(r.id+'|'+Math.random());r.importedAt=prior?.importedAt||Date.now();r.archived=prior?.archived??null;r.archiveReason=prior?.archiveReason||null;r.isHtml=htmlFile||!!prior?.isHtml;r.htmlSaved=htmlFile||!!prior?.htmlSaved;
 if(prior?.archiveCompact){r.archiveSummary=prior.archiveSummary;r.archiveDigest=prior.archiveDigest;r.archiveFileDigest=prior.archiveFileDigest;r.archived=false;r.archiveReason=null;}r.retainOriginalHtml=r.retainOriginalHtml||!!prior?.retainOriginalHtml||!!prior?.archiveCompact&&htmlFile;r.bundleIdentity=r.bundleIdentity||prior?.bundleIdentity||null;
 if(!htmlFile&&prior?.bundleFileHash)r.bundleFileHash=prior.bundleFileHash;
 await bundleWriteRecord(r,htmlFile?content:null,prior);if(htmlFile&&!r.htmlSaved)c.errors.push(f.name+': original HTML storage unavailable; data-only legacy import');c.changed=true;window.MIDIR_DISTINCTIONS?.changed();if(!prior)c.imported++;else if(stableOutcome)c[stableOutcome]++;else c.revised++;
}
// Bounded import starts with an index and commits one full detail per input.
// Older identity scope repair is left to the established recovery path.
async function prepareIndexedImport(){
 if(typeof vaultIndexedClear==='function')vaultIndexedClear();
 if(reportDetailsLoading&&!await reportDetailsLoading)return false;
 if(reportStorageBlocked)return false;
 if(!reportDbReady||state.reports.some(r=>r.bundleIdentity&&Number.parseInt(r.bundleIdentity.exporterVersion,10)>=51&&!r.playerScope&&r.htmlSaved&&!r.archiveCompact))return ensureReportDetails();
 if(!reportDetailsDeferred)releaseReportDetails();return true;
}
async function readIndexedDetail(entry){const r=await reportDbRead(entry.id);if(!r||r.id!==entry.id)throw Error('Missing stored report '+entry.id);return r;}
async function vaultReadHistory(entries=state.reports){const rows=[];for(const entry of entries){if(entry.archiveCompact){rows.push(null);continue;}if(reportDetailsDeferred&&(entry.rhRevision||entry.bundleFileHash||entry.archiveDigest)&&typeof vaultReadFacts==='function'){const fact=await vaultReadFacts(entry,String(state.characterName||'').trim().toLowerCase(),()=>state.reports.includes(entry));rows.push(fact.history);}else{const r=reportDetailsDeferred?await readIndexedDetail(entry):entry;rows.push(vaultHistoryRecord(r));}await MIDIR_BUNDLE.pause();}return rows;}
async function rebuildOwnedMilestonesBounded(history,guard=()=>true){
 const owner=state,name=state.characterName,entries=state.reports.slice(),next=(state.metricMilestones||[]).filter(x=>!x.reportId),ids=new Set(next.map(x=>x.id));
 const current=()=>guard()&&owner===state&&name===state.characterName&&entries.length===state.reports.length&&entries.every((r,i)=>r===state.reports[i]);
 for(const entry of [...entries].sort((a,b)=>achDateOrder(a)-achDateOrder(b))){if(!current())throw Error('Saved recordings changed during milestone rebuild');if(reportIsArchived(entry)||entry.archiveCompact||archiveLedger().sources[entry.id])continue;
  const r=await readIndexedDetail(entry);for(const event of vaultEventsForImport(r,history,next)){const id=[event.reportId,event.player,event.type,event.attemptKey||''].join('|');if(!ids.has(id)){ids.add(id);next.push({...event,id});}}await MIDIR_BUNDLE.pause();}
 if(!current())throw Error('Saved recordings changed during milestone rebuild');state.metricMilestones=next;
}
async function reportAutoArchiveBounded(){
 let active=0;for(let i=state.reports.length-1;i>=0;i--){const entry=state.reports[i];if(reportIsArchived(entry))continue;const r=await readIndexedDetail(entry);let changed=false;
  if(r.archived==null&&!reportIsFull(r)){r.archived=true;r.archiveReason='legacy-incomplete';changed=true;}
  if(!reportIsArchived(r)&&++active>companionActiveReportLimit()){r.archived=true;r.archiveReason='active-cap';changed=true;}
  if(changed){await reportDbWriteBatch([r]);state.reports[i]=reportIndexEntry(r);}else if(entry.archived==null)state.reports[i]=reportIndexEntry(r);
  await MIDIR_BUNDLE.pause();}
}
async function finalizeIndexedImport(previousMilestones){
 const history=await vaultReadHistory();await rebuildOwnedMilestonesBounded(history);const events=state.metricMilestones.filter(e=>!previousMilestones.has(e.id));await reportAutoArchiveBounded();if(!save())throw Error('Report index finalization failed; committed reports remain stored');
 // Protected originals can be summarized from one detailed report plus the
 // compact attempt history. Destructive legacy compaction uses the existing
 // recovery/consent path until its own bounded transaction migration.
 if(state.reports.some(r=>reportIsArchived(r)&&!r.retainOriginalHtml&&!r.archiveCompact)){if(!await ensureReportDetails())throw Error('Local report storage needs recovery');return events;}
 await archiveProtectedBounded(history);return events;
}
async function archiveProtectedBounded(history){
 if(archiveBusy||!reportDbReady||!reportDetailsDeferred||reportStorageBlocked)return;
 archiveBusy=true;try{for(let i=0;i<state.reports.length;i++){const entry=state.reports[i];if(!reportIsArchived(entry)||!entry.retainOriginalHtml||entry.archiveCompact)continue;
  let r=entry;if(!entry.archiveSummary){r=await readIndexedDetail(entry);const character=state.characterName,prepared=await archiveRotationAsync(r,character);if(state.reports[i]!==entry||character!==state.characterName)throw Error('Archive changed during evaluation');r.archiveSummary=archiveExtract(r,prepared,history);await reportDbWriteBatch([r]);state.reports[i]=reportIndexEntry(r);}
  if(archiveCredit(r)){state.metricMilestones=state.metricMilestones.filter(e=>e.reportId!==r.id);if(!save())throw Error('Archive credits could not be saved; original report retained');}await MIDIR_BUNDLE.pause();}
 }finally{archiveBusy=false;}
}
let bundleImportBusy=false,bundleFeedback="";
function bundleMessage(text){bundleFeedback=text;const el=$("bundle-import-status");if(el){el.textContent=text;el.hidden=!text}message(text)}
async function filesSelectedVault(files){
 if(bundleImportBusy||archiveBusy){bundleMessage('An import or archive operation is already in progress.');return}bundleImportBusy=true;bundleMessage('Preparing import…');const c=bundleCounts(),previousMilestones=new Set(state.metricMilestones.map(x=>x.id));
 try{await reportStorageReady;if(reportStorageBlocked||!await prepareIndexedImport())throw Error('Local report storage needs recovery');if(!(await companionMobileImportCheck(files,'reports')))return;
  importsLoop: for(const [fi,f] of files.entries()){bundleMessage(`${fi+1}/${files.length} · ${f.name}`);try{if(/\.zip$/i.test(f.name)){const z=await MIDIR_BUNDLE.open(f,{mobile:companionMobileMode()});if(companionMobileMode()&&!(await companionMobileImportCheck([{size:z.total},...Array.from({length:Math.max(0,z.count-1)},()=>({size:0}))],'reports')))continue;let done=0;for await(const item of z.reports()){bundleMessage(`${f.name}: ${++done}/${z.count} · ${bundleStatus(c)}`);try{await importVaultReport(item,c)}catch(e){c.rejected++;if(e?.vaultStorageFailure){c.errors.push(storageExplanation(e)+' — '+(window.MIDIR_I18N?.t('Import stopped; remaining reports were not attempted.')||'Import stopped; remaining reports were not attempted.'));break importsLoop;}c.errors.push(item.name+': '+e.message)}await MIDIR_BUNDLE.pause()}}
   else{if(f.size>90*1024*1024)throw Error('File exceeds 90 MB safety limit');await importVaultReport(f,c)}
  }catch(e){c.rejected++;if(e?.vaultStorageFailure){c.errors.push(storageExplanation(e)+' — '+(window.MIDIR_I18N?.t('Import stopped; remaining reports were not attempted.')||'Import stopped; remaining reports were not attempted.'));break;}c.errors.push(f.name+': '+e.message)}}
  if(c.changed&&!reportStorageBlocked){bundleMessage('Calculating recorded results…');let events;if(reportDetailsDeferred)events=await finalizeIndexedImport(previousMilestones);else{rebuildOwnedMilestones();events=state.metricMilestones.filter(e=>!previousMilestones.has(e.id));if(reportAutoArchive()&&reportDbReady)await reportDbWriteBatch(state.reports);if(!save())throw Error('Report index finalization failed; committed reports remain stored');await archiveCompactAll();}celebration(events)}
 }catch(e){c.errors.push((e?.vaultStorageFailure?storageExplanation(e):e.message)+(c.changed?' — '+(window.MIDIR_I18N?.t('Previously committed reports remain saved.')||'Previously committed reports remain saved.'):''))}finally{bundleImportBusy=false;render();bundleMessage(bundleStatus(c));}return c;
}
filesSelected=filesSelectedVault;
let milestoneEditIndex=null;
const achievementKinds=[
 {id:'tour-three',name:'First Steps',description:'Visit three different training activities.',icon:'🧭'},
 {id:'tour-six',name:'Curious Adventurer',description:'Visit six different training activities.',icon:'🧭'},
 {id:'tour-ten',name:'World Traveler',description:'Visit ten different training activities.',icon:'🌍'},
 {id:'tour-all',name:'Grand Tour',description:'Visit every featured minigame.',icon:'🏅'},
 {id:'arcana-three',name:'Arcana Curious',description:'Explore three Arcana landing pages.',icon:'✨'},
 {id:'arcana-six',name:'Arcana Explorer',description:'Explore six Arcana landing pages.',icon:'✨'},
 {id:'arcana-ten',name:'Arcana Scholar',description:'Explore all ten Arcana landing pages.',icon:'📚'},
 {id:'auction-first',name:'First Sale',description:'Complete an Auction House sale in Reforge Simulator.',icon:'🪙'},
 {id:'auction-100m',name:'High Roller',description:'Complete a simulated sale for 100 million gold.',icon:'💰'},
 {id:'auction-billion',name:'Billionaire’s Club',description:'Complete one simulated Auction House sale for at least 1 billion gold.',icon:'💎'},
 {id:'auction-3',name:'Market Regular',description:'Complete three Auction House sales.',icon:'🛍'},
 {id:'auction-10',name:'Market Mogul',description:'Complete ten Auction House sales.',icon:'👑'},
 {id:'auction-lifetime-billion',name:'Gold Mountain',description:'Earn 1 billion gold from simulated Auction House sales.',icon:'🏦'},
 {id:'erg-s50-break',name:'Beyond S50',description:'Roll a Limit Break on a weapon that is already Erg S50.',icon:'💠'},
 {id:'erg-taps-100',name:'Persistent Smith',description:'Make 100 Erg attempts.',icon:'⚒'},
 {id:'erg-taps-500',name:'Steadfast Smith',description:'Make 500 Erg attempts.',icon:'⚒'},
 {id:'erg-two-weapons',name:'Twin Blades',description:'Keep two Erg weapons.',icon:'⚔'},
 {id:'erg-five-weapons',name:'Arsenal Curator',description:'Keep five Erg weapons.',icon:'🗡'},
 {id:'erg-s50-two',name:'Erg Mastery',description:'Own two weapons at Erg S50.',icon:'🏆'},
 {id:'reforge-attempt-500',name:'Roll With It',description:'Make 500 reforging attempts.',icon:'🎲'},
 {id:'reforge-attempt-1000',name:'Never Give Up',description:'Make 1,000 reforging attempts.',icon:'🎲'},
 {id:'reforge-dazzling-ten',name:'Dazzling Devotee',description:'Buy ten Dazzling Reforging Tools.',icon:'✨'},
 {id:'reforge-dazzling-used-10',name:'Dazzling Hands',description:'Use ten Dazzling Reforging Tools.',icon:'💫'},
 {id:'reforge-limit-five',name:'Lucky Five',description:'Roll five Limit Breaks.',icon:'🍀'},
 {id:'reforge-limit-ten',name:'Fortune Favors',description:'Roll ten Limit Breaks.',icon:'🌠'},
 {id:'reforge-chest-ten',name:'Treasure Trove',description:'Store ten reforged items.',icon:'📦'},
 {id:'oath-memory-ten',name:'Second Nature',description:'Complete ten Oath sequences from memory.',icon:'🧠'},
 {id:'oath-memory-25',name:'Unshakable Oath',description:'Complete 25 Oath sequences from memory.',icon:'👑'},
 {id:'oath-sequences-ten',name:'Oath Practice',description:'Complete ten Oath sequences.',icon:'🛡'},
 {id:'pig-runs-25',name:'Carrot Veteran',description:'Finish 25 Pig Pursuit runs.',icon:'🥕'},
 {id:'pig-runs-50',name:'Pig Pursuit Legend',description:'Finish 50 Pig Pursuit runs.',icon:'🐷'},
 {id:'bandit-streak-75',name:'Uncatchable Hunter',description:'Reach a Bandit Hunt streak of 75.',icon:'🎭'},
 {id:'bandit-ducats-million',name:'Ducat Millionaire',description:'Earn 1 million ducats in Bandit Hunt.',icon:'🪙'},
 {id:'herb-total-1000',name:'Master Gatherer',description:'Gather 1,000 herbs.',icon:'🌿'},
 {id:'herb-total-2500',name:'Green Thumb',description:'Gather 2,500 herbs.',icon:'🌱'},
 {id:'ev-wave-100',name:'Century Defense',description:'Reach wave 100 in Tower Range Lab.',icon:'🏰'},
 {id:'ev-wave-150',name:'Endless Defender',description:'Reach wave 150 in Tower Range Lab.',icon:'🏰'},
 {id:'ev-ten-towers',name:'Tower Architect',description:'Place ten towers on the battlefield.',icon:'🗼'},
 {id:'ev-all-maps',name:'Map Explorer',description:'Play on all six Tower Range Lab maps.',icon:'🗺'},
 {id:'cross-erg-reforge',name:'Forged and Refined',description:'Reach Erg S50 and roll a Limit Break.',icon:'💎'},
 {id:'cross-oath-ev',name:'Guardian of the Gates',description:'Complete an Oath memory sequence and reach EV wave 10.',icon:'🛡'},
 {id:'cross-pig-bandit',name:'Chase Champion',description:'Complete ten Pig Pursuit runs and reach a Bandit Hunt streak of ten.',icon:'🏃'},
 {id:'cross-herb-erg',name:'Patient Crafter',description:'Gather 500 herbs and reach Erg S40.',icon:'🌿'},
 {id:'cross-collector',name:'Collector’s Corner',description:'Store five reforged items and five Erg weapons.',icon:'📦'},
 {id:'achievement-25',name:'Achievement Hunter',description:'Collect 25 different achievements.',icon:'🏅'},
 {id:'achievement-50',name:'Achievement Collector',description:'Collect 50 different achievements.',icon:'🏆'},
 {id:'achievement-100',name:'Legend of the Vault',description:'Collect 100 different achievements.',icon:'👑'},

 {id:'as-first-flight',name:'First Flight',description:'Start a run in Crom Bás Invaders.',icon:'🏹'},
 {id:'as-wave-10',name:'Into the Darkness',description:'Reach wave 10 in Crom Bás Invaders.',icon:'🌘'},
 {id:'as-wave-25',name:'Halfway Hero',description:'Reach wave 25 in Crom Bás Invaders.',icon:'🏹'},
 {id:'as-wave-50',name:'Crom Conqueror',description:'Clear 50 waves in Crom Bás Invaders.',icon:'👑'},
 {id:'as-three-clears',name:'Endless Archer',description:'Clear three 50-wave cycles.',icon:'✨'},
 {id:'as-all-skills',name:'Full Quiver',description:'Unlock every Crom Bás Invaders skill.',icon:'🏹'},
 {id:'as-melci',name:'Melci Down',description:'Defeat Melci Diafol.',icon:'⚔️'},
 {id:'as-irusan',name:'Cat and Mouse',description:'Defeat Irusan.',icon:'🐈'},
 {id:'as-glas',name:'Glass Breaker',description:'Defeat Glas Ghaibhleann.',icon:'💥'},
 {id:'as-giga',name:'Giga Victory',description:'Defeat Giga Glas Ghaibhleann.',icon:'👑'},
 {id:'as-boss-hunter',name:'Crom Boss Hunter',description:'Defeat all three Crom Bás bosses.',icon:'🏆'},
 {id:'as-encore',name:'Encore',description:'Complete a second 50-wave cycle.',icon:'🔁'},
 {id:'as-kills-250',name:'Arrow Rain',description:'Defeat 250 enemies.',icon:'🏹'},
 {id:'as-kills-1000',name:'Quiver of Legends',description:'Defeat 1,000 enemies.',icon:'✨'},
 {id:'as-fragment-shop',name:'Dark Erg Crafter',description:'Spend 500 Dark Erg Fragments.',icon:'◈'},
 {id:'as-chunk-shop',name:'Dark Erg Merchant',description:'Spend 50 Dark Erg Chunks.',icon:'◆'},
 {id:'as-stones',name:'Stone Courier',description:'Buy ten Special Upgrade stones with Dark Erg.',icon:'💎'},
 {id:'as-max-crash',name:'Shrapnel Master',description:'Max all three Crash Shot upgrades.',icon:'🎯'},
 {id:'as-all-bonuses',name:'Helping Hand',description:'Buy a bonus for each of the four other minigames.',icon:'🤝'},

 {id:'ev-first-wave',name:'First Defense',description:'Reach the first EV Tower Range Lab wave.',icon:'🏰'},
 {id:'ev-ten-waves',name:'Ten-Wave Defender',description:'Reach wave 10 in the EV Tower Range Lab.',icon:'🛡'},
 {id:'pig-first-run',name:'Pig Pursuit Participant',description:'Complete a Pig Pursuit run.',icon:'🐷'},
 {id:'special-bricked',name:'Oops, That Hurt',description:'Lock a weapon by failing a high-step Special Upgrade.',icon:'💥'},
 {id:'special-essence-buy',name:'Second Chance',description:'Buy a Special Upgrade Recovery Essence.',icon:'🧪'},
 {id:'special-essence-use',name:'Back in Business',description:'Restore a locked weapon with Recovery Essence.',icon:'🔧'},
 {id:'special-step8',name:'Eighth Wonder',description:'Reach Special Upgrade Step 8.',icon:'✨'},

 {id:'special-step5',name:'Into the Forge',description:'Reach Special Upgrade Step 5.',icon:'⚒'},
 {id:'special-step7',name:'Lucky Seven',description:'Reach Special Upgrade Step 7.',icon:'⭐'},
 {id:'special-red8',name:'Crimson Crown',description:'Reach Special Upgrade R8.',icon:'🔴'},
 {id:'special-blue8',name:'Azure Crown',description:'Reach Special Upgrade S8.',icon:'🔵'},
 {id:'special-protection',name:'Close Call',description:'Survive a failed Step 6–8 attempt with a protective stone.',icon:'🛡'},
 {id:'special-rebound',name:'The Comeback Kid',description:'Upgrade a weapon after restoring it with Recovery Essence.',icon:'🔧'},
 {id:'special-steps-25',name:'Stone by Stone',description:'Successfully complete 25 Special Upgrade attempts.',icon:'💠'},
 {id:'special-steps-100',name:'Anvil Regular',description:'Successfully complete 100 Special Upgrade attempts.',icon:'⚒'},
 {id:'special-stones-10',name:'Stone Collector',description:'Earn ten Special Upgrade stones from minigames.',icon:'💎'},
 {id:'special-stones-50',name:'Stone Hoarder',description:'Earn fifty Special Upgrade stones from minigames.',icon:'💎'},
 {id:'special-chest-return',name:'Safe Keeping',description:'Return a Special Upgraded weapon to the Storage Chest.',icon:'📦'},
 {id:'special-s50',name:'Forged to the Limit',description:'Reach Step 8 on an Erg S50 weapon.',icon:'✨'},
 {id:'special-step8-limit',name:'Beyond the Anvil',description:'Combine Step 8 and a Limit Break on the same weapon.',icon:'🌟'},
 {id:'special-s50-limit',name:'Perfect Storm',description:'Combine Step 8, Erg S50, and a Limit Break on the same weapon.',icon:'👑'},

 {id:'bandit-streak',name:'Bandit Hunt Streak',description:'Achieve a 3-run streak in Bandit Hunt.',icon:'🎭'},
 {id:'herb-gatherer',name:'Herb Gatherer',description:'Collect 25 herbs.',icon:'🌿'},
 {id:'ev-wave-5',name:'Hold the Line 5',description:'Reach wave 5 in Tower Range Lab.',icon:'🏰'},
 {id:'ev-wave-15',name:'Hold the Line 15',description:'Reach wave 15 in Tower Range Lab.',icon:'🏰'},
 {id:'ev-wave-25',name:'Hold the Line 25',description:'Reach wave 25 in Tower Range Lab.',icon:'🏰'},
 {id:'ev-wave-40',name:'Hold the Line 40',description:'Reach wave 40 in Tower Range Lab.',icon:'🏰'},
 {id:'ev-wave-60',name:'Hold the Line 60',description:'Reach wave 60 in Tower Range Lab.',icon:'🏰'},
 {id:'ev-arsenal',name:'Arsenal Assembled',description:'Place five towers in Tower Range Lab.',icon:'🗼'},
 {id:'ev-weapon-2',name:'New Lance',description:'Equip a stronger lance in Tower Range Lab.',icon:'⚔'},
 {id:'ev-weapon-5',name:'Legendary Lance',description:'Reach the final lance tier in Tower Range Lab.',icon:'🌟'},
 {id:'ev-link-5',name:'Arcana Linked',description:'Reach Arcana Link V in Tower Range Lab.',icon:'✨'},
 {id:'ev-link-10',name:'Full Link',description:'Reach Arcana Link X in Tower Range Lab.',icon:'💫'},
 {id:'pig-runs-3',name:'Pig Pursuit ×3',description:'Complete 3 Pig Pursuit runs.',icon:'🐷'},
 {id:'pig-runs-5',name:'Pig Pursuit ×5',description:'Complete 5 Pig Pursuit runs.',icon:'🐷'},
 {id:'pig-runs-10',name:'Pig Pursuit ×10',description:'Complete 10 Pig Pursuit runs.',icon:'🐷'},
 {id:'pig-time-15',name:'Pig Pursuit: 15s',description:'Survive at least 15 seconds in Pig Pursuit.',icon:'⏱'},
 {id:'pig-time-30',name:'Pig Pursuit: 30s',description:'Survive at least 30 seconds in Pig Pursuit.',icon:'⏱'},
 {id:'pig-time-60',name:'Pig Pursuit: 60s',description:'Survive at least 60 seconds in Pig Pursuit.',icon:'⏱'},
 {id:'pig-time-90',name:'Pig Pursuit: 90s',description:'Survive at least 90 seconds in Pig Pursuit.',icon:'⏱'},
 {id:'bandit-streak-5',name:'Bandit Streak 5',description:'Reach a Bandit Hunt streak of 5.',icon:'🎭'},
 {id:'bandit-streak-10',name:'Bandit Streak 10',description:'Reach a Bandit Hunt streak of 10.',icon:'🎭'},
 {id:'bandit-streak-20',name:'Bandit Streak 20',description:'Reach a Bandit Hunt streak of 20.',icon:'🎭'},
 {id:'bandit-streak-40',name:'Bandit Streak 40',description:'Reach a Bandit Hunt streak of 40.',icon:'🎭'},
 {id:'bandit-ducats-1000',name:'Ducat Hunter 1,000',description:'Earn 1,000 total ducats in Bandit Hunt.',icon:'🪙'},
 {id:'bandit-ducats-10000',name:'Ducat Hunter 10,000',description:'Earn 10,000 total ducats in Bandit Hunt.',icon:'🪙'},
 {id:'bandit-ducats-50000',name:'Ducat Hunter 50,000',description:'Earn 50,000 total ducats in Bandit Hunt.',icon:'🪙'},
 {id:'bandit-ducats-100000',name:'Ducat Hunter 100,000',description:'Earn 100,000 total ducats in Bandit Hunt.',icon:'🪙'},
 {id:'herb-total-50',name:'Herb Basket 50',description:'Collect 50 herbs.',icon:'🌿'},
 {id:'herb-total-100',name:'Herb Basket 100',description:'Collect 100 herbs.',icon:'🌿'},
 {id:'herb-total-250',name:'Herb Basket 250',description:'Collect 250 herbs.',icon:'🌿'},
 {id:'herb-total-500',name:'Herb Basket 500',description:'Collect 500 herbs.',icon:'🌿'},
 {id:'herb-challenge-10',name:'Herb Sprint 10',description:'Collect 10 herbs in one timed challenge.',icon:'🌱'},
 {id:'herb-challenge-20',name:'Herb Sprint 20',description:'Collect 20 herbs in one timed challenge.',icon:'🌱'},
 {id:'herb-challenge-40',name:'Herb Sprint 40',description:'Collect 40 herbs in one timed challenge.',icon:'🌱'},
 {id:'erg-b20',name:'Erg B20',description:'Reach Erg B20 on a weapon.',icon:'🔨'},
 {id:'erg-b50',name:'Erg B50',description:'Reach Erg B50 on a weapon.',icon:'🔨'},
 {id:'erg-a30',name:'Erg A30',description:'Reach Erg A30 on a weapon.',icon:'🔨'},
 {id:'erg-a50',name:'Erg A50',description:'Reach Erg A50 on a weapon.',icon:'🔨'},
 {id:'erg-s30',name:'Erg S30',description:'Reach Erg S30 on a weapon.',icon:'🔨'},
 {id:'erg-s40',name:'Erg S40',description:'Reach Erg S40 on a weapon.',icon:'🔨'},
 {id:'erg-s50',name:'Erg S50',description:'Reach Erg S50 on a weapon.',icon:'🔨'},
 {id:'reforge-dazzling-buy',name:'Dazzling Purchase',description:'Buy a Dazzling Reforging Tool.',icon:'✨'},
 {id:'reforge-dazzling-five',name:'Dazzling Collector',description:'Buy five Dazzling Reforging Tools.',icon:'💎'},
 {id:'reforge-dazzling-use',name:'Dazzling Debut',description:'Use a Dazzling Reforging Tool.',icon:'🌟'},
 {id:'reforge-limit-break',name:'Limit Break!',description:'Roll a Limit Break reforge.',icon:'💥'},
 {id:'reforge-limit-break-three',name:'Beyond the Limit',description:'Roll three Limit Break reforges.',icon:'🔥'},
 {id:'reforge-attempt-25',name:'Reforge Apprentice',description:'Make 25 reforge attempts.',icon:'🎲'},
 {id:'reforge-attempt-100',name:'Reforge Regular',description:'Make 100 reforge attempts.',icon:'🎰'},
 {id:'reforge-chest-five',name:'Treasure Keeper',description:'Store five reforged items.',icon:'📦'},
 {id:'oath-sequence',name:'Oath Rehearsal',description:'Complete an Oath snapshot sequence.',icon:'🛡'},
 {id:'oath-memory',name:'From Memory',description:'Complete an Oath snapshot sequence with steps hidden.',icon:'🧠'},
 {id:'oath-memory-five',name:'Oath Memorized',description:'Complete five Oath sequences from memory.',icon:'👑'},
 {"id": "bandit-map-1", "name": "Beyond Camp", "description": "Discover 1 unique regions beyond Camp in one hunt.", "icon": "🗺"},
 {"id": "bandit-map-5", "name": "Wanderer", "description": "Discover 5 unique regions beyond Camp in one hunt.", "icon": "🗺"},
 {"id": "bandit-map-10", "name": "Trailblazer", "description": "Discover 10 unique regions beyond Camp in one hunt.", "icon": "🗺"},
 {"id": "bandit-map-25", "name": "Beyond the Horizon", "description": "Discover 25 unique regions beyond Camp in one hunt.", "icon": "🗺"},
 {"id": "bandit-map-50", "name": "The Long Road", "description": "Discover 50 unique regions beyond Camp in one hunt.", "icon": "🗺"},
 {"id": "bandit-lifetime-100", "name": "Cartographer", "description": "Discover 100 regions across all hunts (no revisits).", "icon": "🧭"},
 {"id": "bandit-lifetime-250", "name": "World Atlas", "description": "Discover 250 regions across all hunts (no revisits).", "icon": "🧭"},
 {"id": "bandit-lifetime-500", "name": "Roads Untraveled", "description": "Discover 500 regions across all hunts (no revisits).", "icon": "🧭"},
 {"id": "bandit-clear-one", "name": "No Stone Unturned", "description": "Fully resolve all 25 locations in one region without stolen or failed tiles.", "icon": "🗺"},
 {"id": "bandit-clear-five", "name": "Thorough Explorer", "description": "Fully resolve five regions in one hunt.", "icon": "🗺"},
 {"id": "bandit-safe", "name": "Safe Travels", "description": "Discover ten regions beyond Camp without a failed encounter.", "icon": "🗺"},
 {"id": "bandit-return", "name": "There and Back Again", "description": "Discover ten regions beyond Camp and return to Camp.", "icon": "🗺"},
 {"id": "herb-life-5000", "name": "Herbalist · 5,000", "description": "Gather 5,000 herbs over your lifetime, regardless of spending.", "icon": "🌿"},
 {"id": "herb-life-10000", "name": "Herbalist · 10,000", "description": "Gather 10,000 herbs over your lifetime, regardless of spending.", "icon": "🌿"},
 {"id": "herb-life-25000", "name": "Herbalist · 25,000", "description": "Gather 25,000 herbs over your lifetime, regardless of spending.", "icon": "🌿"},
 {"id": "herb-life-50000", "name": "Herbalist · 50,000", "description": "Gather 50,000 herbs over your lifetime, regardless of spending.", "icon": "🌿"},
 {"id": "herb-life-100000", "name": "Herbalist · 100,000", "description": "Gather 100,000 herbs over your lifetime, regardless of spending.", "icon": "🌿"},
 {"id": "herb-variety-1", "name": "Every Leaf · 1", "description": "Gather at least 1 of each of the eight herb types.", "icon": "🍃"},
 {"id": "herb-variety-25", "name": "Every Leaf · 25", "description": "Gather at least 25 of each of the eight herb types.", "icon": "🍃"},
 {"id": "herb-variety-100", "name": "Every Leaf · 100", "description": "Gather at least 100 of each of the eight herb types.", "icon": "🍃"},
 {"id": "herb-variety-500", "name": "Every Leaf · 500", "description": "Gather at least 500 of each of the eight herb types.", "icon": "🍃"},
 {"id": "herb-variety-1000", "name": "Every Leaf · 1000", "description": "Gather at least 1000 of each of the eight herb types.", "icon": "🍃"},
 {"id": "herb-sprint-30-25", "name": "Harvest 30s · 25", "description": "Pick 25 herbs in one completed 30-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-30-40", "name": "Harvest 30s · 40", "description": "Pick 40 herbs in one completed 30-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-30-60", "name": "Harvest 30s · 60", "description": "Pick 60 herbs in one completed 30-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-30-80", "name": "Harvest 30s · 80", "description": "Pick 80 herbs in one completed 30-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-30-100", "name": "Harvest 30s · 100", "description": "Pick 100 herbs in one completed 30-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-60-50", "name": "Harvest 60s · 50", "description": "Pick 50 herbs in one completed 60-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-60-75", "name": "Harvest 60s · 75", "description": "Pick 75 herbs in one completed 60-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-60-100", "name": "Harvest 60s · 100", "description": "Pick 100 herbs in one completed 60-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-60-150", "name": "Harvest 60s · 150", "description": "Pick 150 herbs in one completed 60-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-sprint-60-200", "name": "Harvest 60s · 200", "description": "Pick 200 herbs in one completed 60-second Precision Harvest sprint.", "icon": "⏱"},
 {"id": "herb-perfect-30", "name": "Perfect Harvest · 30s", "description": "Finish a 30-second sprint with 20 or more picks, zero misses and zero expirations.", "icon": "🎯"},
 {"id": "herb-perfect-60", "name": "Perfect Harvest · 60s", "description": "Finish a 60-second sprint with 40 or more picks, zero misses and zero expirations.", "icon": "🎯"},
 {"id": "herb-runs-10", "name": "Field Regular · 10", "description": "Complete 10 Precision Harvest sprints.", "icon": "🌱"},
 {"id": "herb-runs-50", "name": "Field Regular · 50", "description": "Complete 50 Precision Harvest sprints.", "icon": "🌱"},
 {"id": "herb-runs-100", "name": "Field Regular · 100", "description": "Complete 100 Precision Harvest sprints.", "icon": "🌱"},
 {"id": "herb-huge-1", "name": "Huge Lucky Harvest · 1", "description": "Find 1 Huge Lucky ×20 harvests.", "icon": "🍀"},
 {"id": "herb-huge-10", "name": "Huge Lucky Harvest · 10", "description": "Find 10 Huge Lucky ×20 harvests.", "icon": "🍀"},
 {"id": "herb-huge-50", "name": "Huge Lucky Harvest · 50", "description": "Find 50 Huge Lucky ×20 harvests.", "icon": "🍀"},
 {"id": "ogham-first", "name": "Rune Apprentice", "description": "Successfully perform a simulated Rune reroll.", "icon": "💎"},
 {"id": "ogham-10", "name": "Rune Collector", "description": "Keep ten simulated Runes.", "icon": "💎"},
 {"id": "ogham-alphabet", "name": "Ancient Alphabet", "description": "Keep all 26 distinct simulated Rune words.", "icon": "💎"},
 {"id": "ogham-masterwork", "name": "Masterwork", "description": "Roll three maximum-level effects on a simulated Masterwork Rune.", "icon": "💎"},
 {"id": "ogham-synergy", "name": "Runic Resonance", "description": "Equip an active Rune synergy using only simulated Runes.", "icon": "💎"},
 {"id": "ogham-five", "name": "Fully Inscribed", "description": "Fill five unlocked sockets for one Arcana with simulated Runes.", "icon": "💎"},
 {"id": "ogham-all", "name": "Rune Master", "description": "Fill five unlocked sockets for all ten Arcana with simulated Runes.", "icon": "💎"},
 {"id": "ogham-roll-100", "name": "Practice Makes Perfect", "description": "Perform 100 successful simulated Rune rerolls.", "icon": "💎"},
 {"id": "ogham-disassemble", "name": "Nothing Goes to Waste", "description": "Disassemble a simulated Rune and recover materials.", "icon": "💎"},
 {"id": "ogham-refund", "name": "Master Recycler", "description": "Recover the maximum 10% disassembly refund.", "icon": "💎"},
 {"id": "ogham-roll-500", "name": "Runic Persistence · 500", "description": "Perform 500 successful simulated Rune rerolls.", "icon": "🎲"},
 {"id": "ogham-roll-1000", "name": "Runic Persistence · 1,000", "description": "Perform 1,000 successful simulated Rune rerolls.", "icon": "🎲"},
 {"id": "ogham-roll-5000", "name": "Runic Persistence · 5,000", "description": "Perform 5,000 successful simulated Rune rerolls.", "icon": "🎲"},
 {"id": "oath-stat-hp-50", "name": "Oath · Maximum HP 50%", "description": "Reach 50% of the Maximum HP Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-hp-75", "name": "Oath · Maximum HP 75%", "description": "Reach 75% of the Maximum HP Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-hp-100", "name": "Oath · Maximum HP 100%", "description": "Reach 100% of the Maximum HP Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-def-50", "name": "Oath · Defense 50%", "description": "Reach 50% of the Defense Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-def-75", "name": "Oath · Defense 75%", "description": "Reach 75% of the Defense Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-def-100", "name": "Oath · Defense 100%", "description": "Reach 100% of the Defense Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-prot-50", "name": "Oath · Protection 50%", "description": "Reach 50% of the Protection Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-prot-75", "name": "Oath · Protection 75%", "description": "Reach 75% of the Protection Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-prot-100", "name": "Oath · Protection 100%", "description": "Reach 100% of the Protection Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-mdef-50", "name": "Oath · Magic Defense 50%", "description": "Reach 50% of the Magic Defense Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-mdef-75", "name": "Oath · Magic Defense 75%", "description": "Reach 75% of the Magic Defense Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-mdef-100", "name": "Oath · Magic Defense 100%", "description": "Reach 100% of the Magic Defense Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-mprot-50", "name": "Oath · Magic Protection 50%", "description": "Reach 50% of the Magic Protection Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-mprot-75", "name": "Oath · Magic Protection 75%", "description": "Reach 75% of the Magic Protection Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-stat-mprot-100", "name": "Oath · Magic Protection 100%", "description": "Reach 100% of the Magic Protection Oath cap from confirmed self-reported stats without added preparation.", "icon": "🛡"},
 {"id": "oath-all-caps", "name": "Virtuous Perfection", "description": "Reach all five modeled Oath caps with your confirmed profile and selected preparation.", "icon": "🛡"},
 {"id": "oath-unbuffed", "name": "Born Ready", "description": "Reach all five Oath caps before preparation.", "icon": "🛡"},
 {"id": "oath-skip-one", "name": "One Less Thing", "description": "After confirming an updated profile, newly make one selected preparation step redundant while keeping all five caps.", "icon": "🛡"},
 {"id": "oath-skip-two", "name": "Two Less Things", "description": "After confirming an updated profile, newly make two selected preparation steps jointly redundant while keeping all five caps.", "icon": "🛡"},
 {"id": "vertrag-dodge-25", "name": "Giant Footwork · 25", "description": "Avoid 25 stomps in Vertrag Survival.", "icon": "👣"},
 {"id": "vertrag-dodge-100", "name": "Giant Footwork · 100", "description": "Avoid 100 stomps in Vertrag Survival.", "icon": "👣"},
 {"id": "vertrag-dodge-500", "name": "Giant Footwork · 500", "description": "Avoid 500 stomps in Vertrag Survival.", "icon": "👣"},
 {"id": "vertrag-dodge-1000", "name": "Giant Footwork · 1000", "description": "Avoid 1000 stomps in Vertrag Survival.", "icon": "👣"},
 {"id": "vertrag-perfect-1", "name": "Untouched · 1", "description": "Complete 1 perfect Vertrag Survival runs.", "icon": "🛡"},
 {"id": "vertrag-perfect-5", "name": "Untouched · 5", "description": "Complete 5 perfect Vertrag Survival runs.", "icon": "🛡"},
 {"id": "vertrag-perfect-25", "name": "Untouched · 25", "description": "Complete 25 perfect Vertrag Survival runs.", "icon": "🛡"},
 {"id": "oath-primary-str-2450", "name": "Oath Profile · Strength 2,450", "description": "Confirm self-reported Strength of at least 2,450 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "oath-primary-str-2750", "name": "Oath Profile · Strength 2,750", "description": "Confirm self-reported Strength of at least 2,750 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "oath-primary-will-2450", "name": "Oath Profile · Will 2,450", "description": "Confirm self-reported Will of at least 2,450 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "oath-primary-will-2750", "name": "Oath Profile · Will 2,750", "description": "Confirm self-reported Will of at least 2,750 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "oath-primary-int-2450", "name": "Oath Profile · Intelligence 2,450", "description": "Confirm self-reported Intelligence of at least 2,450 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "oath-primary-int-2750", "name": "Oath Profile · Intelligence 2,750", "description": "Confirm self-reported Intelligence of at least 2,750 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "oath-primary-dex-2450", "name": "Oath Profile · Dexterity 2,450", "description": "Confirm self-reported Dexterity of at least 2,450 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "oath-primary-dex-2750", "name": "Oath Profile · Dexterity 2,750", "description": "Confirm self-reported Dexterity of at least 2,750 in the Oath Workshop (modeled breakpoint).", "icon": "🛡"},
 {"id": "vertrag-four-60", "name": "Four Giants · 60s", "description": "Survive 60 seconds in Endless Survival with four active giants.", "icon": "👣"},
 {"id": "vertrag-four-120", "name": "Four Giants · 120s", "description": "Survive 120 seconds in Endless Survival with four active giants.", "icon": "👣"},
 {"id": "vertrag-four-180", "name": "Four Giants · 180s", "description": "Survive 180 seconds in Endless Survival with four active giants.", "icon": "👣"},
 {"id": "vertrag-trial-four", "name": "Against the Giants", "description": "Clear a Vertrag time trial with four active giants.", "icon": "🏆"},
 {"id": "rhythm-first", "name": "Finding the Beat", "description": "Finish a full Cutting Chorus session.", "icon": "🏆"},
 {"id": "rhythm-chorus", "name": "Cutting Edge", "description": "Hit 10 Cutting Chorus notes in one full session.", "icon": "🏆"},
 {"id": "rhythm-90", "name": "In Rhythm", "description": "Achieve 90% accuracy in a full rhythm session.", "icon": "🏆"},
 {"id": "rhythm-95", "name": "Virtuoso", "description": "Achieve 95% accuracy in a full rhythm session.", "icon": "🏆"},
 {"id": "rhythm-perfect", "name": "Perfect Performance", "description": "Finish a full rhythm session without missing a note.", "icon": "🏆"},
 {"id": "rhythm-combo", "name": "Don’t Stop Me Now", "description": "Reach a 50-note combo in a full session.", "icon": "🏆"},
 {"id": "rhythm-hard", "name": "Master of Puppets", "description": "Complete Hard mode without missing a note.", "icon": "🏆"},
 {"id": "rhythm-100", "name": "Pulling the Strings", "description": "Complete 100 full rhythm sessions.", "icon": "🏆"},
 {"id": "frames-strike", "name": "Strike!", "description": "Clear a frame in one shot.", "icon": "🏆"},
 {"id": "frames-spare", "name": "Spare", "description": "Clear a frame in exactly two shots.", "icon": "🏆"},
 {"id": "frames-turkey", "name": "Turkey", "description": "Clear three consecutive frames in one shot each.", "icon": "🏆"},
 {"id": "frames-clean", "name": "Clean Sheet", "description": "Clear all ten regular frames in one game.", "icon": "🏆"},
 {"id": "frames-eleven", "name": "Going to Eleven", "description": "Unlock the eleventh bonus frame.", "icon": "🏆"},
 {"id": "frames-perfect", "name": "Perfect Game", "description": "Clear all ten regular frames in one shot each.", "icon": "🏆"},
 {"id": "frames-chain", "name": "Chain Reaction", "description": "Clear ten targets using one AG field-chain attack.", "icon": "🏆"},
 {"id": "frames-both", "name": "Crossfire Champion", "description": "Complete perfect games in both AS and AG.", "icon": "🏆"},
 {"id": "pig-120", "name": "When Pigs Fly", "description": "Survive 120 seconds in Pig Pursuit.", "icon": "🏆"},
 {"id": "pig-180", "name": "Hog Wild", "description": "Survive 180 seconds in Pig Pursuit.", "icon": "🏆"},
 {"id": "pig-hard-60", "name": "Road Hog", "description": "Survive 60 seconds on Hard mode.", "icon": "🏆"},
 {"id": "pig-hard-120", "name": "Mission Imporkable", "description": "Survive 120 seconds on Hard mode.", "icon": "🏆"},
 {"id": "pig-hard-180", "name": "The Fast and the Furriest", "description": "Survive 180 seconds on Hard mode.", "icon": "🏆"},
 {"id": "pig-loot-100", "name": "Goodie Connoisseur", "description": "Collect 100 loot bags in completed Pig Pursuit runs.", "icon": "🏆"},
 {"id": "pig-dodge-1000", "name": "Bringing Home the Bacon", "description": "Dodge 1,000 obstacles in completed runs.", "icon": "🏆"},
 {"id": "cross-rhythm", "name": "Rhythm Nation", "description": "Complete Theta Containment and a perfect Cutting Chorus session.", "icon": "🏆"},
 {"id": "cross-bullet", "name": "Bullet Heaven", "description": "Clear Crom Bás Invaders and reach Tower Range Lab wave 50.", "icon": "🏆"},
 {"id": "cross-aim", "name": "Aim for Perfection", "description": "Defeat all Crom Bás boss variants and complete perfect AS Frame Bowling.", "icon": "🏆"},
 {"id": "cross-unbreakable", "name": "Unbreakable", "description": "Cap all five Oath contributions and complete an untouched four-giant trial.", "icon": "🏆"},
 {"id": "cross-outdoors", "name": "The Great Outdoors", "description": "Gather 10,000 herbs, discover 100 Bandit regions and survive 120 seconds in Pig Pursuit.", "icon": "🏆"},
 {"id": "cross-farm", "name": "From Farm to Forge", "description": "Gather 25,000 herbs and perform 500 reforges.", "icon": "🏆"},
 {"id": "cross-botany", "name": "Botanical Alchemy", "description": "Gather 500 of every herb type and perform 500 Rune rerolls.", "icon": "🏆"},
 {"id": "cross-industry", "name": "The Industrial Revolution", "description": "Reach Erg S50, Special Upgrade Step 8 and three Limit Break reforges.", "icon": "🏆"},
 {"id": "cross-equipped", "name": "Fully Equipped", "description": "Complete a simulated five-Rune loadout, reach S50 and roll a Limit Break.", "icon": "🏆"},
 {"id": "cross-millionaire", "name": "Self-Made Millionaire", "description": "Earn a million ducats and a billion simulated auction gold.", "icon": "🏆"},
 {"id": "cross-jack", "name": "Jack of All Trades", "description": "Earn a performance milestone in each of the ten tracked minigame challenges.", "icon": "🏆"},
 {"id": "cross-master", "name": "Master of All Trades", "description": "Earn advanced performance milestones in all ten tracked minigame challenges.", "icon": "🏆"},
 {"id": "cross-completion-50", "name": "Completionist I", "description": "Earn 50% of non-meta local achievements.", "icon": "🏆"},
 {"id": "cross-completion-75", "name": "Completionist II", "description": "Earn 75% of non-meta local achievements.", "icon": "🏆"},
 {"id": "achievement-150", "name": "The Collector", "description": "Collect 150 different non-meta achievements.", "icon": "👑"},
 {"id": "achievement-200", "name": "Professional Overachiever", "description": "Collect 200 different non-meta achievements.", "icon": "👑"},
 {"id": "achievement-250", "name": "Certified Milletian", "description": "Collect 250 different non-meta achievements.", "icon": "👑"},
 {"id": "achievement-300", "name": "Living Legend", "description": "Collect 300 different non-meta achievements.", "icon": "👑"},
 {"id": "achievement-400", "name": "Touch Grass", "description": "Collect 400 different non-meta achievements.", "icon": "👑"},
 {"id": "achievement-425", "name": "Eternally Accomplished", "description": "Collect 425 different non-meta achievements.", "icon": "👑"},
 {"id": "secret-bandit-recovery", "name": "Task Failed Successfully", "description": "After a failed encounter, fully resolve a different Bandit region.", "icon": "✦", "hidden": true},
 {"id": "secret-rune-roll", "name": "Just One More Roll", "description": "Reroll a single simulated Rune 100 times.", "icon": "✦", "hidden": true},
 {"id": "secret-rune-spend", "name": "Financially Irresponsible", "description": "Spend one billion gold rerolling one simulated Rune.", "icon": "✦", "hidden": true},
 {"id": "secret-upgrade-fails", "name": "The House Always Wins", "description": "Fail 20 consecutive Special Upgrades.", "icon": "✦", "hidden": true},
 {"id": "secret-upgrade-recover", "name": "Gambler’s Fallacy", "description": "Succeed at a Special Upgrade after ten consecutive failures.", "icon": "✦", "hidden": true},
 {"id": "secret-herb-lucky", "name": "What Are the Odds?", "description": "Gather two Huge Lucky harvests consecutively.", "icon": "✦", "hidden": true},
 {"id": "secret-rune-replace", "name": "Suffering from Success", "description": "Reroll a Masterwork Rune that already has three maximum-level effects, changing its effects.", "icon": "✦", "hidden": true},
 {"id": "secret-frame-clutch", "name": "Calculated.", "description": "Clear all ten regular frames with the final target defeated on the third shot of frame ten.", "icon": "✦", "hidden": true},
 {"id": "secret-theta-recover", "name": "Panic at the Disco", "description": "Recover from four overheat stacks and complete a Theta protocol.", "icon": "✦", "hidden": true},
 {"id": "secret-pig-clean", "name": "The Floor Is Lava", "description": "Complete a Pig Pursuit run lasting at least 60 seconds without touching an obstacle.", "icon": "✦", "hidden": true},
 {"id": "secret-bandit-loss", "name": "I Meant to Do That", "description": "Lose carried ducats in a hunt and still finish with a new personal earnings record.", "icon": "✦", "hidden": true},
 {"id": "secret-vertrag-close", "name": "Not Even Close", "description": "Clear a Vertrag trial with positive HP below 1%.", "icon": "✦", "hidden": true},
 {"id": "secret-vertrag-veteran", "name": "Too Angry to Die", "description": "Clear a four-giant Veteran trial with positive HP below 10%.", "icon": "✦", "hidden": true},
 {"id": "ev-minimalist", "name": "Minimalist", "description": "Clear wave 10 or later with at most three towers present throughout that wave.", "icon": "🏆"},
 {"id": "ev-solo", "name": "The Last Line of Defense", "description": "Clear a wave using only one tower throughout.", "icon": "🏆"},
 {"id": "ev-clear-all-maps", "name": "Home Turf Advantage", "description": "Clear wave 50 or later on all six Tower Range map types.", "icon": "🏆"},
 {"id": "as-magnum-boss", "name": "Magnum Opus", "description": "Defeat a Crom boss using Magnum Shot for its HP damage. Required Glas mechanic targets are exempt.", "icon": "🏆"},
 {"id": "as-irusan-ten", "name": "The Cat Came Back", "description": "Defeat Irusan ten times.", "icon": "🏆"},
 {"id": "vertrag-veteran-four", "name": "Four Against One", "description": "Clear a Veteran four-giant time trial.", "icon": "🏆"},
 {"id": "vertrag-standard-veteran-60", "name": "Sunglasses Survivor · 1m", "description": "Survive 1 minute(s) in the standardized four-giant Veteran challenge.", "icon": "🕶️"},
 {"id": "vertrag-standard-veteran-120", "name": "Sunglasses Survivor · 2m", "description": "Survive 2 minute(s) in the standardized four-giant Veteran challenge.", "icon": "🕶️"},
 {"id": "vertrag-standard-veteran-180", "name": "Sunglasses Survivor · 3m", "description": "Survive 3 minute(s) in the standardized four-giant Veteran challenge.", "icon": "🕶️"},
 {"id": "vertrag-standard-veteran-300", "name": "Sunglasses Survivor · 5m", "description": "Survive 5 minute(s) in the standardized four-giant Veteran challenge.", "icon": "🕶️"},
 {"id": "vertrag-standard-veteran-600", "name": "Sunglasses Survivor · 10m", "description": "Survive 10 minute(s) in the standardized four-giant Veteran challenge.", "icon": "🕶️"},
 {"id": "vertrag-standard-veteran-clear", "name": "Four Giants, One Pair of Sunglasses", "description": "Clear the standardized four-giant Veteran Time Trial.", "icon": "🏆"},
 {"id": "vertrag-standard-veteran-clean", "name": "Untouchable in Sunglasses", "description": "Clear the standardized four-giant Veteran Time Trial without taking damage.", "icon": "🛡"},

 {"id": "bandit-directions", "name": "Around the World", "description": "Discover regions in all four cardinal directions from Camp in one hunt.", "icon": "🏆"},
 {"id": "bandit-distance", "name": "Far From Home", "description": "Discover a region at least ten map steps from Camp.", "icon": "🏆"},
 {"id": "bandit-pacifist", "name": "Pacifist", "description": "Successfully wait out 25 wildlife encounters.", "icon": "🏆"},
 {"id": "herb-perfect-ten", "name": "Perfect Ten", "description": "Complete ten consecutive nonempty Precision Harvest sprints without mistakes.", "icon": "🏆"},
 {"id": "frames-bonus-clear", "name": "The Extra Mile", "description": "Clear the bonus frame.", "icon": "🏆"},
 {"id": "rhythm-perfect-ten", "name": "No Strings Attached", "description": "Complete ten consecutive perfect Cutting Chorus sessions.", "icon": "🏆"},
 {"id": "academy-missing-ten", "name": "New Debuff, Who This?", "description": "Cover every missing group on the first reveal in ten practice scenarios.", "icon": "🏆"},
 {"id": "academy-streak-25", "name": "Debuff Detective", "description": "Correctly cover the missing groups on 25 consecutive first reveals.", "icon": "🏆"},
 {"id": "academy-all-groups", "name": "Know Your Enemy", "description": "Correctly cover every group in the missing-debuff practice pool.", "icon": "🏆"},
 {"id": "craft-first", "name": "Free Flow", "description": "Record an accepted skill activation in Rotation Crafter practice.", "icon": "🏆"},
 {"id": "craft-all-arcana", "name": "A Different Approach", "description": "Practice accepted skill activations with all ten Arcana.", "icon": "🏆"},
 {"id": "craft-100-practices", "name": "One With the Weapon", "description": "Record skill actions in 100 practice visits with one Arcana.", "icon": "🏆"},
 {"id": "craft-10000-actions", "name": "Ten Thousand Hours", "description": "Perform 10,000 accepted sandbox skill activations.", "icon": "🏆"},
 {"id": "music-sets-three", "name": "The Right Tool for the Job", "description": "Configure three distinct saved music gear sets.", "icon": "🏆"},
 {"id": "music-modeled-damage-50", "name": "Battle Bard · 50%", "description": "Model an inspiring Battlefield Overture or Vivace damage bonus of at least 50%.", "icon": "🏆"},
 {"id": "music-modeled-damage-70", "name": "Battle Bard · 70%", "description": "Model an inspiring Battlefield Overture or Vivace damage bonus of at least 70%.", "icon": "🏆"},
 {"id": "music-modeled-damage-90", "name": "Battle Bard · 90%", "description": "Model an inspiring Battlefield Overture or Vivace damage bonus of at least 90%.", "icon": "🏆"},
 {"id": "music-modeled-damage-100", "name": "Battle Bard · 100%", "description": "Model an inspiring Battlefield Overture or Vivace damage bonus of at least 100%.", "icon": "🏆"},
 {"id": "music-modeled-march-50", "name": "Deja Vu · 50%", "description": "Model an inspiring March Song ally speed bonus of at least 50%.", "icon": "🏆"},
 {"id": "music-modeled-march-75", "name": "Deja Vu · 75%", "description": "Model an inspiring March Song ally speed bonus of at least 75%.", "icon": "🏆"},
 {"id": "music-modeled-march-100", "name": "Deja Vu · 100%", "description": "Model an inspiring March Song ally speed bonus of at least 100%.", "icon": "🏆"},
 {"id": "music-modeled-defense-30", "name": "A Most Powerful Melody · Defense 30", "description": "Model an inspiring Enduring Melody defense bonus of at least 30.", "icon": "🏆"},
 {"id": "music-modeled-defense-50", "name": "A Most Powerful Melody · Defense 50", "description": "Model an inspiring Enduring Melody defense bonus of at least 50.", "icon": "🏆"},
 {"id": "music-modeled-defense-75", "name": "A Most Powerful Melody · Defense 75", "description": "Model an inspiring Enduring Melody defense bonus of at least 75.", "icon": "🏆"},
 {"id": "music-modeled-protection-15", "name": "A Most Powerful Melody · Protection 15", "description": "Model an inspiring Enduring Melody protection bonus of at least 15.", "icon": "🏆"},
 {"id": "music-modeled-protection-25", "name": "A Most Powerful Melody · Protection 25", "description": "Model an inspiring Enduring Melody protection bonus of at least 25.", "icon": "🏆"},
 {"id": "music-modeled-protection-40", "name": "A Most Powerful Melody · Protection 40", "description": "Model an inspiring Enduring Melody protection bonus of at least 40.", "icon": "🏆"},
 {"id": "herb-meme-69420", "name": "Touch Grass, Literally", "description": "Gather 69,420 herbs.", "icon": "🏆"},
 {"id": "ogham-nice-portfolio", "name": "Nice Portfolio", "description": "Keep 69 simulated Rune stones.", "icon": "🏆"},
 {"id": "auction-ten-billion", "name": "The 1%", "description": "Earn ten billion gold from simulated Auction House sales.", "icon": "🏆"},
 {"id": "cross-honest-work", "name": "It’s Not Much, But It’s Honest Work", "description": "Gather 100,000 herbs and earn one million ducats.", "icon": "🏆"},
 {"id": "ogham-all-grades", "name": "Gotta Catch ’Em All", "description": "Collect every Rune word in every grade available for that word.", "icon": "🏆"},
 {"id": "chapter-herb", "name": "Master Botanist", "description": "Earn all ordinary herb achievements in the current collection.", "icon": "🏆"},
 {"id": "chapter-bandit", "name": "The Last Frontier", "description": "Earn all ordinary bandit achievements in the current collection.", "icon": "🏆"},
 {"id": "chapter-ogham", "name": "Lord of the Runes", "description": "Earn all ordinary ogham achievements in the current collection.", "icon": "🏆"},
 {"id": "chapter-sacred", "name": "The Sacred Guardian", "description": "Earn all ordinary Oath Workshop and Vertrag Survival achievements.", "icon": "🏆"},
 {"id": "chapter-completionist", "name": "The Completionist", "description": "Earn every ordinary non-meta local achievement in the current collection.", "icon": "🏆"},
 {"id": "hidden-hunt-1", "name": "Something Between the Pages", "description": "Discover a hidden achievement. There may be more.", "icon": "🏆"},
 {"id": "hidden-hunt-2", "name": "A Curious Collection", "description": "Find a handful of hidden achievements. You have barely scratched the surface.", "icon": "🏆"},
 {"id": "hidden-hunt-3", "name": "Secrets Within Secrets", "description": "Discover 12 hidden achievements. Only a few remain.", "icon": "🏆"},
 {"id": "hidden-hunt-4", "name": "Nothing Left to Hide", "description": "Discover all 16 hidden achievements.", "icon": "🏆"},
 {"id": "secret-erg-rare", "name": "Against All RNG", "description": "Succeed at an Erg upgrade with a displayed success rate of 1% or less.", "icon": "✦", "hidden": true},
 {"id": "secret-notifications-dio", "name": "Kono Achievement Da!", "description": "You thought you were disabling achievement popups, but it was me, an achievement!", "icon": "✦", "hidden": true},
 {"id": "secret-crom-nohit", "name": "One Does Not Simply Walk into Crom", "description": "Clear a 50-wave Crom Bás Invaders cycle without taking damage.", "icon": "✦", "hidden": true},
 {"id": "as-budget", "name": "Budget Build", "description": "Clear a 50-wave Crom Bás cycle without combat stat upgrades.", "icon": "🏆"},
 {"id": "craft-active-hour", "name": "Training Montage", "description": "Accumulate one hour of input-paced sandbox practice (idle gaps over 15 seconds do not count).", "icon": "🏆"},
 {"id": "academy-review-all", "name": "Class Dismissed", "description": "Review every Debuff Academy lesson.", "icon": "🏆"},
 {"id": "music-modeled-healing-200", "name": "Healing · 200", "description": "Reach modeled maximum Healing recovery of 200 in the Litany lab.", "icon": "🏆"},
 {"id": "music-modeled-healing-500", "name": "Healing · 500", "description": "Reach modeled maximum Healing recovery of 500 in the Litany lab.", "icon": "🏆"},
 {"id": "music-modeled-healing-1000", "name": "Healing · 1000", "description": "Reach modeled maximum Healing recovery of 1000 in the Litany lab.", "icon": "🏆"},
 {"id": "music-modeled-party-healing-500", "name": "Party Healing · 500", "description": "Reach modeled maximum Party Healing recovery of 500 in the Litany lab.", "icon": "🏆"},
 {"id": "music-modeled-party-healing-1000", "name": "Party Healing · 1000", "description": "Reach modeled maximum Party Healing recovery of 1000 in the Litany lab.", "icon": "🏆"},
 {"id": "music-modeled-party-healing-2000", "name": "Party Healing · 2000", "description": "Reach modeled maximum Party Healing recovery of 2000 in the Litany lab.", "icon": "🏆"},

 {"id": "pizza-fresh", "name": "Freshly Baked", "description": "Complete your first Pizza phase.", "icon": "🍕", "grade": 0},
 {"id": "pizza-double", "name": "Double Serving", "description": "Complete both Pizza phases in one run.", "icon": "🍕", "grade": 1},
 {"id": "pizza-chef", "name": "Chef’s Special", "description": "Secure aggro with Tenacious Taunt in both phases.", "icon": "🍕", "grade": 1},
 {"id": "pizza-slice", "name": "Slice of Life", "description": "Safely dodge 100 Pizza patterns as a non-target.", "icon": "🍕", "grade": 1},
 {"id": "pizza-head", "name": "Head Chef", "description": "Lead every pattern in both phases.", "icon": "🍕", "grade": 2},
 {"id": "pizza-recipe", "name": "Against the Recipe", "description": "Clear both phases in Chaos mode with a full starting party.", "icon": "🍕", "grade": 2},
 {"id": "pizza-staff", "name": "Kitchen Staff", "description": "Clear both phases with all eight players surviving.", "icon": "🍕", "grade": 3},
 {"id": "pizza-frying", "name": "Out of the Frying Pan", "description": "Escape the core of an active Whirlwind without dying.", "icon": "🍕", "grade": 2},
 {"id": "pizza-line", "name": "Hold the Line", "description": "Clear a full-party Normal run without taking damage from ordinary attacks.", "icon": "🍕", "grade": 3},
 {"id": "pizza-chaos", "name": "Controlled Chaos", "description": "Complete five consecutive full-party Chaos runs.", "icon": "🍕", "grade": 3},
 {"id": "pizza-michelin", "name": "Michelin Star", "description": "Complete both phases in full-party Chaos with no player deaths or personal damage.", "icon": "🍕", "grade": 4},
 {"id": "pizza-takeout", "name": "No More Takeout", "description": "Complete 25 full Pizza runs.", "icon": "🍕", "grade": 3},
 {"id": "pizza-scratch", "name": "Not Even a Scratch", "description": "Escape a lethal Pizza slice using Anchor Rush at the moment the pattern pops.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "pizza-sender", "name": "Return to Sender", "description": "Survive an axe throw after standing inside its locked indicator and escaping before release.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "pizza-table", "name": "Table for One", "description": "Clear both Chaos phases as the sole survivor of a party that started with eight living players.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "pizza-toppings", "name": "Extra Toppings", "description": "Survive both Chaos phases with a dead teammate selected as a pattern target in each phase.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "rush-weather", "name": "Weathering the Storm", "description": "Survive your first Rush phase.", "icon": "🌪", "grade": 0},
 {"id": "rush-chaser", "name": "Storm Chaser", "description": "Clear all five Rush phases in Normal.", "icon": "🌪", "grade": 1},
 {"id": "rush-reliant", "name": "Self-Reliant", "description": "Clear all five Rush phases in Veteran.", "icon": "🌪", "grade": 2},
 {"id": "rush-sacred", "name": "Sacred Ground", "description": "Preserve all four sanctuary locations through the 60% phase.", "icon": "🌪", "grade": 2},
 {"id": "rush-room", "name": "Room for Everyone", "description": "Clear Veteran while preserving all four sanctuary locations.", "icon": "🌪", "grade": 3},
 {"id": "rush-touch", "name": "Can’t Touch This", "description": "Clear Veteran without suffering personal knockback.", "icon": "🌪", "grade": 3},
 {"id": "rush-eye", "name": "Eye of the Storm", "description": "Clear Veteran without taking a single unprotected attack hit.", "icon": "🌪", "grade": 4},
 {"id": "rush-season", "name": "Storm Season", "description": "Complete 25 unguided Storm Rush runs.", "icon": "🌪", "grade": 3},
 {"id": "rush-responder", "name": "First Responder", "description": "Clear Storm Rush as HS on Easy.", "icon": "🌪", "grade": 1},
 {"id": "rush-hands", "name": "In Safe Hands", "description": "Clear Storm Rush as HS on Normal.", "icon": "🌪", "grade": 2},
 {"id": "rush-healer", "name": "Trust Me, I’m a Healer", "description": "Clear Storm Rush as HS on Realistic.", "icon": "🌪", "grade": 3},
 {"id": "rush-coverage", "name": "Full Coverage", "description": "Protect teammates from 100 knockback hits using your support skills.", "icon": "🌪", "grade": 2},
 {"id": "rush-medicine", "name": "Preventive Medicine", "description": "Protect the entire party from a single knockback attack.", "icon": "🌪", "grade": 2},
 {"id": "rush-angel", "name": "Guardian Angel", "description": "Clear Realistic as HS with eight players and preserve all four sanctuary locations.", "icon": "🌪", "grade": 4},
 {"id": "rush-oath", "name": "Hippocratic Oath", "description": "Complete five consecutive eight-player Realistic HS clears.", "icon": "🌪", "grade": 4},
 {"id": "rush-breath", "name": "Hold Your Breath", "description": "Be inside Breath during its first two pulses but escape before the lethal third hit.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "rush-trust", "name": "Perfect Trust", "description": "Protect yourself from two consecutive knockback circles using one Shield of Trust activation.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "rush-wand", "name": "I Brought My Own Wand", "description": "Clear Realistic HS with eight players without using Blessing of Protection.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "rush-whisperer", "name": "Horse Whisperer", "description": "Complete all five phases of Veteran without using Anchor Rush.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "ddr-lessons", "name": "Dance Lessons", "description": "Complete your first Horse DDR practice.", "icon": "♬", "grade": 0},
 {"id": "ddr-solo", "name": "Dancing Solo", "description": "Clear Standard Practice with one player.", "icon": "♬", "grade": 1},
 {"id": "ddr-two", "name": "It Takes Two", "description": "Clear Standard Practice with two players.", "icon": "♬", "grade": 1},
 {"id": "ddr-three", "name": "Three’s Company", "description": "Clear Standard Practice with three players.", "icon": "♬", "grade": 2},
 {"id": "ddr-four", "name": "Four Corners", "description": "Clear Standard Practice with four players.", "icon": "♬", "grade": 2},
 {"id": "ddr-house", "name": "Full House", "description": "Clear with eight players and no deaths.", "icon": "♬", "grade": 3},
 {"id": "ddr-works", "name": "Whatever Works", "description": "Clear using the reactive strategy with three players.", "icon": "♬", "grade": 2},
 {"id": "ddr-steps", "name": "Three-Step Dance", "description": "Clear using the Anchor Method with three players.", "icon": "♬", "grade": 2},
 {"id": "ddr-feet", "name": "Light on Your Feet", "description": "Clear without using Anchor Rush during the active laser phase.", "icon": "♬", "grade": 3},
 {"id": "ddr-chairs", "name": "Musical Chairs", "description": "Earn a Standard clear at each of the four sanctuaries.", "icon": "♬", "grade": 3},
 {"id": "ddr-danger", "name": "Dancing Through Danger", "description": "Dodge 500 lasers before sanctuary protection activates.", "icon": "♬", "grade": 3},
 {"id": "ddr-grand", "name": "Grand Performance", "description": "Clear with every party size from one through eight.", "icon": "♬", "grade": 4},
 {"id": "ddr-choreo", "name": "Perfect Choreography", "description": "Complete five consecutive eight-player clears without deaths.", "icon": "♬", "grade": 4},
 {"id": "ddr-lava", "name": "The Floor Is Lava", "description": "Cross a corruption strip using Anchor Rush and subsequently clear.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "ddr-safety", "name": "Safety Dance", "description": "Withstand ten laser hits after sanctuary protection activates in a single run.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "ddr-late", "name": "Fashionably Late", "description": "Obtain sanctuary protection after at least three teammates have died, then clear.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "ddr-hands", "name": "Look Ma, No Hands!", "description": "Survive the final five seconds without moving or using a skill.", "icon": "✦", "grade": 5, "hidden": true},
 {"id": "bri-roots", "name": "Roots of Knowledge", "description": "Clear both Pizza phases and a standardized Giant Survival trial.", "icon": "🏆", "grade": 2},
 {"id": "bri-foundation", "name": "A Stable Foundation", "description": "Clear Veteran Storm Rush and Horse DDR with four players.", "icon": "🏆", "grade": 3},
 {"id": "bri-champion", "name": "Two Gates, One Champion", "description": "Clear all four Brí Leith simulations under standardized conditions.", "icon": "🏆", "grade": 3},
 {"id": "bri-master", "name": "Master of Brí Leith", "description": "Earn Michelin Star, Guardian Angel, Eye of the Storm, Grand Performance and Untouchable in Sunglasses.", "icon": "🏆", "grade": 4},
 {"id": "bri-ready", "name": "Raid Ready", "description": "Complete all non-Secret achievements across the four Brí Leith simulators, excluding Raid Ready itself.", "icon": "🏆", "grade": 4},
 {id:'first-clear',name:'First Boss Clear',description:'Your first verified clear of an encounter with this character in the Vault.',icon:'🏆'},
 {id:'debuff-variety',name:'Versatile Support',description:'Contribute at least two distinct tracked debuff groups in one attempt, with recorded or uniquely correlated evidence.',icon:'✺'},
 {id:'attempt-damage',name:'Attempt Damage Breakthrough',description:'Increase observed personal damage in a matched encounter attempt by at least 20%. Not boss-only or normalized for duration.',icon:'⬆'},
 {id:'sole-survivor',name:'Sole Survivor',description:'Finish a verified Bri Leith gate deathless while every other recorded party member falls at least once.',icon:'✦'},
 {id:'last-one-standing',name:'Last One Standing',description:'The others have fallen, but you’re not finished yet. Bring it home.',icon:'⚔'},
 {id:'against-all-odds',name:'Against All Odds',description:'Complete a Bri Leith gate despite at least two teammates exhausting their normal revives.',icon:'🏁'},
 {id:'first-deathless',name:'Untouchable',description:'Your first verified deathless boss clear.',icon:'✦'},
 {id:'fewer-deaths',name:'Fewer Falls',description:'Reduce your deaths on a repeated encounter, reach zero, or keep zero deaths across verified clears.',icon:'🛡'},
 {id:'deathless',name:'Deathless Improvement',description:'Return to an encounter and finish with zero recorded deaths.',icon:'★'},
 {id:'skill-hit',name:'Skill-Specific Peak',description:'Set a new largest hit for an individual skill.',icon:'⚔'},
 {id:'hit',name:'New Biggest Hit',description:'Improve your best recorded individual hit.',icon:'⚡'},
 {id:'total-damage',name:'More Damage Dealt',description:'Increase recorded total damage by 10% or more in comparable reports.',icon:'◆'},
 {id:'faster-combat',name:'Faster Boss Combat',description:'Finish a comparable verified boss fight more quickly.',icon:'⏱'},
 {id:'dps',name:'Damage Breakthrough',description:'Celebrate an improvement in your recorded DPS.',icon:'↗'},
 {id:'taken',name:'Stronger Defense',description:'Take less recorded damage in a comparable attempt, or maintain zero damage taken across verified clears.',icon:'◈'},
 {id:'debuff-contributor',name:'Debuff Contributor',description:'Help apply at least one observed boss debuff, with attacker attribution or unique nearby skill-hit evidence.',icon:'✧'},
 {id:'early-debuff',name:'Quick Setup',description:'Your attributed debuff arrives within 10 seconds of the boss appearing.',icon:'⚡'},
 {id:'full-party-coverage',name:'Full Party Coverage',description:'Observe all nine debuff effects on the boss during a verified clear. Any source counts; they do not need to overlap.',icon:'🏅'},
 {id:'perfectly-dressed',name:'Perfectly Dressed',description:'Keep all nine debuff effects on the boss simultaneously for six uninterrupted minutes during a verified clear.',icon:'🎩'},
 {id:'clockwork',name:'Clockwork',description:'Finish five verified Bri Leith gate boss fights in less than half the applicable mission time allowance.',icon:'⏲'},
 {id:'long-haul',name:'The Long Haul',description:'An exhausting boss fight took a very long time to clear. But you did it.',icon:'🏁'},
 {id:'burst-brilliance',name:'Burst of Brilliance',description:'Break your recorded personal damage record over a ten-second window in a comparable boss attempt.',icon:'💥'},
 {id:'never-off-duty',name:'Never Off Duty',description:'Contribute identifiable boss debuffs in three successive verified clears of the same encounter.',icon:'✧'},
 {id:'to-the-nines',name:'To the Nines',description:'Keep at least 7 of 9 debuff effects active simultaneously for 97% or more of a verified boss fight. Refresh gaps are allowed within the remaining 3%.',icon:'🎩'},
 {id:'personal-best-streak',name:'Personal Best Streak',description:'Successive verified boss-time personal records.',icon:'🔥'},
 {id:'reliable-finisher',name:'Reliable Finisher',description:'Consecutive verified deathless clears: 3, 5 and 10.',icon:'🛡'},
 {id:'skill-specialist',name:'Skill Specialist',description:'New recorded single-hit peaks from multiple distinct skills.',icon:'⚔'},
 {id:'debuff-regular',name:'Debuff Regular',description:'Contribute observable debuffs in multiple comparable attempts.',icon:'✳'},
 {id:'the-comeback',name:'The Comeback',description:'Follow a difficult attempt with a verified deathless clear.',icon:'↗'},
 {id:'speedrunner-journey',name:'Speedrunner’s Journey',description:'Verified boss combat personal best progression.',icon:'⏱'},
 {"id": "rh-dps-best-30000", "name": "Feth Fiada: One Zombie · Recorded Peak", "description": "Reach 30,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-42000", "name": "The Answer to Everything · Recorded Peak", "description": "Reach 42,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-60000", "name": "Double Trouble · Recorded Peak", "description": "Reach 60,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-69000", "name": "Nice · Recorded Peak", "description": "Reach 69,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-90000", "name": "Triple Threat · Recorded Peak", "description": "Reach 90,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-180000", "name": "Hallway in One Shot · Recorded Peak", "description": "Reach 180,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-300000", "name": "Ten Zombies · Recorded Peak", "description": "Reach 300,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-420000", "name": "420 · Recorded Peak", "description": "Reach 420,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-500000", "name": "Half a Million · Recorded Peak", "description": "Reach 500,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-666000", "name": "Number of the Beast · Recorded Peak", "description": "Reach 666,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-700000", "name": "Lucky Seven · Recorded Peak", "description": "Reach 700,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-900000", "name": "Almost a Million · Recorded Peak", "description": "Reach 900,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-1000000", "name": "Millionaire · Recorded Peak", "description": "Reach 1,000,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-1210000", "name": "1.21 Gigawatts · Recorded Peak", "description": "Reach 1,210,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-1337000", "name": "1337 · Recorded Peak", "description": "Reach 1,337,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-3000000", "name": "Three Million · Recorded Peak", "description": "Reach 3,000,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-5000000", "name": "Five Million · Recorded Peak", "description": "Reach 5,000,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-6900000", "name": "Nice, Again · Recorded Peak", "description": "Reach 6,900,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-7000000", "name": "Seven Million · Recorded Peak", "description": "Reach 7,000,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-9000000", "name": "Over 9000! · Recorded Peak", "description": "Reach 9,000,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-best-10000000", "name": "Ten Million · Recorded Peak", "description": "Reach 10,000,000 normalized DPS in a Recorded Peak 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-30000", "name": "Feth Fiada: One Zombie · Cooldown Aware", "description": "Reach 30,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-42000", "name": "The Answer to Everything · Cooldown Aware", "description": "Reach 42,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-60000", "name": "Double Trouble · Cooldown Aware", "description": "Reach 60,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-69000", "name": "Nice · Cooldown Aware", "description": "Reach 69,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-90000", "name": "Triple Threat · Cooldown Aware", "description": "Reach 90,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-180000", "name": "Hallway in One Shot · Cooldown Aware", "description": "Reach 180,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-300000", "name": "Ten Zombies · Cooldown Aware", "description": "Reach 300,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-420000", "name": "420 · Cooldown Aware", "description": "Reach 420,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-500000", "name": "Half a Million · Cooldown Aware", "description": "Reach 500,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-666000", "name": "Number of the Beast · Cooldown Aware", "description": "Reach 666,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-700000", "name": "Lucky Seven · Cooldown Aware", "description": "Reach 700,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-900000", "name": "Almost a Million · Cooldown Aware", "description": "Reach 900,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-1000000", "name": "Millionaire · Cooldown Aware", "description": "Reach 1,000,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-1210000", "name": "1.21 Gigawatts · Cooldown Aware", "description": "Reach 1,210,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-1337000", "name": "1337 · Cooldown Aware", "description": "Reach 1,337,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-3000000", "name": "Three Million · Cooldown Aware", "description": "Reach 3,000,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-5000000", "name": "Five Million · Cooldown Aware", "description": "Reach 5,000,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-6900000", "name": "Nice, Again · Cooldown Aware", "description": "Reach 6,900,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-7000000", "name": "Seven Million · Cooldown Aware", "description": "Reach 7,000,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-9000000", "name": "Over 9000! · Cooldown Aware", "description": "Reach 9,000,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-dps-repeatable-10000000", "name": "Ten Million · Cooldown Aware", "description": "Reach 10,000,000 normalized DPS in a Cooldown Aware 10-, 30- or 60-second Rotation Highlight.", "icon": "💥"},
 {"id": "rh-repeat-10", "name": "By the Book", "description": "Establish a cooldown-aware 10-second Rotation Highlight.", "icon": "⚔"},
 {"id": "rh-repeat-30", "name": "Sustained Pressure", "description": "Establish a cooldown-aware 30-second Rotation Highlight.", "icon": "⚔"},
 {"id": "rh-repeat-60", "name": "Clockwork Rotation", "description": "Establish a cooldown-aware 60-second Rotation Highlight.", "icon": "⚔"},
 {"id": "rh-all-peaks", "name": "Power in Motion", "description": "Establish Recorded Peaks in all three durations for one Arcana.", "icon": "⚔"},
 {"id": "rh-ratio", "name": "Perfect Execution", "description": "Reach at least 95% of Recorded Peak in a matching cooldown-aware duration and Arcana, on the same current baseline.", "icon": "⚔"},
 {"id": "rh-adept", "name": "Arcana Adept", "description": "Establish cooldown-aware highlights in three Arcana.", "icon": "⚔"},
 {"id": "rh-specialist", "name": "Arcana Specialist", "description": "Establish all three cooldown-aware durations in five Arcana.", "icon": "⚔"},
 {"id": "rh-master", "name": "Master of the Arcana", "description": "Establish all three cooldown-aware durations in all ten Arcana.", "icon": "⚔"},
 {"id": "rh-refined", "name": "Refined Technique", "description": "Improve a prior cooldown-aware personal record by at least 10% in the same Arcana and duration using one shared damage baseline.", "icon": "⚔"},
 {"id": "coord-ts", "name": "Borrowed Time", "description": "Deal boss damage during your recorded Time Shift.", "icon": "⏳"},
 {"id": "coord-pall", "name": "Moment of Ruination", "description": "Deal boss damage during the target’s Pall of Ruination.", "icon": "⏳"},
 {"id": "coord-both", "name": "Perfect Timing", "description": "Deal boss damage during overlapping Time Shift and Pall of Ruination.", "icon": "⏳"},
 {"id": "coord-five", "name": "In Perfect Harmony", "description": "Deal boss damage within at least five continuous seconds of overlapping Time Shift and Pall of Ruination.", "icon": "⏳"},
 {"id": "coord-ten", "name": "Time and Ruin", "description": "Deal boss damage within at least ten continuous seconds of overlapping Time Shift and Pall of Ruination.", "icon": "⏳"},
 {"id": "coord-full", "name": "Not a Second Wasted", "description": "Cover a complete observed Pall of Ruination interval with your Time Shift and deal boss damage during it.", "icon": "⏳"},
 {"id": "coord-ten-enc", "name": "Coordinated Assault", "description": "Damage the boss during overlapping Time Shift and Pall in ten separate encounters.", "icon": "⏳"},
 {"id": "coord-peak", "name": "Grand Crescendo", "description": "Establish a recorded ten-second peak wholly inside overlapping Time Shift and Pall on a boss.", "icon": "⏳"},
 {"id": "coord-music", "name": "Symphony of Destruction", "description": "Deal boss damage under Battlefield Overture or Vivace, Time Shift and Pall of Ruination simultaneously.", "icon": "🎵"},
 {"id": "music-97", "name": "The Show Must Go On", "description": "Receive Battlefield Overture or Vivace for at least 97% of a verified boss clear.", "icon": "🎵"},
 {"id": "music-perfect", "name": "Never Miss a Beat", "description": "Receive Battlefield Overture or Vivace continuously throughout a verified boss clear.", "icon": "🎵"},
 {"id": "music-march", "name": "Well Orchestrated", "description": "Receive Battlefield Overture or Vivace together with March Song for five continuous minutes.", "icon": "🎵"},
 {"id": "music-strength-50", "name": "Music to My Ears", "description": "Receive a documented 50% or stronger Battlefield Overture or Vivace damage buff.", "icon": "🎵"},
 {"id": "music-strength-70", "name": "Inspiring Performance", "description": "Receive a documented 70% or stronger Battlefield Overture or Vivace damage buff.", "icon": "🎵"},
 {"id": "music-strength-90", "name": "Legendary Performance", "description": "Receive a documented 90% or stronger Battlefield Overture or Vivace damage buff.", "icon": "🎵"},
 {"id": "music-strength-100", "name": "Beyond the Encore", "description": "Receive a documented 100% or stronger Battlefield Overture or Vivace damage buff.", "icon": "🎵"},
 {"id": "burst-ts-1m", "name": "Time Well Spent", "description": "Deal 1 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-3m", "name": "Second Chances", "description": "Deal 3 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-5m", "name": "Against the Clock", "description": "Deal 5 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-10m", "name": "Time Bandit", "description": "Deal 10 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-20m", "name": "Temporal Terror", "description": "Deal 20 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-30m", "name": "Time Lord", "description": "Deal 30 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-50m", "name": "Breaking the Timeline", "description": "Deal 50 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-69m", "name": "Nice Timing", "description": "Deal 69 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-70m", "name": "Temporal Collapse", "description": "Deal 70 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-90m", "name": "Beyond Time", "description": "Deal 90 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-100m", "name": "Time Is an Illusion", "description": "Deal 100 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-150m", "name": "Timeline Annihilator", "description": "Deal 150 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-ts-200m", "name": "Doctor Who?", "description": "Deal 200 million recorded boss damage during one Time Shift window.", "icon": "💥"},
 {"id": "burst-pall-1m", "name": "Taste of Ruin", "description": "Deal 1 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-3m", "name": "A Little Destruction", "description": "Deal 3 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-5m", "name": "Cracks in the Armor", "description": "Deal 5 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-10m", "name": "Ruinous Intent", "description": "Deal 10 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-20m", "name": "Harbinger of Ruin", "description": "Deal 20 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-30m", "name": "Utter Devastation", "description": "Deal 30 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-50m", "name": "Agent of Ruination", "description": "Deal 50 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-69m", "name": "Nice and Ruined", "description": "Deal 69 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-70m", "name": "World Breaker", "description": "Deal 70 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-90m", "name": "Total Ruination", "description": "Deal 90 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-100m", "name": "No Mercy", "description": "Deal 100 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-150m", "name": "Beyond Ruination", "description": "Deal 150 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-pall-200m", "name": "Absolute Destruction", "description": "Deal 200 million recorded boss damage during one Pall of Ruination window.", "icon": "💥"},
 {"id": "burst-both-1m", "name": "Synchronized", "description": "Deal 1 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-3m", "name": "A Coordinated Strike", "description": "Deal 3 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-5m", "name": "Deadly Duo", "description": "Deal 5 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-10m", "name": "Perfect Opportunity", "description": "Deal 10 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-20m", "name": "Beautiful Disaster", "description": "Deal 20 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-30m", "name": "Borrowed Destruction", "description": "Deal 30 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-50m", "name": "Cataclysm", "description": "Deal 50 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-69m", "name": "Nice Synergy", "description": "Deal 69 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-70m", "name": "Convergence", "description": "Deal 70 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-90m", "name": "Apocalypse", "description": "Deal 90 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-100m", "name": "The End of Everything", "description": "Deal 100 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-150m", "name": "Reality Check", "description": "Deal 150 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-both-200m", "name": "Universe Reset", "description": "Deal 200 million recorded boss damage during one Time Shift & Pall overlap window.", "icon": "💥"},
 {"id": "burst-partyPall-50m", "name": "Party Pall of Ruination · 50M", "description": "With a full-party report, deal 50 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-100m", "name": "Party Pall of Ruination · 100M", "description": "With a full-party report, deal 100 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-200m", "name": "Party Pall of Ruination · 200M", "description": "With a full-party report, deal 200 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-300m", "name": "Party Pall of Ruination · 300M", "description": "With a full-party report, deal 300 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-500m", "name": "Party Pall of Ruination · 500M", "description": "With a full-party report, deal 500 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-700m", "name": "Party Pall of Ruination · 700M", "description": "With a full-party report, deal 700 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-900m", "name": "Party Pall of Ruination · 900M", "description": "With a full-party report, deal 900 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-1000m", "name": "Party Pall of Ruination · 1000M", "description": "With a full-party report, deal 1000 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-1500m", "name": "Party Pall of Ruination · 1500M", "description": "With a full-party report, deal 1500 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyPall-2000m", "name": "Party Pall of Ruination · 2000M", "description": "With a full-party report, deal 2000 million combined observed boss damage in one Pall of Ruination window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-50m", "name": "Party Pall with each attacker’s own Time Shift active · 50M", "description": "With a full-party report, deal 50 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-100m", "name": "Party Pall with each attacker’s own Time Shift active · 100M", "description": "With a full-party report, deal 100 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-200m", "name": "Party Pall with each attacker’s own Time Shift active · 200M", "description": "With a full-party report, deal 200 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-300m", "name": "Party Pall with each attacker’s own Time Shift active · 300M", "description": "With a full-party report, deal 300 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-500m", "name": "Party Pall with each attacker’s own Time Shift active · 500M", "description": "With a full-party report, deal 500 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-700m", "name": "Party Pall with each attacker’s own Time Shift active · 700M", "description": "With a full-party report, deal 700 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-900m", "name": "Party Pall with each attacker’s own Time Shift active · 900M", "description": "With a full-party report, deal 900 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-1000m", "name": "Party Pall with each attacker’s own Time Shift active · 1000M", "description": "With a full-party report, deal 1000 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-1500m", "name": "Party Pall with each attacker’s own Time Shift active · 1500M", "description": "With a full-party report, deal 1500 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "burst-partyBoth-2000m", "name": "Party Pall with each attacker’s own Time Shift active · 2000M", "description": "With a full-party report, deal 2000 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.", "icon": "⚔"},
 {"id": "tuan-encore", "name": "Encore!", "description": "Receive an observed Tuan extension of Overture or Vivace in a session report.", "icon": "🎵"},
 {"id": "tuan-march", "name": "The Long March", "description": "Receive an observed Tuan extension of March Song in a session report.", "icon": "🎵"},
 {"id": "tuan-triple", "name": "Triple Duration", "description": "Receive an observed Tuan music extension (explicit marker or qualifying duration pattern).", "icon": "🎵"},
 {"id": "tuan-double", "name": "Double Encore", "description": "Observe both categories of Tuan renewal in one encounter.", "icon": "🎵"},
 {"id": "tuan-10", "name": "The Show Never Ends", "description": "Observe ten qualifying Tuan renewals.", "icon": "🎵"},
 {"id": "tuan-50", "name": "Tuan and Only", "description": "Observe fifty qualifying Tuan renewals.", "icon": "🎵"},
 {"id": "tuan-music-300", "name": "Extended Play", "description": "Observe a qualifying renewed damage music buff lasting 5 minutes.", "icon": "🎵"},
 {"id": "tuan-music-600", "name": "Eternal Symphony", "description": "Observe a qualifying renewed damage music buff lasting 10 minutes.", "icon": "🎵"},
 {"id": "tuan-march-600", "name": "A March to Remember", "description": "Observe a qualifying renewed March Song lasting 10 minutes.", "icon": "🎵"},
 {"id": "tuan-tour", "name": "Tour Manager", "description": "Observe both categories of Tuan renewal in 25 separate encounters.", "icon": "🎵"},
 {"id": "walk-1-70", "name": "Walking with Giants", "description": "Clear Gate 1 after an observed 70% phase without March Song.", "icon": "👣"},
 {"id": "walk-1-25", "name": "Heavy Footsteps", "description": "Clear Gate 1 after an observed 25% phase without March Song.", "icon": "👣"},
 {"id": "walk-2-50", "name": "Walk, Don’t Run", "description": "Clear Gate 2 after an observed 50% phase without March Song.", "icon": "👣"},
 {"id": "walk-3-80", "name": "Taking It Slow", "description": "Clear Gate 3 after an observed 80% phase without March Song.", "icon": "👣"},
 {"id": "walk-3-40", "name": "Halo on Foot", "description": "Clear Gate 3 after an observed 40% phase without March Song.", "icon": "👣"},
 {"id": "walk-g1-both", "name": "No Giant Steps", "description": "Clear Gate 1 with neither HP phase covered by March Song.", "icon": "👣"},
 {"id": "walk-g3-both", "name": "Slow and Steady", "description": "Clear Gate 3 with neither HP phase covered by March Song.", "icon": "👣"},
 {"id": "walk-all-phases", "name": "Where’s the Bard?", "description": "Clear all five observed Bri Leith HP phases without March Song in one report.", "icon": "👣"},
 {"id": "walk-g2-clear", "name": "A Casual Stroll", "description": "Clear Gate 2 without March Song throughout the observed encounter.", "icon": "👣"},
 {"id": "walk-unaccompanied", "name": "Unaccompanied", "description": "Clear a boss without Overture or Vivace with complete condition observation.", "icon": "👣"},
 {"id": "walk-silence", "name": "Musical Silence", "description": "Clear a boss without Overture, Vivace or March Song with complete condition observation.", "icon": "👣"},
 {"id": "walk-route", "name": "The Scenic Route", "description": "Clear all three Bri Leith gates without March Song in one report.", "icon": "👣"},
 {"id": "walk-ten", "name": "Walking Simulator", "description": "Clear ten distinct observed Gate 2 50% phases without March Song.", "icon": "👣"},
 {"id": "walk-current", "name": "Against the Current", "description": "Survive an observed Gate 2 50% phase without March Song or a recorded death, then clear.", "icon": "👣"},
 {"id": "combat-impact-10", "name": "One Punch Milletian", "description": "Deal 10M in one boss skill hit, including only confidently linked triggered damage.", "icon": "🏆"},
 {"id": "combat-impact-50", "name": "That’s a Lot of Damage", "description": "Deal 50M in one boss skill hit, including only confidently linked triggered damage.", "icon": "🏆"},
 {"id": "combat-impact-100", "name": "LIMIT BREAKER", "description": "Deal 100M in one boss skill hit, including only confidently linked triggered damage.", "icon": "🏆"},
 {"id": "combat-thousand-hits", "name": "Death by a Thousand Cuts", "description": "Record 1,000 personal boss hits in one encounter.", "icon": "🏆"},
 {"id": "combat-billion", "name": "The Billion Damage Club", "description": "Deal one billion personal boss damage in one encounter.", "icon": "🏆"},
 {"id": "combat-lifetime-100m", "name": "Lifetime Boss Damage · 100M", "description": "Accumulate 100M observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-500m", "name": "Lifetime Boss Damage · 500M", "description": "Accumulate 500M observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-1b", "name": "Lifetime Boss Damage · 1B", "description": "Accumulate 1B observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-5b", "name": "Lifetime Boss Damage · 5B", "description": "Accumulate 5B observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-10b", "name": "Lifetime Boss Damage · 10B", "description": "Accumulate 10B observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-50b", "name": "Lifetime Boss Damage · 50B", "description": "Accumulate 50B observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-100b", "name": "Lifetime Boss Damage · 100B", "description": "Accumulate 100B observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-500b", "name": "Lifetime Boss Damage · 500B", "description": "Accumulate 500B observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-lifetime-1t", "name": "Trillionaire", "description": "Accumulate 1T observed personal boss damage across unique full recordings.", "icon": "🏆"},
 {"id": "combat-oath-prep", "name": "Ready for the Oath", "description": "Observe personal Oath or Fateweaver evidence in an encounter-identified Sacred Guardian rotation or its preparation. Invisible steps are not verified.", "icon": "🏆"},
 {"id": "combat-oath-chain", "name": "Snapshot in Motion", "description": "Observe a personal Fateweaver activation followed by Virtuous Oath in a Sacred Guardian encounter or its preparation.", "icon": "🏆"},
 {"id": "combat-pall-opening", "name": "Immediate Ruination", "description": "Deal boss damage within the first second of a recorded Pall application.", "icon": "🏆"},
 {"id": "combat-nine-opening", "name": "The Perfect Opening", "description": "Observe all nine debuff slots simultaneously within 15 seconds of boss appearance.", "icon": "🏆"},
 {"id": "combat-perfect-burst", "name": "Perfectly Dressed for the Occasion", "description": "Deal 50M boss damage in one continuous overlap of Time Shift, Pall and all nine debuff slots.", "icon": "🏆"},
 {"id": "combat-party-deathless", "name": "Everybody Lives", "description": "Complete all three Bri Leith gates in one full four-player recording without any recorded party deaths.", "icon": "🏆"},
 {"id": "combat-perfect-day", "name": "A Perfect Day", "description": "Complete all three gates deathless as a party with at least 97% personal Overture or Vivace coverage in each gate.", "icon": "🏆"},
 {"id": "combat-roster-25", "name": "The Fellowship", "description": "Complete 25 verified full Bri Leith runs with the same four-player roster.", "icon": "🏆"},
 {"id": "combat-roster-100", "name": "The Usual Suspects", "description": "Complete 100 verified full Bri Leith runs with the same four-player roster.", "icon": "🏆"},
 {"id": "combat-arcana-100", "name": "Ol’ Reliable", "description": "Complete 100 verified boss clears with the same encounter-identified Arcana.", "icon": "🏆"},
 {"id": "combat-academy-practice", "name": "Theory into Practice", "description": "Cover all missing-debuff groups in Academy practice and earn Versatile Support.", "icon": "🏆"}
];
// Recording time is evidence; import and evaluation timestamps are not.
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
 const uses=[...(r.skillUseEvents||[]),...(r.skillObservations||[]).filter(u=>u.actorVerified===true)].filter(u=>String(u.playerId)===pid&&u.relativeMs!=null&&Number.isFinite(Number(u.relativeMs))).map(u=>({id:String(u.skillId||u.candidateSkillId),t:Number(u.relativeMs)/1000}));const oathIntervals=achIntervals(p.conditions,[1179]);const checklist=window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order;const steps=checklist?[...(checklist.full||[]),...(checklist.quick||[])]:['f1','o1'];const expectsFate=steps.some(k=>/^(f[123]|em-f-\d+)$/.test(k)),expectsOath=steps.some(k=>/^(o[123]|em-o-\d+)$/.test(k));let lastEnd=0;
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
// Derived results only. This small, replaceable, release-scoped cache is NOT an earned
// achievement ledger and is deliberately outside the profile and backup payload.
let achImportedProjectionCache=null,achWorkerProjection=null;
const ACH_PROJECTION_STORAGE='midir-companion-derived-awards-v1',ACH_PROJECTION_RULES='0.4.6f',ACH_PROJECTION_MAX=32768;
let achPersistentTicket=null,achProjectionGeneration=0;
function achProjectionInputs(){return JSON.stringify([String(state.characterName||''),Intl.DateTimeFormat().resolvedOptions().locale,state.achievementCombatFacts||{},window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order]);}
function achPersistentAvailable(){try{return typeof localStorage!=='undefined'&&typeof archiveDigest==='function'&&typeof achCombatSnapshot==='function'&&typeof reportDetailsDeferred!=='undefined'&&reportDbReady&&!reportDetailsDeferred&&!reportStorageBlocked;}catch{return false;}}
function achInvalidateDerived(){if(typeof window!=='undefined')window.MIDIR_DISTINCTIONS?.changed();rhInteractiveCache=null;if(typeof rhCompletedRoutes!=='undefined')rhCompletedRoutes.clear();if(typeof rhBackgroundClear==='function')rhBackgroundClear();if(typeof rhBoundedClear==='function')rhBoundedClear();if(typeof vaultIndexedClear==='function')vaultIndexedClear();achProjectionGeneration++;achPersistentTicket=null;achImportedProjectionCache=null;achWorkerProjection=null;achievementCombatCache=null;achExtraReportCache=new WeakMap();}
function achProjectionAllowedRows(rows){
 if(!Array.isArray(rows)||rows.length>549)return false;
 const allowed=new Set(),seen=new Set();achImportedRewards({rhRows:[],rhDps:{},coord:achNewCoord(),extra:{}},id=>allowed.add(id));
 return rows.every(row=>Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&allowed.has(row[0])&&!seen.has(row[0])&&(seen.add(row[0]),true)&&(row[1]===null||typeof row[1]==='number'&&achAbsoluteDate(row[1])===row[1]));
}
// Hash one structured record at a time, not a giant concatenation of the library.
// Never use exporter identity, byte count or event count alone as a content fingerprint.
async function achProjectionEvidence(snapshot,generation){
 const reports=(state.reports||[]).slice(),comparisons=(state.burstComparisons||[]).slice(),cache=window.MIDIR_BURST_COMPARISON?.cache,hashes=[];
 const current=()=>generation===achProjectionGeneration;
 for(const r of reports){if(!current()||(!r.archiveCompact&&(!Array.isArray(r.players)||!Array.isArray(r.targets))))return null;hashes.push(await archiveDigest(JSON.stringify(r)));if(hashes.length%16===0&&typeof MIDIR_BUNDLE!=='undefined')await MIDIR_BUNDLE.pause();}
 for(const entry of comparisons){if(!current())return null;const data=entry.backupFileOmitted?null:cache?.get(entry.id);if(!entry.backupFileOmitted&&!data)return null;hashes.push(await archiveDigest(JSON.stringify([entry,data])));}
 if(!current()||!achSameSnapshot(snapshot,achCombatSnapshot()))return null;
 return archiveDigest(JSON.stringify([reports.length,comparisons.length,hashes]));
}
async function achProjectionKey(evidence,aux){return archiveDigest(JSON.stringify([ACH_PROJECTION_RULES,evidence,aux]));}
async function achPreparePersistentProjection(){
 if(!achPersistentAvailable())return;
 const generation=++achProjectionGeneration;achPersistentTicket=null;
 try{
  // Cold starts without a usable cache do not pay the library-hashing cost before rendering.
  const raw=localStorage.getItem(ACH_PROJECTION_STORAGE);if(!raw||raw.length>ACH_PROJECTION_MAX)return;
  const saved=JSON.parse(raw);if(saved.rules!==ACH_PROJECTION_RULES||!achProjectionAllowedRows(saved.rows)||saved.checksum!==await archiveDigest(JSON.stringify(saved.rows)))return;
  const snapshot=achCombatSnapshot(),aux=achProjectionInputs(),evidence=await achProjectionEvidence(snapshot,generation);if(!evidence)return;
  const key=await achProjectionKey(evidence,aux),rows=saved.key===key?saved.rows:null;
  if(generation===achProjectionGeneration&&achSameSnapshot(snapshot,achCombatSnapshot())&&aux===achProjectionInputs())achPersistentTicket={snapshot,aux,evidence,rows};
 }catch{/* Hash/storage failures never block the application. */}
}
async function achPersistProjection(rows){
 if(!achPersistentAvailable())return;
 try{
  const snapshot=achCombatSnapshot(),aux=achProjectionInputs(),generation=achProjectionGeneration;
  // Give the interface a chance to paint before the optional cache write.
  if(typeof MIDIR_BUNDLE!=='undefined')await MIDIR_BUNDLE.pause();
  if(generation!==achProjectionGeneration||!achSameSnapshot(snapshot,achCombatSnapshot())||aux!==achProjectionInputs())return;
  const evidence=achSameSnapshot(achPersistentTicket?.snapshot,snapshot)?achPersistentTicket.evidence:await achProjectionEvidence(snapshot,generation);if(!evidence)return;
  const key=await achProjectionKey(evidence,aux),checksum=await archiveDigest(JSON.stringify(rows)),raw=JSON.stringify({rules:ACH_PROJECTION_RULES,key,checksum,rows});
  if(raw.length>ACH_PROJECTION_MAX||generation!==achProjectionGeneration||!achSameSnapshot(snapshot,achCombatSnapshot())||aux!==achProjectionInputs())return;
  localStorage.setItem(ACH_PROJECTION_STORAGE,raw);
 }catch{/* A cache write is optional, even at quota. */}
}
function achImportedProjection(){
 const key=achProjectionInputs();
 if(achPersistentTicket?.rows&&achPersistentTicket.aux===key&&achSameSnapshot(achPersistentTicket.snapshot,achCombatSnapshot()))return achPersistentTicket.rows;
 if(achWorkerProjection?.aux===key&&achSameSnapshot(achWorkerProjection.snapshot,achCombatSnapshot()))return achWorkerProjection.rows;
 const combat=achCombat();
 if(achImportedProjectionCache?.combat===combat&&achImportedProjectionCache.key===key)return achImportedProjectionCache.rows;
 const extra=achExtraCombat(),dates=achImportedDates(combat,extra),rows=[];
 achImportedRewards({...combat,extra},(id,ok)=>{if(ok)rows.push([id,dates.get(id)??null]);});
 achImportedProjectionCache={combat,key:achProjectionInputs(),rows};if(typeof window!=='undefined')window.MIDIR_DISTINCTIONS?.fallback(combat,extra,rows);void achPersistProjection(rows);return rows;
}
function minigameAwards(includeImported=true){
 const awards=[],when=Date.now(),add=(id,title,detail,date=when,dateSource='local')=>awards.push({id:'minigame:'+id,type:id,title,detail,date,dateSource,encounter:'Arcana Minigames',player:state.characterName||'Player'});
 const thetaAwards=window.MIDIR_THETA?.achievements?.()||[];for(const award of thetaAwards){if(award.unlocked)add('theta-'+award.id,award.title,'Earned in Dark Diviner: Subject Theta Containment.');}
 const ev=window.MIDIR_EV_DEFENSE?.exportState?.();
 const asGame=window.MIDIR_AS_INVADERS?.getProgress?.();
 if(asGame?.attempts>=1)add('as-first-flight','First Flight','Launch a Crom Bás Invaders run.');
 if(asGame?.best>=10)add('as-wave-10','Into the Darkness','Reach wave 10 in Crom Bás Invaders.');
 if(asGame?.best>=25)add('as-wave-25','Halfway Hero','Reach wave 25 in Crom Bás Invaders.');
 if(asGame?.best>=50)add('as-wave-50','Crom Conqueror','Clear wave 50 in Crom Bás Invaders.');
 if(asGame?.clears>=3)add('as-three-clears','Endless Archer','Complete three 50-wave cycles.');
 if(Object.keys(asGame?.skills||{}).filter(k=>asGame.skills[k]).length>=8)add('as-all-skills','Full Quiver','Unlock all Crom Bás Invaders skills.');
 if((asGame?.minibossWins||0)>0)add('as-melci','Melci Down','Defeat Melci Diafol.');
 if((asGame?.bossWins?.Irusan||0)>0)add('as-irusan','Cat and Mouse','Defeat Irusan.');
 if((asGame?.bossWins?.['Glas Ghaibhleann']||0)>0)add('as-glas','Glass Breaker','Defeat Glas Ghaibhleann.');
 if((asGame?.bossWins?.['Giga Glas Ghaibhleann']||0)>0)add('as-giga','Giga Victory','Defeat Giga Glas Ghaibhleann.');
 if(['Irusan','Glas Ghaibhleann','Giga Glas Ghaibhleann'].every(n=>(asGame?.bossWins?.[n]||0)>0))add('as-boss-hunter','Crom Boss Hunter','Defeat all Crom Bás boss variants.');
 if((asGame?.clears||0)>=2)add('as-encore','Encore','Complete two 50-wave cycles.');
 if((asGame?.kills||0)>=250)add('as-kills-250','Arrow Rain','Defeat 250 enemies.');
 if((asGame?.kills||0)>=1000)add('as-kills-1000','Quiver of Legends','Defeat 1,000 enemies.');
 if((asGame?.spentFragments||0)>=500)add('as-fragment-shop','Dark Erg Crafter','Spend 500 Dark Erg Fragments.');
 if((asGame?.spentChunks||0)>=50)add('as-chunk-shop','Dark Erg Merchant','Spend 50 Dark Erg Chunks.');
 if(['red','blue','pred','pblue','ladeca','eweca','pladeca','peweca'].reduce((n,k)=>n+(Number(asGame?.purchases?.[k])||0),0)>=10)add('as-stones','Stone Courier','Buy ten stones from the Dark Erg Shop.');
 if(['crashCount','crashRadius','crashPower'].every((n,i)=>(asGame?.reforges?.[n]||0)>=[4,5,5][i]))add('as-max-crash','Shrapnel Master','Max Crash Shot upgrades.');
 if(['limit','herb','ducats','tickets'].every(n=>(asGame?.purchases?.[n]||0)>0))add('as-all-bonuses','Helping Hand','Buy all four other-minigame bonuses.');

 if(ev&&Number(ev.wave)>=1)add('ev-first-wave','First Defense','Started a campaign and reached at least wave 1 in EV Tower Range Lab.');
 if(ev&&Number(ev.best)>=10)add('ev-ten-waves','Ten-Wave Defender','Reached wave 10 in EV Tower Range Lab.');
 const pig=window.MIDIR_PIG?.exportState?.();if(pig&&(pig.completed??pig.runs?.length??0)>0)add('pig-first-run','Pig Pursuit Participant','Completed a Pig Pursuit run.');
 const bb=window.MIDIR_BB?.exportState?.();if(bb&&Number(bb.bestStreak)>=3)add('bandit-streak','Bandit Hunt Streak','Achieved a streak of at least 3 in Bandit Hunt.');
 const herbs=window.MIDIR_HERBS?.exportState?.();const herbCounts=herbs?.chest?.gathered||herbs?.chest?.counts||{},herbTotal=Object.values(herbCounts).reduce((a,n)=>a+(Number(n)||0),0),herbVariety=['base','mana','mandrake','sunlight','bloody','poison','white','golden'].reduce((a,k)=>Math.min(a,Number(herbCounts[k])||0),Infinity);if(herbs&&herbTotal>=25)add('herb-gatherer','Herb Gatherer','Collected at least 25 herbs.');

 const su=window.MIDIR_SPECIAL_UPGRADE?.exportState?.();if(su?.stats?.bricked)add('special-bricked','Oops, That Hurt','Bricked a weapon with a failed Special Upgrade.');if(su?.stats?.essencesBought)add('special-essence-buy','Second Chance','Bought a Special Upgrade Recovery Essence.');if(su?.stats?.essencesUsed)add('special-essence-use','Back in Business','Recovered a locked weapon.');if(su?.stats?.step8)add('special-step8','Eighth Wonder','Reached Special Upgrade Step 8.');
 const rf=window.MIDIR_REFORGE?.exportState?.(),erg=window.MIDIR_ERG?.exportState?.(),oath=window.MIDIR_SG_OATH?.exportState?.();
 if(ev&&Number(ev.best)>= 5)add('ev-wave-5','Hold the Line 5','Reach wave 5 in Tower Range Lab.');
 if(ev&&Number(ev.best)>= 15)add('ev-wave-15','Hold the Line 15','Reach wave 15 in Tower Range Lab.');
 if(ev&&Number(ev.best)>= 25)add('ev-wave-25','Hold the Line 25','Reach wave 25 in Tower Range Lab.');
 if(ev&&Number(ev.best)>= 40)add('ev-wave-40','Hold the Line 40','Reach wave 40 in Tower Range Lab.');
 if(ev&&Number(ev.best)>= 60)add('ev-wave-60','Hold the Line 60','Reach wave 60 in Tower Range Lab.');
 if(ev&&ev.towers?.length>=5)add('ev-arsenal','Arsenal Assembled','Place five towers in Tower Range Lab.');
 if(ev&&Number(ev.weapon)>=1)add('ev-weapon-2','New Lance','Equip a stronger lance in Tower Range Lab.');
 if(ev&&Number(ev.weapon)>=4)add('ev-weapon-5','Legendary Lance','Reach the final lance tier in Tower Range Lab.');
 if(ev&&Number(ev.linkLevel)>=5)add('ev-link-5','Arcana Linked','Reach Arcana Link V in Tower Range Lab.');
 if(ev&&Number(ev.linkLevel)>=10)add('ev-link-10','Full Link','Reach Arcana Link X in Tower Range Lab.');
 if(pig&&(pig.completed??pig.runs?.length??0)>=3)add('pig-runs-3','Pig Pursuit ×3','Complete 3 Pig Pursuit runs.');
 if(pig&&(pig.completed??pig.runs?.length??0)>=5)add('pig-runs-5','Pig Pursuit ×5','Complete 5 Pig Pursuit runs.');
 if(pig&&(pig.completed??pig.runs?.length??0)>=10)add('pig-runs-10','Pig Pursuit ×10','Complete 10 Pig Pursuit runs.');
 if(pig&&Number(pig.best)>=15)add('pig-time-15','Pig Pursuit: 15s','Survive at least 15 seconds in Pig Pursuit.');
 if(pig&&Number(pig.best)>=30)add('pig-time-30','Pig Pursuit: 30s','Survive at least 30 seconds in Pig Pursuit.');
 if(pig&&Number(pig.best)>=60)add('pig-time-60','Pig Pursuit: 60s','Survive at least 60 seconds in Pig Pursuit.');
 if(pig&&Number(pig.best)>=90)add('pig-time-90','Pig Pursuit: 90s','Survive at least 90 seconds in Pig Pursuit.');
 if(bb&&Number(bb.bestStreak)>=5)add('bandit-streak-5','Bandit Streak 5','Reach a Bandit Hunt streak of 5.');
 if(bb&&Number(bb.bestStreak)>=10)add('bandit-streak-10','Bandit Streak 10','Reach a Bandit Hunt streak of 10.');
 if(bb&&Number(bb.bestStreak)>=20)add('bandit-streak-20','Bandit Streak 20','Reach a Bandit Hunt streak of 20.');
 if(bb&&Number(bb.bestStreak)>=40)add('bandit-streak-40','Bandit Streak 40','Reach a Bandit Hunt streak of 40.');
 if(bb&&Number(bb.totalDucatsEarned)>=1000)add('bandit-ducats-1000','Ducat Hunter 1,000','Earn 1,000 total ducats in Bandit Hunt.');
 if(bb&&Number(bb.totalDucatsEarned)>=10000)add('bandit-ducats-10000','Ducat Hunter 10,000','Earn 10,000 total ducats in Bandit Hunt.');
 if(bb&&Number(bb.totalDucatsEarned)>=50000)add('bandit-ducats-50000','Ducat Hunter 50,000','Earn 50,000 total ducats in Bandit Hunt.');
 if(bb&&Number(bb.totalDucatsEarned)>=100000)add('bandit-ducats-100000','Ducat Hunter 100,000','Earn 100,000 total ducats in Bandit Hunt.');
 if(herbs&&herbTotal>=50)add('herb-total-50','Herb Basket 50','Collect 50 herbs.');
 if(herbs&&herbTotal>=100)add('herb-total-100','Herb Basket 100','Collect 100 herbs.');
 if(herbs&&herbTotal>=250)add('herb-total-250','Herb Basket 250','Collect 250 herbs.');
 if(herbs&&herbTotal>=500)add('herb-total-500','Herb Basket 500','Collect 500 herbs.');
 if(herbs&&Math.max(Number(herbs.challenge?.best?.[30])||0,Number(herbs.challenge?.best?.[60])||0)>=10)add('herb-challenge-10','Herb Sprint 10','Collect 10 herbs in one timed challenge.');
 if(herbs&&Math.max(Number(herbs.challenge?.best?.[30])||0,Number(herbs.challenge?.best?.[60])||0)>=20)add('herb-challenge-20','Herb Sprint 20','Collect 20 herbs in one timed challenge.');
 if(herbs&&Math.max(Number(herbs.challenge?.best?.[30])||0,Number(herbs.challenge?.best?.[60])||0)>=40)add('herb-challenge-40','Herb Sprint 40','Collect 40 herbs in one timed challenge.');
 if(erg&&erg.weapons?.some(w=>({"B":0,"A":1,"S":2}[w.route]>{"B":0,"A":1,"S":2}["B"]||w.route==="B"&&Number(w.level)>=20)))add('erg-b20','Erg B20','Reach Erg B20 on a weapon.');
 if(erg&&erg.weapons?.some(w=>({"B":0,"A":1,"S":2}[w.route]>{"B":0,"A":1,"S":2}["B"]||w.route==="B"&&Number(w.level)>=50)))add('erg-b50','Erg B50','Reach Erg B50 on a weapon.');
 if(erg&&erg.weapons?.some(w=>({"B":0,"A":1,"S":2}[w.route]>{"B":0,"A":1,"S":2}["A"]||w.route==="A"&&Number(w.level)>=30)))add('erg-a30','Erg A30','Reach Erg A30 on a weapon.');
 if(erg&&erg.weapons?.some(w=>({"B":0,"A":1,"S":2}[w.route]>{"B":0,"A":1,"S":2}["A"]||w.route==="A"&&Number(w.level)>=50)))add('erg-a50','Erg A50','Reach Erg A50 on a weapon.');
 if(erg&&erg.weapons?.some(w=>({"B":0,"A":1,"S":2}[w.route]>{"B":0,"A":1,"S":2}["S"]||w.route==="S"&&Number(w.level)>=30)))add('erg-s30','Erg S30','Reach Erg S30 on a weapon.');
 if(erg&&erg.weapons?.some(w=>({"B":0,"A":1,"S":2}[w.route]>{"B":0,"A":1,"S":2}["S"]||w.route==="S"&&Number(w.level)>=40)))add('erg-s40','Erg S40','Reach Erg S40 on a weapon.');
 if(erg&&erg.weapons?.some(w=>({"B":0,"A":1,"S":2}[w.route]>{"B":0,"A":1,"S":2}["S"]||w.route==="S"&&Number(w.level)>=50)))add('erg-s50','Erg S50','Reach Erg S50 on a weapon.');
 if(rf&&Number(rf.achievementStats?.dazzlingBought)>=1)add('reforge-dazzling-buy','Dazzling Purchase','Buy a Dazzling Reforging Tool.');
 if(rf&&Number(rf.achievementStats?.dazzlingBought)>=5)add('reforge-dazzling-five','Dazzling Collector','Buy five Dazzling Reforging Tools.');
 if(rf&&Number(rf.achievementStats?.dazzlingUsed)>=1)add('reforge-dazzling-use','Dazzling Debut','Use a Dazzling Reforging Tool.');
 if(rf&&Number(rf.achievementStats?.limitBreaks)>=1)add('reforge-limit-break','Limit Break!','Roll a Limit Break reforge.');
 if(rf&&Number(rf.achievementStats?.limitBreaks)>=3)add('reforge-limit-break-three','Beyond the Limit','Roll three Limit Break reforges.');
 if(rf&&Number(rf.attempts)>=25)add('reforge-attempt-25','Reforge Apprentice','Make 25 reforge attempts.');
 if(rf&&Number(rf.attempts)>=100)add('reforge-attempt-100','Reforge Regular','Make 100 reforge attempts.');
 if(rf&&rf.chest?.length>=5)add('reforge-chest-five','Treasure Keeper','Store five reforged items.');
 if(oath&&Number(oath.achievementStats?.sequenceCompletions)>=1)add('oath-sequence','Oath Rehearsal','Complete an Oath snapshot sequence.');
 if(oath&&Number(oath.achievementStats?.memoryCompletions)>=1)add('oath-memory','From Memory','Complete an Oath snapshot sequence with steps hidden.');
 if(oath&&Number(oath.achievementStats?.memoryCompletions)>=5)add('oath-memory-five','Oath Memorized','Complete five Oath sequences from memory.');

 // Cross-activity and mastery awards are based on saved, observable progress.
 const visits=Object.keys(state.minigameVisits||{});
 const featured=['ek:pig','bb:bb-bandit','fa:herbs','mp:erg','ev:reforge','mp:rhythm','ev:ev-defense','sg:oath','as:position','ag:ag-position','dd:theta','hs:music-lie'];
 const activities=visits.map(v=>v==='dd:dd-drill'?'dd:theta':v).filter(v=>featured.includes(v));
 const arcs=Object.keys(state.arcanaVisits||{});
 const reward=(id,condition)=>{if(condition){const def=achievementKinds.find(k=>k.id===id);if(def)add(id,def.name,def.description)}};
 const specialStats=su?.stats||{};const rStats=rf?.achievementStats||{};
 for(const [id,key,limit] of [['special-step5','step5',1],['special-step7','step7',1],['special-red8','red8',1],['special-blue8','blue8',1],['special-protection','protectedFailures',1],['special-rebound','upgradesAfterRecovery',1],['special-steps-25','successful',25],['special-steps-100','successful',100],['special-stones-10','stonesEarned',10],['special-stones-50','stonesEarned',50],['special-chest-return','returned',1],['special-s50','step8S50',1]])reward(id,Number(specialStats[key])>=limit);
 // A single weapon may reach these milestones in any order or return through the chest.
 // Inspect only the equipment's own Erg, Special Upgrade and reforge lines together.
 const inventoryItems=[...(su?.weapons||[]).map(w=>({erg:w.origin?.erg,specialUpgrade:{step:w.step,kind:w.kind},lines:w.origin?.lines||[]})),...(rf?.chest||[]),...(rf?.activeErgItem?[{...rf.activeErgItem,lines:rf?.results?.length?rf.results:rf.activeErgItem.lines}]:[]),...(erg?.weapons||[]).map(w=>({erg:w,specialUpgrade:w.specialUpgrade,lines:w.lines||[]}))];
 const fullSet=w=>Number(w?.specialUpgrade?.step)>=8;
 const atS50=w=>w?.erg?.route==='S'&&Number(w.erg.level)>=50;
 const withLimit=w=>Array.isArray(w?.lines)&&w.lines.some(line=>line.limit===true);
 reward('special-s50',inventoryItems.some(w=>fullSet(w)&&atS50(w)));
 reward('special-step8-limit',Number(specialStats.step8Limit)>=1||Number(rStats.step8LimitBreaks)>=1||inventoryItems.some(w=>fullSet(w)&&withLimit(w)));
 reward('special-s50-limit',Number(specialStats.step8S50Limit)>=1||Number(rStats.step8S50LimitBreaks)>=1||inventoryItems.some(w=>fullSet(w)&&atS50(w)&&withLimit(w)));
 for(const [id,n] of [['tour-three',3],['tour-six',6],['tour-ten',10]])reward(id,activities.length>=n);
 reward('tour-all',featured.every(v=>activities.includes(v)));
 for(const [id,n] of [['arcana-three',3],['arcana-six',6],['arcana-ten',10]])reward(id,arcs.length>=n);
 const sales=Array.isArray(rf?.sales)?rf.sales:[];
 reward('auction-first',sales.length>=1);
 reward('auction-100m',sales.some(x=>Number(x.payout)>=100000000));
 reward('auction-billion',sales.some(x=>Number(x.payout)>=1000000000));
 reward('auction-3',sales.length>=3);reward('auction-10',sales.length>=10);
 reward('auction-lifetime-billion',sales.reduce((sum,x)=>sum+(Number(x.payout)||0),0)>=1000000000);
 reward('erg-s50-break',Number(rf?.achievementStats?.s50LimitBreaks)>=1);
 for(const [id,n] of [['erg-taps-100',100],['erg-taps-500',500]])reward(id,Number(erg?.attempts)>=n);
 const weapons=Array.isArray(erg?.weapons)?erg.weapons:[];
 reward('erg-two-weapons',weapons.length>=2);reward('erg-five-weapons',weapons.length>=5);
 reward('erg-s50-two',weapons.filter(w=>w.route==='S'&&Number(w.level)>=50).length>=2);
 for(const [id,n] of [['reforge-attempt-500',500],['reforge-attempt-1000',1000]])reward(id,Number(rf?.attempts)>=n);
 reward('reforge-dazzling-ten',Number(rf?.achievementStats?.dazzlingBought)>=10);
 reward('reforge-dazzling-used-10',Number(rf?.achievementStats?.dazzlingUsed)>=10);
 reward('reforge-limit-five',Number(rf?.achievementStats?.limitBreaks)>=5);
 reward('reforge-limit-ten',Number(rf?.achievementStats?.limitBreaks)>=10);
 reward('reforge-chest-ten',(rf?.chest?.length||0)>=10);
 reward('oath-memory-ten',Number(oath?.achievementStats?.memoryCompletions)>=10);
 reward('oath-memory-25',Number(oath?.achievementStats?.memoryCompletions)>=25);
 reward('oath-sequences-ten',Number(oath?.achievementStats?.sequenceCompletions)>=10);
 reward('pig-runs-25',(pig?.completed??pig?.runs?.length??0)>=25);reward('pig-runs-50',(pig?.completed??pig?.runs?.length??0)>=50);
 reward('bandit-streak-75',Number(bb?.bestStreak)>=75);
 reward('bandit-ducats-million',Number(bb?.totalDucatsEarned)>=1000000);
 reward('herb-total-1000',herbTotal>=1000);
 reward('herb-total-2500',herbTotal>=2500);
 reward('ev-wave-100',Number(ev?.best)>=100);reward('ev-wave-150',Number(ev?.best)>=150);
 reward('ev-ten-towers',(ev?.towers?.length||0)>=10);
 reward('ev-all-maps',Object.keys(ev?.visitedMaps||{}).length>=6);
 reward('cross-erg-reforge',weapons.some(w=>w.route==='S'&&Number(w.level)>=50)&&Number(rf?.achievementStats?.limitBreaks)>=1);
 reward('cross-oath-ev',Number(oath?.achievementStats?.memoryCompletions)>=1&&Number(ev?.best)>=10);
 reward('cross-pig-bandit',(pig?.completed??pig?.runs?.length??0)>=10&&Number(bb?.bestStreak)>=10);
 reward('cross-herb-erg',herbTotal>=500&&weapons.some(w=>w.route==='S'&&Number(w.level)>=40));
 reward('cross-collector',(rf?.chest?.length||0)>=5&&weapons.length>=5);
 const og=state.ogham||{},ogApi=window.MIDIR_OGHAM,ogRunes=og.simulatedRunes||[],ogStats=og.achievementStats||{},ogWords=new Set(ogRunes.map(r=>r.word).filter(w=>ogApi?.WORDS.includes(w))),ogIds=new Set(ogRunes.map(r=>r.id));
 const ogRolls=Math.max(Number(ogStats.rolls)||0,ogRunes.reduce((n,r)=>n+(Number(r.rerollCount)||0),0)+Math.max(0,(Number(og.sim?.attempts)||0)-(Number(og.sim?.baseAttempts)||0)));
 const ogEligible=ogRunes.filter(r=>r.grade==='masterwork'&&r.lines?.length===3),ogReady=!window.MIDIR_LAZY_FEATURES||window.MIDIR_LAZY_FEATURES.ready('oghamData')||Array.isArray(og.catalog);const ogCatalog=new Map((ogEligible.length&&ogReady?ogApi?.activeEffects(og)||[]:[]).map(e=>[e.id,e])),ogMax=ogEligible.some(r=>r.lines.every(l=>ogCatalog.has(l.id)&&l.level===ogApi.maxEffectLevel(ogCatalog.get(l.id))));
 let ogFull=0,ogSynergy=false;if(ogApi)for(const [arc] of ogApi.ARCANA){const ids=ogApi.idsFor(og,arc).map(id=>ogIds.has(id)?id:null);if(ids.every(Boolean))ogFull++;if(ogApi.synergiesForIds(og,arc,ids).some(x=>x.active))ogSynergy=true;}
 const oathStats=oath?.achievementStats||{},oathCaps={};if(oath?.playerStats?.status==='complete')for(const k of SG_STATS){const n=Math.max(Number(oath.playerStats.base?.[k])||0,Number(oathStats.statPeak?.[k])||0);oathCaps[k]=100*sgOathBonus(k,n)/SG_CAPS[k];}
 const vt=window.MIDIR_VERTRAG?.exportState?.();
 reward("bandit-map-1",bb?.exploration?.bestRegions>=1);
 reward("bandit-map-5",bb?.exploration?.bestRegions>=5);
 reward("bandit-map-10",bb?.exploration?.bestRegions>=10);
 reward("bandit-map-25",bb?.exploration?.bestRegions>=25);
 reward("bandit-map-50",bb?.exploration?.bestRegions>=50);
 reward("bandit-lifetime-100",bb?.exploration?.totalRegions>=100);
 reward("bandit-lifetime-250",bb?.exploration?.totalRegions>=250);
 reward("bandit-lifetime-500",bb?.exploration?.totalRegions>=500);
 reward("bandit-clear-one",bb?.exploration?.bestClearedRegions>=1);
 reward("bandit-clear-five",bb?.exploration?.bestClearedRegions>=5);
 reward("bandit-safe",bb?.exploration?.bestCleanRegions>=10);
 reward("bandit-return",bb?.exploration?.returnedRegions>=10);
 reward("herb-life-5000",herbTotal>=5000);
 reward("herb-life-10000",herbTotal>=10000);
 reward("herb-life-25000",herbTotal>=25000);
 reward("herb-life-50000",herbTotal>=50000);
 reward("herb-life-100000",herbTotal>=100000);
 reward("herb-variety-1",herbVariety>=1);
 reward("herb-variety-25",herbVariety>=25);
 reward("herb-variety-100",herbVariety>=100);
 reward("herb-variety-500",herbVariety>=500);
 reward("herb-variety-1000",herbVariety>=1000);
 reward("herb-sprint-30-25",herbs?.challenge?.best?.[30]>=25);
 reward("herb-sprint-30-40",herbs?.challenge?.best?.[30]>=40);
 reward("herb-sprint-30-60",herbs?.challenge?.best?.[30]>=60);
 reward("herb-sprint-30-80",herbs?.challenge?.best?.[30]>=80);
 reward("herb-sprint-30-100",herbs?.challenge?.best?.[30]>=100);
 reward("herb-sprint-60-50",herbs?.challenge?.best?.[60]>=50);
 reward("herb-sprint-60-75",herbs?.challenge?.best?.[60]>=75);
 reward("herb-sprint-60-100",herbs?.challenge?.best?.[60]>=100);
 reward("herb-sprint-60-150",herbs?.challenge?.best?.[60]>=150);
 reward("herb-sprint-60-200",herbs?.challenge?.best?.[60]>=200);
 reward("herb-perfect-30",herbs?.challenge?.perfectBest?.[30]>=20);
 reward("herb-perfect-60",herbs?.challenge?.perfectBest?.[60]>=40);
 reward("herb-runs-10",herbs?.challenge?.completed>=10);
 reward("herb-runs-50",herbs?.challenge?.completed>=50);
 reward("herb-runs-100",herbs?.challenge?.completed>=100);
 reward("herb-huge-1",herbs?.chest?.huge>=1);
 reward("herb-huge-10",herbs?.chest?.huge>=10);
 reward("herb-huge-50",herbs?.chest?.huge>=50);
 reward("ogham-first",ogRolls>=1);
 reward("ogham-10",ogRunes.length>=10);
 reward("ogham-alphabet",ogWords.size>=26);
 reward("ogham-masterwork",ogStats.masterwork===true||ogMax);
 reward("ogham-synergy",ogSynergy);
 reward("ogham-five",ogFull>=1);
 reward("ogham-all",ogFull>=10);
 reward("ogham-roll-100",ogRolls>=100);
 reward("ogham-disassemble",ogStats.disassembled>=1);
 reward("ogham-refund",ogStats.maxRefund>=10);
 reward("ogham-roll-500",ogRolls>=500);
 reward("ogham-roll-1000",ogRolls>=1000);
 reward("ogham-roll-5000",ogRolls>=5000);
 reward("oath-stat-hp-50",oathCaps.hp>=50);
 reward("oath-stat-hp-75",oathCaps.hp>=75);
 reward("oath-stat-hp-100",oathCaps.hp>=100);
 reward("oath-stat-def-50",oathCaps.def>=50);
 reward("oath-stat-def-75",oathCaps.def>=75);
 reward("oath-stat-def-100",oathCaps.def>=100);
 reward("oath-stat-prot-50",oathCaps.prot>=50);
 reward("oath-stat-prot-75",oathCaps.prot>=75);
 reward("oath-stat-prot-100",oathCaps.prot>=100);
 reward("oath-stat-mdef-50",oathCaps.mdef>=50);
 reward("oath-stat-mdef-75",oathCaps.mdef>=75);
 reward("oath-stat-mdef-100",oathCaps.mdef>=100);
 reward("oath-stat-mprot-50",oathCaps.mprot>=50);
 reward("oath-stat-mprot-75",oathCaps.mprot>=75);
 reward("oath-stat-mprot-100",oathCaps.mprot>=100);
 reward("oath-all-caps",oathStats.allCaps===true);
 reward("oath-unbuffed",oathStats.unbuffed===true||oath?.playerStats?.status==='complete'&&SG_STATS.every(k=>sgOathBonus(k,oath.playerStats.base?.[k])>=SG_CAPS[k]));
 reward("oath-skip-one",oathStats.savedSteps>=1);
 reward("oath-skip-two",oathStats.savedSteps>=2);
 reward("vertrag-dodge-25",vt?.stompsAvoided>=25);
 reward("vertrag-dodge-100",vt?.stompsAvoided>=100);
 reward("vertrag-dodge-500",vt?.stompsAvoided>=500);
 reward("vertrag-dodge-1000",vt?.stompsAvoided>=1000);
 reward("vertrag-perfect-1",vt?.perfect>=1);
 reward("vertrag-perfect-5",vt?.perfect>=5);
 reward("vertrag-perfect-25",vt?.perfect>=25);
 reward("oath-primary-str-2450",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.str)||0,Number(oathStats.statPeak?.str)||0)>=2450);
 reward("oath-primary-str-2750",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.str)||0,Number(oathStats.statPeak?.str)||0)>=2750);
 reward("oath-primary-will-2450",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.will)||0,Number(oathStats.statPeak?.will)||0)>=2450);
 reward("oath-primary-will-2750",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.will)||0,Number(oathStats.statPeak?.will)||0)>=2750);
 reward("oath-primary-int-2450",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.int)||0,Number(oathStats.statPeak?.int)||0)>=2450);
 reward("oath-primary-int-2750",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.int)||0,Number(oathStats.statPeak?.int)||0)>=2750);
 reward("oath-primary-dex-2450",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.dex)||0,Number(oathStats.statPeak?.dex)||0)>=2450);
 reward("oath-primary-dex-2750",oath?.playerStats?.status==='complete'&&Math.max(Number(oath.playerStats.base?.dex)||0,Number(oathStats.statPeak?.dex)||0)>=2750);
 reward("vertrag-four-60",Object.entries(vt?.survivalBests||{}).some(([k,v])=>k.startsWith('endless · 4 giants · ')&&Number(v)>=60));
 reward("vertrag-four-120",Object.entries(vt?.survivalBests||{}).some(([k,v])=>k.startsWith('endless · 4 giants · ')&&Number(v)>=120));
 reward("vertrag-four-180",Object.entries(vt?.survivalBests||{}).some(([k,v])=>k.startsWith('endless · 4 giants · ')&&Number(v)>=180));
 reward("vertrag-trial-four",Object.entries(vt?.trialBests||{}).some(([k,v])=>k.startsWith('4 stomping giants · ')&&Number(v)>0));
 const mp=window.MIDIR_MP_RHYTHM?.exportState?.()?.records||{},frames=window.MIDIR_FRAMES?.exportState?.()||{},frameRows=[frames.as||{},frames.ag||{}];
 const has=id=>awards.some(a=>a.type===id)||(state.minigameUnlocked||[]).some(a=>a.type===id);
 const thetaCleared=thetaAwards.some(a=>a.unlocked&&a.id==='full'),thetaMaster=thetaAwards.some(a=>a.unlocked&&a.id==='pro');
 const basicMastery=['as-wave-10','ev-ten-waves','pig-time-30','bandit-streak-5','herb-challenge-20','rhythm-first','vertrag-perfect-1'];
 const advancedMastery=['as-wave-50','ev-wave-100','pig-hard-120','bandit-streak-40','herb-perfect-60','rhythm-hard','vertrag-perfect-5'];
 const localFraction=()=>{const eligible=achPublicKinds().filter(x=>!x.planned&&!x.hidden&&!achMeta(x.id));return eligible.filter(x=>has(x.id)).length/Math.max(1,eligible.length)};
 reward("rhythm-first", mp.completed>=1);
 reward("rhythm-chorus", mp.chorus>=10);
 reward("rhythm-90", mp.accuracy>=.9);
 reward("rhythm-95", mp.accuracy>=.95);
 reward("rhythm-perfect", mp.perfect>=1);
 reward("rhythm-combo", mp.combo>=50);
 reward("rhythm-hard", mp.hardPerfect>=1);
 reward("rhythm-100", mp.completed>=100);
 reward("frames-strike", frameRows.some(x=>x.strikes>=1));
 reward("frames-spare", frameRows.some(x=>x.spares>=1));
 reward("frames-turkey", frameRows.some(x=>x.streak>=3));
 reward("frames-clean", frameRows.some(x=>x.clean>=1));
 reward("frames-eleven", frameRows.some(x=>x.bonus>=1));
 reward("frames-perfect", frameRows.some(x=>x.perfect>=1));
 reward("frames-chain", frames.ag?.chain>=10);
 reward("frames-both", frames.as?.perfect>=1&&frames.ag?.perfect>=1);
 reward("pig-120", pig?.best>=120);
 reward("pig-180", pig?.best>=180);
 reward("pig-hard-60", pig?.bestHard>=60);
 reward("pig-hard-120", pig?.bestHard>=120);
 reward("pig-hard-180", pig?.bestHard>=180);
 reward("pig-loot-100", pig?.loot>=100);
 reward("pig-dodge-1000", pig?.dodged>=1000);
 reward("cross-rhythm", thetaCleared&&mp.perfect>=1);
 reward("cross-bullet", asGame?.clears>=1&&ev?.best>=50);
 reward("cross-aim", has("as-boss-hunter")&&frames.as?.perfect>=1);
 reward("cross-unbreakable", has("oath-all-caps")&&vt?.perfectFourTrial>=1);
 reward("cross-outdoors", has("herb-life-10000")&&has("bandit-lifetime-100")&&has("pig-120"));
 reward("cross-farm", has("herb-life-25000")&&has("reforge-attempt-500"));
 reward("cross-botany", has("herb-variety-500")&&has("ogham-roll-500"));
 reward("cross-industry", has("erg-s50")&&(has("special-red8")||has("special-blue8"))&&has("reforge-limit-break-three"));
 reward("cross-equipped", has("ogham-five")&&has("erg-s50")&&has("reforge-limit-break"));
 reward("cross-millionaire", has("bandit-ducats-million")&&has("auction-lifetime-billion"));
 reward("cross-jack", basicMastery.every(has)&&thetaCleared&&frames.as?.strikes>=1&&frames.ag?.strikes>=1);
 reward("cross-master", advancedMastery.every(has)&&thetaMaster&&frames.as?.perfect>=1&&frames.ag?.perfect>=1);

 const chapterComplete=prefix=>{const rows=achPublicKinds().filter(k=>k.id.startsWith(prefix)&&!k.planned&&!k.hidden&&!achMeta(k.id));return rows.length>0&&rows.every(k=>has(k.id));};
 const gearReady=!window.MIDIR_LAZY_FEATURES||['reforgeData','echoData'].every(k=>window.MIDIR_LAZY_FEATURES.ready(k));const musicMastery=gearReady?achModeledMusic():{};
 reward("secret-bandit-recovery",bb?.exploration?.recovery);
 reward("secret-rune-roll",ogStats.maxAttempts>=100);
 reward("secret-rune-spend",ogStats.maxSpend>=1e9);
 reward("secret-upgrade-fails",su?.stats?.bestFailStreak>=20);
 reward("secret-upgrade-recover",su?.stats?.recoveredStreak);
 reward("secret-herb-lucky",herbs?.chest?.hugeBestStreak>=2);
 reward("secret-rune-replace",ogStats.replacedMasterwork);
 reward("secret-frame-clutch",frameRows.some(x=>x.clutch>=1));
 reward("secret-theta-recover",window.MIDIR_THETA?.exportState?.()?.stats?.recoveredOverheat);
 reward("secret-pig-clean",pig?.cleanBest>=60);
 reward("secret-bandit-loss",bb?.exploration?.lossRecord);
 reward("secret-vertrag-close",vt?.closeTrial);
 reward("secret-vertrag-veteran",vt?.closeVeteran);
 reward("ev-minimalist",ev?.challengeRecords?.minimal>=10);
 reward("ev-solo",ev?.challengeRecords?.solo>=1);
 reward("ev-clear-all-maps",["classic","slalom","straight","fork","spiral","random"].every(k=>ev?.challengeRecords?.maps?.[k]>=50));
 reward("as-magnum-boss",asGame?.magnumBoss);
 reward("as-irusan-ten",asGame?.bossWins?.Irusan>=10);
 reward("vertrag-veteran-four",vt?.trialBests?.["4 stomping giants · fragile"]>0);
 reward("vertrag-standard-veteran-60",Number(vt?.challengeBests?.endless?.time)>=60);
 reward("vertrag-standard-veteran-120",Number(vt?.challengeBests?.endless?.time)>=120);
 reward("vertrag-standard-veteran-180",Number(vt?.challengeBests?.endless?.time)>=180);
 reward("vertrag-standard-veteran-300",Number(vt?.challengeBests?.endless?.time)>=300);
 reward("vertrag-standard-veteran-600",Number(vt?.challengeBests?.endless?.time)>=600);
 reward("vertrag-standard-veteran-clear",Number(vt?.challengeBests?.trial?.time)>0);
 reward("vertrag-standard-veteran-clean",vt?.challengeBests?.clean===true);
 for(const api of [window.MIDIR_PIZZA_UI,window.MIDIR_RUSH_UI,window.MIDIR_DDR_UI])for(const [id,date] of Object.entries(api?.exportState?.()?.bri?.earned||{})){const def=achievementKinds.find(k=>k.id===id);if(def)add(id,def.name,def.description,date);}
 reward('bri-roots',has('pizza-double')&&has('vertrag-standard-veteran-clear'));
 reward('bri-foundation',window.MIDIR_RUSH_UI?.exportState?.()?.bri?.veteranFour===true&&has('ddr-four'));
 reward('bri-champion',has('pizza-double')&&has('vertrag-standard-veteran-clear')&&['rush-chaser','rush-reliant','rush-responder','rush-hands','rush-healer'].some(has)&&(['ddr-solo','ddr-two','ddr-three','ddr-four','ddr-grand'].some(has)||!!window.MIDIR_DDR_UI?.exportState?.()?.bri?.sizes?.length));
 reward('bri-master',['pizza-michelin','rush-angel','rush-eye','ddr-grand','vertrag-standard-veteran-clean'].every(has));
 reward('bri-ready',achievementKinds.filter(k=>!k.hidden&&k.id!=='bri-ready'&&/^(pizza-|rush-|ddr-|vertrag-|bri-)/.test(k.id)).every(k=>has(k.id)));
 reward("bandit-directions",bb?.exploration?.allDirections);
 reward("bandit-distance",bb?.exploration?.distance>=10);
 reward("bandit-pacifist",bb?.exploration?.wildlife>=25);
 reward("herb-perfect-ten",herbs?.challenge?.bestPerfectStreak>=10);
 reward("frames-bonus-clear",frameRows.some(x=>x.bonusCleared>=1));
 reward("rhythm-perfect-ten",mp.bestPerfectStreak>=10);
 reward("academy-missing-ten",state.academyMastery?.correct>=10);
 reward("academy-streak-25",state.academyMastery?.bestStreak>=25);
 reward("academy-all-groups",typeof MISSING_POOL!=="undefined"&&MISSING_POOL.every(k=>state.academyMastery?.groups?.includes(k)));
 reward("craft-first",Object.values(state.sandboxPractice||{}).some(x=>x.actions>0));
 reward("craft-all-arcana",Object.keys(RH_ARCANA).every(k=>state.sandboxPractice?.[k]?.actions>0));
 reward("craft-100-practices",Object.values(state.sandboxPractice||{}).some(x=>x.sessions>=100));
 reward("craft-10000-actions",Object.values(state.sandboxPractice||{}).reduce((n,x)=>n+(Number(x.actions)||0),0)>=10000);
 reward("music-sets-three",musicMastery.sets>=3);
 reward("music-modeled-damage-50",musicMastery.damage>=50);
 reward("music-modeled-damage-70",musicMastery.damage>=70);
 reward("music-modeled-damage-90",musicMastery.damage>=90);
 reward("music-modeled-damage-100",musicMastery.damage>=100);
 reward("music-modeled-march-50",musicMastery.march>=50);
 reward("music-modeled-march-75",musicMastery.march>=75);
 reward("music-modeled-march-100",musicMastery.march>=100);
 reward("music-modeled-defense-30",musicMastery.defense>=30);
 reward("music-modeled-defense-50",musicMastery.defense>=50);
 reward("music-modeled-defense-75",musicMastery.defense>=75);
 reward("music-modeled-protection-15",musicMastery.protection>=15);
 reward("music-modeled-protection-25",musicMastery.protection>=25);
 reward("music-modeled-protection-40",musicMastery.protection>=40);
 reward("herb-meme-69420",herbTotal>=69420);
 reward("ogham-nice-portfolio",ogRunes.length>=69);
 reward("auction-ten-billion",sales.reduce((n,x)=>n+(Number(x.payout)||0),0)>=1e10);
 reward("cross-honest-work",herbTotal>=100000&&has("bandit-ducats-million"));
 reward("ogham-all-grades",ogApi?.WORDS?.every(w=>(["Beithe","Fearn","Nin","Luis","Sail"].includes(w)?["masterwork"]:["fine","exquisite","masterwork"]).every(g=>ogRunes.some(r=>r.word===w&&r.grade===g))));
 reward("chapter-herb",chapterComplete("herb-"));
 reward("chapter-bandit",chapterComplete("bandit-"));
 reward("chapter-ogham",chapterComplete("ogham-"));
 reward("chapter-sacred",chapterComplete("oath-")&&chapterComplete("vertrag-"));
 reward("chapter-completionist",localFraction()>=1);
 reward("secret-erg-rare",erg?.rareSuccess);
 reward("secret-crom-nohit",asGame?.untouchedCycle);
 reward("as-budget",asGame?.budgetCycle);
 reward("craft-active-hour",Object.values(state.sandboxPractice||{}).reduce((n,x)=>n+(Number(x.activeSeconds)||0),0)>=3600);
 reward("academy-review-all",typeof debuffTracks!=="undefined"&&debuffTracks.length>0&&new Set((state.academyHistory||[]).filter(x=>x.kind==='review').map(x=>x.lesson)).size>=debuffTracks.length);
 if(gearReady&&state.hsLitanyLab&&window.MIDIR_HS_LITANY?.calc){const model=window.MIDIR_HS_LITANY.calc(state.hsLitanyLab);for(const n of [200,500,1000])reward('music-modeled-healing-'+n,model.healing?.[1]>=n);for(const n of [500,1000,2000])reward('music-modeled-party-healing-'+n,model.party?.[1]>=n);}
 const hiddenFound=achPublicKinds().filter(k=>k.hidden&&has(k.id)).length;
 reward("hidden-hunt-1",hiddenFound>=1);
 reward("hidden-hunt-2",hiddenFound>=4);
 reward("hidden-hunt-3",hiddenFound>=12);
 reward("hidden-hunt-4",hiddenFound>=16);
 reward("cross-completion-50", localFraction()>=.5);
 reward("cross-completion-75", localFraction()>=.75);
 if(includeImported&&companionPrefs().secretSauce){for(const [id,date] of achImportedProjection()){const def=achievementKinds.find(k=>k.id===id);add(id,def.name,def.description,date,'recording');}
 reward("combat-academy-practice",has("academy-all-groups")&&((state.metricMilestones||[]).some(x=>x.type==="debuff-variety")||state.archiveLedger?.awards?.["debuff-variety"]));
 }
 // Collection awards only count underlying achievements, avoiding self-unlock loops.
 const eligibleIds=new Set((companionPrefs().secretSauce?achievementKinds:achPublicKinds()).filter(k=>!k.planned).map(k=>k.id));
 const distinct=new Set([...(state.metricMilestones||[]).map(x=>x.type),...Object.keys(state.archiveLedger?.awards||{}),...(state.minigameUnlocked||[]).map(x=>x.type),...awards.map(x=>x.type)].filter(id=>!achMeta(id)&&eligibleIds.has(id)));
 for(const [id,n] of [['achievement-25',25],['achievement-50',50],['achievement-100',100],['achievement-150',150],['achievement-200',200],['achievement-250',250],['achievement-300',300],['achievement-400',400],['achievement-425',425]])reward(id,distinct.size>=n);
 let correctedPig=false;const history=Array.isArray(state.minigameUnlocked)?state.minigameUnlocked.map(x=>{const match=/^pig-time-(15|30|60|90)$/.exec(x.type);if(match&&/or less/i.test(x.detail||'')){correctedPig=true;return {...x,detail:`Survive at least ${match[1]} seconds in Pig Pursuit.`};}return x;}):[];
 const existing=new Set(history.map(x=>x.type));const fresh=awards.filter(x=>!existing.has(x.type));
 let repairedDates=false;const dated=new Map(awards.filter(x=>x.dateSource==='recording').map(x=>[x.type,x.date]));
 const importedIds=new Set();if(includeImported&&companionPrefs().secretSauce)achImportedRewards({rhRows:[],rhDps:{},coord:achNewCoord(),extra:{}},id=>importedIds.add(id));
 if(includeImported&&companionPrefs().secretSauce)for(const e of history){if(!importedIds.has(e.type))continue;const previous=e.dateSource==='recording'?achAbsoluteDate(e.date):null,next=achAbsoluteDate(dated.get(e.type));const date=previous==null?next:next==null?previous:Math.min(previous,next);if(e.date!==date||e.dateSource!=='recording'){e.date=date;e.dateSource='recording';repairedDates=true;}}
 if(fresh.length||correctedPig||repairedDates){const previous=state.minigameUnlocked;state.minigameUnlocked=[...history,...fresh];if(save()===false)state.minigameUnlocked=previous;}
 const result=state.minigameUnlocked||awards;return companionPrefs().secretSauce?result:result.filter(e=>achPublicKinds().some(k=>k.id===e.type)&&(!/^achievement-\d+$/.test(e.type)||Number(e.type.split("-")[1])<=distinct.size));
}
// Book-only metadata; never used to award or revoke an achievement.
const ACH_BOOK_GROUPS=[
 {id:'journey',name:'Exploration & Collections',detail:'Discover the Companion and collect awards',icon:'🧭',match:id=>/^(tour-|arcana-|achievement-|cross-|chapter-|hidden-hunt-)/.test(id)},
 {id:'training',name:'Training',detail:'Hone your skills and knowledge',icon:'🎯',match:id=>/^(oath-|vertrag-|pizza-|rush-|ddr-|bri-|academy-|craft-|music-)/.test(id)},
 {id:'games',name:'Games & Challenges',detail:'Trials of skill and perseverance',icon:'🎲',match:id=>/^(as-|ev-|pig-|rhythm-|frames-)/.test(id)},
 {id:'gathering',name:'Gathering & Exploration',detail:'Gathering adventures',icon:'🌿',match:id=>/^(herb-|bandit-)/.test(id)},
 {id:'equipment',name:'Equipment & Crafting',detail:'Upgrade your arsenal',icon:'⚒',match:id=>/^(erg-|reforge-|auction-|special-|ogham-)/.test(id)},
 {id:'combat',name:'Combat',detail:'Chronicles of recorded battles',icon:'⚔',match:()=>false},
 {id:'damage-records',name:'Damage Records',detail:'Actual recorded damage per second',icon:'💥',match:()=>false},
 {id:'rotation-mastery',name:'Rotation Mastery',detail:'Normalized non-critical rotation damage',icon:'◎',match:()=>false}
];
const ACH_BOOK_GRADES=['Achievement','Noble','Heroic','Legendary','Mythic','Secret'];
const ACH_COMBAT_GRADES=['Frontline','Wartorn','Conqueror','Immortal','Mythic','Secret'];
// Explicit grade assignments by stable ID; unlisted ordinary accomplishments begin at Achievement.
// A sequence is ascending prestige, not a dynamic rarity or player completion calculation.
const ACH_BOOK_GRADE_BY_ID=new Map();
function achBookGradeSeries(prefix,rows){rows.forEach((ids,grade)=>ids.split(' ').filter(Boolean).forEach(id=>ACH_BOOK_GRADE_BY_ID.set(prefix+id,grade)));}
achBookGradeSeries("tour-",["three", "six", "ten", "all"]);
achBookGradeSeries("arcana-",["three", "six", "ten"]);
achBookGradeSeries("achievement-",["25", "50 100", "150 200", "250 300", "400 425"]);
achBookGradeSeries("auction-",["first 3", "10 100m", "billion lifetime-billion", "", "ten-billion"]);
achBookGradeSeries("erg-",["b20 taps-100", "b50 a30 taps-500 two-weapons", "a50 s30 s40 five-weapons", "s50 s50-break", "s50-two"]);
achBookGradeSeries("reforge-",["attempt-25 dazzling-buy dazzling-use chest-five", "attempt-100 dazzling-five limit-break chest-ten", "attempt-500 dazzling-ten dazzling-used-10 limit-break-three", "attempt-1000 limit-five", "limit-ten"]);
achBookGradeSeries("special-",["bricked essence-buy essence-use steps-25 stones-10 chest-return", "step5 protection rebound steps-100 stones-50", "step7 s50", "step8 red8 blue8", "step8-limit s50-limit"]);
achBookGradeSeries("oath-",["sequence memory memory-five stat-hp-50 stat-def-50 stat-prot-50 stat-mdef-50 stat-mprot-50", "memory-ten sequences-ten stat-hp-75 stat-def-75 stat-prot-75 stat-mdef-75 stat-mprot-75 primary-str-2450 primary-will-2450 primary-int-2450 primary-dex-2450", "memory-25 stat-hp-100 stat-def-100 stat-prot-100 stat-mdef-100 stat-mprot-100 skip-one primary-str-2750 primary-will-2750 primary-int-2750 primary-dex-2750", "all-caps skip-two", "unbuffed"]);
achBookGradeSeries("as-",["first-flight wave-10 kills-250 fragment-shop", "wave-25 all-skills melci chunk-shop kills-1000", "wave-50 irusan glas giga stones max-crash", "three-clears boss-hunter encore all-bonuses irusan-ten", "magnum-boss budget"]);
achBookGradeSeries("ev-",["first-wave wave-5 ten-waves ten-towers weapon-2", "wave-15 wave-25 weapon-5 link-5 arsenal", "wave-40 wave-60 link-10 all-maps", "wave-100 clear-all-maps", "wave-150 minimalist solo"]);
achBookGradeSeries("pig-",["first-run runs-3 runs-5 time-15", "runs-10 time-30 loot-100", "runs-25 time-60 hard-60", "runs-50 time-90 120 hard-120 dodge-1000", "180 hard-180"]);
achBookGradeSeries("bandit-",["streak streak-5 ducats-1000 map-1", "streak-10 ducats-10000 map-5 lifetime-100", "streak-20 ducats-50000 map-10 lifetime-250 clear-one return safe", "streak-40 ducats-100000 map-25 lifetime-500 clear-five directions distance pacifist", "streak-75 ducats-million map-50"]);
achBookGradeSeries("herb-",["gatherer total-50 total-100 variety-1 challenge-10 sprint-30-25 sprint-60-50 huge-1", "total-250 total-500 variety-25 challenge-20 sprint-30-40 sprint-60-75 runs-10", "total-1000 total-2500 life-5000 variety-100 challenge-40 sprint-30-60 sprint-60-100 perfect-30 perfect-60 runs-50 huge-10", "life-10000 life-25000 variety-500 sprint-30-80 sprint-60-150 runs-100 huge-50 perfect-ten", "life-50000 life-100000 variety-1000 sprint-30-100 sprint-60-200 meme-69420"]);
achBookGradeSeries("ogham-",["first 10 five roll-100 disassemble", "alphabet roll-500 refund", "masterwork synergy roll-1000 nice-portfolio", "all roll-5000", "all-grades"]);
achBookGradeSeries("pizza-",["fresh", "double chef slice", "head recipe frying", "staff line chaos takeout", "michelin"]);
achBookGradeSeries("rush-",["weather", "chaser responder", "reliant sacred hands coverage medicine", "room touch season healer", "eye angel oath"]);
achBookGradeSeries("ddr-",["lessons", "solo two", "three four works steps", "house feet chairs danger", "grand choreo"]);
achBookGradeSeries("bri-",["", "", "roots", "foundation champion", "master ready"]);
achBookGradeSeries("vertrag-",["dodge-25 perfect-1 standard-veteran-60", "dodge-100 perfect-5 four-60 standard-veteran-120", "dodge-500 four-120 trial-four standard-veteran-180", "dodge-1000 perfect-25 four-180 standard-veteran-300", "veteran-four standard-veteran-600 standard-veteran-clear standard-veteran-clean"]);
achBookGradeSeries("rhythm-",["first chorus", "90", "95 combo", "perfect hard", "100 perfect-ten"]);
achBookGradeSeries("frames-",["strike spare", "turkey", "clean chain", "eleven bonus-clear", "perfect both"]);
achBookGradeSeries("academy-",["missing-ten", "streak-25", "all-groups review-all"]);
achBookGradeSeries("craft-",["first", "all-arcana active-hour", "100-practices", "10000-actions"]);
achBookGradeSeries("music-",["sets-three modeled-damage-50 modeled-march-50 modeled-defense-30 modeled-protection-15 modeled-healing-200 modeled-party-healing-500", "modeled-damage-70 modeled-march-75 modeled-defense-50 modeled-protection-25 modeled-healing-500 modeled-party-healing-1000", "modeled-damage-90 modeled-march-100 modeled-defense-75 modeled-protection-40 modeled-healing-1000 modeled-party-healing-2000", "modeled-damage-100"]);
achBookGradeSeries("cross-",["erg-reforge oath-ev pig-bandit herb-erg", "collector rhythm bullet aim outdoors farm", "unbreakable botany industry equipped millionaire jack completion-50", "master completion-75", "honest-work"]);
achBookGradeSeries("chapter-",["", "", "", "herb bandit ogham sacred", "completionist"]);
achBookGradeSeries("hidden-hunt-",["1", "2", "3", "4"]);
achBookGradeSeries("rh-dps-best-",["30000 42000 60000 69000 90000", "180000 300000 420000 500000 666000 700000", "900000 1000000 1210000 1337000 3000000", "5000000 6900000 7000000", "9000000 10000000"]);
achBookGradeSeries("rh-dps-repeatable-",["30000 42000 60000 69000 90000", "180000 300000 420000 500000 666000 700000", "900000 1000000 1210000 1337000", "3000000 5000000 6900000 7000000", "9000000 10000000"]);
achBookGradeSeries("rh-",["repeat-10", "repeat-30 adept", "repeat-60 ratio specialist", "all-peaks refined", "master"]);
achBookGradeSeries("coord-",["ts pall", "both five", "ten full ten-enc", "peak music"]);
achBookGradeSeries("tuan-",["encore march", "double 10", "triple 50 music-300", "music-600 march-600 tour"]);
achBookGradeSeries("walk-",["1-70 2-50 3-80", "1-25 3-40 g1-both", "g3-both g2-clear route", "all-phases unaccompanied silence ten", "current"]);
achBookGradeSeries("combat-",["impact-10 lifetime-100m oath-prep academy-practice", "impact-50 lifetime-500m lifetime-1b oath-chain pall-opening roster-25", "impact-100 thousand-hits billion lifetime-5b lifetime-10b nine-opening party-deathless roster-100 arcana-100", "lifetime-50b lifetime-100b perfect-burst", "lifetime-500b lifetime-1t perfect-day"]);
achBookGradeSeries("",["first-clear debuff-variety attempt-damage first-deathless fewer-deaths skill-hit hit total-damage dps taken debuff-contributor", "deathless faster-combat early-debuff full-party-coverage burst-brilliance reliable-finisher skill-specialist", "perfectly-dressed clockwork long-haul never-off-duty to-the-nines personal-best-streak debuff-regular the-comeback speedrunner-journey", "sole-survivor last-one-standing against-all-odds"]);
achBookGradeSeries("burst-ts-",["1m 3m 5m", "10m 20m 30m", "50m 69m 70m 90m", "100m 150m", "200m"]);
achBookGradeSeries("burst-pall-",["1m 3m 5m", "10m 20m 30m", "50m 69m 70m 90m", "100m 150m", "200m"]);
achBookGradeSeries("burst-both-",["1m 3m 5m", "10m 20m 30m", "50m 69m 70m 90m", "100m 150m", "200m"]);
achBookGradeSeries("burst-partyPall-",["50m 100m", "200m 300m", "500m 700m 900m", "1000m 1500m", "2000m"]);
achBookGradeSeries("burst-partyBoth-",["50m 100m", "200m 300m", "500m 700m 900m", "1000m 1500m", "2000m"]);
achBookGradeSeries('music-',['97 strength-50','march strength-70','perfect strength-90','strength-100']);

const DISTINCTION_ARCS={as:'Alchemic Sharpshooter',dd:'Dark Diviner',ek:'Elemental Knight',hs:'Harmonic Saint',sg:'Sacred Guardian',ev:'Explosive Vanguard',ag:'Arsenal Gunner',fa:'Forbidden Alchemist',mp:'Melodic Puppeteer',bb:'Blazing Brawler'};
const DISTINCTION_THRESHOLDS=[30000,42000,60000,69000,90000,180000,300000,420000,500000,666000,700000,900000,1000000,1210000,1337000,3000000,4000000,5000000,6900000,7000000,9000000,10000000];
const DISTINCTION_TYPES=[['encounter',0],['burst',10],['burst',30],['burst',60],['best',0],['repeatable',0]];
function distinctionLabel(mode,seconds=0){return mode==='encounter'?'Encounter DPS':mode==='burst'?`${seconds}s Burst DPS`:mode==='best'?'Recorded Peak':'Cooldown Aware';}
function distinctionId(arc,mode,seconds,threshold){return !arc&&['best','repeatable'].includes(mode)?`rh-dps-${mode}-${threshold}`:`distinction-${arc||'overall'}-${mode}${mode==='burst'?'-'+seconds:''}-${threshold}`;}
function distinctionGrade(n){return n>=9000000?4:n>=3000000?3:n>=900000?2:n>=180000?1:0;}
const DISTINCTION_REVERSALS=[
 {id:'weapon',mode:'encounter',high:500000,low:10000,name:'Have You Tried Equipping a Weapon?'},
 {id:'duality',mode:'encounter',high:1000000,low:50000,name:'The Duality of Milletians'},
 {id:'bark',mode:'burst',high:3000000,low:100000,name:'All Bark, No Bite'},
 {id:'gear',mode:'burst',high:5000000,low:50000,name:'Uninstalled My Gear'},
 {id:'amnesia',mode:'best',high:500000,low:25000,name:'Muscle Amnesia'},
 {id:'unaware',mode:'repeatable',high:300000,low:10000,name:'Cooldown Unaware'},
 {id:'dog',mode:'best',high:1000000,low:50000,name:'My Dog Ate My Rotation'},
 {id:'zero',mode:'burst',high:5000000,low:10000,name:'From Hero to Zero'}];
for(const [arc,label] of [[null,'Overall'],...Object.entries(DISTINCTION_ARCS)]){
 for(const [mode,seconds] of DISTINCTION_TYPES)for(const n of DISTINCTION_THRESHOLDS){
  if(arc&&n>4000000)continue;
  const id=distinctionId(arc,mode,seconds,n),category=mode==='encounter'||mode==='burst'?'damage-records':'rotation-mastery';
  let k=achievementKinds.find(x=>x.id===id);if(!k){k={id,name:`${label} · ${distinctionLabel(mode,seconds)} · ${n.toLocaleString('en-US')}`,description:`${category==='damage-records'?'Reach actual recorded DPS.':'Reach normalized non-critical rotation DPS.'}`,icon:category==='damage-records'?'⚔':'◎'};achievementKinds.push(k);ACH_BOOK_GRADE_BY_ID.set(id,arc&&n===4000000?4:distinctionGrade(n));}
  Object.assign(k,{distinction:{arc,mode,seconds,threshold:n,category}});
 }
 if(arc)for(const n of [1,10,25,50,100]){const id=`distinction-${arc}-clears-${n}`;achievementKinds.push({id,name:`${label} · ${n} verified clears`,description:'Complete verified boss encounters with this Arcana.',icon:'♜',distinction:{arc,mode:'clears',threshold:n,category:'combat'}});ACH_BOOK_GRADE_BY_ID.set(id,[1,10,25,50,100].indexOf(n));}
 if(arc){const id=`distinction-${arc}-improvement`;achievementKinds.push({id,name:`${label} · Better Than Yesterday`,description:'Improve a matching cooldown-aware rotation by at least 10%.',icon:'↗',distinction:{arc,mode:'improvement',category:'rotation-mastery'}});ACH_BOOK_GRADE_BY_ID.set(id,2);}
}
for(const rule of DISTINCTION_REVERSALS){const id='distinction-reversal-'+rule.id;achievementKinds.push({id,name:rule.name,description:'Record a low positive performance after a qualifying high performance with the same character, Arcana and measurement.',icon:'🥔',hidden:true,distinction:{mode:rule.mode,category:['encounter','burst'].includes(rule.mode)?'damage-records':'rotation-mastery',reversal:true,high:rule.high,low:rule.low}});}

const ACH_BOOK_PUBLIC_IDS=new Set(achPublicKinds().map(k=>k.id));
function achBookCombat(k){return !ACH_BOOK_PUBLIC_IDS.has(k.id);}
function achBookGrade(k){return k.hidden?5:(k.grade??ACH_BOOK_GRADE_BY_ID.get(k.id)??0);}
function achBookSection(k){if(achBookCombat(k))return k.distinction?.category||'combat';const id=k.id.replace(/^secret-/,'').replace(/^rune-/,'ogham-').replace(/^upgrade-/,'special-').replace(/^frame-/,'frames-').replace(/^crom-/,'as-');return ACH_BOOK_GROUPS.find(g=>g.match(id))?.id||(id.startsWith('theta-')?'training':'journey');}
let achievementBookPage=-1,achievementBookOpen=false;
// Midir-import-derived achievements begin with first-clear and are hidden in game-only mode.
// The underlying records are retained so enabling Secret Sauce restores the full collection.
function achPublicKinds(){return achievementKinds.slice(0,achievementKinds.findIndex(x=>x.id==='first-clear'));}
function achMeta(id){return /^(achievement-|cross-completion-|chapter-|hidden-hunt-)/.test(id);}
function achOwnedIds(){return new Set([...(state.metricMilestones||[]).map(x=>x.type),...Object.keys(state.archiveLedger?.awards||{}),...(state.minigameUnlocked||[]).map(x=>x.type)]);}
function visibleAchievementKinds(){const secret=companionPrefs().secretSauce,owned=achOwnedIds(),pool=secret?achievementKinds:achPublicKinds(),ordinary=pool.filter(k=>!k.planned&&!achMeta(k.id)&&(!k.hidden||owned.has(k.id))).length;return pool.filter(k=>{if(k.hidden&&!owned.has(k.id))return false;const stage=/^hidden-hunt-(\d+)$/.exec(k.id);if(stage&&Number(stage[1])>1&&!owned.has('hidden-hunt-'+(Number(stage[1])-1)))return false;const count=/^achievement-(\d+)$/.exec(k.id);return !count||Number(count[1])<=ordinary||secret;});}

function achievementBookPages(available=visibleAchievementKinds()){
 const result=[];
 for(const group of ACH_BOOK_GROUPS){const entries=available.filter(k=>achBookSection(k)===group.id);if(!entries.length)continue;
 const grades=['combat','damage-records','rotation-mastery'].includes(group.id)?ACH_COMBAT_GRADES:ACH_BOOK_GRADES;
 result.push({name:group.name,detail:group.detail,section:group.id,index:true,entries:[]});
 for(let grade=0;grade<grades.length;grade++){const rows=entries.filter(k=>achBookGrade(k)===grade);
 for(let i=0;i<rows.length;i+=12)result.push({name:group.name,detail:group.detail,section:group.id,grade,label:grades[grade],entries:rows.slice(i,i+12)});
 }
 }return result;
}
// Shelf tags are independent of primary chapter and award eligibility. A shared award can appear in multiple volumes.
const ACH_BOOK_FEATURES=[
 ['herb','Herb Gathering','🌿','herbs/base.png'],['bandit','Bandit Hunt','🗺'],['pig','Pig Pursuit','🐷'],['as','Crom Bás Invaders','🏹'],['ev','Tower Range Lab','💥'],['theta','Theta Containment','🔮'],['vertrag','Vertrag Survival','🛡'],['pizza','Pizza Practice','🍕'],['rush','Storm Rush','🌪'],['ddr','Horse DDR','♬'],['bri','Brí Leith Mastery','🏆'],['rhythm','Cutting Chorus','🎵'],['frames','Frame Bowling','🎳'],['academy','Debuff Academy','📜'],['craft','Rotation Crafter','⚔'],['oath','Oath Workshop','🛡'],['music','Music & Equipment','🎼'],['litany','Litany Calculator','✚'],['erg','Erg','⚒'],['reforge','Reforge','💎'],['special','Special Upgrade','🔥'],['ogham','Ogham Runes','᚛'],['auction','Auction House','💰'],['collection','Exploration & Collections','🧭'],['combat','Combat','⚔'],['damage-records','Damage Records','⚔'],['rotation-mastery','Rotation Mastery','◎']
];
const ACH_BOOK_ARCANA=[['as','Alchemic Sharpshooter','bow'],['dd','Dark Diviner','staff'],['ek','Elemental Knight','two-handed-sword'],['hs','Harmonic Saint','healing-wand'],['sg','Sacred Guardian','lance'],['ev','Explosive Vanguard','cylinder'],['ag','Arsenal Gunner','dual-guns'],['fa','Forbidden Alchemist','cylinder'],['mp','Melodic Puppeteer','control-bars'],['bb','Blazing Brawler','knuckles']];
const ACH_BOOK_SHARED={
 'bri-roots':'pizza vertrag','bri-foundation':'rush ddr','bri-champion':'pizza rush ddr vertrag','bri-master':'pizza rush ddr vertrag','bri-ready':'pizza rush ddr vertrag',
 'cross-erg-reforge':'erg reforge','cross-oath-ev':'oath ev','cross-pig-bandit':'pig bandit','cross-herb-erg':'herb erg','cross-collector':'reforge erg','cross-rhythm':'theta rhythm','cross-bullet':'as ev','cross-aim':'as frames','cross-unbreakable':'oath vertrag','cross-outdoors':'herb bandit pig','cross-farm':'herb reforge','cross-botany':'herb ogham','cross-industry':'erg special reforge','cross-equipped':'ogham erg reforge','cross-millionaire':'bandit auction','cross-jack':'as ev pig bandit herb rhythm vertrag theta frames','cross-master':'as ev pig bandit herb rhythm vertrag theta frames','cross-honest-work':'herb bandit','chapter-herb':'herb','chapter-bandit':'bandit','chapter-ogham':'ogham','chapter-sacred':'oath vertrag','combat-academy-practice':'academy','combat-oath-prep':'oath','combat-oath-chain':'oath'
};
const achBookTagCache=new WeakMap();
function achBookTags(k){const cached=achBookTagCache.get(k);if(cached)return cached;const id=k.id,normalized=id.replace(/^secret-/,'').replace(/^rune-/,'ogham-').replace(/^upgrade-/,'special-').replace(/^frame-/,'frames-').replace(/^crom-/,'as-');const tags=new Set((ACH_BOOK_SHARED[id]||'').split(' ').filter(Boolean));
 if(k.distinction){tags.add('combat');if(k.distinction.category!=='combat')tags.add(k.distinction.category);if(k.distinction.arc)tags.add('arcana-'+k.distinction.arc);achBookTagCache.set(k,tags);return tags;}
 if(achBookCombat(k))tags.add('combat');else {const f=ACH_BOOK_FEATURES.find(([key])=>normalized.startsWith(key+'-'));if(f)tags.add(f[0]);if(achBookSection(k)==='journey')tags.add('collection');}
 if(/^music-modeled-(party-healing|healing)-/.test(id)){tags.delete('music');tags.add('litany');}
 const arcs={as:['as','frames'],ev:['ev'],sg:['oath','vertrag'],hs:['music','litany'],ag:['frames'],dd:['theta'],ek:['pig'],bb:['bandit'],fa:['herb'],mp:['rhythm']};
 // General sandbox and Arcana exploration awards can be achieved with any Arcana; other tags require feature-specific evidence.
 for(const [key,name] of ACH_BOOK_ARCANA){if((arcs[key]||[]).some(t=>tags.has(t)&&!(t==='frames'&&((key==='as'&&id==='frames-chain')||(key==='ag'&&id==='cross-aim'))))||tags.has('craft')||(!achBookCombat(k)&&/^arcana-/.test(id))|| (achBookCombat(k)&&k.description.toLowerCase().includes(name.toLowerCase())))tags.add('arcana-'+key);}
 achBookTagCache.set(k,tags);return tags;
}
function achBookShelfVolumes(available){const tagged=new Map();for(const k of available)for(const id of achBookTags(k)){if(!tagged.has(id))tagged.set(id,[]);tagged.get(id).push(k);}return [...ACH_BOOK_FEATURES,...ACH_BOOK_ARCANA.map(([key,name,asset])=>['arcana-'+key,name,'✦','equipment/'+asset+'.png'])].map(([id,name,icon,asset])=>({id,name,icon,asset,entries:tagged.get(id)||[]})).filter(v=>v.entries.length);}
let achievementBookShelf=false,achievementBookFilter='',achievementBookShelfQuery='';
function achBookSetFilter(id){const m=achievementBookModel,v=id&&m.volumes.find(v=>v.id===id);if(id&&!v)return;achievementBookFilter=v?.id||'';m.pages=achievementBookPages(v?v.entries:m.available);achievementBookShelf=false;achBookNavigate(-1);}
function achBookShelfMarkup(model,tr){const volumes=model.volumes;return `<div class="chronicle-shelf"><h2>${tr('Bookshelf')}</h2><p>${tr('Find a volume by game, feature or Arcana.')}</p><input id="chronicle-shelf-search" type="search" placeholder="${tr('Search volumes')}" aria-label="${tr('Search volumes')}" value="${esc(achievementBookShelfQuery)}"><div class="chronicle-shelf-grid">${volumes.map((v,i)=>`<button class="chronicle-volume" style="--spine:${i%5};--book-width:${[92,108,84,118,98][i%5]}px;--book-height:${[142,161,132,170,151,157,138][i%7]}px;--book-lean:${[0,-1,0,1,0,-2,0][i%7]}deg" data-act="achievement-book-filter:${v.id}" data-volume-name="${tr(v.name)}" title="${tr(v.name)}"><span class="chronicle-volume-icon" aria-hidden="true">${v.asset?`<img src="assets/${v.asset}" loading="lazy" alt="">`:v.icon}</span><strong>${tr(v.name)}</strong><small>${v.entries.filter(k=>!k.planned&&model.earned.has(k.id)).length} / ${v.entries.filter(k=>!k.planned).length}</small></button>`).join('')}</div><p class="chronicle-shelf-empty" hidden>${tr('No matching volumes.')}</p></div>`;}
function achBookShelfSearch(dialog){const input=dialog.querySelector('#chronicle-shelf-search');if(!input)return;const apply=()=>{achievementBookShelfQuery=input.value;const q=input.value.trim().toLocaleLowerCase();let matches=0;for(const b of dialog.querySelectorAll('.chronicle-volume')){const name=b.dataset.volumeName||'',local=b.querySelector('strong')?.textContent||'',id=b.dataset.act.split(':')[1];b.hidden=!!q&&![name,local,id].some(x=>x.toLocaleLowerCase().includes(q));if(!b.hidden)matches++;}dialog.querySelector('.chronicle-shelf-empty').hidden=matches>0;};input.addEventListener('input',apply);apply();}

let achievementBookModel=null;
// Keep only the requested most-recent rows; ties preserve source order.
function achRecentRows(rows,limit,eligible=()=>true){const out=[];for(const e of rows){if(!eligible(e))continue;const t=Number(e.date)||0;let i=out.findIndex(x=>(Number(x.date)||0)<t);if(i<0)i=out.length;if(i>=limit)continue;out.splice(i,0,e);if(out.length>limit)out.pop();}return out;}
function achievementCatalogHtml(savedOnly=false){
 const ledger=archiveLedger(),reports=new Map(state.reports.map(r=>[r.id,r])),bankedDates=new Map();
 for(const [id,source] of Object.entries(ledger.sources)){const date=achRecordingDate(reports.get(id))??achAbsoluteDate(source.recordingDate);if(date==null)continue;for(const [type,count] of Object.entries(source.awardCredits||{}))if(count>0)bankedDates.set(type,Math.min(date,bankedDates.get(type)??Infinity));}
 const banked=Object.entries(ledger.awards).map(([type,v])=>({type,title:v.title||type,detail:'Banked lifetime archive achievement · '+v.count+' qualified credits',evidence:'archived-session-credit',date:bankedDates.get(type)??null,dateSource:'recording'}));
 const milestones=(state.metricMilestones||[]).map(e=>e.reportId?{...e,date:achRecordingDate(reports.get(e.reportId))??(e.dateSource==='recording'?achAbsoluteDate(e.date):null),dateSource:'recording'}:e);const owned=[...milestones,...banked,...(savedOnly?(state.minigameUnlocked||[]):minigameAwards())];if(!savedOnly)window.MIDIR_ACHIEVEMENT_DELIVERY?.catalog();
 const ownedIds=new Set(owned.map(e=>e.type));const publicCount=achPublicKinds().filter(k=>!k.planned&&!achMeta(k.id)&&ownedIds.has(k.id)).length;const eligibleOwned=owned.filter(e=>companionPrefs().secretSauce||!/^achievement-\d+$/.test(e.type)||Number(e.type.split("-")[1])<=publicCount);const earned=new Map();for(const e of eligibleOwned){if(!earned.has(e.type))earned.set(e.type,[]);earned.get(e.type).push(e)}
 const available=visibleAchievementKinds();
 const total=available.filter(k=>!k.planned).length;
 const count=available.filter(k=>!k.planned&&earned.has(k.id)).length;
 const visibleIds=new Set(available.filter(k=>!k.planned).map(k=>k.id)),recent=achRecentRows(eligibleOwned,5,e=>visibleIds.has(e.type));
 const latest=recent.length?recent.map(e=>{const k=achievementKinds.find(x=>x.id===e.type);return `<div class="achievement-recent-card"><span class="achievement-recent-icon" aria-hidden="true">${k.icon}</span><span class="achievement-recent-copy"><strong>${esc(k.name)}</strong><small>${esc(e.title&&e.title!==k.name?e.title:k.description)}</small></span></div>`}).join(''):'<span class="hint">Your latest achievements will appear here.</span>';
 if(achievementBookModel?.mode!==companionPrefs().secretSauce||achievementBookModel?.owner!==state){achievementBookPage=-1;catalogOpenId=null;achievementBookShelf=false;achievementBookFilter="";achievementBookShelfQuery="";}
 const volumes=achievementBookOpen?achBookShelfVolumes(available):[];
 const volume=achievementBookFilter&&volumes.find(v=>v.id===achievementBookFilter);if(!volume)achievementBookFilter="";
 achievementBookModel={owner:state,mode:companionPrefs().secretSauce,available,earned,volumes,pages:achievementBookOpen?achievementBookPages(volume?volume.entries:available):[]};
 return `<div class="catalog-summary"><span><strong>${count} / ${total}</strong> achievements discovered</span></div>
 <div class="achievement-recent"><strong>Latest achievements</strong><div class="achievement-recent-strip">${latest}</div></div>
 <button class="achievement-book-launch" data-act="achievement-book-open"><span aria-hidden="true">📖</span><span>Open Achievement Book <small>${count}/${total} discovered</small></span></button>
 <div id="achievement-book-host">${achievementBookOpen?achievementBookMarkup(achievementBookModel):''}</div>`;
}
function achievementBookMarkup(model){
 const {available,earned,pages}=model, tr=x=>esc(x);
 const filterName=achievementBookFilter&&model.volumes.find(v=>v.id===achievementBookFilter)?.name;
 achievementBookPage=Math.max(-1,Math.min(achievementBookPage,pages.length-1));
 const pg=pages[achievementBookPage],cover=!pg,groups=ACH_BOOK_GROUPS.filter(g=>pages.some(p=>p.section===g.id)),current=groups.findIndex(g=>g.id===pg?.section);
 const progress=cover?0:achievementBookPage/Math.max(1,pages.length-1),left=Math.round(progress*15),right=15-left;
 const selected=pg&&available.find(k=>k.id===catalogOpenId&&pg.entries.some(e=>e.id===k.id)),matches=selected?earned.get(selected.id)||[]:[];
 const tabs=(side)=>groups.map((g,i)=>{if((i<current?'left':'right')!==side)return '';return `<button class="chronicle-tab chronicle-tab-${g.id}" data-act="achievement-book-section:${g.id}" aria-label="${tr(g.name)}" title="${tr(g.name)}" ${g.id===pg?.section?'aria-current="true"':''}><span aria-hidden="true">${g.icon}</span><span class="chronicle-tab-name">${tr(g.name)}</span></button>`}).join('');
 const gradeClass=k=>`chronicle-grade-${achBookGrade(k)}`;
 const contents=pg?.entries.map(k=>{const records=earned.get(k.id)||[];return `<button class="achievement-book-entry ${gradeClass(k)} ${records.length?'catalog-earned':'catalog-locked'} ${selected?.id===k.id?'catalog-selected':''}" data-act="catalog-details:${k.id}"><span class="achievement-book-entry-icon" aria-hidden="true">${k.icon}</span><strong>${tr(k.name)}</strong><small>${tr(records.length?'Earned ✓':k.planned?'Coming soon':'Not yet')}</small></button>`}).join('')||'';
 const chapterIndex=pg?.index?Array.from(new Set(pages.filter(p=>p.section===pg.section&&!p.index).map(p=>p.grade))).map(grade=>{const idx=pages.findIndex(p=>p.section===pg.section&&p.grade===grade),chapter=pages[idx],entries=pages.filter(p=>p.section===pg.section&&p.grade===grade).flatMap(p=>p.entries).filter(k=>!k.planned);return `<button class="chronicle-chapter chronicle-grade-${grade}" data-act="achievement-book-chapter:${idx}"><span class="chronicle-grade-mark" aria-hidden="true">${['✦','❖','⚔','♛','✧','✺'][grade]}</span><strong>${tr(chapter.label)}</strong><small>${entries.filter(k=>earned.has(k.id)).length} / ${entries.length}</small></button>`}).join(''):'';
 const spread=achievementBookShelf?'':cover?`<div class="chronicle-cover"><div class="chronicle-cover-border"><span aria-hidden="true" class="chronicle-cover-seal">✧</span><h2>${tr(filterName||'Book of Heroics')}</h2><p>${tr('A chronicle of your accomplishments')}</p><span aria-hidden="true">❦</span><p>${tr('Choose a bookmark to open a section.')}</p></div></div>`:`<div class="achievement-book-page"><div class="achievement-book-page-title"><span>${tr(pg.name)}</span><small>${tr(pg.index?'Chapter index':pg.label)}</small></div>${pg.index?`<div class="chronicle-chapters">${chapterIndex}</div>`:`<div class="achievement-book-grid">${contents}</div>`}</div><div class="achievement-book-page achievement-book-detail-page ${selected?gradeClass(selected):''} ${matches.length?'chronicle-detail-earned':''}">${selected?`<div class="achievement-book-detail-icon">${selected.icon}</div><h3>${tr(selected.name)}</h3>${typeof distinctionBookDetail==='function'?distinctionBookDetail(selected,matches):''}<p>${tr(selected.description)}</p><strong>${tr(matches.length?'Unlocked':'Not yet unlocked')}</strong>${matches.length?`<div class="achievement-book-unlocks">${achRecentRows(matches,3).map(e=>`<small>${tr(e.detail||e.title||'Award earned')}${e.date?' · '+new Date(e.date).toLocaleDateString():''}</small>`).join('')}</div>`:''}`:`<div class="achievement-book-placeholder"><span aria-hidden="true">✦</span><h3>${tr(pg.index?pg.name:pg.label)}</h3><p>${tr(pg.index?pg.detail:'Choose an achievement to see its story.')}</p>${pg.index?`<p>${tr('Choose a chapter to continue.')}</p>`:`<strong>${pg.entries.filter(k=>earned.has(k.id)).length} / ${pg.entries.filter(k=>!k.planned).length} <span>${tr('discovered')}</span></strong>`}</div>`}</div>`;
 return `<div class="achievement-book-overlay" role="presentation"><div class="achievement-book-dialog chronicle-dialog ${cover?'chronicle-closed':''}" role="dialog" aria-modal="true" aria-label="${tr('Achievement Book')}" tabindex="-1"><div class="achievement-book-head"><strong><span aria-hidden="true">📖</span> <span>${tr(filterName||'Achievement Book')}</span></strong><div class="chronicle-head-actions"><button data-act="achievement-book-shelf" aria-pressed="${achievementBookShelf}">${tr('Bookshelf')}</button>${achievementBookFilter?`<button data-act="achievement-book-filter:all">${tr('Full book')}</button>`:''}<button class="achievement-book-close" data-act="achievement-book-close" aria-label="${tr('Close Achievement Book')}">✕</button></div></div>${achievementBookShelf?achBookShelfMarkup(model,tr):`<div class="chronicle-body" style="--book-left:${left}px;--book-right:${right}px"><div role="navigation" class="chronicle-tabs chronicle-tabs-left" aria-label="${tr('Earlier sections')}">${tabs('left')}</div><div class="achievement-book-spread chronicle-spread">${spread}</div><div role="navigation" class="chronicle-tabs chronicle-tabs-right" aria-label="${tr('Current and later sections')}">${tabs('right')}</div></div><div class="achievement-book-footer"><button data-act="achievement-book-prev" ${cover?'disabled':''}>${tr('← Previous')}</button><button data-act="achievement-book-cover" ${cover?'disabled':''}>${tr('Cover')}</button><button data-act="achievement-book-index" ${cover||pg.index?'disabled':''}>${tr('Chapter index')}</button><button data-act="achievement-book-next" ${achievementBookPage===pages.length-1?'disabled':''}>${tr('Next →')}</button></div>`}</div></div>`;
}
function achievementBookPageCount(){return achievementBookModel?.owner===state&&achievementBookModel.mode===companionPrefs().secretSauce?achievementBookModel.pages.length:achievementBookPages().length;}
function achBookNavigate(index,focus){achievementBookPage=Math.max(-1,Math.min(achievementBookPageCount()-1,index));catalogOpenId=null;updateAchievementBook();const dialog=document.querySelector('.chronicle-dialog');const target=focus&&dialog?.querySelector(focus);(target&&!target.disabled?target:dialog)?.focus({preventScroll:true});}
function bindAchievementBookJump(){
 const dialog=document.querySelector('.chronicle-dialog');if(!dialog||dialog.dataset.bound)return;dialog.dataset.bound='1';achBookShelfSearch(dialog);
 // A single tooltip outside the scrolling tab rails avoids clipping.
 const tip=document.createElement('div');tip.className='chronicle-bookmark-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;dialog.append(tip);
 let preview=null,touchTab=null,pointerType='';
 const hide=()=>{tip.hidden=true;preview=null;};
 const show=tab=>{preview=tab;tip.textContent=window.MIDIR_I18N?.t(tab.getAttribute('aria-label'))||tab.getAttribute('aria-label');tip.hidden=false;const b=tab.getBoundingClientRect(),d=dialog.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(4,Math.min(d.width-w-4,tab.closest('.chronicle-tabs-left')?b.right-d.left+5:b.left-d.left-w-5))+'px';tip.style.top=Math.max(4,Math.min(d.height-h-4,b.top-d.top+(b.height-h)/2))+'px';};
 for(const tab of dialog.querySelectorAll('.chronicle-tab')){
  tab.removeAttribute('title');tab.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(tab);});tab.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&preview===tab&&document.activeElement!==tab)hide();});tab.addEventListener('focus',()=>show(tab));tab.addEventListener('blur',()=>{if(preview===tab)hide();});
  tab.addEventListener('pointerdown',e=>{pointerType=e.pointerType;});
  tab.addEventListener('click',e=>{const touch=pointerType==='touch'||pointerType==='pen'||(e.detail>0&&window.matchMedia('(pointer:coarse)').matches);pointerType='';if(touch&&touchTab!==tab){e.preventDefault();e.stopImmediatePropagation();touchTab=tab;show(tab);return;}touchTab=null;hide();},true);
 }
 dialog.addEventListener('pointerdown',e=>{if(!e.target.closest('.chronicle-tab')){touchTab=null;hide();}});
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.querySelector('.achievement-book-close')?.click();}if(e.key==='Tab'){const nodes=[...dialog.querySelectorAll('button:not(:disabled):not([hidden]),input:not([disabled])')];if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
}
function updateAchievementBook(){
 const host=$('achievement-book-host'),model=achievementBookModel;
 if(!host||state.page!=='vault'||!model||model.owner!==state||model.mode!==companionPrefs().secretSauce)return render();
 host.innerHTML=achievementBookOpen?achievementBookMarkup(model):'';
 bindAchievementBookJump();window.MIDIR_I18N?.apply(host);
}
let catalogOpenId=null;
function encounterRecordsHtml(){const gen=encounterRecordSteps();let next=gen.next();while(!next.done)next=gen.next(next.value);return next.value;}
function* encounterRecordSteps(){
 const A=window.MIDIR_ANALYSIS;if(!A)return '';
 const tracked=state.characterName.trim(),rows=[],best=new Map();
 for(const entry of state.reports){if(entry.archiveCompact)continue;const r=yield entry,player=chosenPlayer(r);
  for(const a of A.encounters(r)){
   const deb=A.debuffs(r,a),contrib=player?deb.players.get(player.entityId):null;
   const deaths=player?.deathTimes?.filter(t=>t>=a.start&&t<=a.end).length;
   const damage=player?A.personalWindow(r,a,player):null;
   if(a.clear&&(!best.has(a.group)||a.duration<best.get(a.group).duration))best.set(a.group,{name:a.name,duration:a.duration,report:{name:r.name}});
   const covered=deb.applied.map(x=>x.name),full=A.fullCoverage(r,a),nines=A.toTheNines(r,a);
   const credit=contrib?.credits||[];
   const list=credit.length?credit.map(c=>`<div class="hint"><strong>${esc(c.name)}</strong> at ${c.time.toFixed(1)}s (${Math.max(0,c.time-a.spawnAt).toFixed(1)}s after spawn) · ${c.method==='recorded-attacker'?'observed attacker ID':'matching skill-hit group within 3s'}${c.skillId?' · skill ID '+c.skillId:''}</div>`).join(''):'<span class="hint">No personal debuff source identified from available evidence. This does not mean you contributed nothing.</span>';
   rows.push(`<details class="encounter-attempt"><summary><strong>${esc(a.name)}</strong> · Attempt ${a.attempt} · ${a.duration.toFixed(0)}s · ${a.clear?'Verified clear':'Unverified/unfinished'} <span class="hint">${esc(r.name)}</span></summary>
    <p class="hint">Boss appeared at ${a.spawnAt.toFixed(0)}s ${a.spawnObserved?'(appearance observed)':'(spawn unverified)'}; attempt ${a.start.toFixed(0)}–${a.end.toFixed(0)}s on report timeline. ${esc(a.evidence)}. ${player?'Selected character: '+esc(player.name):'No matching Vault character.'}</p>
    <p><strong>Full Party Coverage: ${full.count}/${full.required} slots</strong> · ${full.complete?'All nine icons observed ✓':'Missing: '+esc(full.slots.filter(s=>!s.observed).map(s=>s.name).join(', '))}</p>    <p><strong>To the Nines:</strong> ${nines.eligible?(100*nines.fraction).toFixed(2)+'% of fight at 7/9 or better · '+nines.coveredSeconds.toFixed(1)+'s / '+nines.duration.toFixed(1)+'s · '+(nines.qualified?'97% target met ✓':'97% target not met'):'Cannot verify · '+esc(nines.reason)}</p>
<p><strong>Reference status coverage: ${deb.applied.length}/${deb.required}</strong> ${deb.completeReference?'· all currently listed categories observed':'· incomplete in recorded evidence'}</p>
    <p class="hint">Coverage checks the nine specified boss condition icon slots, regardless of source. Pet alternatives share slots; this measures appearance at least once, NOT continuous or simultaneous uptime.</p>
    <p class="hint">Observed: ${esc(covered.join(' · ')||'none of the reference conditions')}</p>
    <p><strong>Your contribution${contrib?.early.length?' · Early debuff within 10s ✓':''}</strong>${deaths!==undefined?' · '+deaths+' death(s) in attempt':''}</p>${list}
    ${damage?`<p class="hint">Damage-hit events in attempt window: ${fmt(Math.round(damage.damage))} · ${fmt(Math.round(damage.dps))}/s (${esc(damage.scope)}). Not a cast count or verified boss-only DPS.</p>`:'<p class="hint">No timestamped personal damage groups available for this selected window.</p>'}
   </details>`);
  }
 }
 const high=[...best.values()].sort((x,y)=>x.name.localeCompare(y.name)).map(a=>`<tr><td>${esc(a.name)}</td><td>${a.duration.toFixed(1)}s</td><td>${esc(a.report.name)}</td></tr>`).join('');
 const ref=A.categories.map(c=>`<span class="reference-condition">${esc(c.name)} <small>(${c.statuses.join(c.all===true?' + ':' / ')})</small></span>`).join('');
 return `<div class="encounter-records"><p class="hint">A session may contain several boss attempts. Verified clear times are measured per attempt, not across the entire recording. Each imported file keeps independent achievements, even if the session might be repeated.</p>
  ${high?`<h3>Fastest observed verified boss clears</h3><div class="scroll"><table><tr><th>Encounter</th><th>Time</th><th>Saved report</th></tr>${high}</table></div>`:'<p class="hint">No verified boss clears available for record comparisons yet.</p>'}
  <h3>Attempt and debuff evidence</h3>${rows.join('')||'<p class="hint">Import structured Midir HTML reports to see individual attempts.</p>'}
  <details class="encounter-attempt"><summary>Observed debuff icons — ${A.categories.length} groups</summary><p class="hint">Full Party Coverage uses nine agreed slots, including Kart Bomb condition 598 and Fateweaver Aspect of Reversal condition 515. The Brionac/Fragarach peel requires both maximum-Protection statuses. Sources do not matter.</p><div class="reference-grid">${ref}</div></details>
 </div>`;
}
function vaultMilestoneRows(){return state.metricMilestones.slice().reverse().map(e=>`<div class="lesson"><strong>${esc(e.title)}</strong> · ${esc(e.encounter)} · ${esc(e.player)}<p>${esc(e.detail)}</p><small>${e.date?new Date(e.date).toLocaleString():''}</small></div>`).join('')||'<p class="hint">New milestones will appear here.</p>';}
// Closed accordions must not execute expensive history analysis or build hidden DOM.
function bindVaultLazyPanels(){
 for(const panel of document.querySelectorAll('[data-vault-lazy]')){
  panel.addEventListener('toggle',()=>{
   if(!panel.open||panel.dataset.ready||panel.dataset.loading)return;if(document.querySelector('.recorded-progress')){panel.querySelector('[data-vault-lazy-body]').textContent=window.MIDIR_I18N?.t('Calculating recorded results…')||'Calculating recorded results…';return;}
   const body=panel.querySelector('[data-vault-lazy-body]');if(!body)return;
   panel.dataset.loading='true';body.innerHTML=localLoadingMarkup('Loading saved data…');
   setTimeout(async()=>{
    try{if(!panel.isConnected||!panel.open||state.page!=='vault'||!companionPrefs().secretSauce)return;let html;if(panel.dataset.vaultLazy==='encounters'&&typeof reportDetailsDeferred!=='undefined'&&reportDetailsDeferred){const owner=state,gen=encounterRecordSteps();let next=gen.next();while(!next.done){const r=await readIndexedDetail(next.value);if(owner!==state||!panel.isConnected||!panel.open||state.page!=='vault'||!companionPrefs().secretSauce)return;next=gen.next(r);await MIDIR_BUNDLE.pause();}html=next.value;}else html=panel.dataset.vaultLazy==='encounters'?encounterRecordsHtml():vaultMilestoneRows();if(!panel.isConnected||!panel.open)return;body.innerHTML=html;panel.dataset.ready='true';window.MIDIR_I18N?.apply(body);}
    catch(e){body.textContent=window.MIDIR_I18N?.t('Saved data could not be opened. Reload Companion to retry.')||'Saved data could not be opened. Reload Companion to retry.';console.warn('History panel deferred:',e);}finally{delete panel.dataset.loading;}
   },0);
  });
 }
}
function localLoadingMarkup(label){const text=esc(window.MIDIR_I18N?.t(label)||label);return `<div class="local-loading" role="status"><span>${text}</span><progress aria-label="${text}"></progress></div>`;}
let recordedShell=false;
function recordedStatus(){if(reportStorageBlocked)return '<div class="recorded-progress" role="alert">Saved data could not be opened. Reload Companion to retry.</div>';const label=archiveBulkBusy?'Updating selected reports…':'Calculating recorded results…';return `<div class="recorded-progress" role="status"><span>${label}</span><progress aria-label="${label}"></progress></div>`;}
function recordedDraft(){const app=$('app');if(!app?.querySelector('.recorded-progress')||app.dataset.recordedRoute!==state.page+':'+(state.page==='rotation'?rotationView:''))return null;return {scroll:window.scrollY,fields:['vault-character-name','milestone','milestone-edit-input'].map(id=>[id,$(id)?.value]).filter(x=>x[1]!=null),focus:document.activeElement?.id,folds:[...app.querySelectorAll('[data-vault-lazy][open]')].map(el=>el.dataset.vaultLazy)};}
function recordedRestore(draft){if(!draft)return;for(const [id,value] of draft.fields){const el=$(id);if(el){el.value=value;if(id==='vault-character-name')syncCharacterDraftUi();}}for(const key of draft.folds){const panel=document.querySelector(`[data-vault-lazy="${key}"]`);if(panel)panel.open=true;}if(draft.focus&&$(draft.focus))$(draft.focus).focus({preventScroll:true});window.scrollTo(0,draft.scroll);}
function renderRecordedShell(){const draft=recordedDraft();recordedShell=true;try{companionPreviousRender();const app=$('app');app.dataset.recordedRoute=state.page+':'+(state.page==='rotation'?rotationView:'');app.insertAdjacentHTML('afterbegin',recordedStatus());window.MIDIR_I18N?.apply(app);recordedRestore(draft);}finally{recordedShell=false;}return true;}
function vault(){
 if(!companionPrefs().secretSauce){
  const notes=state.marks.map((m,i)=>({m,i})).reverse().map(({m,i})=>`<div class="lesson personal-milestone"><strong>${esc(m.text)}</strong> <small class="hint">${new Date(m.date).toLocaleDateString()}</small></div>`).join('')||'<p class="hint">No personal milestones yet.</p>';
  return `<div class="vault-header"><div class="vault-titlebar"><h2>The Vault</h2></div></div>
  <section class="vault-section"><h2>Achievement Book</h2><p class="hint">Achievements earned through games, training, and collections.</p>${achievementCatalogHtml()}</section>
  <section class="vault-section"><h2>Personal milestones</h2>${notes}</section>`;
 }
 const collectibles=D.collectibles.map(c=>{const events=recordedShell?[]:computeCollectibleEvents(c),balance=events.reduce((sum,x)=>sum+x.delta,0);return `<article class="card record"><small>BRI LEITH · GATE ${c.gate}</small><div class="award-heading"><h3 class="gold">${esc(c.name)}</h3><img class="award-illustration" src="assets/awards/${c.gate===1?'giant-boots':c.gate===2?'bottled-horsepower':'halo-badges'}.png" alt="${esc(c.name)} collectible artwork" loading="lazy"></div><div class="stat">${recordedShell?'—':(balance>=0?'+':'')+balance}</div><p><em>${esc(c.flavor)}</em></p><p class="hint">${recordedShell?'—':events.filter(e=>e.delta!==null).length} recorded result(s)</p><div class="button-row"><button data-act="evidence:${c.id}" ${recordedShell?'disabled':''} aria-expanded="${openAwardId===c.id?'true':'false'}">See Awards</button></div></article>`}).join('');
 const personal=state.marks.map((m,i)=>({m,i})).reverse().map(({m,i})=>`<div class="lesson personal-milestone"><div class="row" style="align-items:center;justify-content:space-between;gap:10px"><div style="flex:1;min-width:160px"><strong>${esc(m.text)}</strong> <small class="hint">${new Date(m.date).toLocaleDateString()}</small></div><div class="milestone-inline-actions"><button data-act="milestone-edit:${i}" aria-label="Edit milestone">Edit</button><button class="danger" data-act="milestone-remove:${i}" aria-label="Remove milestone">Remove</button></div></div>${milestoneEditIndex===i?`<div class="row milestone-edit-row"><input id="milestone-edit-input" value="${esc(m.text)}" maxlength="240" style="flex:1;min-width:200px" aria-label="Edit personal milestone"><button class="primary" data-act="milestone-update:${i}">Save changes</button><button data-act="milestone-cancel">Cancel</button></div>`:''}</div>`).join('')||'<p class="hint">No personal milestones recorded yet.</p>';
 const catalog=achievementCatalogHtml(recordedShell);
 const activeReportRows=state.reports.filter(r=>!reportIsArchived(r)).reverse();
 const archiveReportRows=state.reports.filter(reportIsArchived).reverse();
 if(showReportArchive)archiveSelectedRows();else activeArchiveSelectedRows();
 const showing=showReportArchive?archiveReportRows:activeReportRows;
 const currentPage=showReportArchive?reportArchivePage:reportPageNumber;
 const pageCount=Math.max(1,Math.ceil(showing.length/reportPageSize));
 const indexed=typeof vaultIndexedResult==='function'?vaultIndexedResult():null;
 const reports=showing.slice(Math.min(currentPage,pageCount-1)*reportPageSize,(Math.min(currentPage,pageCount-1)+1)*reportPageSize).map(r=>{const fact=indexed?.facts.get(r.id),player=fact||recordedShell?null:chosenPlayer(r),stats=fact?fact.stats:player?participantStats(r,player):null;
 const index=state.reports.indexOf(r);
 return `<div class="vault-report-entry" data-report-id="${esc(r.id)}">${`<label class="archive-row-select"><input type="checkbox" ${showReportArchive?'data-archive-select':'data-active-select'}="${esc(r.id)}" ${(showReportArchive?archiveSelection:activeArchiveSelection).has(r.id)?'checked':''} ${archiveBusy||archiveBulkBusy?'disabled':''}> Select report</label>`}<div class="vault-run vault-run-static"><span class="vault-run-title">${esc(r.encounter)}</span><span>${esc(vaultDate(r))}</span><span>${esc(fact?.arcana??(recordedShell?'—':player?rhEncounterArcanaLabel(r,player):(r.archiveSummary?.arcanaByEncounter||r.archiveSummary?.playerNames?.join(', ')||'Character not found')))}</span><span>${stats?.dps!==null&&stats?.dps!==undefined?fmt(Math.round(stats.dps))+' recording DPS':r.archiveSummary?.dps!=null?fmt(Math.round(r.archiveSummary.dps))+' recorded DPS':recordedShell?'—':'Personal DPS unavailable'}</span><span>${esc(r.name)}</span></div>${!recordedShell&&state.reports.some(other=>other!==r&&!(other.bundleIdentity&&r.bundleIdentity)&&(other.sourceFingerprint&&other.sourceFingerprint===r.sourceFingerprint||(!other.archiveCompact&&!r.archiveCompact&&window.MIDIR_ANALYSIS.possibleRepeat(other,r))))?'<p class="hint vault-repeat-notice">⚠ Possible repeat of another saved session · Kept separately, awards count for both. Remove either import if desired.</p>':''}<div class="button-row vault-report-actions">${r.archiveCompact?'<span class="hint">Compact archive · original export required to reactivate</span>':''}${r.htmlSaved&&!r.archiveCompact?`<button class="primary" data-act="vault-inline:${r.id}">${companionMobileMode()?'Open full-screen report':'View report here'}</button><button data-act="vault-open:${r.id}">${companionMobileMode()?'Open report reader':'Open in new tab ↗'}</button>`:''}${r.archiveCompact?'':`<button data-act="inspect:${index}">Inspect data</button>`}<button data-act="vault-archive:${r.id}" ${archiveBusy||archiveBulkBusy?'disabled':''}>${reportIsArchived(r)?'Return to active':'Archive'}</button><button class="danger" data-act="vault-remove:${r.id}" ${archiveBusy||archiveBulkBusy?'disabled':''} aria-label="Remove imported report ${esc(r.name)}">Remove import</button>${!r.htmlSaved?`<span class="hint">Original interactive HTML not retained in Companion.</span>`:''}</div></div>`;
 }).join('')||'<p class="hint">No reports yet. Your next adventure awaits!</p>';
 const active=state.reports.find(r=>r.id===vaultViewerId);
 const inlineViewer=active?`<div class="vault-inline-viewer"><div class="vault-inline-toolbar"><div><strong>${esc(active.encounter)}</strong><small>${esc(active.name)}</small></div><div class="button-row"><button data-act="vault-open:${active.id}">Open in new tab ↗</button><button data-act="vault-close">Minimize / Close</button></div></div><div id="vault-inline-content" class="vault-inline-content" aria-live="polite">Loading report…</div></div>`:'';
 return `<div class="vault-header"><div class="vault-titlebar"><h2>The Vault</h2><button id="vault-character-save" class="button-ghost" data-act="character-save" hidden>Save</button></div><div class="vault-character-actions"><div class="vault-character-inline"><input id="vault-character-name" type="text" maxlength="80" autocomplete="off" value="${esc(state.characterName)}" placeholder="Character name" aria-label="Character name"></div></div></div><p class="hint vault-character-status" id="vault-character-status">${state.characterName.trim()?`Tracking ${esc(state.characterName)} · ${typeof vaultCharacterCount==='function'?vaultCharacterCount():state.reports.filter(r=>chosenPlayer(r)).length} of ${state.reports.length} saved reports contain this character.`:'Enter your character name to track personal awards and milestones.'}</p>
 <section class="vault-section" aria-labelledby="vault-collectibles-title"><h2 id="vault-collectibles-title">Achievement Collectibles</h2><p class="hint">Your Bri Leith collection.</p><div class="grid">${collectibles}</div><div id="record-evidence"></div></section>
 <section class="vault-section" aria-labelledby="vault-import-title"><h2 id="vault-import-title">Add to Your Vault</h2><div class="vault-input-grid"><div class="card drop vault-import-card" id="drop"><h3>Import Midir Reports</h3><p>Bring your adventures into the Vault.</p><details class="ui-more-help"><summary>Which files?</summary><p>Use exported Midir HTML reports, session ZIP bundles, or NDJSON recordings. ZIP reports retain their original interactive HTML. Restore a Companion backup using Backup.</p></details><div class="compact-actions"><button class="primary" data-act="pick">Import sessions / reports</button><button class="subtle" data-act="backup" ${backupBusy?'disabled':''}>Backup</button></div><p id="bundle-import-status" class="hint" role="status" aria-live="polite" ${bundleFeedback?'':'hidden'}>${esc(bundleFeedback)}</p></div><div class="card vault-milestone-card"><h3>My Milestones</h3><p class="hint">Save a moment worth remembering.</p><div class="row"><input id="milestone" placeholder="A personal achievement worth remembering" maxlength="240" style="flex:1;min-width:180px">${buttons([['Save milestone','milestone-save','primary']])}</div></div></div><div class="card vault-saved-milestones"><h3>Saved Milestones</h3><div class="personal-milestone-list">${personal}</div></div></section>
 <section class="vault-section" aria-labelledby="vault-records-title"><h2 id="vault-records-title">Personal Records & Milestones</h2><p class="hint">Your best moments, all in one place.</p>${pane('Achievement Catalog',catalog)}<details class="card vault-fold" data-vault-lazy="encounters"><summary>Encounter-Specific Records &amp; Debuff Contributions</summary><div data-vault-lazy-body></div></details><details class="card vault-fold" data-vault-lazy="milestones"><summary>Earned Milestones</summary><div data-vault-lazy-body></div></details></section>
 <section class="vault-section" aria-labelledby="vault-storage-title"><h2 id="vault-storage-title">Storage Management</h2><div class="card"><p id="storage-status" class="hint">Calculating local storage…</p><p class="hint">Your progress stays on this device. Keep a backup!</p><details class="ui-more-help"><summary>Backup help</summary><p>Standard saves progress and report history. Transfer also includes stored report files. Keep your original Midir exports too. Clearing browser data may remove local progress.</p></details><div class="button-row"><button data-act="storage-refresh">Refresh capacity</button><button data-act="storage-persist">Request persistent storage</button></div></div></section>
 <section class="vault-section" aria-labelledby="vault-reports-title"><h2 id="vault-reports-title">${showReportArchive?'Report Archive':'Active Imported Reports'} <small>(${showing.length})</small></h2><p class="hint">Active reports show the newest fully equipped imports. Older or incomplete reports are kept in the archive, not deleted. Archived reports retain independent achievement credits and rolling best rotation sequences; ZIP and identified HTML imports retain full reports and original HTML; older imports may be compacted with consent. Keep your exports and backups.</p><div class="button-row"><button data-act="report-active" ${!showReportArchive?'disabled':''}>Active reports (${activeReportRows.length})</button><button data-act="report-archive" ${showReportArchive?'disabled':''}>Archive (${archiveReportRows.length})</button></div>${showReportArchive?archiveSelectionMarkup(archiveReportRows)+archiveOverviewHtml():activeArchiveSelectionMarkup(activeReportRows)}${showReportArchive&&state.settings?.archiveCompactionDeferred?'<p class="hint">Disk-space compaction is paused until approved. <button data-act="archive-compact-optin">Enable compact archiving</button></p>':''}${activeReportRows.length>=20?`<p class="hint"><strong>Backup recommended:</strong> You have at least 20 active imports. Protect your history before adding more.</p>`:''}${inlineViewer}<div id="report-detail"></div>${pane('Saved Reports',reports)}<div class="button-row"><button data-act="report-prev" ${currentPage===0?'disabled':''}>Previous 10</button><span class="hint">Page ${currentPage+1} of ${Math.max(1,Math.ceil(showing.length/reportPageSize))}</span><button data-act="report-next" ${(currentPage+1)*reportPageSize>=showing.length?'disabled':''}>Next 10</button></div></section>`;
}
imports=vault;records=vault;
home=function(){return `<h2>Your practice space</h2><p class="muted">Train what you control, then bring the confidence back to the game.</p><div class="grid">${[['Arcana Simulators','DD repetition and AS flow','rotation'],['Debuff Academy','Learn debuff layers and status recognition','debuff'],['The Vault',state.reports.length+' saved reports and your milestones','vault']].map(c=>`<section class="card"><h3>${c[0]}</h3><p class="muted">${c[1]}</p>${buttons([['Open','page:'+c[2],'primary']])}</section>`).join('')}</div>${pane('Recent training',state.drillHistory.slice(-8).reverse().map(d=>`<div class="lesson"><strong>${d.type==='dd'?'DD audio drill (legacy)':'AS keyboard practice'}</strong><span class="hint"> · ${new Date(d.date).toLocaleString()}</span><p>${d.type==='dd'?'Stage '+(d.stage+1)+' · '+esc(d.mode):fmt(d.actions)+' simulated actions'}</p></div>`).join('')||'<p class="hint">Your recent drills will appear here.</p>')}`};
const previousRender=render;render=function(){if(state.page==='home'||state.page==='vault'||state.page==='imports'||state.page==='records'||state.page==='encounter')state.page='vault';const nav=document.querySelector('nav');if(nav){nav.querySelectorAll('[data-page="imports"],[data-page="records"],[data-page="home"],[data-page="encounter"]').forEach(n=>n.remove());const order=[['vault','The Vault'],['rotation','Arcana Simulators'],['content','Content Simulation'],['debuff','Debuff Academy']];order.forEach(([pageName,label])=>{let b=nav.querySelector(`[data-page="${pageName}"]`);if(!b){b=document.createElement('button');b.dataset.page=pageName;b.textContent=label;b.addEventListener('click',()=>page(pageName));nav.appendChild(b)}});order.forEach(([pageName],i)=>{const b=nav.querySelector(`[data-page="${pageName}"]`);if(b&&nav.children[i]!==b)nav.insertBefore(b,nav.children[i]||null)});nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.page===state.page))}previousRender();const characterInput=$('vault-character-name');if(characterInput){characterInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyCharacterName()}});characterInput.addEventListener('input',syncCharacterDraftUi);syncCharacterDraftUi()}syncOverviewSidebar();if(state.page==='vault'){refreshStorageStatus();$('archive-arcana')?.addEventListener('change',e=>action('archive-arcana:'+e.target.value));const drop=$('drop');if(drop){drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over')});drop.addEventListener('dragleave',()=>drop.classList.remove('over'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');filesSelectedVault([...e.dataTransfer.files])})}}};
const previousAction=action;action=function(s){let [cmd,arg]=s.split(':');if(cmd==='backup'||cmd==='restore')return openBackupDialog();
 if(cmd==='archive-arcana'){if(Object.hasOwn(RH_ARCANA,arg))archiveSelectedArcana=arg;return render()}if(cmd==='report-active'){showReportArchive=false;return render()}
 if(cmd==='report-archive'){showReportArchive=true;return render()}
 if(cmd==='archive-select-all'){if(!companionPrefs().secretSauce||!showReportArchive||archiveBusy||archiveBulkBusy)return;const rows=state.reports.filter(reportIsArchived),all=archiveSelectedRows().length===rows.length;archiveSelection.clear();if(!all)for(const r of rows)archiveSelection.add(r.id);return refreshArchiveSelectionUi();}
 if(cmd==='active-select-all'){if(!companionPrefs().secretSauce||showReportArchive||archiveBusy||archiveBulkBusy)return;const rows=state.reports.filter(r=>!reportIsArchived(r)),all=activeArchiveSelectedRows().length===rows.length;activeArchiveSelection.clear();if(!all)for(const r of rows)activeArchiveSelection.add(r.id);return refreshArchiveSelectionUi();}
 if(cmd==='archive-active-selected')return archiveBulk('archive');
 if(cmd==='archive-return-selected'||cmd==='archive-delete-selected')return archiveBulk(cmd==='archive-return-selected'?'return':'delete');
 if(cmd==='report-prev'){if(showReportArchive)reportArchivePage=Math.max(0,reportArchivePage-1);else reportPageNumber=Math.max(0,reportPageNumber-1);return render()}
 if(cmd==='report-next'){const count=state.reports.filter(r=>reportIsArchived(r)===showReportArchive).length;const max=Math.max(0,Math.ceil(count/reportPageSize)-1);if(showReportArchive)reportArchivePage=Math.min(max,reportArchivePage+1);else reportPageNumber=Math.min(max,reportPageNumber+1);return render()}
 if(archiveBusy&&['vault-archive','vault-remove','remove','restore','archive-compact-optin','pick','burst-remove','character-save'].includes(cmd))return message('Finish the current archive operation first.');
 if(cmd==='archive-compact-optin'){state.settings.archiveCompactionDeferred=false;return archiveCompactAll().then(()=>render()).catch(e=>message('Archive compaction unavailable: '+e.message));}
 if(backupBusy&&['vault-archive','vault-remove','remove','restore','archive-compact-optin','pick','burst-remove'].includes(cmd))return backupFeedbackUpdate('Preparing profile backup…');
 if(bundleImportBusy&&['vault-archive','vault-remove','remove','restore','archive-compact-optin'].includes(cmd))return bundleMessage('Finish the current import before changing saved reports.');
 if(cmd==='vault-archive')return archiveToggle(arg);
if(cmd==='storage-refresh')return refreshStorageStatus();if(cmd==='storage-persist')return storagePersistentRequest();
 if(cmd==='milestone-edit'){const i=Number(arg);if(!Number.isInteger(i)||!state.marks[i])return;milestoneEditIndex=i;return render()}
 if(cmd==='milestone-cancel'){milestoneEditIndex=null;return render()}
 if(cmd==='milestone-update'){const i=Number(arg),el=$('milestone-edit-input');if(!Number.isInteger(i)||!state.marks[i]||!el)return;const value=el.value.trim().slice(0,240);if(!value)return message('Write a milestone before saving.');state.marks[i].text=value;milestoneEditIndex=null;save();return render()}
 if(cmd==='milestone-remove'){const i=Number(arg);if(!Number.isInteger(i)||!state.marks[i])return;if(!confirm('Remove this personal milestone? This cannot be undone.'))return;state.marks.splice(i,1);milestoneEditIndex=null;save();return render()}
 if(cmd==='achievement-book-shelf'){achievementBookShelf=!achievementBookShelf;achievementBookShelfQuery='';updateAchievementBook();(document.querySelector('#chronicle-shelf-search')||document.querySelector('[data-act="achievement-book-shelf"]'))?.focus({preventScroll:true});return;}if(cmd==='achievement-book-filter')return achBookSetFilter(arg==='all'?'':arg);if(cmd==='achievement-book-open'){achievementBookOpen=true;achievementBookShelf=false;achievementBookFilter='';achievementBookShelfQuery='';achievementBookModel.volumes=achBookShelfVolumes(achievementBookModel.available);achievementBookModel.pages=achievementBookPages(achievementBookModel.available);achievementBookPage=-1;catalogOpenId=null;updateAchievementBook();document.querySelector('.achievement-book-close')?.focus({preventScroll:true});return}if(cmd==='achievement-book-close'){achievementBookOpen=false;catalogOpenId=null;updateAchievementBook();document.querySelector('.achievement-book-launch')?.focus({preventScroll:true});return}if(cmd==='achievement-book-prev')return achBookNavigate(achievementBookPage-1,'[data-act="achievement-book-prev"]');if(cmd==='achievement-book-next')return achBookNavigate(achievementBookPage+1,'[data-act="achievement-book-next"]');if(cmd==='achievement-book-cover')return achBookNavigate(-1);if(cmd==='achievement-book-index'){const pages=achievementBookModel.pages;return achBookNavigate(pages.findIndex(p=>p.section===pages[achievementBookPage]?.section));}if(cmd==='achievement-book-section'){const index=achievementBookModel.pages.findIndex(p=>p.section===arg&&p.index);if(index>=0)return achBookNavigate(index);return;}if(cmd==='achievement-book-chapter'){const index=Number(arg);if(Number.isInteger(index)&&achievementBookModel.pages[index]&&!achievementBookModel.pages[index].index)return achBookNavigate(index);return;}if(cmd==='catalog-details'){const scroll=document.querySelector('.achievement-book-spread')?.scrollTop||0;catalogOpenId=catalogOpenId===arg?null:arg;updateAchievementBook();const spread=document.querySelector('.achievement-book-spread');if(spread){spread.scrollTop=scroll;const entry=[...spread.querySelectorAll('[data-act]')].find(el=>el.dataset.act==='catalog-details:'+arg);entry?.focus({preventScroll:true});if(catalogOpenId&&window.matchMedia('(max-width:680px)').matches){spread.querySelector('.achievement-book-detail-page')?.scrollIntoView({block:'nearest',behavior:'instant'});}}return}
if(cmd==='character-save')return applyCharacterName();if(cmd==='award-find')return focusAwardRun(arg);if(cmd==='open-academy-flash'){academyUI.mode='flash';academyUI.flip=false;academyUI.shown=false;startFlashDeck();if(state.page!=='debuff')return page('debuff');return render()}if(cmd==='vault-open')return openReport(arg);if(cmd==='vault-inline')return viewReportInline(arg);if(cmd==='vault-close')return closeReportInline();if(cmd==='vault-remove'){
 const r=state.reports.find(x=>x.id===arg);
 if(!r)return;
 if(!confirm('Permanently delete "'+r.name+'" from report storage? Previously banked archive achievements and winning rotation sequences remain independent lifetime records. The full report cannot be recovered without a backup.'))return;
 if(vaultViewerId===r.id)vaultViewerId=null;
 state.reports=state.reports.filter(x=>x.id!==r.id);window.MIDIR_DISTINCTIONS?.changed();
 state.metricMilestones=state.metricMilestones.filter(e=>e.reportId!==r.id);rebuildOwnedMilestones();
 // Derived collectibles recalculate from the remaining reports; personal notes and training history stay intact.
 save();render();
 if(reportDbReady)archiveDeleteStored(r.id).catch(e=>message('Archived report deletion could not be completed: '+e.message));
 removeHtml(r.id).catch(e=>console.warn('Unable to remove archived HTML',e));
 message('Imported report removed.');
 return;
 }if(cmd==='remove'){let r=state.reports[+arg];if(r){removeHtml(r.id);state.reports.splice(+arg,1);state.metricMilestones=state.metricMilestones.filter(e=>e.reportId!==r.id);save();return render()}}return previousAction(s)};
/* Integrated Arcana modules: shares Arcana Simulators state and event dispatcher. */
/* Companion 07: exploratory Arcana pages. No verified DPS formulas, forced rotations, or mastery grades. */
const ARCANA_PAGES={
 ek:{name:'Elemental Knight',subtitle:'Element selection and approach decisions',skills:['Instill Elements','Dauntless Defense','Dynavolt Smash','Shattering Windmill','Blazing Assault Slash','Flashing Steel'],drill:'Element Switchboard',description:'Practice recognizing when to change your elemental approach versus remaining committed. No claimed universal best element.',prompts:[['An enemy telegraphs a dangerous retaliation while your strongest attack is available.','Defend or reposition first','Commit the attack immediately'],['A group becomes clustered while you are targeting a single enemy.','Consider an area skill','Maintain single-target pressure'],['The next phase is likely to demand a different elemental approach.','Prepare a deliberate switch','Change only after losing the window']]},
 hs:{name:'Harmonic Saint',subtitle:'Support triage and situational awareness',skills:['Blessing of Protection','Echoes of Salvation','Hand of Restoration','Hymn of Resurrection','Pall of Ruination','Polyphonic Melody','Pulse of Purification','Voice of Vitality'],drill:'Triage Desk',description:'Acknowledge competing priorities without pretending that a raid has one perfect healing order.',prompts:[['A teammate is in immediate danger, while the boss is vulnerable to Pall.','Address immediate survival','Prepare Pall for the opening'],['A player is down as another ally takes damage.','Assess safe revival opportunity','Stabilize the living player'],['Several status ailments appear while damage continues.','Review cleansing opportunity','Prioritize direct restoration']]},
 sg:{name:'Sacred Guardian',subtitle:'Oath preparation and recovery',skills:['Virtuous Oath','Fateweaver (3152)','Golden Magic Wool','Shield of Trust','Orbital Pulse','Divine Link','Enduring Melody'],drill:'Oath Workshop',description:'Plan your defensive buffs and practice Oath casting, before combat or after revival.'},
 ev:{name:'Explosive Vanguard',subtitle:'Mana Shells, lance positioning, and burst windows',skills:['Recharge Shells','Relentless Thrust','Arc Impact','Blast Zone','Drill Charge','Dreadnought Burst','Blaze of Glory','Lance Charge','Lance Leap','Lance Impact'],drill:'Blast Window Planner',description:'Practice noticing the opportunity cost of committing to a burst when targets may move.',prompts:[['The target may leave the blast zone imminently.','Wait or reposition','Commit the burst now'],['Targets form a straight corridor.','Evaluate a line attack','Use an area detonation regardless'],['A phase transition is approaching.','Conserve a major commitment','Spend cooldowns immediately']]},
 ag:{name:'Arsenal Gunner',subtitle:'Targeting, field placement, and firing commitment',skills:['Bullet Barrage','Heavy Artillery','Tracer Pod','Detonation Field','Gunner\'s Crest','Fatal Scope','Calamity Cannon'],drill:'Field and Aim',description:'Practice choosing between creating a favorable firing lane and using an available attack.',prompts:[['Your firing lane no longer crosses the Detonation Field.','Realign for the field','Fire from the current position'],['A priority target enters range while several lesser targets cluster.','Decide based on encounter priority','Favor area coverage'],['A target may move before an aimed shot lands.','Consider holding aim briefly','Fire immediately']]},
 fa:{name:'Forbidden Alchemist',subtitle:'A profoundly serious herb research initiative',skills:['Chemical Carnival','Compound Catalyst','Elemental Amplification','Elemental Compounding','Fangs of Stone','Serpentcall'],drill:'Herb Collection',description:'No rotation, no combat grading. This is an entirely unnecessary but delightful botanical accounting exercise.'},
 mp:{name:'Melodic Puppeteer',subtitle:'Frequent Cutting Chorus insertion practice',skills:['Cutting Chorus'],drill:'Cutting Chorus Weaving',description:'Alternate ordinary actions with Cutting Chorus when it is available. Timing is a training model; minimum cooldowns are not a guarantee of live-game mechanics.'},
 bb:{name:'Blazing Brawler',subtitle:'Reading openings and maintaining momentum',skills:[],drill:'Opening Reader',description:'A decision-oriented foundation while the newer Arcana skill catalogue is being verified.',prompts:[['Your target recovers from a stagger while you are mid-combination.','Adapt to the new opening','Continue the rehearsed sequence'],['A counterattack is telegraphed.','Respect the threat','Commit to the next strike'],['An add interrupts your preferred engagement range.','Recover position and target','Ignore positioning']]}
};
const arcRuntime={herbs:0,herbX:45,herbY:45,herbId:'base',step:0,sequence:['1','2','3'],weaves:0,ordinary:0,choices:0,scenario:0,follow:'',history:[]};
function arcHerbButton(){const herbApi=window.MIDIR_HERBS;const markup=herbApi?.iconMarkup?herbApi.iconMarkup(arcRuntime.herbId,'arc-herb-icon'):'<span class="arc-herb-fallback">🌿</span>';const label=(herbApi?.herbById?.(arcRuntime.herbId)?.name)||'herb';return `<button class="herb herb-sprite" data-act="arc-herb" style="left:${arcRuntime.herbX}%;top:${arcRuntime.herbY}%" aria-label="Collect ${esc(label)}" title="${esc(label)}">${markup}</button>`;}
const arcOriginalRotation=rotation;
rotation=function(){if(ARCANA_PAGES[state.arcana])return arcanaPage(state.arcana);return arcOriginalRotation()};
function arcanaPage(key){const a=ARCANA_PAGES[key];const skills=a.skills.length?a.skills.map(n=>`<span class="arc-skill">${esc(n)}</span>`).join(''):'<span class="hint">Skill-specific cards awaiting verified references; no fabricated skill names.</span>';
let drill='';
if(key==='fa')drill=`<div class="herb-field" id="herb-field" aria-label="Herb collection field">${arcHerbButton()}</div><p class="stat">${arcRuntime.herbs} herbs collected</p>${arcRuntime.herbs>=5?'<p class="herb-praise">You\'re doing great!</p>':''}${arcRuntime.herbs>=10?'<p class="herb-praise">Forbidden Alchemists are great at crunching numbers, so since you did that already I thought I\'d remind you not to take this so seriously and have some fun once in a while!</p>':''}<p class="hint">Each herb moves to a new location. There is no time limit, completion requirement, or grade.</p>${buttons([['Reset herbs','arc-herb-reset']])}`;
else if(key==='sg')drill=sgWorkshop();
else if(key==='mp')drill=`<div class="arc-cue">${arcRuntime.ordinary>arcRuntime.weaves?'Cutting Chorus opportunity — weave when appropriate':'Use an ordinary skill, then look for an available Cutting Chorus window.'}</div><div class="button-row"><button data-act="arc-main" class="primary">Other skill</button><button data-act="arc-chorus">Cutting Chorus</button></div><p>Other skills: <strong>${arcRuntime.ordinary}</strong> · Chorus insertions: <strong>${arcRuntime.weaves}</strong></p><p class="hint">Practice the rhythm, not a fixed numerical score. Availability and animation behavior depend on the real game.</p>${buttons([['Reset practice','arc-weave-reset']])}`;
else {const scene=a.prompts[arcRuntime.scenario%a.prompts.length];drill=`<p class="hint">Scenario ${arcRuntime.scenario%a.prompts.length+1} of ${a.prompts.length}</p><div class="arc-cue">${esc(scene[0])}</div>${buttons([[scene[1],'arc-choice:0','primary'],[scene[2],'arc-choice:1']])}${arcRuntime.follow?`<p class="lesson">${esc(arcRuntime.follow)}</p>`:''}${buttons([['Next situation','arc-next']])}<p class="hint">These are decision snapshot builder prompts; the Companion does not judge which approach you choose.</p>`;}
return `<h2>${esc(a.name)} · Arcana Simulators</h2><p class="muted">${esc(a.subtitle)}. An exploratory page, not an authoritative rotation guide.</p><div class="cols"><div>${pane(a.drill,`<p>${esc(a.description)}</p>${drill}`)}</div><div>${pane('Skill reference · preliminary',`<div class="arc-skills">${skills}</div><p class="hint">Listed skills are sourced from Mabinogi World Wiki category pages or Nexon where available. Newer Arcana skill mappings may be incomplete; gameplay timings have not been validated.</p>`)}${pane('Training philosophy','<p>Teach what you control. Prepare for what you cannot. Celebrate what you accomplish together.</p><p class="hint">No forced perfect rotation, no measured DPS claim, no penalties for choosing a different response.</p>')}</div></div>`;
}
/* Sacred Guardian Oath Workshop. User-provided snapshot behavior; no claims of packet-derived values. */
const SG_CORE=[
  ['f','Fateweaver 3152','Capture prepared defenses.'],
  ['o','Virtuous Oath','Capture Fateweaver’s frozen bonus.'],
  ['f','Fateweaver 3152','Recast Fateweaver to include Oath.'],
  ['o','Virtuous Oath','Recast Oath to include the refreshed Fateweaver.'],
  ['w','Golden Magic Wool','Use Wool to capture both active bonuses.'],
  ['f','Fateweaver 3152','Recast Fateweaver to include Oath and Wool.'],
  ['o','Virtuous Oath','Finish with Oath, including Fateweaver and Wool.']
];
const SG_QUICK=[SG_CORE[0],SG_CORE[1],SG_CORE[4],SG_CORE[5],SG_CORE[6]];
const SG_WOOLLESS=[SG_CORE[0],SG_CORE[1],SG_CORE[2],SG_CORE[3]];
const SG_PREP=[
 ['yip','Lovable Yip','Activate before Divine Link'],
 ['cloud','Cloud / Nimbus','Summon before Divine Link'],
 ['link','Divine Link','Linked pet; do not replace'],
 ['shield','Shield of Trust','Short window, roughly 15 s'],
 ['melody','Receive Enduring Melody','Ally coordination'],
 ['catering','Defensive catering dish','Consumable preparation'],
 ['bags','Doll Bags','Use your own bag combination; weight ≤ 1'],
 ['pulse','Orbital Pulse · two Protection aspects','Short window, roughly 15 s']
];
const sg={page:'full',checkMode:'full',mode:'full',step:0,prep:new Set(),snap:{f:null,o:null,w:null},history:[],woolAt:null,woolSpent:false,hide:false,startedAt:null,showExplanation:true,availableWool:true,minutes:60};
const SG_EMERGENCY_DEFAULT=['f','o','w','f','o'];
let sgEmergencySequence=[...SG_EMERGENCY_DEFAULT];
let sgEmergencyEditorOpen=false;
try{const saved=JSON.parse(localStorage.getItem('midir-sg-emergency-sequence-v1')||'null');if(Array.isArray(saved)&&saved.length&&saved.length<=16&&saved.every(x=>['f','o','w'].includes(x)))sgEmergencySequence=saved;}catch(e){}
function sgSaveEmergency(){try{localStorage.setItem('midir-sg-emergency-sequence-v1',JSON.stringify(sgEmergencySequence))}catch(e){}}
function sgSteps(){return sg.mode==='full'?SG_CORE:sgEmergencySequence.filter(id=>id!=='w'||sg.availableWool).map(id=>id==='f'?['f','Fateweaver 3152','Freeze your current defensive stats.']:id==='o'?['o','Virtuous Oath','Capture Oath from currently active bonuses.']:['w','Golden Magic Wool','Freeze the current defensive bonuses.']);}
function sgEmergencyEdit(){return `<details class="sg-emergency-editor" ${sgEmergencyEditorOpen?'open':''}><summary>Edit Emergency sequence</summary><p class="hint">Arrange your Oath casts.</p><div class="sg-emergency-rows">${sgEmergencySequence.map((id,i)=>`<div class="sg-emergency-row"><span class="sg-emergency-index">${i+1}</span><strong>${id==='f'?'Fateweaver':id==='o'?'Virtuous Oath':'Golden Magic Wool'}</strong><button type="button" data-act="sg-seq-up:${i}" title="Move up" ${i===0?'disabled':''}>↑</button><button type="button" data-act="sg-seq-down:${i}" title="Move down" ${i===sgEmergencySequence.length-1?'disabled':''}>↓</button><button type="button" data-act="sg-seq-delete:${i}" title="Remove cast" ${sgEmergencySequence.length===1?'disabled':''}>×</button></div>`).join('')}</div><div class="sg-emergency-add"><button type="button" data-act="sg-seq-add:f">+ Fateweaver</button><button type="button" data-act="sg-seq-add:o">+ Oath</button><button type="button" data-act="sg-seq-add:w">+ Wool</button><button type="button" data-act="sg-seq-default">Restore default</button></div></details>`;}
function sgReset(keepPrep=true){sg.step=0;sg.snap={f:null,o:null,w:null};sg.history=[];sg.woolAt=null;sg.woolSpent=false;sg.startedAt=null;if(!keepPrep)sg.prep=new Set()}
function sgLineage(k){const v=sg.snap[k];return v?`${v.name}: ${v.tree}`:'Not yet captured'}
/* Snapshot values are frozen when captured. Each refresh replaces its own previous
   bonus, while reading the other two latest frozen bonuses. These rates are a
   planning approximation, not an authoritative in-game stacking/rounding model. */
const SG_SNAPSHOT_RATES={f:0.12,o:0.10,w:0.20};
function sgSnapshotValues(kind){
 const foundation=sgProjected(sgPrepByMode[sg.page]||sgPlanner.enabled).raw;
 const input={...foundation};
 for(const other of ['f','o','w']){
  if(other===kind||!sg.snap[other]?.bonus)continue;
  for(const stat of SG_STATS)input[stat]+=(sg.snap[other].bonus[stat]||0);
 }
 const bonus={};
 for(const stat of SG_STATS){
  const rate=kind==='o'&&stat==='hp'?0.15:SG_SNAPSHOT_RATES[kind];
  // Only Virtuous Oath affects maximum HP. Fateweaver 3152 and Wool snapshot
  // Defense, Magic Defense, Protection and Magic Protection exclusively.
  const computed=stat==='hp'&&kind!=='o'?0:Math.max(0,input[stat]*rate);
  bonus[stat]=kind==='o'?Math.min(SG_CAPS[stat],computed):computed;
 }
 return {input,bonus};
}
function sgSnapshotProjection(prepared){
 const active={...prepared.raw};
 for(const kind of ['f','o','w'])if(sg.snap[kind]?.bonus){for(const stat of SG_STATS)active[stat]+=(sg.snap[kind].bonus[stat]||0)}
 const oath=sg.snap.o?.bonus||prepared.capped;
 return {active,oath};
}
function sgSnapshot(kind){const labels={f:'Fateweaver',o:'Oath',w:'Wool'};const other=kind==='f'?['o','w']:kind==='o'?['f','w']:['f','o'];const inherited=other.filter(k=>sg.snap[k]).map(k=>sg.snap[k].tree);const tree=`${kind.toUpperCase()}${sg.history.filter(x=>x.kind===kind).length+1}${inherited.length?'('+inherited.join(' + ')+')':''}`;
 const values=sgSnapshotValues(kind);
 sg.snap[kind]={...values,name:labels[kind],tree,includes:other.filter(k=>sg.snap[k]).map(k=>labels[k]),foundation:[...[...sg.prep].map(k=>SG_PREP.find(x=>x[0]===k)?.[1]||k),...sgGearBonusState().components.map(x=>x.name)],at:Date.now()};
 sg.history.push({kind,tree,foundation:sg.snap[kind].foundation});
 if(kind==='w'){sg.woolAt=Date.now();sg.woolSpent=true}
}
/* Companion 124: SG pre-Oath threshold planner. Inputs are entered character-sheet totals;
   observed video deltas are examples, not universal pet / transformation promises. */
const SG_STATS=['hp','def','prot','mdef','mprot'];
const SG_CAPS={hp:3000,def:150,prot:15,mdef:150,mprot:15};
// Conservative max-Arcana planning assumptions; hard cap is informational, not ordinary headroom.
const SG_PRIMARY=['str','will','int'],SG_PRIMARY_TARGET={str:'def',will:'mdef',int:'mprot'},SG_PRIMARY_DIVISOR={str:10,will:10,int:20};
const SG_PRIMARY_SOFT_CAP=2450,SG_PRIMARY_HARD_CAP=2750;
const SG_PLAYER_FIELDS=[...SG_STATS,...SG_PRIMARY,'dex'];
const SG_OBSERVED_PRIMARY=[...SG_PRIMARY,'dex'];
const sgDisplay=n=>Math.round(n);
const sgPrimaryKnown=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
function sgPrimaryDelta(stat,amount){const base=sgPlanner.base[stat];if(!sgPrimaryKnown(base)||base>=SG_PRIMARY_SOFT_CAP)return 0;return Math.max(-base,Math.min(amount,SG_PRIMARY_SOFT_CAP-base));}
function sgPrimaryConversion(primary){const out={def:0,mdef:0,mprot:0};for(const k of SG_PRIMARY){const base=sgPlanner.base[k],delta=sgPrimaryDelta(k,primary[k]||0);if(delta)out[SG_PRIMARY_TARGET[k]]=delta/SG_PRIMARY_DIVISOR[k];}return out;}
const SG_LABELS={hp:'Maximum HP',def:'Defense',prot:'Protection',mdef:'Magic Defense',mprot:'Magic Protection'};
const SG_BUFS={
 shield:{def:40,mdef:15,mprot:15}, yip:{def:30,prot:30,mdef:30,mprot:10},
 catering:{def:50,prot:10,mdef:50,mprot:20},
 pulse:{def:30,prot:3,mdef:30,mprot:3},
 /* A single example is deliberately used for the quick calculator; users can edit it. */
 cloud:{def:20,prot:5},
 link:{hp:618,def:3,mdef:17},
 transform:{hp:450,def:3,prot:18,mdef:20},
 bags:{def:0,prot:0,mdef:0,mprot:0}
};
const sgPlanEdits={full:'',quick:''};
const sgPrepByMode={full:new Set(['catering','bags','cloud','yip','link','melody','shield','pulse','transform']),quick:new Set(['bags','shield','pulse'])};
sg.prep=sgPrepByMode.full;
const sgPlanner={base:{hp:8000,def:450,prot:85,mdef:320,mprot:240,str:null,will:null,int:null,dex:null},enabled:new Set(['catering','bags','cloud','yip','link','shield','melody','pulse']),dynamic:{link:{...SG_BUFS.link},transform:{...SG_BUFS.transform},bags:{...SG_BUFS.bags},catering:{...SG_BUFS.catering}},musicEffect:136.3,musicBfo:69,musicInspiringEffect:16,musicGrade:'inspiring',musicReforge:3,melodyManual:false,customMelody:5,melodyFromLab:true,melodyValues:null};
const sgN=(x)=>Math.max(0,Math.min(1e7,Number(x)||0));

/* Companion 227: Oath equipment and temporary persona; old title fields are inert. These are player-entered
   preparation assumptions; only the prepared totals feed newly captured snapshots. */
const SG_RELIC_WILL={none:0,C:20,B:30,A:45,S:60,EX:70};
let sgGearEditor=null;
const sgTr=(key)=>window.MIDIR_I18N?.t?.(key)||key;
function sgRestoreAfterRender(){const scroll=window.scrollY;const modal=document.querySelector('.sg-boost-modal-scroll');const modalScroll=modal?.scrollTop||0;render();window.scrollTo({top:scroll,behavior:'instant'});const next=document.querySelector('.sg-boost-modal-scroll');if(next)next.scrollTop=modalScroll;}

const SG_PERSONA_DURATION_MS=5*60*1000,SG_PERSONA_SHARED_COOLDOWN_MS=30*60*1000;
const sgGear={relicRank:'none',relicStoredRank:'C',persona:{activeUntil:0,sharedReadyAt:0},emblem:{equipped:false,mind:5,mana:5,body:5,emergencyActive:'tenacious'},title1:{equipped:false,bonuses:''},title2:{equipped:false,bonuses:''}};
const SG_EXTRA_STATS=['str','will','int','hp','def','prot','mdef','mprot'];
const sgSignedNumber=(x)=>Number.isFinite(Number(x))?Math.max(-1e7,Math.min(1e7,Number(x))):0;
function sgPersonaActive(now=Date.now()){return sgGear.persona.activeUntil>now}
function sgClockLabel(ms){const secs=Math.ceil(Math.max(0,ms)/1000),m=Math.floor(secs/60),s=secs%60;return `${m}:${String(s).padStart(2,'0')}`}
function sgGearBonusState(now=Date.now(),mode=sg.page==='quick'?'quick':'full'){
 const components=[],total=Object.fromEntries(SG_EXTRA_STATS.map(k=>[k,0])),add=(id,name,buff)=>{
  const valid=Object.fromEntries(SG_EXTRA_STATS.map(k=>[k,sgSignedNumber(buff[k]||0)]));
  components.push({id,name,buff:valid});for(const k of SG_EXTRA_STATS)total[k]+=valid[k];
 };
 if(SG_RELIC_WILL[sgGear.relicRank])add('relic','Little Fury Sword Relic · '+sgGear.relicRank,{will:SG_RELIC_WILL[sgGear.relicRank]});
 if(sgPersonaActive(now))add('persona',"Ophelia's Tears · active persona",{will:100,int:-20,str:-30});
 if(mode==='quick'?sgGear.emblem.emergencyActive==='defensive':sgGear.emblem.equipped){const e=sgGear.emblem;add('emblem','Alban Knights Emblem',{will:e.mind*5,mdef:e.mana*3,hp:e.body*10})}
 const converted=sgPrimaryConversion(total);
 const actual={hp:total.hp,def:total.def+converted.def,prot:total.prot,mdef:total.mdef+converted.mdef,mprot:total.mprot+converted.mprot};
 return {components,total,converted,actual};
}
function sgGearStepIds(now=Date.now(),mode=sg.page==='quick'?'quick':'full'){const result=[];if(sgGear.relicRank!=='none')result.push('relic');if(mode==='quick'?sgGear.emblem.emergencyActive==='defensive':sgGear.emblem.equipped)result.push('emblem');if(sgPersonaActive(now))result.push('persona');return result;}
/* 0.3.12: Keep SG extras in the same compact, actionable boost grid as Oath buffs. */
function sgGearBoostCards(){const now=Date.now(),isPersona=sgPersonaActive(now),cooldown=Math.max(0,sgGear.persona.sharedReadyAt-now),quick=sg.page==='quick';const e=sgGear.emblem;
 const cards=[
 ['relic','Little Fury Sword Relic','assets/oath/little-fury-sword-relic.png',sgGear.relicRank!=='none',sgGear.relicRank==='none'?sgTr('Choose a rank'):`${sgTr('Rank')} ${sgGear.relicRank} · +${SG_RELIC_WILL[sgGear.relicRank]} WILL`,false],
 ['persona',"Ophelia's Tears",'assets/oath/ophelias-tears-persona.png',isPersona,isPersona?`${sgTr('Active')} · ${sgClockLabel(sgGear.persona.activeUntil-now)}`:cooldown?`${sgTr('Cooldown')} · ${sgClockLabel(cooldown)}`:sgTr('Ready to activate'),!isPersona&&cooldown>0],
 ['emblem','Alban Knights Emblem',null,quick?e.emergencyActive==='defensive':e.equipped,quick?sgTr('Emblem at combat start'):`WILL +${e.mind*5} · M.DEF +${e.mana*3} · HP +${e.body*10}`,false]
 ];
 return cards.map(([id,name,src,checked,summary,disabled])=>{const worth=sgBuffWorth(id);return `<div class="sg-bonus-row sg-extra-boost ${checked?'sg-extra-on':''} ${worth.skip?'sg-prep-capped':''}" data-sg-extra-card="${id}"><input type="checkbox" data-sg-extra-toggle="${id}" aria-label="${esc(sgTr(name))}" ${checked?'checked':''} ${disabled?'disabled':''}><span class="sg-bonus-icon">${src?`<img src="${src}" alt="">`:'✥'}</span><div class="sg-bonus-copy"><div class="sg-bonus-top"><strong>${esc(sgTr(name))}</strong><button type="button" class="sg-bonus-edit" data-act="sg-gear-edit:${id}">${esc(sgTr('Edit'))}</button></div><small class="${checked?'sg-gain':'sg-no-gain'} sg-extra-status">${esc(summary)}</small>${quick&&id==='emblem'&&!checked?'':`<small class="${sgWorthClass(worth)}">${esc(sgWorthNote(worth))}</small>`}</div></div>`}).join('');
}
function sgGearModal(){if(!['relic','persona','emblem','melody','echo'].includes(sgGearEditor))return '';
 const id=sgGearEditor,e=sgGear.emblem,now=Date.now(),isPersona=sgPersonaActive(now),cooldown=Math.max(0,sgGear.persona.sharedReadyAt-now),tr=sgTr;
 let body='';
 if(id==='echo')body=sgEchoModalBody();
 if(id==='relic')body=`<label>${esc(tr('Relic rank'))}<select data-sg-relic>${Object.entries(SG_RELIC_WILL).map(([rank,bonus])=>`<option value="${rank}" ${sgGear.relicRank===rank?'selected':''}>${rank==='none'?esc(tr('Not equipped')):`${rank} · +${bonus} WILL`}</option>`).join('')}</select></label>`;
 if(id==='persona')body=`<p>${esc(tr('Persona bonus'))}: +100 WILL · −20 INT · −30 STR</p><p>${esc(tr('Duration'))}: 5 ${esc(tr('minutes'))} · ${esc(tr('Shared cooldown'))}: 30 ${esc(tr('minutes'))}</p><button type="button" data-act="sg-persona:${isPersona?'end':'start'}" ${!isPersona&&cooldown?'disabled':''}>${esc(tr(isPersona?'End Persona':'Activate Persona'))}</button><p class="sg-persona-status" aria-live="polite">${esc(isPersona?`${tr('Active')} · ${sgClockLabel(sgGear.persona.activeUntil-now)}`:cooldown?`${tr('Cooldown')} · ${sgClockLabel(cooldown)}`:tr('Ready to activate'))}</p>${!isPersona&&cooldown?`<button type="button" data-act="sg-persona:override">${esc(tr('Override cooldown and activate'))}</button><p class="hint">${esc(tr('Restarts the timer. Use to correct an accidental uncheck.'))}</p>`:''}`;
 if(id==='melody'){
  const values=sgMelodyAmount();
  body=`<form id="sg-melody-form" class="sg-melody-form"><p class="hint">${esc(tr(sgPlanner.melodyFromLab?'Using Music Buff Calculator values.':'Using custom values.'))}</p><div class="sg-melody-fields">${SG_MELODY_STATS.map(k=>`<label>${esc(tr(SG_LABELS[k]))}<input name="${k}" data-sg-melody="${k}" type="number" min="0" max="10000000" step="0.01" required value="${sgDisplay(values[k])}" data-sg-melody-exact="${values[k].toFixed(2)}"></label>`).join('')}</div><button type="submit" class="primary">${esc(tr('Save custom values'))}</button></form><div class="sg-melody-tools"><button type="button" data-act="sg-music-source" ${sgPlanner.melodyFromLab?'class="primary" aria-pressed="true"':'aria-pressed="false"'}>${esc(tr('Use Music Buff Calculator'))}</button><button type="button" data-act="sg-music-open">${esc(tr('Open Music Buff Calculator'))}</button></div><p class="hint">${esc(tr('The calculator uses matching physical and magical values. Edit each stat separately for custom values.'))}</p>`;
 }
 if(id==='emblem')body=`<label class="sg-gear-emblem"><input data-sg-emblem-prep type="checkbox" ${e.equipped?'checked':''}> ${esc(tr('Include in Full Oath'))}</label><div class="sg-rune-grid">${[['mind','Rune of Mind','Will',5],['mana','Rune of Mana','Magic Defense',3],['body','Rune of Body','HP',10]].map(([key,label,stat,value])=>`<label>${esc(tr(label))}<select data-sg-rune="${key}">${Array.from({length:6},(_,i)=>`<option value="${i}" ${e[key]===i?'selected':''}>${esc(tr('Level'))} ${i} · +${i*value} ${esc(tr(stat))}</option>`).join('')}</select></label>`).join('')}</div><label>${esc(tr('Emergency emblem'))}<select data-sg-emblem-emergency><option value="tenacious" ${e.emergencyActive==='tenacious'?'selected':''}>${esc(tr('Tenacious Taunt Duration emblem'))}</option><option value="defensive" ${e.emergencyActive==='defensive'?'selected':''}>${esc(tr('Alban Knights defensive emblem'))}</option><option value="other" ${e.emergencyActive==='other'?'selected':''}>${esc(tr('Other emblem / none'))}</option></select></label><p class="sg-emblem-caution">${esc(tr('Emergency Oath uses the emblem already equipped. You cannot swap while in combat.'))}</p>`;
 const name=id==='echo'?'Echostones':id==='melody'?'Enduring Melody':id==='relic'?'Little Fury Sword Relic':id==='persona'?"Ophelia's Tears":'Alban Knights Emblem';
 return `<div class="sg-boost-modal" role="presentation"><div class="sg-boost-modal-backdrop" data-act="sg-gear-close"></div><section class="sg-boost-dialog sg-gear-card" role="dialog" aria-modal="true" aria-label="${esc(tr(name))}"><header><strong>${esc(tr(name))}</strong><button type="button" data-act="sg-gear-close" aria-label="${esc(tr('Close'))}" class="sg-dialog-close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="sg-boost-modal-scroll">${body}</div><footer><button type="button" data-act="sg-gear-close">${esc(tr('Done'))}</button></footer></section></div>`;
}
function sgGearImport(data){if(!data||typeof data!=='object'||Array.isArray(data))return;
 if(Object.prototype.hasOwnProperty.call(SG_RELIC_WILL,data.relicRank))sgGear.relicRank=data.relicRank;
 if(data.relicStoredRank&&data.relicStoredRank!=='none'&&Object.prototype.hasOwnProperty.call(SG_RELIC_WILL,data.relicStoredRank))sgGear.relicStoredRank=data.relicStoredRank;
 else if(sgGear.relicRank!=='none')sgGear.relicStoredRank=sgGear.relicRank;
 const p=data.persona;if(p&&typeof p==='object')for(const field of ['activeUntil','sharedReadyAt']){const n=Number(p[field]);if(Number.isFinite(n)&&n>=0&&n<1e16)sgGear.persona[field]=n;}
 const e=data.emblem;if(e&&typeof e==='object'){if(typeof e.equipped==='boolean')sgGear.emblem.equipped=e.equipped;if(['tenacious','defensive','other'].includes(e.emergencyActive))sgGear.emblem.emergencyActive=e.emergencyActive;for(const key of ['mind','mana','body']){const v=Number(e[key]);if(Number.isInteger(v)&&v>=0&&v<=5)sgGear.emblem[key]=v}}
 for(const id of ['title1','title2'])if(data[id]&&typeof data[id]==='object'){if(typeof data[id].equipped==='boolean')sgGear[id].equipped=data[id].equipped;if(typeof data[id].bonuses==='string')sgGear[id].bonuses=data[id].bonuses.slice(0,4000)}
}

// Legacy saved-value migration only: BFO was the ally's observed Inspiring/Haunting percent (65-75).
// Calibrate the equivalent buff-effect multiplier using rank-one BFO (base 20),
// Inspiring 16 with its normal accessories. EM swaps boots first (0-3 levels),
// then each accessory (1-3 more levels) loses 3 Inspiring. This is an estimate,
// not a measurement of the ally's real gear or hidden performance rounding.
// Gear allocation: boots give up to 3 Enduring Protection levels with no
// Inspiring accessory penalty. Each swapped accessory adds up to 3 further
// levels but replaces one +3 Inspiring accessory. For any desired total,
// fill boots first, then one accessory at a time to preserve Inspiring.
function sgMelodyGear(level,inspiring=sgPlanner.musicInspiringEffect){
 const total=Math.max(0,Math.min(9,Math.floor(Number(level)||0)));
 const boots=Math.min(3,total);
 const first=Math.min(3,Math.max(0,total-boots));
 const second=Math.min(3,Math.max(0,total-boots-first));
 const accessories=(first>0?1:0)+(second>0?1:0);
 const inspiringAfter=Math.max(0,Math.min(16,Number(inspiring)||0)-3*accessories);
 return {total,boots,first,second,accessories,inspiringAfter};
}
function sgMusicFor(key,reforge=sgPlanner.musicReforge,effect=sgPlanner.musicEffect,inspiring=sgPlanner.musicInspiringEffect){
 const raw=state.musicBuffLab?.inputs||{};
 const equippedInspiring=key==='bo'?Math.min(16,Math.max(0,Number(inspiring)||0)):sgMelodyGear(reforge,inspiring).inspiringAfter;
 const quality=1.3+equippedInspiring/100;
 const harmony=(Number(raw.fairyDragonHarmonyEffectBuff)||0)/100;
 const item=1+((Number(raw.itemGradeQuality)||0)+(Number(raw.musicSpecialUpgrades)||0))/100;
 const base=key==='bo'?20:key==='def'?11:5+Math.max(0,Math.min(9,Math.floor(Number(reforge)||0)));
 return (base*(1+effect/100)*quality+base*harmony)*item;
}
function sgBfoEffect(bfo=sgPlanner.musicBfo){
 const raw=state.musicBuffLab?.inputs||{};
 const quality=1.3+0.16;
 const harmony=(Number(raw.fairyDragonHarmonyEffectBuff)||0)/100;
 const item=1+((Number(raw.itemGradeQuality)||0)+(Number(raw.musicSpecialUpgrades)||0))/100;
 return Math.max(0,((bfo/20/item-harmony)/quality-1)*100);
}
/* The retired BFO model is used only to preserve saved legacy values once. */
const SG_MELODY_STATS=['prot','def','mdef','mprot'];
const sgMelodyRound=n=>Math.round((sgN(n)+Number.EPSILON)*100)/100;
const sgMelodyNormalize=values=>Object.fromEntries(SG_MELODY_STATS.map(k=>[k,sgMelodyRound(values[k])]));
function sgLegacyMelodyAmount(){
 const effect=sgBfoEffect();
 const prot=sgPlanner.melodyManual?sgN(sgPlanner.customMelody):sgMusicFor('prot',sgPlanner.musicReforge,effect);
 const def=sgPlanner.melodyManual?sgN(sgPlanner.customMelody):sgMusicFor('def',sgPlanner.musicReforge,effect);
 return sgMelodyNormalize({def,prot,mdef:def,mprot:prot});
}
function sgMelodyAmount(){
 if(!sgPlanner.melodyFromLab&&sgPlanner.melodyValues)return sgMelodyNormalize(sgPlanner.melodyValues);
 const def=musicCalcForKey('enduring_def').inspiring,prot=musicCalcForKey('enduring_prot').inspiring;
 return sgMelodyNormalize({def,prot,mdef:def,mprot:prot});
}
let sgMelodyReturn=false;
function sgProjected(enabled=sgPlanner.enabled,gearComponents=sgGearBonusState().components){
 const raw=Object.fromEntries(SG_STATS.map(k=>[k,sgPlanner.base[k]])),components=[],primary={str:0,will:0,int:0};
 components.push(...gearComponents);
 for(const id of enabled){
  if(id==='melody'){const buff=sgMelodyAmount();components.push({id,name:'Enduring Melody',buff});continue}
  if(id==='link')continue;
  const buff=sgPlanner.dynamic[id]||SG_BUFS[id];if(buff)components.push({id,name:SG_PREP.find(p=>p[0]===id)?.[1]||(id==='transform'?'G2 transformation':'Buff'),buff});
 }
 if(enabled.has('link'))components.push({id:'link',name:'Divine Link · observed flat increases',buff:{...sgPlanner.dynamic.link}});
 for(const x of components){for(const k of SG_STATS)raw[k]+=Number(x.buff[k])||0;for(const k of ['str','will','int'])primary[k]+=Number(x.buff[k])||0;}
 const converted=sgPrimaryConversion(primary);
 for(const k of Object.keys(converted))raw[k]+=converted[k];
 const capped={},remaining={};for(const k of SG_STATS){const rate=k==='hp'?0.15:0.10;const projectedBonus=Math.max(0,raw[k]*rate);capped[k]=Math.min(projectedBonus,SG_CAPS[k]);remaining[k]=Math.max(0,SG_CAPS[k]-projectedBonus)}
 return {raw,capped,remaining,components,primary,converted};
}
/* Shared SG stat onboarding (Companion 132). Entries are one character-sheet snapshot,
   not separate values per scenario. Dismissal and entered values persist locally.
   Buff usefulness compares capped Oath output with and without that effect; it does
   not imply a buff has no non-Oath utility. */
// SG Echostones: the first confirmation describes already-observed totals. Later edits are equipment deltas.
const SG_ECHO_COLORS=['red','silver','blue','black','yellow'];
const SG_ECHO_INFO={red:['Red Echostone','str','def',10],silver:['Silver Echostone','will','mdef',10],blue:['Blue Echostone','int','mprot',20],black:['Black Echostone','hp','hp',1],yellow:['Yellow Echostone','dex',null,1]};
const sgEchoEmpty=()=>Object.fromEntries(SG_ECHO_COLORS.map(c=>[c,0]));
const sgEchoRoll=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=1e7;
const sgEchoValues=v=>Object.fromEntries(SG_ECHO_COLORS.map(c=>[c,sgEchoRoll(v?.[c])?v[c]:0]));
const sgEchoCount=v=>SG_ECHO_COLORS.filter(c=>v[c]>0).length;
function sgEchoInfer(base=sgPlanner.base){const out=sgEchoEmpty();for(const c of SG_ECHO_COLORS){const k=SG_ECHO_INFO[c][1];if(k!=='hp'&&sgPrimaryKnown(base[k])&&base[k]>SG_PRIMARY_HARD_CAP)out[c]=Math.ceil(base[k]-SG_PRIMARY_HARD_CAP);}return out;}
let sgEcho={confirmed:false,rolls:sgEchoEmpty(),available:sgEchoEmpty(),reserved:[]},sgEchoDraft=null,sgEchoError='';
function sgEchoReset(){sgEcho.confirmed=false;sgEcho.rolls=sgEchoInfer();sgEchoDraft=null;sgEchoError='';}
function sgEchoLoad(data){const rolls=sgEchoValues(data?.rolls),inferred=sgEchoInfer();const confirmed=data?.confirmed===true&&sgEchoCount(rolls)<=3&&SG_ECHO_COLORS.every(c=>rolls[c]>=inferred[c]);sgEcho={confirmed,rolls:confirmed?rolls:inferred,available:sgEchoValues(data?.available),reserved:SG_ECHO_COLORS.filter(c=>data?.reserved?.includes?.(c))};sgEchoDraft=null;sgEchoError='';}
function sgEchoApplyBase(base,from,to){const next={...base};for(const c of SG_ECHO_COLORS){const [,stat,target,div]=SG_ECHO_INFO[c],d=to[c]-from[c];if(sgPrimaryKnown(next[stat]))next[stat]+=d;if(target&&target!==stat)next[target]=Number((next[target]+d/div).toFixed(10));}return next;}
function sgEchoValid(rolls,from=sgEcho.rolls){if(!SG_ECHO_COLORS.every(c=>sgEchoRoll(rolls[c]))||sgEchoCount(rolls)>3)return 'Only three different Echostones may be equipped.';const base=sgEcho.confirmed?sgEchoApplyBase(sgPlanner.base,from,rolls):sgPlanner.base;const minimum=sgEchoInfer(base);if(SG_ECHO_COLORS.some(c=>rolls[c]<minimum[c]))return 'Check the stone value: your stat exceeds the assumed cap.';if(Object.values(base).some(v=>v!==null&&(!Number.isFinite(v)||v<0||v>1e8)))return 'Check your stone values and player stats.';return '';}
function sgEchoCommit(rolls,available,reserved){if(sgStatsWizard.status!=='complete')return 'Confirm player stats first.';const err=sgEchoValid(rolls);if(err)return err;if(!SG_ECHO_COLORS.every(c=>sgEchoRoll(available[c])))return 'Enter whole numbers of 0 or more.';if(sgEcho.confirmed)sgPlanner.base=sgEchoApplyBase(sgPlanner.base,sgEcho.rolls,rolls);sgEcho={confirmed:true,rolls:{...rolls},available:{...available},reserved:SG_ECHO_COLORS.filter(c=>reserved.includes(c)&&rolls[c]>0)};sgEchoDraft=null;sgSavePlayerStats();sgOathSave();return '';}
function sgEchoProjected(base){const original=sgPlanner.base;try{sgPlanner.base=base;return sgProjected(sgPrepByMode[sg.page]||sgPlanner.enabled);}finally{sgPlanner.base=original;}}
// Compare actual entered candidate rolls only. Do not trade away an existing Oath benefit.
function sgEchoRecommend(rolls=sgEcho.rolls,available=sgEcho.available,reserved=sgEcho.reserved){if(!sgEcho.confirmed||sgStatsWizard.status!=='complete'||sgEchoValid(rolls))return null;const base=sgEchoApplyBase(sgPlanner.base,sgEcho.rolls,rolls),current=sgEchoProjected(base);let best=null;const score=p=>SG_STATS.reduce((n,k)=>n+p.capped[k]/SG_CAPS[k],0);const initial=score(current);const visit=(i,v)=>{if(i===SG_ECHO_COLORS.length){if(sgEchoCount(v)>3)return;const next=sgEchoApplyBase(base,rolls,v);if(Object.values(next).some(n=>n!==null&&(!Number.isFinite(n)||n<0||n>1e8)))return;const projected=sgEchoProjected(next);if(SG_STATS.some(k=>projected.capped[k]<current.capped[k]-1e-8))return;const gain=score(projected)-initial;if(gain<=1e-8)return;const changes=SG_ECHO_COLORS.filter(c=>v[c]!==rolls[c]).length;if(!best||gain>best.gain+1e-8||(Math.abs(gain-best.gain)<1e-8&&changes<best.changes))best={rolls:{...v},gain,changes,projected,current};return;}const c=SG_ECHO_COLORS[i];for(const n of (reserved.includes(c)&&rolls[c]>0?[rolls[c]]:[...new Set([0,rolls[c],available[c]])])){v[c]=n;visit(i+1,v);}};visit(0,{});return best;}
function sgEchoOpen(){sgEchoDraft={rolls:{...sgEcho.rolls},available:{...sgEcho.available},reserved:[...sgEcho.reserved]};sgEchoError='';}
function sgEchoChanges(rolls){const next=sgEcho.confirmed?sgEchoApplyBase(sgPlanner.base,sgEcho.rolls,rolls):sgPlanner.base;return SG_STATS.concat(SG_OBSERVED_PRIMARY).filter(k=>sgPrimaryKnown(next[k])&&sgPrimaryKnown(sgPlanner.base[k])&&sgDisplay(next[k])!==sgDisplay(sgPlanner.base[k])).map(k=>`${sgTr(SG_BONUS_LABELS[k])} ${sgDisplay(sgPlanner.base[k])} → ${sgDisplay(next[k])}`).join(' · ');}
function sgEchoSummary(){const rolls=sgEcho.rolls,items=SG_ECHO_COLORS.filter(c=>rolls[c]>0).map(c=>`<img src="assets/equipment/${c}-echostone.png" alt="${esc(sgTr(SG_ECHO_INFO[c][0]))}" title="${esc(sgTr(SG_ECHO_INFO[c][0]))} +${rolls[c]}">`);const r=sgEchoRecommend();const projected=sgProjected(sgPrepByMode[sg.page]||sgPlanner.enabled);const needs=SG_ECHO_COLORS.filter(c=>{const k=SG_ECHO_INFO[c][2];return k&&projected.remaining[k]>1e-8;}).map(c=>sgTr(SG_ECHO_INFO[c][0]));return `<div class="sg-echo-summary"><div class="sg-bonus-top"><strong>${esc(sgTr('Echostones'))} · ${sgEchoCount(rolls)}/3</strong><button type="button" class="sg-bonus-edit" data-act="sg-gear-edit:echo">${esc(sgTr('Edit'))}</button></div><div class="sg-echo-icons">${items.join('')||'—'} <small>${esc(sgTr(sgEcho.confirmed?'Equipped stones saved':'Confirm your equipped stones'))}</small></div><small class="${r?'sg-gain':'sg-worth-neutral'}">${esc(r?sgTr('Better setup available'):needs.length?sgTr('Stones to consider:')+' '+needs.join(', '):sgTr('Echostone-related Oath bonuses capped.'))}</small></div>`;}
function sgEchoPreview(){const d=sgEchoDraft;if(!d)return '';const err=sgStatsWizard.status!=='complete'?'Confirm player stats first.':sgEchoValid(d.rolls);const r=err||!SG_ECHO_COLORS.every(c=>sgEchoRoll(d.available[c]))?null:sgEchoRecommend(d.rolls,d.available,d.reserved);const changes=err?'':sgEchoChanges(d.rolls);const projected=sgEcho.confirmed&&!err?sgEchoProjected(sgEchoApplyBase(sgPlanner.base,sgEcho.rolls,d.rolls)):null;const capNotes=projected?SG_ECHO_COLORS.filter(c=>SG_ECHO_INFO[c][2]&&projected.remaining[SG_ECHO_INFO[c][2]]<=1e-8).map(c=>sgTr(SG_ECHO_INFO[c][0])).join(', '):'';return `<p class="${err?'sg-no-gain':'hint'}">${esc(sgTr(err||sgEchoError||(!sgEcho.confirmed?'Confirm your current stones. Your stats stay unchanged.':changes||'No visible stat change.')))}</p>${sgEcho.confirmed?`<p class="hint">${esc(sgTr('Suggestions use your entered rolls and selected buffs. Reserved stones stay equipped.'))}</p>${capNotes?`<p class="hint">${esc(sgTr('Already capped:'))} ${esc(capNotes)}. ${esc(sgTr('Keep stones needed to reach the cap.'))}</p>`:''}${r?`<p class="sg-gain">${esc(sgTr('Suggested setup:'))} ${esc(SG_ECHO_COLORS.filter(c=>r.rolls[c]).map(c=>sgTr(SG_ECHO_INFO[c][0])+' +'+r.rolls[c]).join(' · '))}</p><p class="hint">${esc(sgTr('Improves:'))} ${esc(SG_STATS.filter(k=>r.projected.capped[k]>r.current.capped[k]+1e-8).map(k=>sgTr(SG_LABELS[k])).join(', '))}</p><button type="button" data-act="sg-echo-suggest">${esc(sgTr('Use suggested values'))}</button>`:`<p class="hint">${esc(sgTr('No better setup without losing an Oath bonus.'))}</p>`}`:''}`;}
function sgEchoModalBody(){if(!sgEchoDraft)sgEchoOpen();const d=sgEchoDraft,minimum=sgEchoInfer();return `<form id="sg-echo-form" class="sg-echo-form"><p class="hint">${esc(sgTr('Equip up to 3 colors. Enter 0 for an empty slot; add spare rolls for suggestions.'))}</p><div class="sg-echo-rows">${SG_ECHO_COLORS.map(c=>{const [name,k,target]=SG_ECHO_INFO[c];return `<div class="sg-echo-row"><div class="sg-echo-name"><img src="assets/equipment/${c}-echostone.png" alt=""><div><strong>${esc(sgTr(name))}</strong><small>${esc(sgTr(SG_BONUS_LABELS[k]))}${target&&target!==k?' → '+esc(sgTr(SG_LABELS[target])):''}</small>${!sgEcho.confirmed&&minimum[c]?`<small class="sg-worth-neutral">${esc(sgTr('Estimated minimum:'))} ${minimum[c]}</small>`:''}</div></div><div class="sg-echo-fields"><label>${esc(sgTr('Equipped roll'))}<input data-sg-echo-roll="${c}" type="number" min="0" max="10000000" step="1" required value="${d.rolls[c]}"></label><label>${esc(sgTr('Available roll'))}<input data-sg-echo-available="${c}" type="number" min="0" max="10000000" step="1" required value="${d.available[c]}"></label><label class="sg-echo-reserve"><input data-sg-echo-reserve="${c}" type="checkbox" ${d.reserved.includes(c)?'checked':''}> ${esc(sgTr('Reserve'))}</label></div></div>`}).join('')}</div><div id="sg-echo-preview" aria-live="polite">${sgEchoPreview()}</div><div class="sg-echo-actions"><button type="submit" class="primary" ${sgStatsWizard.status!=='complete'?'disabled':''}>${esc(sgTr(sgEcho.confirmed?'Apply':'Confirm'))}</button>${sgEcho.confirmed?`<button type="button" data-act="sg-echo-reset">${esc(sgTr('Reset'))}</button>`:''}</div>${sgEcho.confirmed?`<p class="hint">${esc(sgTr('Reset lets you confirm your stones again without changing stats.'))}</p>`:''}</form>`;}
const SG_STATS_STORE='midir-sg-player-stats-v1';
const sgStatsWizard={status:'ask',step:0,celebrate:false,draft:null,previousStatus:'ask'};
(function(){try{const saved=JSON.parse(localStorage.getItem(SG_STATS_STORE)||'null');if(!saved)return;if(saved.base)for(const k of SG_PLAYER_FIELDS)if(sgPrimaryKnown(saved.base[k]))sgPlanner.base[k]=sgN(saved.base[k]);sgStatsWizard.status=saved.status==='complete'?'complete':'later';sgEchoLoad(saved.echo)}catch(e){}})();
function sgSavePlayerStats(){try{localStorage.setItem(SG_STATS_STORE,JSON.stringify({status:sgStatsWizard.status==='entry'?sgStatsWizard.previousStatus:sgStatsWizard.status,base:sgPlanner.base,echo:sgEcho}))}catch(e){}}
function sgOathBonus(k,value){return Math.max(0,Math.min((k==='hp'?.15:.10)*value,SG_CAPS[k]))}
function sgBuffAmount(id){if(id==='melody')return sgMelodyAmount();return sgPlanner.dynamic[id]||SG_BUFS[id]||{}}
function sgGearCandidate(id){const e=sgGear.emblem;return id==='relic'?{will:SG_RELIC_WILL[sgGear.relicRank]||SG_RELIC_WILL[sgGear.relicStoredRank]||0}:id==='persona'?{will:100,int:-20,str:-30}:id==='emblem'?{will:e.mind*5,mdef:e.mana*3,hp:e.body*10}:null;}
function sgBuffWorth(id){
 const gearAmt=sgGearCandidate(id),amt=gearAmt||sgBuffAmount(id),enabled=new Set(sgPrepByMode[sg.page]||sgPlanner.enabled),gear=sgGearBonusState().components.filter(x=>x.id!==id);
 enabled.delete(id);const withoutBuff=sgProjected(enabled,gear);if(!gearAmt)enabled.add(id);
 const withBuff=sgProjected(enabled,gearAmt?[...gear,{id,name:id,buff:gearAmt}]:gear);
 const positive=SG_STATS.filter(k=>Number(amt[k])>0||SG_PRIMARY.some(p=>SG_PRIMARY_TARGET[p]===k&&Number(amt[p])>0));
 const changed=SG_STATS.filter(k=>sgOathBonus(k,withBuff.raw[k])-sgOathBonus(k,withoutBuff.raw[k])>0.001).map(k=>SG_LABELS[k]);
 // Never claim a cap is proven from the unconfirmed example profile. Evaluate against other selected preparation, without the candidate itself.
 const confirmed=sgStatsWizard.status==='complete';
 const relevant=positive.filter(k=>!confirmed||withoutBuff.capped[k]<SG_CAPS[k]-0.001);
 const eligible=SG_PRIMARY.filter(p=>Number(amt[p])>0&&relevant.includes(SG_PRIMARY_TARGET[p])&&sgPrimaryKnown(sgPlanner.base[p])&&sgPlanner.base[p]<SG_PRIMARY_SOFT_CAP).map(p=>SG_LABELS[SG_PRIMARY_TARGET[p]]);
 const uncertain=SG_PRIMARY.filter(p=>Number(amt[p])>0&&relevant.includes(SG_PRIMARY_TARGET[p])&&(!sgPrimaryKnown(sgPlanner.base[p])||sgPlanner.base[p]>=SG_PRIMARY_SOFT_CAP));
 const skip=confirmed&&positive.length>0&&relevant.length===0;
 const recommend=!skip&&(changed.length>0||eligible.length>0);
 return {changed,eligible,uncertain,skip,recommend,positive,hasStats:positive.length>0};
}
function sgWorthNote(w){const tr=sgTr;if(w.skip)return tr('Skip for Oath · already capped:')+' '+w.positive.map(k=>tr(SG_LABELS[k])).join(', ');if(w.recommend){const labels=[...new Set([...w.changed,...w.eligible])].map(tr).join(', ');return tr(w.changed.length?'Helps:':'Potential benefit:')+' '+labels+(w.uncertain.length?' · '+tr('Other stat gains uncertain'):'');}if(w.uncertain.length)return tr('Optional · stat gain uncertain:')+' '+w.uncertain.map(k=>tr(SG_BONUS_LABELS[k])).join(', ');return w.hasStats?tr('Optional · no confirmed gain'):tr('Edit to enter your bonuses');}
function sgWorthClass(w){return w.skip?'sg-no-gain':w.recommend?'sg-gain':'sg-worth-neutral';}
function sgStatScene(){const k=SG_PLAYER_FIELDS[sgStatsWizard.step]||'hp',primary=SG_OBSERVED_PRIMARY.includes(k),name=SG_BONUS_LABELS[k],max=({hp:20000,def:1500,prot:150,mdef:1500,mprot:150,str:SG_PRIMARY_SOFT_CAP,will:SG_PRIMARY_SOFT_CAP,int:SG_PRIMARY_SOFT_CAP,dex:SG_PRIMARY_SOFT_CAP})[k],value=sgPrimaryKnown((sgStatsWizard.draft||sgPlanner.base)[k])?sgDisplay((sgStatsWizard.draft||sgPlanner.base)[k]):null,pct=Math.min(100,100*(value??0)/max),finished=sgStatsWizard.step>=SG_PLAYER_FIELDS.length;
 if(sgStatsWizard.status==='ask')return `<section class="sg-wizard" aria-label="Character stat setup"><div class="sg-wizard-emblem">✦</div><h3>Set up your character</h3><p>Enter your stats before temporary buffs.</p><div class="sg-wizard-buttons"><button class="primary" data-act="sg-stats-begin">Begin</button><button data-act="sg-stats-later">I'll do this later</button></div></section>`;
 if(finished)return `<section class="sg-wizard sg-wizard-success"><div class="sg-wizard-emblem">✦</div><h3>Stats saved</h3><button class="primary" data-act="sg-stats-finish">Continue to Oath</button></section>`;
 return `<section class="sg-wizard" aria-label="Enter ${esc(name)}"><div class="sg-wizard-top">Character profile · ${sgStatsWizard.step+1} of ${SG_PLAYER_FIELDS.length}</div><div class="sg-wizard-emblem">${k==='hp'?'♥':k==='prot'||k==='mprot'?'✧':'⛨'}</div><h3>${esc(name)}</h3><p>${esc(sgTr(primary?"Enter your stat before temporary buffs. Leave blank if unknown.":"Enter your character-sheet value with titles equipped, before temporary buffs."))}</p><div class="sg-stat-meter ${pct>=100?'is-full':''}" role="progressbar" aria-valuenow="${value??0}" aria-valuemax="${max}"><span style="width:${pct}%"></span></div><div class="sg-meter-label"><span>${value===null?esc(sgTr('Unknown')):value.toLocaleString()} entered</span><span>${max.toLocaleString()} ${esc(sgTr("reference"))}</span></div><form id="sg-stat-form"><label class="sg-wizard-number">${esc(name)} <input id="sg-stat-entry" type="number" min="0" step="1" ${primary?'':'required'} value="${value??''}"></label><div class="sg-wizard-buttons"><button type="button" data-act="sg-stats-back" ${sgStatsWizard.step===0?'disabled':''}>Back</button><button type="submit" class="primary">${sgStatsWizard.step===SG_PLAYER_FIELDS.length-1?'Finish':'Save & next'} ✦</button><button type="button" data-act="sg-stats-later">I'll do this later</button></div></form></section>`;
}
function sgStatsHeader(){const configured=sgStatsWizard.status==='complete';return `<div class="sg-profile-strip"><span>✦ ${configured?'Character stats saved':'Character stats not yet confirmed'}</span><button type="button" data-act="sg-stats-edit">${configured?'Edit player stats':'Enter player stats'}</button></div>`}
const sgBonusWizard={id:null,step:0};
const SG_BONUS_LABELS={...SG_LABELS,str:'Strength',will:'Will',int:'Intelligence',dex:'Dexterity'};
function sgEditableBonusStats(id){return ['bags','catering'].includes(id)?[...SG_STATS,'str','will','int']:SG_STATS}
const SG_EDITABLE_BUFFS=new Set(['catering','bags','link','transform']);
function sgBuffIcon(id){const mapping={catering:'',bags:'',cloud:'',yip:'Lovable Yip',link:'Divine Link',transform:'',shield:'Shield of Trust',melody:'Enduring Melody',pulse:'Orbital Pulse'};const name=mapping[id];return (name&&window.MIDIR_ROTATION_ICONS?.[name])||({yip:(window.MIDIR_ICON_URL?.('assets/icons/skills/GUI_icon_skill_004_7_15.png')||'assets/icons/skills/GUI_icon_skill_004_7_15.png'),link:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_003_5_10.png')||'assets/icons/skills/gui_icon_skill_003_5_10.png'),shield:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_003_5_5.png')||'assets/icons/skills/gui_icon_skill_003_5_5.png'),pulse:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_005_3_11.png')||'assets/icons/skills/gui_icon_skill_005_3_11.png'),catering:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_003_1_3.png')||'assets/icons/skills/gui_icon_skill_003_1_3.png'),transform:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_000_0_0.png')||'assets/icons/skills/gui_icon_skill_000_0_0.png')})[id]||''}
function sgBonusDialog(){if(!sgBonusWizard.id)return '';const id=sgBonusWizard.id,fields=sgEditableBonusStats(id),field=fields[sgBonusWizard.step],names={catering:'Catering Dish',bags:'Doll Bags',link:'Divine Link',transform:'G2 Transformation'},values=sgPlanner.dynamic[id]||{},value=Number(values[field])||0;return `<div class="sg-edit-backdrop" role="presentation"><section class="sg-wizard sg-edit-dialog" role="dialog" aria-modal="true" aria-label="Edit ${esc(names[id])} bonus"><div class="sg-wizard-top">${esc(names[id])} · ${sgBonusWizard.step+1} of ${fields.length}</div><div class="sg-wizard-emblem">✦</div><h3>${esc(SG_BONUS_LABELS[field])}</h3><div class="sg-stat-meter"><span style="width:${Math.min(100,Math.max(0,100*value/(field==='hp'?3000:['def','mdef'].includes(field)?1500:['str','will','int'].includes(field)?300:150)))}%"></span></div><form id="sg-bonus-form"><label class="sg-wizard-number">Bonus to ${esc(SG_BONUS_LABELS[field])} <input id="sg-bonus-entry" type="number" ${['str','will','int'].includes(field)?'min="-10000000" max="10000000"':'min="0" max="10000000"'} step="1" required value="${value}"></label><p class="hint">${['str','will','int'].includes(field)?'Enter the primary stat bonus, not the defense it adds. Stat caps are handled automatically.':'Enter the stat increase.'}</p><div class="sg-wizard-buttons"><button type="button" data-act="sg-bonus-back" ${sgBonusWizard.step===0?'disabled':''}>Back</button><button class="primary" type="submit">${sgBonusWizard.step===fields.length-1?'Save bonus':'Save & next'} ✦</button><button type="button" data-act="sg-bonus-close">Close</button></div></form></section></div>`}

function sgPlannerView(){
 const result=sgProjected(sgPrepByMode[sg.page]||sgPlanner.enabled);
 const snapshot=sgSnapshotProjection(result);
 const statGauges=SG_STATS.map(k=>{const cap=SG_CAPS[k],used=snapshot.oath[k],pct=Math.min(100,100*used/cap);return `<div class="sg-compact-stat"><div><strong>${esc(SG_LABELS[k])}</strong><span>Oath +${sgDisplay(used)} / ${cap} ${pct>=99.999?'✦ Capped':''}</span></div><div class="sg-stat-meter ${pct>=99.999?'is-full':''}"><span style="width:${pct}%"></span></div><small class="hint">${esc(sgTr("With snapshots:"))} ${sgDisplay(snapshot.active[k])} · ${esc(sgTr("Prepared:"))} ${sgDisplay(result.raw[k])}</small></div>`}).join('');
 const activeSet=sgPrepByMode[sg.page]||sgPlanner.enabled;
 const support=[['catering','Catering Dish','10-minute meal; activate early'],['bags','Doll Bags','Enter your own doll bag totals'],['cloud','Cloud / Nimbus pet','Fixed buff; summon before Divine Link'],['yip','Lovable Yip','Use the other pet before Divine Link'],['link','Divine Link','Linked pet; replacing it breaks Link'],['transform','G2 transformation','Flat bonus depends on race and skill rank; 36-minute reuse'],['shield','Shield of Trust + Magic Dampening','Same short-duration window'],['melody','Enduring Melody','Ally music; build-dependent'],['pulse','Orbital Pulse · both aspects','Effects add together; short-duration window']];
 const opts=support.map(([id,title,hint])=>{const selected=activeSet.has(id),worth=sgBuffWorth(id,result,selected),note=sgWorthNote(worth);const icon=sgBuffIcon(id);return `<div class="sg-bonus-row ${worth.skip?'sg-prep-capped':''}"><input type="checkbox" aria-label="Enable ${esc(title)}" data-sg-calc-check="${id}" ${selected?'checked':''}><span class="sg-bonus-icon">${icon?`<img src="${esc(icon)}" alt="">`:'✦'}</span><div class="sg-bonus-copy"><div class="sg-bonus-top"><strong>${esc(title)}</strong>${id==='melody'?`<button type="button" class="sg-bonus-edit" data-act="sg-gear-edit:melody">${esc(sgTr('Edit'))}</button>`:SG_EDITABLE_BUFFS.has(id)?`<button type="button" class="sg-bonus-edit" data-act="sg-bonus-edit:${id}">Edit</button>`:''}</div><small class="${sgWorthClass(worth)}">${esc(note)}</small></div></div>`}).join('');
 const advice={full:{title:'Full setup',why:'Worth preparing before combat when an ally can play and pet swaps are safe.',prep:['relic','emblem','persona','catering','bags','cloud','yip','transform','link','melody','shield','pulse'],notes:'Prepare the meal and bags early. Summon Cloud/Nimbus and use Yip before establishing Divine Link. Coordinate ally Enduring Melody; use short Shield/Pulse effects immediately before snapshots.',chain:SG_CORE},quick:{title:'Emergency re-Oath',why:'Prioritize being protected again; avoid waiting for ally music, catering, or replacing the linked pet.',prep:['bags','shield','pulse'],notes:'Keep already-active Doll Bags. If a Taunt Duration emblem is worn, do not count the defensive emblem while in combat. Use Shield and Pulse if available, and skip unsafe gear/pet swaps.',chain:sg.availableWool?SG_QUICK:SG_WOOLLESS},wool:{title:'Wool readiness',why:'Spend the consumable when safe and when useful stats still have headroom.',prep:['bags','catering','cloud','yip','link','melody','shield','pulse'],notes:'Prepare long effects outside combat, obtain ally music, then apply short effects and complete the full sequence. If capped or the ally is unavailable, save Wool.',chain:SG_CORE}};
 const recommended=advice[sg.mode];
 const labels=Object.fromEntries([...SG_PREP,...SG_CHECKLIST_ITEMS.filter(x=>x[4]==='gear')].map(x=>[x[0],x[1]]));
 const rotation=`<div class="sg-scenario-plan"><h4>Suggested rotation · ${recommended.title}</h4><p class="hint">${recommended.why} ${recommended.notes}</p><ol>${[...recommended.prep.map(id=>labels[id]||id),...recommended.chain.map(x=>x[1])].map(name=>`<li>${esc(name)}</li>`).join('')}</ol><button type="button" data-act="sg-plan-apply">Use this preparation as my starting point</button><details><summary>Customize this rotation</summary><textarea data-sg-plan-edit="${sg.mode}" rows="9" style="width:100%">${esc(sgPlanEdits[sg.mode]||[...recommended.prep.map(id=>labels[id]||id),...recommended.chain.map(x=>x[1])].join(' → '))}</textarea><p class="hint">Your edits are notes for this practice session; the snapshot builder below still follows its established chain.</p></details><p class="hint">Adjust the preparation checkboxes to match your situation.</p></div>`;
 return `<div class="sg-calculator"><div class="sg-section-heading"><h3>Oath thresholds</h3><button type="button" data-act="sg-stats-edit">Edit Player Stats</button></div><div class="sg-stat-dashboard">${statGauges}</div>${sgEchoSummary()}<details class="sg-small-option"><summary>${esc(sgTr('Stat cap assumptions'))}</summary><p class="hint">${esc(sgTr("Uses assumed max-Arcana caps: 2,450 soft / 2,750 hard. Ordinary stat gains at or above the soft cap are uncertain. Echostones bypass these caps. Skip advice applies only to Oath."))}</p></details><h4>Available buffs</h4><div class="sg-bonus-grid">${opts}${sgGearBoostCards()}</div></div>${sgBonusDialog()}${sgGearModal()}`;
}
/* Sacred Guardian visual checklist: independent of the immutable snapshot drill sequence.
   Checklist order reflects user preference, not an enforced in-game combo. */
const SG_CHECKLIST_ITEMS=[
 ['relic','Little Fury Sword Relic','Equip desired rank for Will','','gear'],
 ['emblem','Alban Knights Emblem','Equip before combat; Rune of Mind / Mana / Body','','gear'],
 ['persona','Ophelia’s Tears Persona','5-minute duration, shared 30-minute cooldown','','gear'],
 ['catering','Catering','Prepare before combat','','prep'],
 ['bags','Doll Bags','Your equipped combination; weight ≤ 1','','prep'],
 ['cloud','Cloud / Nimbus','Summon before Divine Link','','pet'],
 ['yip','Lovable Yip','Activate before Divine Link','','pet'],
 ['transform','G2 Transformation','Use when available','','prep'],
 ['link','Divine Link','Keep the chosen pet linked','','pet'],
 ['melody','Enduring Melody','Coordinate ally music','', 'buff'],
 ['shield','Shield of Trust','Includes Magic Dampening','', 'buff'],
 ['pulse','Orbital Pulse','Both Celestial Conjunction aspects','','buff'],
 ['f1','Fateweaver 3152 · first','Start the snapshot chain','', 'chain'],
 ['o1','Virtuous Oath · first','Capture Fateweaver','', 'chain'],
 ['f2','Fateweaver 3152 · second','Recast to include the latest bonuses','', 'chain'],
 ['o2','Virtuous Oath · second','Recast to include the latest bonuses','', 'chain'],
 ['w','Golden Magic Wool','Use after prepared snapshots','', 'chain'],
 ['f3','Fateweaver 3152 · final','Capture the Wool snapshot','', 'chain'],
 ['o3','Virtuous Oath · final','Complete the chain','', 'chain']
];
const SG_CHECKLIST_ICONS={relic:'',emblem:'',persona:'',yip:'Lovable Yip',link:'Divine Link',pulse:'Orbital Pulse',melody:'Enduring Melody',shield:'Shield of Trust',f1:'Fateweaver',f2:'Fateweaver',f3:'Fateweaver',o1:'Virtuous Oath',o2:'Virtuous Oath',o3:'Virtuous Oath',w:'Golden Magic Wool'};
const SG_CHECKLIST_DEFAULTS={full:SG_CHECKLIST_ITEMS.map(x=>x[0]),quick:['relic','emblem','persona','bags','shield','pulse']};
const SG_CHAIN_IDS=new Set(['f1','o1','f2','o2','w','f3','o3']);
const sgChecklistAllIds=()=>[...SG_CHECKLIST_ITEMS.map(x=>x[0]),...sgEmergencyChainItems().map(x=>x[0])];
function sgEmergencyChainItems(){const counts={f:0,o:0,w:0};return sgEmergencySequence.filter(id=>id!=='w'||sg.availableWool).map(id=>{const count=++counts[id],key=`em-${id}-${count}`,name=id==='f'?'Fateweaver 3152':id==='o'?'Virtuous Oath':'Golden Magic Wool',icon=id==='f'?'Fateweaver':id==='o'?'Virtuous Oath':'Golden Magic Wool';return [key,`${name} · ${count}`,`Emergency cast ${count}`,id==='w'?'assets/golden-magic-wool-user.png':'','chain',icon]});}
function sgChecklistVisible(mode){
 // Exactly one chain source for each mode. Never permit old full-chain IDs or
 // stored emergency IDs to leak into the other mode or double-render a cast.
 const prepIds=new Set(SG_CHECKLIST_ITEMS.filter(x=>x[4]!=='chain').map(x=>x[0]));
 const desiredPrep=new Set([...sgPrepByMode[mode],...sgGearStepIds(Date.now(),mode)].filter(id=>prepIds.has(id)));
 const chain=(mode==='full'?['f1','o1','f2','o2','w','f3','o3'].filter(id=>id!=='w'||sg.availableWool):sgEmergencyChainItems().map(x=>x[0]));
 const allowed=new Set([...desiredPrep,...chain]);
 const order=sgChecklist.order[mode];
 const result=[];for(const id of [...order,...SG_CHECKLIST_ITEMS.map(x=>x[0]).filter(id=>desiredPrep.has(id)),...chain])if(allowed.has(id)&&!result.includes(id))result.push(id);
 return result;
}


const sgChecklist={order:{full:[...SG_CHECKLIST_DEFAULTS.full],quick:[...SG_CHECKLIST_DEFAULTS.quick]},done:{full:new Set(),quick:new Set()}};
function sgChecklistMove(mode,source,target){const list=sgChecklist.order[mode]=sgChecklistVisible(mode).concat(sgChecklist.order[mode].filter(id=>!sgChecklistVisible(mode).includes(id)));const from=list.indexOf(source),to=list.indexOf(target);if(from<0||to<0||from===to)return;list.splice(from,1);list.splice(to,0,source);sgChecklistStore();}
function sgChecklistStore(){try{localStorage.setItem('midir-sg-checklist-v1',JSON.stringify({order:sgChecklist.order,done:Object.fromEntries(Object.entries(sgChecklist.done).map(([k,v])=>[k,[...v]]))}))}catch(e){}}
(function sgChecklistLoad(){try{const data=JSON.parse(localStorage.getItem('midir-sg-checklist-v1')||'null');if(!data)return;for(const mode of ['full','quick']){const allowed=new Set([...SG_CHECKLIST_ITEMS.map(x=>x[0]),...sgEmergencyChainItems().map(x=>x[0])]);if(Array.isArray(data.order?.[mode])){const arr=[...new Set(data.order[mode].filter(id=>allowed.has(id)))];if(arr.length)sgChecklist.order[mode]=arr;}sgChecklist.done[mode]=new Set((data.done?.[mode]||[]).filter(id=>allowed.has(id)));}}catch(e){}})();
// Sacred Guardian Oath Workshop: keep the editable setup, checklist and snapshot practice together.
const SG_OATH_SAVE_KEY='midir-sg-workshop-state-v1';
let sgAchievementStats={memoryCompletions:0,sequenceCompletions:0};
function sgOathExport(){return {
 version:1,gear:JSON.parse(JSON.stringify(sgGear)),achievementStats:{...sgAchievementStats}, playerStats:{status:sgStatsWizard.status==='entry'?sgStatsWizard.previousStatus:sgStatsWizard.status,base:{...sgPlanner.base},echo:JSON.parse(JSON.stringify(sgEcho))},
 emergencySequence:[...sgEmergencySequence],
 checklist:{order:{full:[...sgChecklist.order.full],quick:[...sgChecklist.order.quick]},done:{full:[...sgChecklist.done.full],quick:[...sgChecklist.done.quick]}},
 planner:{base:{...sgPlanner.base},enabled:[...sgPlanner.enabled],dynamic:JSON.parse(JSON.stringify(sgPlanner.dynamic)),
 musicEffect:sgPlanner.musicEffect,musicBfo:sgPlanner.musicBfo,musicInspiringEffect:sgPlanner.musicInspiringEffect,
 musicGrade:sgPlanner.musicGrade,musicReforge:sgPlanner.musicReforge,melodyManual:sgPlanner.melodyManual,
 customMelody:sgPlanner.customMelody,melodyFromLab:sgPlanner.melodyFromLab,melodyValues:sgPlanner.melodyValues?{...sgPlanner.melodyValues}:null},
 prepByMode:{full:[...sgPrepByMode.full],quick:[...sgPrepByMode.quick]},
 planEdits:{...sgPlanEdits},
 practice:{page:sg.page,checkMode:sg.checkMode,step:sg.step,availableWool:sg.availableWool,
 snap:JSON.parse(JSON.stringify(sg.snap)),history:JSON.parse(JSON.stringify(sg.history)),
 woolAt:sg.woolAt,woolSpent:sg.woolSpent,hide:sg.hide,startedAt:sg.startedAt}
};}
function sgOathImport(data){if(!data||typeof data!=='object'||Array.isArray(data)||data.version!==1)return false;sgGearImport(data.gear);sgAchievementStats={memoryCompletions:0,sequenceCompletions:0,...(data.achievementStats||{})};
 const allowed=new Set(SG_STATS),validList=(items,max=64)=>Array.isArray(items)?items.filter(x=>typeof x==='string'&&x.length<100).slice(0,max):null;
 const planner=data.planner||{},stats=data.playerStats||{};
 for(const k of SG_PLAYER_FIELDS){const n=planner.base?.[k]??stats.base?.[k];if(sgPrimaryKnown(n)&&n<=1e8)sgPlanner.base[k]=n;else if(SG_OBSERVED_PRIMARY.includes(k))sgPlanner.base[k]=null;}
 if(['ask','later','complete'].includes(stats.status))sgStatsWizard.status=stats.status;sgStatsWizard.draft=null;sgEchoLoad(stats.echo);if(sgGearEditor==='echo')sgGearEditor=null;
 if(validList(data.emergencySequence,16)?.every(x=>['f','o','w'].includes(x))&&data.emergencySequence.length)sgEmergencySequence=[...data.emergencySequence.slice(0,16)];
 for(const mode of ['full','quick']){
  const prep=validList(data.prepByMode?.[mode]);if(prep)sgPrepByMode[mode]=new Set(prep.filter(x=>SG_PREP.some(y=>y[0]===x)||x==='transform'));
  const order=validList(data.checklist?.order?.[mode]);if(order)sgChecklist.order[mode]=order.filter(x=>x!=='title1'&&x!=='title2');
  const done=validList(data.checklist?.done?.[mode]);if(done)sgChecklist.done[mode]=new Set(done.filter(x=>x!=='title1'&&x!=='title2'));
  if(typeof data.planEdits?.[mode]==='string')sgPlanEdits[mode]=data.planEdits[mode].slice(0,2000);
 }
 const enabled=validList(planner.enabled);if(enabled)sgPlanner.enabled=new Set(enabled);
 if(planner.dynamic&&typeof planner.dynamic==='object')for(const id of ['link','transform','bags','catering'])for(const k of sgEditableBonusStats(id)){const n=Number(planner.dynamic[id]?.[k]);if(Number.isFinite(n)&&n>=(['str','will','int'].includes(k)?-1e7:0)&&n<=1e7){sgPlanner.dynamic[id]??={};sgPlanner.dynamic[id][k]=n;}}
 for(const field of ['musicEffect','musicBfo','musicInspiringEffect','musicReforge','customMelody']){const n=Number(planner[field]);if(Number.isFinite(n)&&n>=0&&n<=10000)sgPlanner[field]=n;}
 sgPlanner.melodyManual=planner.melodyManual===true;
 sgPlanner.melodyFromLab=planner.melodyFromLab===true;
 sgPlanner.melodyValues=planner.melodyValues&&SG_MELODY_STATS.every(k=>typeof planner.melodyValues[k]==='number'&&Number.isFinite(planner.melodyValues[k])&&planner.melodyValues[k]>=0&&planner.melodyValues[k]<=1e7)?sgMelodyNormalize(planner.melodyValues):null;
 if(!sgPlanner.melodyFromLab&&!sgPlanner.melodyValues)sgPlanner.melodyValues=sgLegacyMelodyAmount();
 if(typeof planner.musicGrade==='string')sgPlanner.musicGrade=planner.musicGrade.slice(0,60);
 const practice=data.practice||{};
 if(['full','quick','checklist'].includes(practice.page))sg.page=practice.page;
 if(['full','quick'].includes(practice.checkMode))sg.checkMode=practice.checkMode;
 if(Number.isInteger(practice.step)&&practice.step>=0&&practice.step<=30)sg.step=practice.step;
 for(const field of ['availableWool','woolSpent','hide'])if(typeof practice[field]==='boolean')sg[field]=practice[field];
 for(const field of ['woolAt','startedAt'])if(practice[field]===null||(typeof practice[field]==='number'&&Number.isFinite(practice[field])))sg[field]=practice[field];
 if(practice.snap&&typeof practice.snap==='object')for(const k of ['f','o','w'])if(practice.snap[k]===null||typeof practice.snap[k]==='object')sg.snap[k]=practice.snap[k];
 if(Array.isArray(practice.history))sg.history=practice.history.slice(0,40);
 sg.mode=sg.page==='quick'?'quick':'full';sg.prep=sgPrepByMode[sg.mode];
 sgSavePlayerStats();sgSaveEmergency();sgChecklistStore();return true;
}
function sgTrackConfirmedUpdate(previous){
 if(sgStatsWizard.status!=='complete')return;
 const now={...sgPlanner.base},enabled=new Set(sgPrepByMode[sg.page]||sgPlanner.enabled),gear=sgGearBonusState().components;
 const capped=(base,steps)=>{const keep=sgPlanner.base;try{sgPlanner.base=base;return SG_STATS.every(k=>sgProjected(steps,gear).remaining[k]<=1e-8)}finally{sgPlanner.base=keep}};
 if(capped(now,enabled))sgAchievementStats.allCaps=true;
 if(previous&&capped(previous,enabled)&&capped(now,enabled)&&SG_PLAYER_FIELDS.some(k=>previous[k]!==now[k])){
  const steps=[...enabled],newlyRedundant=steps.filter(k=>{const s=new Set(steps.filter(x=>x!==k));return !capped(previous,s)&&capped(now,s)});
  if(newlyRedundant.length)sgAchievementStats.savedSteps=Math.max(Number(sgAchievementStats.savedSteps)||0,1);
  if(newlyRedundant.some((k,i)=>newlyRedundant.slice(i+1).some(l=>capped(now,new Set(steps.filter(x=>x!==k&&x!==l))))))sgAchievementStats.savedSteps=2;
 }
 sgOathSave();
}
function sgOathSave(){try{if(sgStatsWizard.status==='complete'){sgAchievementStats.statPeak??={};for(const k of SG_PLAYER_FIELDS){const n=sgPlanner.base[k];if(sgPrimaryKnown(n))sgAchievementStats.statPeak[k]=Math.max(Number(sgAchievementStats.statPeak[k])||0,n);}if(SG_STATS.every(k=>sgProjected(sgPrepByMode[sg.page]||sgPlanner.enabled).remaining[k]<=1e-8))sgAchievementStats.allCaps=true;if(SG_STATS.every(k=>sgOathBonus(k,sgPlanner.base[k])>=SG_CAPS[k]))sgAchievementStats.unbuffed=true;}localStorage.setItem(SG_OATH_SAVE_KEY,JSON.stringify(sgOathExport()));window.MIDIR_ACHIEVEMENT_DELIVERY?.progress()}catch(e){}}
try{const old=JSON.parse(localStorage.getItem(SG_OATH_SAVE_KEY)||'null');if(old)sgOathImport(old);}catch(e){}
window.MIDIR_SG_OATH={exportState:sgOathExport,importState(data){const ok=sgOathImport(data);if(ok){sgOathSave();}return ok}};
function sgChecklistView(){const mode=sg.checkMode,order=sgChecklistVisible(mode),done=sgChecklist.done[mode];const items=Object.fromEntries([...SG_CHECKLIST_ITEMS,...sgEmergencyChainItems()].map(x=>[x[0],x]));const renderItem=(id,i)=>{const it=items[id],iconName=SG_CHECKLIST_ICONS[id]||it[5]||it[1],source=window.MIDIR_ROTATION_ICONS?.[iconName]||({yip:(window.MIDIR_ICON_URL?.('assets/icons/skills/GUI_icon_skill_004_7_15.png')||'assets/icons/skills/GUI_icon_skill_004_7_15.png'),link:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_003_5_10.png')||'assets/icons/skills/gui_icon_skill_003_5_10.png'),shield:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_003_5_5.png')||'assets/icons/skills/gui_icon_skill_003_5_5.png'),pulse:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_005_3_11.png')||'assets/icons/skills/gui_icon_skill_005_3_11.png')})[id]||it[3]||(id==='w'?'assets/golden-magic-wool-user.png':id==='relic'?'assets/oath/little-fury-sword-relic.png':id==='persona'?'assets/oath/ophelias-tears-persona.png':'');return `<div class="sg-check-item ${done.has(id)?'sg-check-done':''}" draggable="true" data-sg-drag="${id}" tabindex="0" aria-label="Drag to reorder ${esc(it[1])}"><span class="sg-check-number">${i+1}</span><span class="sg-drag-handle" title="Drag to reorder">⠿</span><input type="checkbox" aria-label="Completed ${esc(it[1])}" data-sg-done="${id}" ${done.has(id)?'checked':''}><span class="sg-check-icon">${source?`<img src="${esc(source)}" alt="">`:'✦'}</span><span class="sg-check-copy"><strong>${esc(it[1])}</strong><small>${esc(it[2])}</small></span></div>`};return `<section class="sg-visual-checklist" aria-label="Oath preparation checklist"><div class="sg-check-head"><div><h3>Oath checklist</h3><p class="hint">Drag to reorder. Check off each step.</p></div><div class="sg-mode-row sg-check-modes"><button type="button" class="${mode==='full'?'primary':''}" data-act="sg-check-mode:full">Full Oath</button><button type="button" class="${mode==='quick'?'primary':''}" data-act="sg-check-mode:quick">Emergency Oath</button></div></div><details class="sg-check-drawer"><summary>Suggested rotation <span>›</span></summary><ol>${order.map(id=>`<li>${esc(items[id][1])}</li>`).join('')}</ol></details><div class="sg-check-topline"><span>${order.filter(id=>done.has(id)).length} checked · ${order.length} steps</span><button type="button" data-act="sg-check-reset">Reset order</button><button type="button" data-act="sg-check-clear">Clear checks</button></div><div class="sg-check-list" id="sg-check-list">${order.map(renderItem).join('')}</div><p class="hint">Cloud/Yip before Divine Link; prepare longer buffs early and short buffs near your first snapshot. </p></section>`}
function sgChecklistBind(){const mode=sg.checkMode,list=document.getElementById('sg-check-list');if(!list)return;let dragging=null;list.querySelectorAll('[data-sg-done]').forEach(el=>el.addEventListener('change',()=>{el.checked?sgChecklist.done[mode].add(el.dataset.sgDone):sgChecklist.done[mode].delete(el.dataset.sgDone);sgChecklistStore();render()}));list.querySelectorAll('[data-sg-drag]').forEach(el=>{el.addEventListener('dragstart',event=>{dragging=el.dataset.sgDrag;el.classList.add('sg-dragging');event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',dragging)});el.addEventListener('dragover',event=>{event.preventDefault();event.dataTransfer.dropEffect='move';el.classList.add('sg-drag-over')});el.addEventListener('dragleave',()=>el.classList.remove('sg-drag-over'));el.addEventListener('drop',event=>{event.preventDefault();const source=dragging||event.dataTransfer.getData('text/plain');sgChecklistMove(mode,source,el.dataset.sgDrag);dragging=null;render()});el.addEventListener('dragend',()=>{dragging=null;list.querySelectorAll('.sg-drag-over,.sg-dragging').forEach(x=>x.classList.remove('sg-drag-over','sg-dragging'))});el.addEventListener('keydown',event=>{if(!event.altKey||!['ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const order=sgChecklistVisible(mode),idx=order.indexOf(el.dataset.sgDrag),next=idx+(event.key==='ArrowUp'?-1:1);if(next>=0&&next<order.length){sgChecklistMove(mode,order[idx],order[next]);render();document.querySelector(`[data-sg-drag="${el.dataset.sgDrag}"]`)?.focus()}})})}
function sgWorkshop(){if(sg.page!=='checklist'&&(sgStatsWizard.status==='ask'||sgStatsWizard.status==='entry'))return sgStatScene();const pageNav=`<div class="sg-mode-row sg-three-pages"><button class="${sg.page==='full'?'primary':''}" data-act="sg-page:full">Oath Max</button><button class="${sg.page==='quick'?'primary':''}" data-act="sg-page:quick">Emergency Oath</button><button class="${sg.page==='checklist'?'primary':''}" data-act="sg-page:checklist">Checklist</button></div>`;if(sg.page==='checklist')return sgStatsHeader()+pageNav+sgChecklistView();sg.mode=sg.page;sg.prep=sgPrepByMode[sg.page];const steps=sgSteps(),item=steps[Math.min(sg.step,steps.length-1)],finished=sg.step>=steps.length;
 const modeButtons='';
 const prep=SG_PREP.map(([id,name,note])=>`<label class="sg-prep"><input type="checkbox" data-sg-prep="${id}" ${sg.prep.has(id)?'checked':''}> <span>${esc(name)}<small class="hint">${esc(note)}</small></span></label>`).join('');
 const captured=['f','o','w'].map(k=>`<div class="sg-snapshot"><strong>${k==='f'?'Fateweaver':k==='o'?'Virtuous Oath':'Golden Magic Wool'}</strong><p>${esc(sgLineage(k))}</p>${sg.snap[k]?`<small class="hint">Frozen bonus: ${SG_STATS.map(stat=>SG_LABELS[stat]+' +'+sgDisplay(sg.snap[k].bonus[stat])).join(' · ')}<br>Buffs at cast: ${esc(sg.snap[k].foundation.join(', ')||'No selected buffs')}</small>`:''}</div>`).join('');
 const woolInfo=sg.woolAt?`<p class="hint">Wool activated in this snapshot. At last update: ${Math.floor((Date.now()-sg.woolAt)/1000)}s elapsed of the illustrative 60s active window. This page does not observe game buffs.</p>`:'<p class="hint">Golden Magic Wool lasts 60 seconds.</p>';
 const top=`${pageNav}${sg.mode==='quick'?'<p class="sg-emergency-note"><strong>Emergency Oath:</strong> Use the emblem already equipped. Swapping requires 30 seconds without dealing or taking damage.</p>':''}${sgPlannerView()}`;
 if(sg.mode==='wool')return top+`<h3>Golden Wool commitment checkpoint</h3><p>Decide whether to spend a consumable now. Waiting or accepting an imperfect snapshot are both reasonable.</p><div class="sg-grid"><div class="sg-snapshot"><strong>Before Wool</strong><p>Have Fateweaver and Virtuous Oath both been refreshed as far as practical? In the full sequence Wool sees F₂ and O₂.</p></div><div class="sg-snapshot"><strong>After Wool</strong><p>Finish with Fateweaver → final Oath while Wool is available. The earlier snapshotted values remain part of the chain even if an original temporary buff expires.</p></div></div>${woolInfo}${buttons([['Practice full setup','sg-mode:full','primary'],['Practice quick recovery','sg-mode:quick']])}<p class="hint">Wool lasts about one minute and is consumed. You may need to wait for it to wear off before using another. The trainer is a snapshot builder, not a live cooldown or buff tracker.</p>`;
 return top+`<h3>Create Your Snapshot</h3><p class="hint">Practice the cast order. Each cast saves a new bonus; the gauges update as you go.</p>${sg.mode==='quick'?sgEmergencyEdit():''}${sg.mode==='quick'?`<label class="sg-prep"><input type="checkbox" data-sg-option="wool" ${sg.availableWool?'checked':''}> Golden Magic Wool available</label>`:''}<div class="sg-active sg-capture-compact sg-capture-panel">${finished?`<h3>Snapshot complete ✦</h3>`:`<div class="sg-capture-prompt"><span class="hint">Snapshot ${sg.step+1} / ${steps.length}</span><strong>${sg.hide?'Recall the next action':esc(item[1])}</strong></div><p class="hint">${sg.hide?'Recall the next snapshot from memory.':esc(item[2])}</p>`}${!finished&&sg.hide?buttons([['Reveal instruction','sg-reveal']]):''}${!finished?`<div class="sg-capture-skills">${[['f','Fateweaver','Fateweaver'],['o','Virtuous Oath','Virtuous Oath'],['w','Golden Magic Wool','Golden Magic Wool']].filter(([id])=>id!=='w'||sg.availableWool).map(([id,name,icon])=>{const src=window.MIDIR_ROTATION_ICONS?.[icon]||(id==='w'?'assets/golden-magic-wool-user.png':'');return `<button type="button" data-act="sg-cast:${id}" title="${name}" aria-label="Capture ${name}" class="sg-capture-skill">${src?`<img src="${esc(src)}" alt="">`:'✦'}<small>${id==='f'?'Fateweaver':id==='o'?'Oath':'Wool'}</small></button>`}).join('')}</div>`:''}<div class="sg-feedback" aria-live="polite">${esc(sg.feedback||'Choose the next cast.')}</div><div class="sg-capture-footer"><button type="button" data-act="sg-undo" title="Undo last snapshot" aria-label="Undo last snapshot">↶ Undo</button><button type="button" data-act="sg-reset" title="Reset snapshot" aria-label="Reset snapshot">↻ Reset</button><label><input type="checkbox" data-sg-option="hide" ${sg.hide?'checked':''}> Memory</label></div></div><details class="sg-small-option"><summary>Snapshot details</summary><p class="hint">${esc(sgTr("Practice estimates: Fateweaver 12%, Wool 20%. Recasting replaces the previous bonus."))}</p><div class="sg-grid">${captured}</div>${woolInfo}</details>`;
}
function sgAction(cmd,arg){sg.feedback='';
 if(cmd==='sg-gear-edit'&&['relic','emblem','persona','melody','echo'].includes(arg)){if(arg==='echo')sgEchoOpen();sgGearEditor=arg;return sgRestoreAfterRender();}
 if(cmd==='sg-echo-reset'&&sgGearEditor==='echo'&&sgEcho.confirmed){sgEchoReset();sgEchoOpen();sgSavePlayerStats();sgOathSave();return sgRestoreAfterRender();}
 if(cmd==='sg-echo-suggest'&&sgGearEditor==='echo'&&sgEchoDraft){const d=sgEchoDraft,r=sgEchoRecommend(d.rolls,d.available,d.reserved);if(r){d.rolls=r.rolls;sgEchoError='';return sgRestoreAfterRender();}}
 if(cmd==='sg-gear-close'){sgEchoDraft=null;sgGearEditor=null;return sgRestoreAfterRender();}

 if(cmd==='sg-persona'){
  const now=Date.now();if(arg==='start'&&!sgPersonaActive(now)&&now>=sgGear.persona.sharedReadyAt){sgGear.persona.activeUntil=now+SG_PERSONA_DURATION_MS;sgGear.persona.sharedReadyAt=now+SG_PERSONA_SHARED_COOLDOWN_MS;sg.feedback='Ophelia’s Tears activated.'}
  else if(arg==='override'&&!sgPersonaActive(now)){sgGear.persona.activeUntil=now+SG_PERSONA_DURATION_MS;sgGear.persona.sharedReadyAt=now+SG_PERSONA_SHARED_COOLDOWN_MS;sg.feedback='Persona timer restarted.'}
  else if(arg==='end'&&sgPersonaActive(now)){sgGear.persona.activeUntil=now;sg.feedback='Persona ended. Shared cooldown continues.'}
  else sg.feedback='Persona is still active or on shared cooldown.';
  sgOathSave();return sgGearEditor?sgRestoreAfterRender():render();
 }
 if(cmd==='sg-emblem'){if(arg==='equip')sgGear.emblem.equipped=true;else if(arg==='remove')sgGear.emblem.equipped=false;sgOathSave();return render();}

 if(cmd.startsWith('sg-seq-')){sgEmergencyEditorOpen=true;const i=Number(arg);if(cmd==='sg-seq-add'&&['f','o','w'].includes(arg)&&sgEmergencySequence.length<16)sgEmergencySequence.push(arg);else if(cmd==='sg-seq-default')sgEmergencySequence=[...SG_EMERGENCY_DEFAULT];else if(cmd==='sg-seq-delete'&&Number.isInteger(i)&&sgEmergencySequence.length>1&&i>=0&&i<sgEmergencySequence.length)sgEmergencySequence.splice(i,1);else if(['sg-seq-up','sg-seq-down'].includes(cmd)&&Number.isInteger(i)){const j=i+(cmd==='sg-seq-up'?-1:1);if(j>=0&&j<sgEmergencySequence.length)[sgEmergencySequence[i],sgEmergencySequence[j]]=[sgEmergencySequence[j],sgEmergencySequence[i]];}sgSaveEmergency();sgChecklist.order.quick=sgChecklist.order.quick.filter(id=>!id.startsWith('em-')&&!SG_CHAIN_IDS.has(id));sgReset();sgChecklist.done.quick.clear();sgChecklistStore();return render()}
if(cmd==='sg-music-source'){sgPlanner.melodyFromLab=true;sgOathSave();return sgRestoreAfterRender()}
if(cmd==='sg-music-open'){sgMelodyReturn=true;sgGearEditor=null;state.arcana='hs';lastHubArcana='hs';state.page='rotation';rotationView='music-calc';state.musicBuffLab.inputs.musicSkillBaseEffectKey='enduring_def';save();return render()}
if(cmd==='sg-music-return'){sgMelodyReturn=false;state.arcana='sg';lastHubArcana='sg';state.page='rotation';rotationView='oath';sgGearEditor='melody';save();return render()}if(cmd==='sg-bonus-edit'&&SG_EDITABLE_BUFFS.has(arg)){sgBonusWizard.id=arg;sgBonusWizard.step=0;return render()}if(cmd==='sg-bonus-close'){sgBonusWizard.id=null;return render()}if(cmd==='sg-bonus-back'){sgBonusWizard.step=Math.max(0,sgBonusWizard.step-1);return render()}if(cmd==='sg-stats-begin'||cmd==='sg-stats-edit'){sgStatsWizard.previousStatus=sgStatsWizard.status;sgStatsWizard.draft={...sgPlanner.base};sgStatsWizard.status='entry';sgStatsWizard.step=0;return render()}
 if(cmd==='sg-stats-later'){sgStatsWizard.status=sgStatsWizard.previousStatus==='complete'?'complete':'later';sgStatsWizard.draft=null;sgSavePlayerStats();return render()}
 if(cmd==='sg-stats-back'){sgStatsWizard.step=Math.max(0,sgStatsWizard.step-1);return render()}
 if(cmd==='sg-stats-finish'){sgStatsWizard.status='complete';sgEchoReset();sgSavePlayerStats();return render()}
if(cmd==='sg-page'){sg.page=arg==='checklist'?'checklist':arg==='quick'?'quick':'full';if(sg.page!=='checklist'){sg.mode=sg.page;sg.prep=sgPrepByMode[sg.page];sgReset()}sg.hide=false;return render()}
 if(cmd==='sg-check-mode'){sg.checkMode=arg==='quick'?'quick':'full';return render()}
 if(cmd==='sg-mode'){sg.page=arg==='quick'?'quick':'full';sg.mode=sg.page;sg.prep=sgPrepByMode[sg.page];sgReset();sg.hide=false;return render()}
 if(cmd==='sg-check-reset'){const mode=sg.checkMode;sgChecklist.order[mode]=[...SG_CHECKLIST_DEFAULTS[mode]];sgChecklist.done[mode].clear();sgChecklistStore();return render()}
 if(cmd==='sg-check-clear'){sgChecklist.done[sg.checkMode].clear();sgChecklistStore();return render()}
 if(cmd==='sg-check-remove'){const mode=sg.checkMode;sgChecklist.order[mode]=sgChecklist.order[mode].filter(x=>x!==arg);sgChecklist.done[mode].delete(arg);sgChecklistStore();return render()}
 if(cmd==='sg-check-add'){const mode=sg.mode==='quick'?'quick':'full';if(SG_CHECKLIST_ITEMS.some(x=>x[0]===arg)&&!sgChecklist.order[mode].includes(arg))sgChecklist.order[mode].push(arg);sgChecklistStore();return render()}
 if(cmd==='sg-plan-apply'){const presets={full:['catering','bags','cloud','yip','link','melody','shield','pulse','transform'],quick:['bags','shield','pulse']};sgPrepByMode[sg.page]=new Set(presets[sg.page]||[]);sg.prep=sgPrepByMode[sg.page];return render()}
 if(cmd==='sg-reset'){sgReset();return render()}
 if(cmd==='sg-clear'){sgPrepByMode[sg.page].clear();sgReset(false);sg.prep=sgPrepByMode[sg.page];return render()}
 if(cmd==='sg-reveal'){sg.hide=false;return render()}
 if(cmd==='sg-undo'){if(sg.history.length){const history=sg.history.slice(0,-1);sgReset();for(const h of history)sgSnapshot(h.kind);sg.step=history.length;sg.feedback='Last cast undone.'}return render()}
 if(cmd==='sg-cast'){const steps=sgSteps(),expected=steps[sg.step];if(!expected)return render();if(arg!==expected[0]){sg.feedback=`Next cast: ${expected[1]}. No progress was lost.`;return render()}
 if(arg==='w'&&sg.mode==='full'&&!(sg.snap.f&&sg.snap.o)){sg.feedback='Cast Fateweaver and Oath before using Wool.';return render()}
 sgSnapshot(arg);sg.step++;if(sg.step>=steps.length){sgAchievementStats.sequenceCompletions++;if(sg.hide)sgAchievementStats.memoryCompletions++;sgOathSave();}sg.feedback=arg==='w'?'Wool captured. Continue with the remaining casts.':'Bonus captured.';return render()}
}
/* Workshop checkboxes use change events so settings and prepared buffs are preserved on rerender. */
let sgGearTimer=null;
const sgOriginalBind=bind;
bind=function(){sgOriginalBind();if(state.arcana!=='sg'||state.page!=='rotation')return;sgOathSave();sgChecklistBind();if(sgGearTimer!==null){clearInterval(sgGearTimer);sgGearTimer=null}
 document.querySelector('[data-sg-relic]')?.addEventListener('change',e=>{if(Object.prototype.hasOwnProperty.call(SG_RELIC_WILL,e.target.value)){sgGear.relicRank=e.target.value;if(e.target.value!=='none')sgGear.relicStoredRank=e.target.value;sgOathSave();sgRestoreAfterRender()}});
 document.querySelectorAll('[data-sg-rune]').forEach(el=>el.addEventListener('change',()=>{const n=Number(el.value);if(Number.isInteger(n)&&n>=0&&n<=5)sgGear.emblem[el.dataset.sgRune]=n;sgOathSave();sgRestoreAfterRender()}));
 document.querySelector('[data-sg-emblem-prep]')?.addEventListener('change',e=>{sgGear.emblem.equipped=e.target.checked;sgOathSave();sgRestoreAfterRender()});
 document.querySelector('[data-sg-emblem-emergency]')?.addEventListener('change',e=>{if(['tenacious','defensive','other'].includes(e.target.value)){sgGear.emblem.emergencyActive=e.target.value;sgOathSave();sgRestoreAfterRender()}});
 const echoForm=document.getElementById('sg-echo-form');if(echoForm){const update=()=>{const d=sgEchoDraft;if(!d)return;for(const c of SG_ECHO_COLORS){for(const [attr,key] of [['roll','rolls'],['available','available']]){const el=echoForm.querySelector(`[data-sg-echo-${attr}="${c}"]`);d[key][c]=el.value===''?NaN:Number(el.value);}const reserve=echoForm.querySelector(`[data-sg-echo-reserve="${c}"]`);d.reserved=SG_ECHO_COLORS.filter(color=>echoForm.querySelector(`[data-sg-echo-reserve="${color}"]`).checked);}sgEchoError='';const preview=document.getElementById('sg-echo-preview');if(preview)preview.innerHTML=sgEchoPreview();};echoForm.addEventListener('input',update);echoForm.addEventListener('submit',e=>{e.preventDefault();if(!echoForm.checkValidity())return;update();const d=sgEchoDraft;const error=sgEchoCommit(d.rolls,d.available,d.reserved);if(error){sgEchoError=error;document.getElementById('sg-echo-preview').innerHTML=sgEchoPreview();return;}sgEchoOpen();sgRestoreAfterRender();});}
 const melodyForm=document.getElementById('sg-melody-form');
 if(melodyForm){
  const fields=[...melodyForm.querySelectorAll('[data-sg-melody]')];
  const remember=el=>{const n=el.valueAsNumber;if(!Number.isFinite(n)||n<0||n>1e7)return false;el.dataset.sgMelodyExact=sgMelodyRound(n).toFixed(2);el.value=String(sgDisplay(Number(el.dataset.sgMelodyExact)));return true;};
  for(const el of fields){el.addEventListener('focus',()=>{if(el.validity.valid){el.value=el.dataset.sgMelodyExact;el.select();}});el.addEventListener('blur',()=>{remember(el);});}
  melodyForm.addEventListener('submit',e=>{e.preventDefault();const active=document.activeElement;if(fields.includes(active)&&!remember(active))return;if(!melodyForm.checkValidity())return;sgPlanner.melodyValues=sgMelodyNormalize(Object.fromEntries(fields.map(el=>[el.name,el.dataset.sgMelodyExact])));sgPlanner.melodyFromLab=false;sgOathSave();sgRestoreAfterRender()});
 }
 document.querySelectorAll('[data-sg-extra-toggle]').forEach(el=>el.addEventListener('change',()=>{const id=el.dataset.sgExtraToggle,on=el.checked;
  if(id==='relic'){if(on)sgGear.relicRank=sgGear.relicStoredRank||'C';else{if(sgGear.relicRank!=='none')sgGear.relicStoredRank=sgGear.relicRank;sgGear.relicRank='none';}}
  else if(id==='emblem'){if(sg.page==='quick')sgGear.emblem.emergencyActive=on?'defensive':'tenacious';else sgGear.emblem.equipped=on;}
  else if(id==='persona'){const now=Date.now();if(on&&!sgPersonaActive(now)&&now>=sgGear.persona.sharedReadyAt){sgGear.persona.activeUntil=now+SG_PERSONA_DURATION_MS;sgGear.persona.sharedReadyAt=now+SG_PERSONA_SHARED_COOLDOWN_MS;}else if(!on&&sgPersonaActive(now))sgGear.persona.activeUntil=now;}
  sgOathSave();sgRestoreAfterRender();
 }));
 let wasPersonaActive=sgPersonaActive();const sgTimer=sgGearTimer=setInterval(()=>{if(state.arcana!=='sg'||state.page!=='rotation'){clearInterval(sgTimer);return}const now=Date.now(),active=sgPersonaActive(now);if(active!==wasPersonaActive){clearInterval(sgTimer);sgOathSave();return render()}const label=document.querySelector('.sg-extra-boost[data-sg-extra-card="persona"] .sg-extra-status');if(label)label.textContent=active?sgTr('Active')+' · '+sgClockLabel(sgGear.persona.activeUntil-now):sgGear.persona.sharedReadyAt>now?sgTr('Cooldown')+' · '+sgClockLabel(sgGear.persona.sharedReadyAt-now):sgTr('Ready to activate');const modalLabel=document.querySelector('.sg-persona-status');if(modalLabel)modalLabel.textContent=label?.textContent||sgTr('Ready to activate');if(!active&&now>=sgGear.persona.sharedReadyAt&&document.querySelector('[data-sg-extra-toggle="persona"]:disabled')){clearInterval(sgTimer);return render()}},1000);
 document.querySelector('.sg-emergency-editor')?.addEventListener('toggle',e=>{sgEmergencyEditorOpen=e.target.open});document.getElementById('sg-bonus-form')?.addEventListener('submit',e=>{e.preventDefault();const field=document.getElementById('sg-bonus-entry'),id=sgBonusWizard.id;if(!field||!field.checkValidity()||!id)return;sgPlanner.dynamic[id]??={};sgPlanner.dynamic[id][sgEditableBonusStats(id)[sgBonusWizard.step]]=['str','will','int'].includes(sgEditableBonusStats(id)[sgBonusWizard.step])?sgSignedNumber(field.value):sgN(field.value);sgBonusWizard.step++;if(sgBonusWizard.step>=sgEditableBonusStats(id).length)sgBonusWizard.id=null;render()});document.getElementById('sg-stat-form')?.addEventListener('submit',e=>{e.preventDefault();const field=document.getElementById('sg-stat-entry');if(!field||!field.checkValidity())return;const key=SG_PLAYER_FIELDS[sgStatsWizard.step];sgStatsWizard.draft??={...sgPlanner.base};sgStatsWizard.draft[key]=SG_OBSERVED_PRIMARY.includes(key)&&field.value===''?null:sgN(field.value);sgStatsWizard.step++;if(sgStatsWizard.step>=SG_PLAYER_FIELDS.length){const previous=sgStatsWizard.previousStatus==='complete'?{...sgPlanner.base}:null;sgPlanner.base=sgStatsWizard.draft;sgStatsWizard.draft=null;sgStatsWizard.status='complete';sgEchoReset();sgSavePlayerStats();sgTrackConfirmedUpdate(previous)}render()});document.querySelectorAll('[data-sg-prep]').forEach(el=>el.addEventListener('change',()=>{if(el.checked){sgPrepByMode[sg.page].add(el.dataset.sgPrep);sgPlanner.enabled.add(el.dataset.sgPrep)}else {sgPrepByMode[sg.page].delete(el.dataset.sgPrep);sgPlanner.enabled.delete(el.dataset.sgPrep)}sg.prep=sgPrepByMode[sg.page];render()}));document.querySelectorAll('[data-sg-plan-edit]').forEach(el=>el.addEventListener('change',()=>{sgPlanEdits[el.dataset.sgPlanEdit]=el.value}));document.querySelectorAll('[data-sg-calc-check]').forEach(el=>el.addEventListener('change',()=>{const id=el.dataset.sgCalcCheck;if(el.checked){sgPlanner.enabled.add(id);sgPrepByMode[sg.page]?.add(id)}else {sgPlanner.enabled.delete(id);sgPrepByMode[sg.page]?.delete(id)}render()}));document.querySelectorAll('[data-sg-option]').forEach(el=>el.addEventListener('change',()=>{if(el.dataset.sgOption==='wool'){sg.availableWool=el.checked;sgReset()}if(el.dataset.sgOption==='hide')sg.hide=el.checked;render()}))};

const arcOriginalAction=action;
action=function(s){let [cmd,arg]=s.split(':');
if(cmd==='arc-herb'){arcRuntime.herbs++;arcRuntime.herbX=5+Math.random()*78;arcRuntime.herbY=8+Math.random()*70;arcRuntime.herbId=window.MIDIR_HERBS?.randomHerb?.().id||arcRuntime.herbId;return render()}
if(cmd==='arc-herb-reset'){arcRuntime.herbs=0;arcRuntime.herbId='base';return render()}
if(cmd.startsWith('sg-'))return sgAction(cmd,arg);
if(cmd==='arc-main'){arcRuntime.ordinary++;return render()}
if(cmd==='arc-chorus'){arcRuntime.weaves++;return render()}
if(cmd==='arc-weave-reset'){arcRuntime.weaves=0;arcRuntime.ordinary=0;return render()}
if(cmd==='arc-choice'){const a=ARCANA_PAGES[state.arcana];const scene=a?.prompts?.[arcRuntime.scenario%a.prompts.length];arcRuntime.follow=scene?'Consider what the encounter actually permits. You selected: '+scene[Number(arg)+1]+'.':'Review your choice.';return render()}
if(cmd==='arc-next'){arcRuntime.scenario++;arcRuntime.follow='';return render()}
return arcOriginalAction(s)};
// Overview is a collapsible sidebar, not a standalone page.
let overviewOpen=false;
const overviewLinks=[
 ['as','as-invaders','Crom Bás Invaders'],
 ['as','position','Positioning Lab'],['dd','theta','Subject Theta Containment'],['ek','pig','Pig Pursuit'],
 ['hs','music-lie',"Rate isn't a Lie"],['sg','oath','Oath Workshop'],['ev','reforge','Reforge Simulator'],
 ['ag','ag-position','Field & Firing Lane Lab'],['fa','herbs','Herb Collection / Precision Harvest'],
 ['mp','erg','Erg Break Simulator'],['mp','rhythm','Cutting Chorus Rhythm'],['ev','ev-defense','Tower Range Lab'],['bb','bb-bandit','Bandit Hunt']
];
function sidebarContents(){return `<h2>Games & Simulators</h2><div class="overview-links">${overviewLinks.map(([arc,view,title])=>`<button type="button" data-overview-route="${arc}:${view}">${esc(title)}</button>`).join('')}<button type="button" data-overview-route="${state.arcana}:craft">Rotation Crafter (${esc(state.arcana.toUpperCase())})</button><button type="button" data-overview-page="debuff">Debuff Academy</button></div><h2>Recent training</h2>${state.drillHistory.slice(-8).reverse().map(d=>`<div class="lesson"><strong>${d.type==='dd'?'DD audio drill (legacy)':'AS keyboard practice'}</strong><small> · ${new Date(d.date).toLocaleString()}</small><p>${d.type==='dd'?'Stage '+(d.stage+1)+' · '+esc(d.mode):fmt(d.actions)+' simulated actions'}</p></div>`).join('')||'<p class="hint">Your completed drills appear here.</p>'}`}

function syncOverviewSidebar(){const side=$('overview-sidebar');if(!side)return;side.hidden=!overviewOpen;side.setAttribute('aria-hidden',String(!overviewOpen));$('overview-toggle')?.setAttribute('aria-expanded',String(overviewOpen));if(overviewOpen){const content=$('overview-sidebar-content');if(content)content.innerHTML=sidebarContents()}}
function setOverviewOpen(next){overviewOpen=Boolean(next);syncOverviewSidebar();window.MIDIR_I18N?.apply(document)}
function toggleOverviewSidebar(){setOverviewOpen(!overviewOpen)}
$('overview-toggle')?.addEventListener('click',toggleOverviewSidebar);
$('overview-sidebar-content')?.addEventListener('click',e=>{const b=e.target.closest('[data-overview-route],[data-overview-page]');if(!b)return;if(b.dataset.overviewPage){finishInteractivePractice();state.page=b.dataset.overviewPage;setOverviewOpen(false);render();return;}const [arc,view]=b.dataset.overviewRoute.split(':');finishInteractivePractice();stopTimers();state.arcana=arc;state.arcanaVisits=state.arcanaVisits||{};const first=!state.arcanaVisits[arc],changed=lastHubArcana!==arc;if(first)state.arcanaVisits[arc]=Date.now();state.page='rotation';lastHubArcana=arc;if(first||changed)save();setOverviewOpen(false);action('hub:'+view);});
$('overview-close')?.addEventListener('click',()=>setOverviewOpen(false));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&overviewOpen){setOverviewOpen(false);$('overview-toggle')?.focus()}});
document.addEventListener('pointerdown',event=>{if(overviewOpen&&!$('overview-sidebar')?.contains(event.target)&&!$('overview-toggle')?.contains(event.target))setOverviewOpen(false)});
// Select one player by exact case-insensitive character name, never by position in the party.
function chosenPlayer(r){const name=state.characterName.trim().toLocaleLowerCase();if(!name)return null;return (r.players||[]).find(p=>String(p.name||'').trim().toLocaleLowerCase()===name)||null}
function rebuildOwnedMilestones(){const history=state.reports.map(vaultHistoryRecord);const existing=state.metricMilestones||[];const other=existing.filter(x=>!x.reportId);state.metricMilestones=other;const ordered=[...state.reports].sort((a,b)=>achDateOrder(a)-achDateOrder(b));for(const r of ordered){if(reportIsArchived(r)||r.archiveCompact||archiveLedger().sources[r.id])continue;for(const event of vaultEventsForImport(r,history)){const id=[event.reportId,event.player,event.type,event.attemptKey||''].join('|');if(!state.metricMilestones.some(x=>x.id===id))state.metricMilestones.push({...event,id})}}}
function syncCharacterDraftUi(){const input=$('vault-character-name'),button=$('vault-character-save'),status=$('vault-character-status');if(!input)return;const saved=state.characterName.trim();const current=input.value.trim();if(button){const dirty=current!==saved;button.hidden=!dirty;button.disabled=!dirty}if(status){status.textContent=saved?`Tracking ${state.characterName} · ${typeof vaultCharacterCount==='function'?vaultCharacterCount():state.reports.filter(r=>chosenPlayer(r)).length} of ${state.reports.length} saved reports contain this character.`:'Enter your character name to track personal awards and milestones.'}}
function applyCharacterName(){if(typeof bundleImportBusy!=='undefined'&&(bundleImportBusy||bundleSelectionBusy))return message('Finish the current import before changing saved reports.');if(typeof archiveBusy!=='undefined'&&archiveBusy)return message('Finish the current archive operation first.');const el=$('vault-character-name');if(!el)return;const name=el.value.trim().slice(0,80);if(typeof reportDetailsDeferred!=='undefined'&&reportDetailsDeferred){const owner=state,draft=el.value;vaultIndexedFallback=true;vaultIndexedClear();return ensureReportDetails().then(ok=>{if(ok&&state===owner&&state.page==='vault'&&$('vault-character-name')?.value===draft)applyCharacterName();else if(!ok)message('Saved data could not be opened. Reload Companion to retry.');});}const scope=window.MIDIR_RUNTIME_SCOPE;if(scope?.active){if(!scope.matches(name))scope.leave(name);return}if(scope?.matches(name)){scope.enter();return}const previous=new Set(state.metricMilestones.map(x=>x.id));state.characterName=name;rebuildOwnedMilestones();const newEvents=state.metricMilestones.filter(x=>x.reportId&&!previous.has(x.id));save();render();message(name?'Vault now follows '+name+'. Reports with no matching character are excluded from your awards and personal milestones.':'Enter your character name to track personal awards and stats.');if(name&&newEvents.length)celebration(newEvents)}
if(state.oathSequence){const items=state.oathSequence.split(',').map(s=>s.trim()).filter(Boolean);if(items.length)arcRuntime.sequence=items}
// Deferred until IndexedDB report hydration completes; do not erase bankable old milestones.
// Rotation reference and experimental positioning — independent of report evidence.
let boundLitanyApi=null;
function bindLitanyApi(){const api=window.MIDIR_HS_LITANY;if(!api||api===boundLitanyApi)return;api.init({get:()=>state.hsLitanyLab,update:next=>{state.hsLitanyLab=next;save();render();}});boundLitanyApi=api;}
bindLitanyApi();
const rotationOriginal=rotation,rotationActionOriginal=action,rotationBindOriginal=bind;
let rotationView='reference';
let positionIntroSeen=false;
const positionSandbox={mode:'cone',enemies:[],player:{x:90,y:250},angle:-12,range:250,spread:48,lineWidth:24,selected:'player',tool:'move',last:'',eliminated:new Set(),busy:false};
function randomizeSandbox(){const p=positionSandbox;p.enemies=Array.from({length:1+Math.floor(Math.random()*15)},(_,i)=>({id:i+1,x:130+Math.random()*400,y:35+Math.random()*315}));p.eliminated.clear();p.last='New group. Try moving yourself or rotating the attack.'}
randomizeSandbox();
function posClamp(v,a,b){return Math.min(b,Math.max(a,v))}
function posAngle(a){return (a*Math.PI)/180}
function posHits(){const p=positionSandbox, a=posAngle(p.angle),ux=Math.cos(a),uy=Math.sin(a),hit=[];for(const e of p.enemies){const dx=e.x-p.player.x,dy=e.y-p.player.y,along=dx*ux+dy*uy,cross=Math.abs(-dx*uy+dy*ux);if(along>=0&&along<=p.range&&(p.mode==='line'?cross<=p.lineWidth/2+9:cross<=Math.tan(posAngle(p.spread/2))*along+9))hit.push(e.id)}return hit}
function posPaint(){const el=$('position-arena');if(!el)return;const p=positionSandbox,a=posAngle(p.angle),ux=Math.cos(a),uy=Math.sin(a),nx=-uy,ny=ux,ex=p.player.x+ux*p.range,ey=p.player.y+uy*p.range;let shape;if(p.mode==='line'){const h=p.lineWidth/2;shape=`<polygon points="${p.player.x+nx*h},${p.player.y+ny*h} ${ex+nx*h},${ey+ny*h} ${ex-nx*h},${ey-ny*h} ${p.player.x-nx*h},${p.player.y-ny*h}" />`}else{const h=Math.tan(posAngle(p.spread/2))*p.range;shape=`<polygon points="${p.player.x},${p.player.y} ${ex+nx*h},${ey+ny*h} ${ex-nx*h},${ey-ny*h}" />`}const predicted=new Set(posHits());el.innerHTML=`<defs><pattern id="position-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#52667a" opacity=".2"/></pattern></defs><rect width="560" height="380" fill="#132133"/><rect width="560" height="380" fill="url(#position-grid)"/><g class="position-aim">${shape}</g>${p.enemies.map(e=>`<g data-enemy="${e.id}" class="position-enemy ${p.eliminated.has(e.id)?'is-eliminated':''} ${predicted.has(e.id)?'predicted-hit':''}"><circle cx="${e.x}" cy="${e.y}" r="12"/><text x="${e.x}" y="${e.y+4}" text-anchor="middle">${e.id}</text></g>`).join('')}<g class="position-player"><circle cx="${p.player.x}" cy="${p.player.y}" r="14"/><path d="M${p.player.x} ${p.player.y}L${p.player.x+ux*23} ${p.player.y+uy*23}"/></g><circle class="position-aim-knob" cx="${p.player.x+ux*70}" cy="${p.player.y+uy*70}" r="19"/><text class="position-rotate-symbol" x="${p.player.x+ux*70}" y="${p.player.y+uy*70+5}" text-anchor="middle">↻</text>`;const status=$('position-status');if(status)status.textContent=`${predicted.size} of ${p.enemies.length} targets inside your ${p.mode==='line'?'line':'cone'} · ${p.last||'Drag yourself, drag the aiming handle, or change the targets.'}`}
function positionStudio(){const p=positionSandbox;if(!positionIntroSeen)return `<h2>Positioning Lab</h2><section class="card position-intro"><h2>How to use Positioning Lab</h2><p>Drag the blue character or any red enemy to rearrange the battlefield.</p><p>Drag the circular ↻ aiming handle to rotate the cone or line. You can also press <strong>←</strong> and <strong>→</strong> to turn it.</p><p>Change the target count, attack shape, reach, and spread. Press Attack to see which targets are covered.</p><p class="hint">This is a practice diagram, not a precise in-game hitbox simulator.</p><button type="button" class="primary" data-act="pos-begin">Start positioning</button></section>`;return `<h2>Positioning Lab</h2><p class="muted">Drag targets and your character, rotate your attack with ← / → or the ↻ handle, and test your coverage. Illustrative geometry, not exact in-game hitboxes.</p><div class="position-layout"><section class="card position-stage"><svg id="position-arena" class="position-arena" tabindex="0" viewBox="0 0 560 380" aria-label="Drag the blue character or any red target. Rotate the cone or line using the aiming handle or left and right arrow keys."></svg><p id="position-status" class="hint" aria-live="polite"></p><div class="button-row"><button class="primary" data-act="pos-fire" id="position-attack">Attack</button><button data-act="pos-random">Randomize targets</button><button data-act="pos-reset">Restore eliminated</button><button data-act="pos-help">How to use</button></div></section><section class="card position-tools"><h3>Build your scenario</h3><p class="hint">Drag blue to move yourself; drag any red target to reposition it. Grab ↻ to rotate, or press ← / →. All pieces remain draggable without changing tools.</p><label>Target count <input id="pos-count" type="number" min="1" max="15" value="${p.enemies.length}"></label><label>Attack shape<select id="pos-shape"><option value="cone" ${p.mode==='cone'?'selected':''}>Cone</option><option value="line" ${p.mode==='line'?'selected':''}>Line</option></select></label><label>Direction <output id="pos-angle-value">${p.angle}°</output><input id="pos-angle" type="range" min="-180" max="180" value="${p.angle}"></label><label>Reach <output id="pos-range-value">${p.range}</output><input id="pos-range" type="range" min="70" max="420" value="${p.range}"></label><label>${p.mode==='cone'?'Cone spread':'Line width'} <output id="pos-width-value">${p.mode==='cone'?p.spread+'°':p.lineWidth}</output><input id="pos-width" type="range" min="10" max="${p.mode==='cone'?120:90}" value="${p.mode==='cone'?p.spread:p.lineWidth}"></label><p class="hint">Attacking temporarily eliminates targets reached by the attack shape.</p></section></div>`}

const agPosition={enemies:[],fields:[],player:{x:64,y:204},aim:0,angle:0,last:'',hits:[],lineHits:[],heavyHits:[],fieldHits:[],width:24,line:true,heavy:true,touchTool:'field'};
function agPositionRandom(){const p=agPosition;p.enemies=Array.from({length:3+Math.floor(Math.random()*10)},(_,i)=>({id:i+1,x:135+Math.random()*375,y:40+Math.random()*300}));p.fields=[];p.hits=[];p.lineHits=[];p.heavyHits=[];p.fieldHits=[];p.aim=p.enemies[0]?.id||0;p.angle=0;p.last='New enemy layout';}
agPositionRandom();
function agPositionGeom(){const p=agPosition,center=p.enemies.find(e=>e.id===p.aim)||p.enemies[0]||{x:300,y:190};const theta=Math.atan2(center.y-p.player.y,center.x-p.player.x)+p.angle*Math.PI/180;return {center,ux:Math.cos(theta),uy:Math.sin(theta),range:570};}
function agFieldGroups(){const f=agPosition.fields,visited=new Set(),groups=[];for(let i=0;i<f.length;i++){if(visited.has(i))continue;const group=[],todo=[i];visited.add(i);while(todo.length){const j=todo.pop();group.push(j);for(let k=0;k<f.length;k++)if(!visited.has(k)&&Math.hypot(f[j].x-f[k].x,f[j].y-f[k].y)<=f[j].r+f[k].r){visited.add(k);todo.push(k)}}groups.push(group)}return groups;}
function agPositionView(){const p=agPosition;
 const icon=name=>{const src=window.MIDIR_ROTATION_ICONS?.[name];return src?`<img src="${esc(src)}" alt="" class="ag-action-icon">`:''};
 return `<h2>Arsenal Gunner · Field & Firing Lane Lab</h2><div class="position-layout ag-compact-layout"><section class="card position-stage ag-stage"><div class="ag-stage-toolbar"><div class="position-touch-tools" role="group" aria-label="Choose battlefield touch action"><button type="button" data-act="ag-tool:field" class="ag-tool-field ${p.touchTool==='field'?'selected':''}" aria-label="Detonation Field placement" aria-pressed="${p.touchTool==='field'}" title="Detonation Field — tap to place">${icon('Detonation Field')||'◉'}<span>Detonation Field</span></button><button type="button" data-act="ag-tool:artillery" class="ag-tool-artillery ${p.touchTool==='artillery'?'selected':''}" aria-label="Heavy Artillery targeting" aria-pressed="${p.touchTool==='artillery'}" title="Heavy Artillery — tap a target">${icon('Heavy Artillery')||'◎'}<span>Heavy Artillery</span></button></div><div class="ag-stage-actions"><button class="primary" data-act="ag-fire" title="Commit selected attacks" aria-label="Commit selected attacks">⚡ <span>Commit attacks</span></button><button data-act="ag-random" title="Randomize enemies" aria-label="Randomize enemies">⟳ <span>Randomize</span></button><button data-act="ag-clear" title="Clear fields" aria-label="Clear fields">× <span>Clear fields</span></button></div></div><svg id="ag-position-arena" class="position-arena" viewBox="0 0 560 380" aria-label="Drag blue player and red enemies. Choose orange Detonation Field to place fields or purple Heavy Artillery to target enemies."></svg><p class="hint" id="ag-position-status" aria-live="polite"></p></section><section class="card position-tools ag-position-tools"><h3>Firing setup</h3><label><input id="ag-position-line" type="checkbox" ${p.line?'checked':''}> Line attack</label><label><input id="ag-position-heavy" type="checkbox" ${p.heavy?'checked':''}> Heavy Artillery</label><label>Firing lane width <input id="ag-position-width" type="range" min="10" max="64" value="${p.width}"></label><label>Line angle offset <output id="ag-position-angle-value">${p.angle}°</output><input id="ag-position-angle" type="range" min="-180" max="180" value="${p.angle}"></label></section></div>`}
function agPositionPaint(){const svg=$('ag-position-arena');if(!svg)return;const p=agPosition,{center,ux,uy,range}=agPositionGeom(),nx=-uy,ny=ux,h=p.width/2;const x=p.player.x,y=p.player.y;const v=[`${x+nx*h},${y+ny*h}`,`${x+ux*range+nx*h},${y+uy*range+ny*h}`,`${x+ux*range-nx*h},${y+uy*range-ny*h}`,`${x-nx*h},${y-ny*h}`].join(' ');const overlap=e=>p.fields.some(f=>Math.hypot(e.x-f.x,e.y-f.y)<=f.r+10);const groups=agFieldGroups();svg.innerHTML=`<rect width="560" height="380" fill="#132133"/><g stroke="#263e50" stroke-width=".6">${Array.from({length:13},(_,i)=>`<path d="M${i*45} 0V380"/>`).join('')}${Array.from({length:9},(_,i)=>`<path d="M0 ${i*45}H560"/>`).join('')}</g>${p.fields.map((f,i)=>`<circle cx="${f.x}" cy="${f.y}" r="${f.r}" fill="#f29c42" fill-opacity=".13" stroke="#ffaf4b" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${f.x}" y="${f.y-5}" text-anchor="middle" fill="#ffe5b8" font-size="11" pointer-events="none">${i+1}</text>`).join('')}${p.line?`<polygon points="${v}" fill="#7cd7fa" fill-opacity=".13" stroke="#7cd7fa" pointer-events="none"/>`:''}${p.heavy?`<circle cx="${center.x}" cy="${center.y}" r="72" fill="#bc9bff" fill-opacity=".12" stroke="#d2b2ff" stroke-width="3" pointer-events="none"/>`:''}${p.enemies.map(e=>`<g data-ag-enemy="${e.id}" style="cursor:grab;touch-action:none"><circle cx="${e.x}" cy="${e.y}" r="13" fill="${p.hits.includes(e.id)?'#289e7f':overlap(e)?'#c68841':'#b04f5e'}" stroke="${e.id===p.aim?'#d0f8ff':'#d3a7ac'}" stroke-width="2"/><text x="${e.x}" y="${e.y+4}" text-anchor="middle" fill="white" font-size="11" pointer-events="none">${e.id}</text></g>`).join('')}<g data-ag-player="1" style="cursor:grab;touch-action:none"><circle cx="${x}" cy="${y}" r="14" fill="#62acda" stroke="#d0efff" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="12" fill="white" pointer-events="none">AG</text></g>`;const status=$('ag-position-status');if(status)status.textContent=`${p.fields.length}/5 fields · ${groups.length} connected group${groups.length===1?'':'s'} · ${p.hits.length} unique enemy hit${p.hits.length===1?'':'s'} · ${p.last||'Click to place a field; drag characters to move them.'}`}
function agPositionFire(){const p=agPosition,{center,ux,uy,range}=agPositionGeom(),x=p.player.x,y=p.player.y;const along=e=>(e.x-x)*ux+(e.y-y)*uy;const cross=e=>Math.abs(-(e.x-x)*uy+(e.y-y)*ux);const lineTouches=(e,r=0)=>p.line&&along(e)>=-r&&along(e)<=range+r&&cross(e)<=p.width/2+r;const heavyTouches=(e,r=0)=>p.heavy&&Math.hypot(e.x-center.x,e.y-center.y)<=72+r;const baseLine=p.enemies.filter(e=>lineTouches(e,10)).map(e=>e.id),baseHeavy=p.enemies.filter(e=>heavyTouches(e,10)).map(e=>e.id);const triggered=new Set();for(let i=0;i<p.fields.length;i++){const f=p.fields[i];if(lineTouches(f,f.r)||heavyTouches(f,f.r))triggered.add(i)}const linked=new Set();for(const group of agFieldGroups())if(group.some(i=>triggered.has(i)))for(const i of group)linked.add(i);const fieldHits=p.enemies.filter(e=>[...linked].some(i=>{const f=p.fields[i];return Math.hypot(e.x-f.x,e.y-f.y)<=f.r+10})).map(e=>e.id);p.lineHits=baseLine;p.heavyHits=baseHeavy;p.fieldHits=fieldHits;p.hits=[...new Set([...baseLine,...baseHeavy,...fieldHits])];p.last=`Committed ${[p.line?'line':'',p.heavy?'Heavy Artillery':''].filter(Boolean).join(' + ')||'no attack'}: ${p.hits.length} unique enemies hit (${baseLine.length} line, ${baseHeavy.length} Heavy Artillery, ${fieldHits.length} linked-field coverage).`;agPositionPaint()}
function bindAgPosition(){const svg=$('ag-position-arena');if(!svg)return;const p=agPosition;for(const [id,key] of [['ag-position-line','line'],['ag-position-heavy','heavy']])$(id)?.addEventListener('change',e=>{p[key]=e.target.checked;p.hits=[];agPositionPaint()});$('ag-position-width')?.addEventListener('input',e=>{p.width=Number(e.target.value);p.hits=[];agPositionPaint()});$('ag-position-angle')?.addEventListener('input',e=>{p.angle=Number(e.target.value);$('ag-position-angle-value').textContent=p.angle+'°';p.hits=[];agPositionPaint()});function coord(ev){const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const m=svg.getScreenCTM();return m?pt.matrixTransform(m.inverse()):{x:0,y:0}}let gesture=null;svg.addEventListener('pointerdown',ev=>{const pt=coord(ev),node=ev.target.closest('[data-ag-enemy]'),en=node&&p.enemies.find(e=>e.id===Number(node.dataset.agEnemy));const player=ev.target.closest('[data-ag-player]');gesture={id:ev.pointerId,kind:player?'player':en?'enemy':'field',enemy:en?.id,start:pt,last:pt,moved:false};svg.setPointerCapture(ev.pointerId)});svg.addEventListener('pointermove',ev=>{if(!gesture||gesture.id!==ev.pointerId)return;const pt=coord(ev);gesture.last=pt;if(Math.hypot(pt.x-gesture.start.x,pt.y-gesture.start.y)>5)gesture.moved=true;if(gesture.kind==='player'&&gesture.moved){p.player.x=posClamp(pt.x,14,546);p.player.y=posClamp(pt.y,14,366);p.hits=[];agPositionPaint()}else if(gesture.kind==='enemy'&&gesture.moved){const en=p.enemies.find(e=>e.id===gesture.enemy);if(en){en.x=posClamp(pt.x,14,546);en.y=posClamp(pt.y,14,366);p.hits=[];agPositionPaint()}}});function finish(ev){if(!gesture||gesture.id!==ev.pointerId)return;const g=gesture;gesture=null;if(ev.type==='pointercancel')return;if(g.kind==='field'&&!g.moved&&p.touchTool==='field'){p.fields.push({x:posClamp(g.last.x,0,560),y:posClamp(g.last.y,0,380),r:94});if(p.fields.length>5)p.fields.shift();p.last='Placed Detonation Field · '+p.fields.length+'/5';p.hits=[];agPositionPaint()}else if(g.kind==='enemy'&&!g.moved){if(p.touchTool==='field'){p.fields.push({x:posClamp(g.last.x,0,560),y:posClamp(g.last.y,0,380),r:94});if(p.fields.length>5)p.fields.shift();p.last='Placed Detonation Field · '+p.fields.length+'/5'}else{p.aim=g.enemy;p.last='Heavy Artillery aimed at enemy '+g.enemy}p.hits=[];agPositionPaint()}}svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);agPositionPaint()}
function skillKnowledgeDetail(detail){
  const inline=value=>String(value).split(/(\*\*[^*]+\*\*)/g).map(part=>part.startsWith('**')&&part.endsWith('**')?`<strong>${esc(part.slice(2,-2))}</strong>`:esc(part)).join('');
  const blocks=[];let paragraph=[],items=[];
  const flushParagraph=()=>{if(paragraph.length){blocks.push(`<p>${inline(paragraph.join(' '))}</p>`);paragraph=[];}};
  const flushItems=()=>{if(items.length){blocks.push(`<ul class="skill-knowledge-effects">${items.map(item=>`<li>${inline(item)}</li>`).join('')}</ul>`);items=[];}};
  for(const line of String(detail??'').split(/\r?\n/)){if(line.startsWith('- ')){flushParagraph();items.push(line.slice(2));}else if(!line.trim()){flushParagraph();flushItems();}else{flushItems();paragraph.push(line);}}
  flushParagraph();flushItems();return blocks.join('');
}
function referencePage(){const key=state.arcana,ref=window.MIDIR_ROTATION_REFERENCE[key]||{name:key,summary:'More skills coming soon.',skills:[]};const pages=[...(key==='ag'?[`<button class="rotation-shortcut" data-act="hub:special"><strong>Special Upgrade</strong><span>Upgrade weapons to step 8.</span></button>`]:[]),`<button class="rotation-shortcut" data-act="hub:craft"><strong>Rotation Crafter</strong><span>Build your rotation. Find your rhythm.</span></button>`];if(key==='ek')pages.push(`<button class="rotation-shortcut" data-act="hub:pig"><strong>Pig Pursuit</strong><span>Chase carrots. Keep your balance.</span></button>`);if(key==='ag')pages.push(`<button class="rotation-shortcut" data-act="hub:ag-position"><strong>Field & Firing Lane Lab</strong><span>Set the field. Line up your shot.</span></button>`);if(key==='as')pages.push(`<button class="rotation-shortcut" data-act="hub:as-invaders"><strong>Crom Bás Invaders</strong><span>Fight 50 waves. Collect Dark Erg.</span></button>`);if(key==='as')pages.push(`<button class="rotation-shortcut" data-act="hub:position"><strong>Positioning Lab</strong><span>Line up your best shot.</span></button>`);if(key==='sg')pages.push(`<button class="rotation-shortcut" data-act="hub:oath"><strong>Oath Workshop</strong><span>Prepare your Oath, your way.</span></button>`);if(key==='dd')pages.push(`<button class="rotation-shortcut" data-act="hub:theta"><strong>Subject Theta: Containment</strong><span>First-person Dark Diviner rhythm training.</span></button>`);if(key==='hs')pages.push(`<button class="rotation-shortcut" data-act="hub:litany"><strong>Resonant Litany · Dissonance Lab</strong><span>Plan Healing and Party Healing separately; compare Dissonance and boss protection breakpoints. Recovery and Dissonance settings.</span></button>`);if(key==='hs')pages.push(`<button class="rotation-shortcut" data-act="hub:music-lie"><strong>Rate isn't a Lie</strong><span>Music Buff Effect Calculator and the playful performance simulator on one page. Performance supports desktop keys and mobile touch controls.</span></button>`);if(key==='bb')pages.push(`<button class="rotation-shortcut" data-act="hub:bb-bandit"><strong>Bandit Hunt</strong><span>Catch the bandits. Keep up!</span></button>`);if(key==='mp')pages.push(`<button class="rotation-shortcut" data-act="hub:rhythm"><strong>Cutting Chorus Rhythm</strong><span>Independent aim-and-trigger timing drill: mouse and keyboard on PC, separate touch aiming and skill buttons on mobile.</span></button>`);if(key==='mp')pages.push(`<button class="rotation-shortcut" data-act="hub:erg"><strong>Erg Break Simulator</strong><span>Tap the divine mineral, advance B → A → S, and build a weapon collection.</span></button>`);if(key==='fa')pages.push(`<button class="rotation-shortcut" data-act="hub:herbs"><strong>Herb Collection</strong><span>Gather herbs at your own pace, or try Precision Harvest with disappearing targets and personal bests.</span></button>`);if(key==='ev')pages.push(`<button class="rotation-shortcut" data-act="hub:reforge"><strong>Reforge Simulator</strong><span>Still looking for that 7/5 Cooldown hat?</span></button>`);return `<h2>${esc(ref.name)} · Arcana Simulators</h2><h3>Available pages</h3><div class="rotation-shortcuts">${pages.join('')}</div><section class="card"><h2>Skill Knowledge</h2><p class="muted">${esc(ref.summary)}</p><div class="rotation-skill-grid">${ref.skills.map(([name,role,detail,evidence])=>{const fromData=window.MIDIR_DATA?.arcana?.[key]?.skills?.find(s=>s.name===name);const icon=window.MIDIR_ROTATION_ICONS?.[name]||(fromData&&window.MIDIR_ICONS?.skills?.[fromData.id]);return `<article class="rotation-skill-card">${icon?`<img class="midir-skill-icon" alt="" src="${esc(icon)}">`:''}<div><h3>${esc(name)}</h3><small class="gold">${esc(role)}</small>${skillKnowledgeDetail(detail)}</div></article>`}).join('')}</div></section>`}
// Companion 96: Arcana Simulators is the single Arcana selection point.
const rotationReferenceWithoutPicker=referencePage;
const rotationArcanaOptions='<option value="as">Alchemic Sharpshooter</option><option value="dd">Dark Diviner</option><option value="ek">Elemental Knight</option><option value="hs">Harmonic Saint</option><option value="sg">Sacred Guardian</option><option value="ev">Explosive Vanguard</option><option value="ag">Arsenal Gunner</option><option value="fa">Forbidden Alchemist</option><option value="mp">Melodic Puppeteer</option><option value="bb">Blazing Brawler</option>';
referencePage=function(){
  const choices=rotationArcanaOptions.replace(/<option value="([^"]+)">([^<]*)<\/option>/g,(_,value,label)=>`<option value="${esc(value)}" ${value===state.arcana?'selected':''}>${esc(label)}</option>`);
  return `<div class="rotation-arcana-picker"><label for="rotation-lab-arcana"><strong>Choose your Arcana</strong></label><select id="rotation-lab-arcana" aria-label="Choose Arcana Simulators Arcana">${choices}</select></div>`+rotationReferenceWithoutPicker();
};
document.addEventListener('change',event=>{
  if(event.target?.id!=='rotation-lab-arcana'||state.page!=='rotation')return;
  const next=event.target.value;
  if(!/^(as|dd|ek|hs|sg|ev|ag|fa|mp|bb)$/.test(next)||next===state.arcana)return;
  stopTimers();
  finishInteractivePractice();
  state.arcana=next;
  state.arcanaVisits=state.arcanaVisits||{};state.arcanaVisits[next]??=Date.now();
  rotationView='reference';
  save();
  render();
});
function rotationHub(){if(rotationView==='reference')return referencePage();const back=`<div class="rotation-back"><button data-act="hub:home">← Arcana Simulators</button></div>`;if(rotationView==='position'&&state.arcana==='as')return back+positionStudio();if(rotationView==='ag-position'&&state.arcana==='ag')return back+agPositionView();if(rotationView==='craft')return back+craftView();if(rotationView==='litany'&&state.arcana==='hs')return back+window.MIDIR_HS_LITANY.view(state.hsLitanyLab);if(rotationView==='music-lie'&&state.arcana==='hs')return back+musicBuffLabView();if(rotationView==='music-calc'&&state.arcana==='hs')return back+`${sgMelodyReturn?`<div class="rotation-back"><button data-act="sg-music-return">${esc(sgTr('Return to Enduring Melody'))}</button></div>`:''}<div class="music-lab music-mobile-calculator music-compact-workspace"><div class="music-calculator-body">${musicBuffResultPanel()}${musicSpecificFieldPanel()}${musicBuffSections()}</div></div>`;if(rotationView==='special'&&state.arcana==='ag')return back+window.MIDIR_SPECIAL_UPGRADE.view();if(rotationView==='reforge'&&state.arcana==='ev')return back+window.MIDIR_REFORGE.view();if(rotationView==='rhythm'&&state.arcana==='mp')return back+window.MIDIR_MP_RHYTHM.view();if(rotationView==='erg'&&state.arcana==='mp')return back+window.MIDIR_ERG.view();if(rotationView==='herbs'&&state.arcana==='fa')return back+window.MIDIR_HERBS.view();if(rotationView==='pig'&&state.arcana==='ek')return back+window.MIDIR_PIG.view();if(rotationView==='bb-bandit'&&state.arcana==='bb')return back+window.MIDIR_BB.view();if(rotationView==='oath'&&state.arcana==='sg')return back+`<h2>Sacred Guardian · Oath Workshop</h2><p class="muted">Prepare your buffs. Perfect your Oath.</p><section class="card">${sgWorkshop()}</section>`;if(rotationView==='theta'&&state.arcana==='dd')return back+dd();if(rotationView==='drill')return back+rotationOriginal();return back+rotationOriginal()}
rotation=rotationHub;
let lastHubArcana=state.arcana;
const hubPreviousRender=render;render=function(){if(lastHubArcana!==state.arcana){rotationView='reference';lastHubArcana=state.arcana}hubPreviousRender();if(state.page==='rotation'&&rotationView==='position')posPaint();if(state.page==='rotation'&&rotationView==='ag-position')agPositionPaint();if(state.page==='rotation'&&rotationView==='special')window.MIDIR_SPECIAL_UPGRADE.render();if(state.page==='rotation'&&rotationView==='reforge')window.MIDIR_REFORGE.render();if(state.page==='rotation'&&rotationView==='erg')window.MIDIR_ERG.render()};
action=function(s){if(s.startsWith('hub:')){const visit=s.slice(4);if(visit!=='home'&&visit!=='reference'){state.minigameVisits=state.minigameVisits||{};const key=state.arcana+':'+visit;if(!state.minigameVisits[key]){state.minigameVisits[key]=Date.now();save();}}finishInteractivePractice();rotationView=s.slice(4)==='home'?'reference':s.slice(4)==='dd-drill'?'theta':s.slice(4);stopTimers();return render()}if(s.startsWith('ag-tool:')){agPosition.touchTool=s.slice(8)==='artillery'?'artillery':'field';agPosition.last=agPosition.touchTool==='field'?'Tap the arena to place an orange Detonation Field.':'Tap a red enemy to center purple Heavy Artillery.';return render()}if(s==='ag-random'){agPositionRandom();return render()}if(s==='ag-clear'){agPosition.fields=[];agPosition.last='Fields cleared';agPositionPaint();return}if(s==='ag-fire'){agPositionFire();return}if(s==='pos-begin'){positionIntroSeen=true;return render()}if(s==='pos-help'){positionIntroSeen=false;return render()}if(s==='pos-random'){randomizeSandbox();return render()}if(s==='pos-reset'){positionSandbox.eliminated.clear();positionSandbox.last='All targets restored';return posPaint()}if(s==='pos-fire'){const p=positionSandbox;if(p.busy)return;p.busy=true;p.eliminated=new Set(posHits());p.last=`Eliminated ${p.eliminated.size} target${p.eliminated.size===1?'':'s'}! Move or adjust your next attack.`;posPaint();$('position-arena')?.classList.add('position-fired');setTimeout(()=>{p.busy=false;$('position-arena')?.classList.remove('position-fired')},700);return}return rotationActionOriginal(s)};
let dragPosition=null;
function bindPositionEvents(){const svg=$('position-arena');if(!svg)return;const p=positionSandbox;let activePointer=null;for(const [id,key] of [['pos-shape','mode']])$(id)?.addEventListener('change',e=>{p[key]=e.target.value;render()});$('pos-count')?.addEventListener('change',e=>{const num=posClamp(Math.round(Number(e.target.value)||1),1,15);while(p.enemies.length<num)p.enemies.push({id:1+Math.max(0,...p.enemies.map(x=>x.id)),x:140+Math.random()*380,y:30+Math.random()*310});p.enemies=p.enemies.slice(0,num);p.eliminated.clear();render()});for(const [id,key] of [['pos-angle','angle'],['pos-range','range'],['pos-width',p.mode==='cone'?'spread':'lineWidth']])$(id)?.addEventListener('input',e=>{p[key]=Number(e.target.value);const out=$(id+'-value');if(out)out.textContent=p[key]+(key==='angle'||key==='spread'?'°':'');p.eliminated.clear();posPaint()});function coords(ev){const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const m=svg.getScreenCTM();return m?pt.matrixTransform(m.inverse()):{x:0,y:0}}function update(ev){const c=coords(ev);if(dragPosition==='player'){p.player.x=posClamp(c.x,12,548);p.player.y=posClamp(c.y,12,368)}else if(dragPosition==='aim'){p.angle=Math.round(Math.atan2(c.y-p.player.y,c.x-p.player.x)*180/Math.PI);if($('pos-angle'))$('pos-angle').value=p.angle;if($('pos-angle-value'))$('pos-angle-value').textContent=p.angle+'°'}else if(typeof dragPosition==='number'){const en=p.enemies.find(e=>e.id===dragPosition);if(en){en.x=posClamp(c.x,12,548);en.y=posClamp(c.y,12,368)}}p.eliminated.clear();posPaint()}
svg.addEventListener('pointerdown',ev=>{const node=ev.target.closest('[data-enemy]');const aim=ev.target.closest('.position-aim-knob,.position-rotate-symbol');const player=ev.target.closest('.position-player');if(!aim&&!player&&!node)return;if(activePointer!==null)return;activePointer=ev.pointerId;dragPosition=aim?'aim':player?'player':Number(node.dataset.enemy);svg.setPointerCapture(ev.pointerId);update(ev)});svg.addEventListener('pointermove',ev=>{if(dragPosition!==null&&ev.pointerId===activePointer)update(ev)});const end=ev=>{if(ev.pointerId!==activePointer)return;dragPosition=null;activePointer=null};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)}
bind=function(){rotationBindOriginal();if(state.page==='rotation'&&rotationView==='position')bindPositionEvents();if(state.page==='rotation'&&rotationView==='ag-position')bindAgPosition()};

// Companion-40: generic Rotation Crafter for every Arcana, with per-skill editing and custom stage visuals.
const craftKeys=['1','2','3','4','5','6','7','8','9','0','-','=','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12'];
const craftKeyDefaults=[...craftKeys.slice(0,12),...Array(12).fill(null)];
function craftKeyLabel(key,profile=craftProfile()){const map=window.MIDIR_HOTKEYS?.layout(profile,craftKeys,craftKeyDefaults);return map?(map[key]?.toUpperCase()||'—'):key;}
function craftInputSlot(e,profile=craftProfile()){if(e.companionSlot)return craftKeys.includes(e.key)?e.key:null;return window.MIDIR_HOTKEYS?window.MIDIR_HOTKEYS.slot(profile,craftKeys,craftKeyDefaults,[],e.key):craftKeys.find(k=>k.toLowerCase()===e.key.toLowerCase());}
function craftEditBindings(profile,skillName,refresh){window.MIDIR_HOTKEYS?.edit(profile,craftKeys,craftKeyDefaults,[],skillName,()=>{save();refresh();});}

state.settings.craftDuration=Number(state.settings.craftDuration||state.settings.asDuration||60);
if(!state.crafterProfiles||typeof state.crafterProfiles!=='object')state.crafterProfiles={};
if(!state.crafterProfiles.as)state.crafterProfiles.as={slots:{...(state.crafterSlots||{})},sequence:[...(state.crafterSequence||[])],skillSettings:{...(state.asSkillSettings||{})},secondary:{...(state.crafterSecondary||{})}};
let craftDrawer=false,craftSelected=null,craftSession=null,craftCharge=null;
const craftElements=['fire','water','wind','earth'],craftOrbMax=100,craftOrbLabels={fire:'Fire',water:'Water',wind:'Wind',earth:'Earth'};
const craftOrbGains={plume:{primary:'fire',main:36,secondary:18},volley:{primary:'water',main:52,secondary:26},terra:{primary:'earth',main:100,secondary:62},ventus:{primary:'wind',main:78,secondary:39}};
// FA uses the same visual orb gauge, with practice-only elemental accumulation.
// These increments are illustrative, not verified live-game orb generation coefficients.
const craftFaOrbGains={watercannon:{water:20},flameburst:{fire:20},windblast:{wind:20},sandburst:{earth:20},hydra:{earth:20},fangs:{earth:25}};
const craftSecondaryDefaults={plume:'water',volley:'fire',terra:'wind',ventus:'earth'};
const CRAFT_DEFS={
 as:{name:'Alchemic Sharpshooter',scene:'archer',target:'archery target',charged:['volley'],skills:[
  {id:'magnum',name:'Magnum Shot',cd:0,lock:.65,shape:'instant',note:'No cooldown; filler and animation-cancel weave'},
  {id:'urgent',name:'Urgent Shot',cd:10,lock:1,shape:'instant',note:'Cooldown can be adjusted for Erg or other setup'},
  {id:'plume',name:'Ignis Plume',cd:6,lock:2,shape:'circle',note:'Fire +36%; optional second orb +18%'},
  {id:'volley',name:'Aqua Volley',cd:10,lock:2.8,shape:'charged cone',note:'Water +52%; optional second orb +26%',charge:900},
  {id:'tri',name:'Tri-Assault',cd:36,lock:2,shape:'3-shot line',note:'Requires full Fire and Water orbs; fires 3 shots from one keypress'},
  {id:'golden',name:'Golden Time',cd:162,lock:.5,shape:'self',note:'Refills all four orbs'},
  {id:'terra',name:'Terra Scourge',cd:24,lock:2,shape:'circle',note:'Earth +100%; optional second orb +62%'},
  {id:'ventus',name:'Ventus Howl',cd:10,lock:2,shape:'cone',note:'Wind +78%; optional second orb +39%'},
  {id:'crash',name:'Crash Shot',cd:18,lock:1.2,shape:'burst',note:'Bow area utility; included for completeness'},
  {id:'mirage',name:'Mirage Missile',cd:20,lock:1.1,shape:'single',note:'Damage-over-time utility bow skill'},
  {id:'arrowrevolver',name:'Arrow Revolver',cd:0,lock:.9,shape:'sequence',note:'Bow base skill for repeated shots'},
  {id:'finalshot',name:'Final Shot',cd:300,lock:.4,shape:'self',note:'Long-cooldown bow stance / burst window'},
  {id:'supportshot',name:'Support Shot',cd:15,lock:.8,shape:'single',note:'Included because many players still want it available on the bar'}]},
 ek:{name:'Elemental Knight',scene:'dual',target:'strawman',skills:[
  {id:'bash',name:'Bash',cd:0,lock:.25,shape:'melee',note:'Generate 1 stack per successful hit, 2 while dual-wielding; retain stacks for base-skill amplification.'},
  {id:'rageimpact',name:'Rage Impact',cd:10,lock:.35,shape:'aoe',note:'Melee damage amplification window; two-handed spirit can reset cooldown.'},
  {id:'smash',name:'Smash',cd:0,lock:.8,shape:'melee',note:'Basic close-combat burst hit'},
  {id:'assault',name:'Assault Slash',cd:5,lock:.9,shape:'dash',note:'Gap-closing slash'},
  {id:'windmill',name:'Windmill',cd:8,lock:1.2,shape:'aoe',note:'Base melee area strike'},
  {id:'counter',name:'Counterattack',cd:0,lock:.4,shape:'guard',note:'Counter stance utility'},
  {id:'charge',name:'Charge',cd:12,lock:.9,shape:'dash',note:'Fast engagement tool'},
  {id:'instill',name:'Instill Elements',cd:20,lock:.4,shape:'self',note:'Prepare the desired element'},
  {id:'dauntless',name:'Dauntless Defense',cd:10,lock:.5,shape:'self',note:'Defensive timing tool'},
  {id:'dynavolt',name:'Dynavolt Smash',cd:10,lock:.9,shape:'melee',note:'Arcana strike'},
  {id:'shattering',name:'Shattering Windmill',cd:10,lock:1.2,shape:'aoe',note:'Arcana area control'},
  {id:'blazingassault',name:'Blazing Assault Slash',cd:7,lock:1,shape:'dash',note:'Arcana engagement attack'},
  {id:'flashing',name:'Flashing Steel',cd:7,lock:1.1,shape:'aoe',note:'Arcana finishing slash'}]},
 dd:{name:'Dark Diviner',scene:'mage',target:'archery target',skills:[
  {id:'thunder',name:'Thunder',cd:0,lock:2,shape:'cast',note:'Baseline repeated spell'},
  {id:'blight',name:'Thunderblight',cd:17,lock:.4,shape:'instant',note:'Rhythm-setting upkeep skill'},
  {id:'flare',name:'Shadow Flare',cd:10,lock:1,shape:'line',note:'Short-cooldown insertion'},
  {id:'seething',name:'Seething Mana',cd:0,lock:.4,shape:'self',note:'Dorcha conversion utility'},
  {id:'render',name:'Render Dorcha',cd:10,lock:.5,shape:'self',note:'Generate Dorcha'},
  {id:'surge',name:'Twilight Surge',cd:36,lock:1,shape:'circle',note:'Major burst window'},
  {id:'mana',name:'Render Mana',cd:30,lock:.5,shape:'self',note:'Support the next Dorcha cycle'},
  {id:'hex',name:'Hexshroud',cd:24,lock:.4,shape:'self',note:'Defensive / utility timing'},
  {id:'vortex',name:'Polar Vortex',cd:18,lock:1.2,shape:'aoe',note:'Area-control option'},
  {id:'fireball',name:'Fireball',cd:0,lock:2.4,shape:'cast',note:'Base staff magic'},
  {id:'icespear',name:'Ice Spear',cd:0,lock:2.2,shape:'cast',note:'Base staff magic'},
  {id:'meteor',name:'Meteor Strike',cd:180,lock:2.5,shape:'circle',note:'Major base-magic cooldown'}]},
 mp:{name:'Melodic Puppeteer',scene:'puppet',target:'strawman',skills:[
  {id:'wirepull',name:'Wire Pull',cd:3,lock:.6,shape:'pull',note:'Control-bars positioning tool'},
  {id:'act6',name:'Act 6: Crisis',cd:22,lock:1,shape:'aoe',note:'Puppet grouping / utility'},
  {id:'act2',name:'Act 2: Threshold Cutter',cd:7,lock:.8,shape:'line',note:'Base control-bar attack'},
  {id:'act7',name:'Act 7: Climactic Crash',cd:17,lock:1.2,charge:1000,shape:'aoe',note:'Puppet burst strike'},
  {id:'act4',name:'Act 4: Rising Action',cd:7,lock:1,shape:'line',note:'Base control-bar combo tool'},
  {id:'deathmark',name:'Death Mark',cd:20,lock:.7,shape:'single',note:'Debuff support still matters on the bar'},
  {id:'chorus',name:'Cutting Chorus',cd:4,lock:.8,shape:'line',note:'Arcana weave skill'},
  {id:'downbeat',name:'Downbeat Drop',cd:4,lock:1,shape:'aoe',note:'Arcana pressure tool'},
  {id:'tempo',name:'Relentless Tempo',cd:10,lock:.6,shape:'self',note:'Tempo / preparation skill'},
  {id:'showstopper',name:'Showstopper',cd:45,lock:1.2,shape:'aoe',note:'Arcana commitment skill'},
  {id:'livewire',name:'Live Wire',cd:10,lock:.9,shape:'line',note:'Arcana finisher / control'}]},
 sg:{name:'Sacred Guardian',scene:'guardian',target:'strawman',skills:[
  {id:'bash',name:'Bash',cd:0,lock:.7,shape:'melee',note:'Basic weapon strike'},
  {id:'defense',name:'Defense',cd:0,lock:.3,shape:'guard',note:'Base defensive stance'},
  {id:'counter',name:'Counterattack',cd:0,lock:.3,shape:'guard',note:'Counter tool'},
  {id:'charge',name:'Charge',cd:12,lock:.8,shape:'dash',note:'Mobility / engage'},
  {id:'pledge',name:'Pledge of Penance',cd:40,lock:.5,shape:'self',note:'Arcana sustain / offense'},
  {id:'provoke',name:'Provoke',cd:20,lock:.5,shape:'aoe',note:'Threat control utility'},
  {id:'ardent',name:'Ardent Advance',cd:3,lock:.8,shape:'dash',note:'Arcana advance tool'},
  {id:'rend',name:'Rend Armor',cd:7,lock:.7,shape:'single',note:'Party contribution tool'},
  {id:'zealous',name:'Zealous Conviction',cd:1.5,lock:.6,shape:'melee',note:'Three stages: 0 / 1 / 2 Virtue; third stage loops back to stage one'},
  {id:'judgment',name:'Deliver Judgment',cd:9,lock:1,shape:'melee',note:'Commit into a good opening'},
  {id:'retribution',name:'Divine Retribution',cd:30,lock:1.2,shape:'melee',note:'Major shield-led burst'},
  {id:'oath',name:'Virtuous Oath',cd:60,lock:.5,shape:'self',note:'Snapshot / defensive timing'}]},
 ag:{name:'Arsenal Gunner',scene:'guns',target:'archery target',skills:[
  {id:'rush',name:'Shooting Rush',cd:8,lock:.8,shape:'dash',note:'Base dual-gun movement attack'},
  {id:'grapple',name:'Grapple Shot',cd:14,lock:.8,shape:'single',note:'Base control shot'},
  {id:'way',name:'Way of the Gun',cd:30,lock:.5,shape:'self',note:'Dual-gun self-buff'},
  {id:'storm',name:'Bullet Storm',cd:12,lock:1,shape:'aoe',note:'Base firing barrage'},
  {id:'reload',name:'Reload',cd:0,lock:.4,shape:'self',note:'Base weapon maintenance'},
  {id:'barrage',name:'Bullet Barrage',cd:9,lock:.5,charge:3000,shape:'charged line',note:'Hold to fire for 0.5–3 seconds. Generates 60–300 Transmutation Energy, with 1–9 seconds cooldown based on duration.'},
  {id:'artillery',name:'Heavy Artillery',cd:11,lock:1.1,shape:'circle',note:'Generates 100 Transmutation Energy on use.'},
  {id:'tracer',name:'Tracer Pod',cd:14,lock:.8,shape:'single',note:'Arcana setup tool'},
  {id:'detonation',name:'Detonation Field',cd:20,lock:1,shape:'aoe',note:'Arcana area control'},
  {id:'crest',name:'Gunner\'s Crest',cd:3,lock:.5,shape:'self',note:'Arcana enhancement'},
  {id:'fatal',name:'Fatal Scope',cd:30,lock:.8,charge:2000,shape:'single',note:'Hold to aim. Normally 50% per second, or 100% per second against targets marked by Tracer Pod or inside Detonation Field. Full aim allows re-aim follow-up shots at one full Energy Bullet each.'},
  {id:'calamity',name:'Calamity Cannon',cd:10,lock:1.3,shape:'line',note:'Generates 100 Transmutation Energy on use.'}]},
 bb:{name:'Blazing Brawler',scene:'brawler',target:'strawman',skills:[
  {id:'chargingstrike',name:'Charging Strike',cd:12,lock:.8,shape:'dash',note:'Base knuckle engage'},
  {id:'uppercut',name:'Spinning Uppercut',cd:12,lock:.9,shape:'single',note:'Base debuff / knuckle utility'},
  {id:'pummel',name:'Pummel',cd:24,lock:5,shape:'melee',note:'Five-second rapid-input combo finisher: repeat the activation key up to ten times'},
  {id:'focusfist',name:'Focused Fist',cd:14,lock:.6,charge:1200,shape:'single',note:'Optional hold-to-charge opener. Release early for an uncharged strike, or hold for full charge.'},
  {id:'hammer',name:'Ignite: Hammerblow',cd:9,lock:.8,shape:'melee',note:'Arcana starter'},
  {id:'flurry',name:'Ignite: Flurry of Fists',cd:9,lock:1,shape:'melee',note:'Arcana rapid punches'},
  {id:'cyclone',name:'Ignite: Cyclone Drive',cd:9,lock:1.1,shape:'aoe',note:'Arcana spin / area pressure'},
  {id:'radiant',name:'Radiant Storm',cd:30,lock:1.1,shape:'aoe',note:'Arcana burst follow-up'},
  {id:'piercing',name:'Piercing Gale',cd:22,lock:1,shape:'dash',note:'Arcana finisher'}]},
 ev:{name:'Explosive Vanguard',scene:'lance',target:'strawman',skills:[
  {id:'lancecharge',name:'Lance Charge',cd:10,lock:1,shape:'dash',note:'Maximum Lance Spirit Amplitude and equipped cooldown reforges shorten this skill and the linked Dreadnought Burst cycle.'},
  {id:'lanceleap',name:'Lance Leap',cd:5,lock:.5,shape:'dash',note:'Leap away to reset range and speed up the next on-foot Lance Charge.'},
  {id:'lanceimpact',name:'Lance Impact',cd:3,lock:.7,shape:'line',note:'Force separation and grant Lance Charge Mount Bonus; its damage multiplier also supports Drill Charge.'},
  {id:'lancecounter',name:'Lance Counter',cd:0,lock:.5,shape:'guard',note:'Base lance counter'},
  {id:'charge',name:'Charge',cd:12,lock:.8,shape:'dash',note:'Base engage option'},
  {id:'reloadshells',name:'Recharge Shells',cd:10,lock:.5,shape:'self',note:'Replenish Mana Shells and maintain the Mana Bullet damage buff; assumes maximum Link reduction.'},
  {id:'thrust',name:'Relentless Thrust',cd:8,lock:.8,shape:'line',note:'Shell-positive quick thrust sequence; grants mount bonus for Lance Charge, with cooldown accumulation on repeated use.'},
  {id:'impact',name:'Arc Impact',cd:8,lock:1,shape:'aoe',note:'Cleave whose damage inherits Flash Launcher enhancements, including relevant reforges.'},
  {id:'blastzone',name:'Blast Zone',cd:6,lock:1.1,shape:'circle',note:'Surrounding AoE inheriting Grapple Shot damage enhancements.'},
  {id:'drill',name:'Drill Charge',cd:20,lock:1.1,shape:'dash',note:'Line movement and escape; takes damage from Lance Impact and distance from Lance Charge distance increases. Accumulates cooldown across uses.'},
  {id:'dreadnought',name:'Dreadnought Burst',cd:16,lock:1.2,shape:'line',note:'Uses Lance Charge cooldown and relevant damage reforges; the Crafter models Link 9+ and conservatively floors its cooldown at 6 seconds.'},
  {id:'glory',name:'Blaze of Glory',cd:34,lock:1.2,shape:'line',note:'Major commitment for stable target and prepared burst window.'}]},
 fa:{name:'Forbidden Alchemist',scene:'alch',target:'archery target',skills:[
  {id:'watercannon',name:'Water Cannon',cd:0,lock:.8,shape:'projectile',note:'Base alchemy projectile'},
  {id:'flameburst',name:'Flame Burst',cd:0,lock:1,shape:'cone',note:'Base alchemy flame option'},
  {id:'windblast',name:'Wind Blast',cd:8,lock:.8,shape:'cone',note:'Base alchemy control tool'},
  {id:'sandburst',name:'Sand Burst',cd:14,lock:.7,shape:'aoe',note:'Base alchemy utility'},
  {id:'hydra',name:'Hydra Transmutation',cd:20,lock:1.2,shape:'aoe',note:'Base alchemy debuff option'},
  {id:'catalyst',name:'Compound Catalyst',cd:15,lock:.6,shape:'self',note:'Arcana setup'},
  {id:'amplify',name:'Elemental Amplification',cd:5,lock:.6,shape:'self',note:'Arcana empowerment'},
  {id:'compounding',name:'Elemental Compounding',cd:20,lock:1,shape:'projectile',note:'Arcana attack'},
  {id:'fangs',name:'Fangs of Stone',cd:18,lock:1,shape:'line',note:'Arcana earth-themed attack'},
  {id:'serpent',name:'Serpentcall',cd:100,lock:1.2,shape:'projectile',note:'Arcana finisher'}]},
 hs:{name:'Harmonic Saint',scene:'saint',target:'allies',skills:[
  {id:'heal',name:'Healing',cd:0,lock:.5,shape:'single ally',note:'Base single-target healing'},
  {id:'partyheal',name:'Party Healing',cd:0,lock:.8,shape:'party',note:'Base multi-target healing'},
  {id:'blessing',name:'Blessing of Protection',cd:180,lock:.5,shape:'party',note:'Protective arcana support'},
  {id:'echoes',name:'Echoes of Salvation',cd:5,lock:.8,shape:'party',note:'Arcana healing / support'},
  {id:'hand',name:'Hand of Restoration',cd:3,lock:.7,shape:'single ally',note:'Arcana focused heal'},
  {id:'hymn',name:'Hymn of Resurrection',cd:4,lock:1,shape:'party',note:'Recovery tool'},
  {id:'pall',name:'Pall of Ruination',cd:180,lock:.5,shape:'party support',note:'Burst support window'},
  {id:'pulse',name:'Pulse of Purification',cd:60,lock:.8,shape:'party',note:'Area support / cleanse'},
  {id:'voice',name:'Voice of Vitality',cd:240,lock:.7,shape:'party',note:'Multi-target support'}]}
};
const CRAFT_ACTIVE_TALENT_SKILLS={"ek":[["Bash","melee"],["Assault Slash","dash"],["Charge","dash"],["Counterattack","counter"],["Defense","self"],["Smash","melee"],["Windmill","aoe"],["Crisis Escape","utility"],["Evasion","defensive"],["Final Hit","self"],["Final Strike","melee"],["Rage Impact","aoe"],["Stampede","dash"],["Stomp","aoe"],["Taunt","aoe"],["Throwing Attack","single"],["Wind Guard","self"],["Gold Strike","single"]],"sg":[["Bash","melee"],["Charge","dash"],["Counterattack","counter"],["Defense","self"],["Crisis Escape","utility"],["Evasion","defensive"],["Final Hit","self"],["Final Strike","melee"],["Rage Impact","aoe"],["Stampede","dash"],["Stomp","aoe"],["Taunt","aoe"],["Throwing Attack","single"],["Wind Guard","self"],["Gold Strike","single"],["Smash","melee"],["Assault Slash","dash"],["Windmill","aoe"]],"mp":[["Wire Pull","pull"],["Act 2: Threshold Cutter","line"],["Act 4: Rising Action","line"],["Act 6: Crisis","aoe"],["Act 7: Climactic Crash","aoe"],["Act 1: Inciting Incident","puppet"],["Act 9: Invigorating Encore","puppet"],["Colossus Marionette","summon"],["Control Marionette","puppet"],["Pierrot Marionette","summon"],["Puppet's Snare","control"]],"hs":[["Healing","single ally"],["Party Healing","party"],["First Aid","single ally"],["Mana Shield","self"],["Natural Shield","party"],["Fire Shield","party"],["Ice Shield","party"],["Lightning Shield","party"],["Battlefield Overture","party"],["Dance of Death","aoe"],["Dischord","single"],["Encore","self"],["Enduring Melody","party"],["Enthralling Performance","aoe"],["Fantastic Chorus","party"],["Harvest Song","party"],["Lullaby","aoe"],["March Song","party"],["Playing Instrument","party"],["Song","party"],["Vivace","party"],["Polyphonic Melody","party"],["Resonant Litany","party"]],"dd":[["Fireball","cast"],["Ice Spear","cast"],["Thunder","cast"],["Meteor Strike","circle"],["Blaze","single"],["Fire Shield","self"],["Firebolt","cast"],["Fusion Bolt","cast"],["Hail Storm","charged aoe"],["Ice Shield","self"],["Icebolt","cast"],["Inspiration","self"],["Lightning Bolt","cast"],["Lightning Rod","charged line"],["Lightning Shield","self"],["Mana Shield","self"],["Meditation","self"],["Natural Shield","self"],["Shockwave","aoe"],["Snap Cast","self"],["Spellwalk","self"]],"bb":[["Charging Strike","dash"],["Spinning Uppercut","single"],["Pummel","melee"],["Combo: Counter Punch","counter"],["Counter Punch","counter"],["Combo: Pummel","melee"],["Drop Kick","melee"],["Focused Fist","single"],["Respite","self"],["Somersault Kick","melee"],["Tumble","dash"],["Berserker's Fury","self"],["Fire Within","self"],["Earthshaker","aoe"]],"ag":[["Bullet Storm","aoe"],["Grapple Shot","single"],["Reload","self"],["Shooting Rush","dash"],["Way of the Gun","self"],["Bullet Slide","dash"],["Flash Launcher","single"]],"ev":[["Lance Charge","dash"],["Lance Counter","counter"],["Lance Impact","line"],["Lance Leap","dash"]],"fa":[["Water Cannon","projectile"],["Flame Burst","cone"],["Wind Blast","cone"],["Sand Burst","aoe"],["Hydra Transmutation","aoe"],["Barrier Spikes","aoe"],["Chain Cylinder","self"],["Elemental Wave","self"],["Frozen Blast","aoe"],["Golden Time","self"],["Heat Buster","single"],["Life Drain","single"],["Rain Casting","aoe"],["Shock","single"],["Summon Golem","summon"],["Chemical Carnival","aoe"]]};
function craftExpandedSkills(key){const meta=CRAFT_DEFS[key]||CRAFT_DEFS.as,src=CRAFT_ACTIVE_TALENT_SKILLS[key]||[],list=[...meta.skills],names=new Set(list.map(s=>s.name.toLowerCase()));for(const [name,shape] of src){if(names.has(name.toLowerCase()))continue;names.add(name.toLowerCase());const id='talent-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const bbBase={
  'talent-tumble':14,'talent-somersault-kick':16,'talent-drop-kick':20,
  'talent-focused-fist':14,'talent-charging-strike':12,'talent-spinning-uppercut':12,'talent-pummel':24
 };const confirmed=key==='bb'&&Object.prototype.hasOwnProperty.call(bbBase,id);list.push({id,name,cd:confirmed?bbBase[id]:0,lock:.6,shape,note:confirmed?'Fighter cooldown: shown after the S50 Erg reduction when enabled.':'Adjust this skill’s cooldown and action timing to suit your build.',timingUnknown:!confirmed})}return list}
const saintTargetRoster=[
 {id:'archer',label:'AS trainee',className:'ally-archer'},
 {id:'knight',label:'EK trainee',className:'ally-knight'},
 {id:'mage',label:'DD trainee',className:'ally-mage'},
 {id:'guardian',label:'SG trainee',className:'ally-guardian'},
 {id:'gunner',label:'AG trainee',className:'ally-gunner'},
 {id:'brawler',label:'BB trainee',className:'ally-brawler'},
 {id:'lancer',label:'EV trainee',className:'ally-lancer'},
 {id:'alch',label:'FA trainee',className:'ally-alch'},
 {id:'puppet',label:'MP trainee',className:'ally-puppet'}
];
function craftMeta(){return CRAFT_DEFS[state.arcana]||CRAFT_DEFS.as}
function craftProfile(key=state.arcana){if(!state.crafterProfiles[key])state.crafterProfiles[key]={slots:{},sequence:[],skillSettings:{},secondary:{}};return state.crafterProfiles[key]}
function craftSkills(){return craftExpandedSkills(state.arcana)}
function craftSkill(id){return craftSkills().find(s=>s.id===id)}
function craftField(skill,field){const profile=craftProfile();const value=profile.skillSettings?.[skill.id]?.[field];return value===undefined||value===null||value===''?(skill[field]??0):value}
function craftFieldNumber(skill,field){return Number(craftField(skill,field))||0}
function craftEvCooldown(skill){
 if(state.arcana!=='ev')return craftFieldNumber(skill,'cd');
 const g=craftProfile().gear||{};
 const reforge=Math.min(7,Math.max(0,Number(g.evLanceCooldownReforge??5)||0));
 const spirit=g.evMaxSpirit!==false?2.5:0;
 const lance=Math.max(0,craftFieldNumber(craftSkill('lancecharge')||{id:'lancecharge',cd:10},'cd')-spirit-reforge);
 if(skill.id==='lancecharge')return lance;
 if(skill.id==='dreadnought'){
  const base=craftFieldNumber(skill,'cd');
  // Dreadnought base skill cooldown is six seconds, with Lance Charge added.
  // Conservative 6s floor: the reference does not establish an in-game minimum.
  const raw=(base-10)+lance-(g.evLink9===false?0:2);
  return Math.max(6,raw);
 }
 return craftFieldNumber(skill,'cd');
}

function craftSecondary(skillId){const profile=craftProfile();const primary=craftOrbGains[skillId]?.primary;const configured=profile.secondary?.[skillId];return craftElements.includes(configured)&&configured!==primary?configured:craftSecondaryDefaults[skillId]}
function craftIcon(skill){const src=skill.icon||window.MIDIR_ROTATION_ICONS?.[skill.name]||window.MIDIR_ICONS?.skills?.[skill.id];return src?`<img src="${esc(src)}" alt="" loading="lazy">`:`<span class="craft-no-icon" aria-hidden="true">✦</span>`}
function craftOrbMarkup(){return craftElements.map(element=>`<div class="craft-orb" data-orb="${element}" aria-label="${craftOrbLabels[element]} orb, 0% of ${craftOrbMax}%"><span class="craft-orb-ball"><span class="craft-orb-liquid"></span></span><strong>${craftOrbLabels[element]}</strong><small class="craft-orb-count">0%</small></div>`).join('')}
function craftUpdateOrbs(){const o=craftSession?.orbs||{};for(const el of craftElements){const root=document.querySelector(`[data-orb="${el}"]`);if(!root)continue;const n=Math.max(0,Math.min(craftOrbMax,o[el]||0));root.classList.toggle('full',n===craftOrbMax);root.style.setProperty('--orb-progress',n/craftOrbMax*100+'%');const count=root.querySelector('.craft-orb-count');if(count)count.textContent=n+'%';root.setAttribute('aria-label',`${craftOrbLabels[el]} orb, ${n}% of ${craftOrbMax}%${n===craftOrbMax?', full':''}`)}}
function craftCelebrate(){const stage=$('craft-animation');if(!stage)return;stage.classList.remove('celebrate');void stage.offsetWidth;stage.classList.add('celebrate');setTimeout(()=>{if(stage.isConnected)stage.classList.remove('celebrate')},850)}
function craftSvgImage(href,x,y,w,h,cls='',extra=''){return `<image ${cls?`class="${cls}"`:''} href="${esc(href)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" ${extra}/>`}
const CRAFT_HERO_SPRITES={
 archer:'assets/crafter-sprites/archer.png',mage:'assets/crafter-sprites/mage.png',guns:'assets/crafter-sprites/guns.png',alch:'assets/crafter-sprites/alch.png',
 dual:'assets/crafter-sprites/dual.png',puppet:'assets/crafter-sprites/puppet.png',guardian:'assets/crafter-sprites/guardian.png',brawler:'assets/crafter-sprites/brawler.png',
 lance:'assets/crafter-sprites/lance.png',saint:'assets/crafter-sprites/saint.png'
};
const CRAFT_HERO_SPRITE_META={archer:{size:182,glow:'#64d4c4'},mage:{size:186,glow:'#9d83ff'},guns:{size:198,glow:'#ea8aa6'},alch:{size:188,glow:'#6fdde2'},dual:{size:184,glow:'#87aaff'},puppet:{size:186,glow:'#d286df'},guardian:{size:188,glow:'#bfd3e5'},brawler:{size:180,glow:'#f0a06b'},lance:{size:194,glow:'#9fb8ff'},saint:{size:184,glow:'#d8e9ff'}};
const CRAFT_TARGET_SPRITES={archer:'assets/crom/sprites/wraith.png',mage:'assets/crom/sprites/ronaun.png',guns:'assets/crom/sprites/cari.png',alch:'assets/crom/sprites/un-llygadog.png',dual:'assets/crom/sprites/gwallgof.png',puppet:'assets/crom/sprites/melci.png',guardian:'assets/crom/sprites/gwallgof.png',brawler:'assets/crom/sprites/wyneb.png',lance:'assets/crom/sprites/irusan.png'};
function craftBackdrop(scene){const accent={archer:'#63d2c0',mage:'#8f76ff',guns:'#d67c96',alch:'#67d2d5',dual:'#5b8ee4',puppet:'#c478d0',guardian:'#9db6d0',brawler:'#e78b57',lance:'#9db4ff'}[scene]||'#7f63ff';return `<defs><linearGradient id="craft-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#090914"/><stop offset="58%" stop-color="#141226"/><stop offset="100%" stop-color="#090b14"/></linearGradient><linearGradient id="craft-floor" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#100f22"/><stop offset="55%" stop-color="#201837"/><stop offset="100%" stop-color="#0f1020"/></linearGradient><radialGradient id="craft-violet" cx="50%" cy="36%" r="60%"><stop offset="0%" stop-color="${accent}" stop-opacity=".42"/><stop offset="70%" stop-color="${accent}" stop-opacity=".08"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient><filter id="craft-shadow"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000814" flood-opacity=".8"/></filter></defs><rect width="540" height="220" rx="16" fill="url(#craft-bg)"/><rect width="540" height="220" rx="16" fill="url(#craft-violet)" opacity=".85"/><g opacity=".72"><path d="M34 22L88 22L100 118L22 118Z" fill="#1b1831"/><path d="M452 22L506 22L518 118L440 118Z" fill="#1b1831"/><path d="M236 16L304 16L318 110L222 110Z" fill="#201a37"/><path d="M254 28Q270 10 286 28L296 88L244 88Z" fill="#341f55" opacity=".95"/><rect x="260" y="32" width="20" height="58" rx="10" fill="${accent}" opacity=".6"/></g><path d="M0 150Q270 120 540 150V220H0Z" fill="#080912" opacity=".92"/><path d="M0 156L270 128L540 156V220H0Z" fill="url(#craft-floor)"/><path d="M0 176Q135 166 270 176T540 176" stroke="rgba(138,102,210,.35)" stroke-width="2" fill="none"/><path d="M0 196Q135 186 270 196T540 196" stroke="rgba(138,102,210,.18)" stroke-width="1.5" fill="none"/>`}
function craftTargetSprite(kind,x,y,size,label){const href=CRAFT_TARGET_SPRITES[kind]||CRAFT_TARGET_SPRITES.archer;const rx=Math.round(size*.34),ry=Math.max(9,Math.round(size*.1));return `<g id="craft-target" class="craft-target-sprite" transform="translate(${x} ${y})" filter="url(#craft-shadow)"><ellipse cx="0" cy="38" rx="${rx}" ry="${ry}" fill="#050711" opacity=".85"/><circle cx="0" cy="-2" r="${Math.round(size*.4)}" fill="#a156ff" opacity=".18"/><circle cx="0" cy="-2" r="${Math.round(size*.27)}" fill="#c37bff" opacity=".12"/>${craftSvgImage(href,-size/2,-size/2,size,size,'craft-target-image')}${kind==='guardian'?`${craftSvgImage('assets/crafter-sprites/guardian-target-windup.png',-size/2,-size/2,size,size,'craft-sg-target-windup')}${craftSvgImage('assets/crafter-sprites/guardian-target-strike.png',-size/2,-size/2,size,size,'craft-sg-target-strike')}<g id="craft-sg-enemy-body"><path d="M 7 -15 Q 27 -44 31 -15 L 28 20 Q 11 29 -4 14 Z" fill="#4b4357" stroke="#c2a5e1" stroke-width="2" opacity=".93"/><circle cx="11" cy="-24" r="12" fill="#494050" stroke="#b9aed4" stroke-width="2"/><path d="M 5 -26 L 11 -21 L 17 -26" fill="none" stroke="#f59abd" stroke-width="2.5"/></g><g id="craft-sg-enemy-arm"><path d="M 20 -7 L 40 -2 L 51 12" fill="none" stroke="#796880" stroke-width="12" stroke-linecap="round"/><g id="craft-sg-weapon"><path d="M 48 12 L 65 -43 L 74 -47 L 75 -35 L 57 17 Z" fill="#a8b8cb" stroke="#eff5ff" stroke-width="2"/><path d="M 51 12 L 69 15" stroke="#392e49" stroke-width="6"/></g></g><path id="craft-sg-swing" d="M 52 -43 Q 108 -36 112 35" fill="none" stroke="#ffbf81" stroke-width="8" stroke-linecap="round" opacity="0"/>`:''}<text x="0" y="${Math.round(size*.6)}" text-anchor="middle" font-size="10" fill="#ccb7ef">${esc(label||'Crom target')}</text></g>`}
function craftCharacterFigure(kind,{x=120,y=122,label='Arcana trainee',small=false}={}){
 const href=CRAFT_HERO_SPRITES[kind]||CRAFT_HERO_SPRITES.archer;
 const meta=CRAFT_HERO_SPRITE_META[kind]||CRAFT_HERO_SPRITE_META.archer;
 const size=Math.round((meta.size||184)*(small?0.39:0.78));
 const left=Number((-size/2).toFixed(2)),top=Number((-(size*.88)).toFixed(2));
 const shadowY=Number((size*.12).toFixed(2)),shadowRx=Number((size*.18).toFixed(2)),shadowRy=Number((size*.055).toFixed(2));
 const glowR=Number((size*.24).toFixed(2)),glow=meta.glow||'#8db6ff';
 const frame=phase=>href.replace(/\.png$/,`-${phase}.png`);
 const imageClass=`craft-character-image${small?' ally-character-image':''}`;
 // Stage lighting and ground contact are siblings of the animated sprite, never its children.
 const marker=`<g class="craft-ground-marker" aria-hidden="true"><ellipse cx="0" cy="${shadowY}" rx="${shadowRx}" ry="${shadowRy}" fill="#050711" opacity=".86"/><circle cx="0" cy="${Number((shadowY-28).toFixed(2))}" r="${glowR}" fill="${glow}" opacity=".14"/></g>`;
 const sprites=`<g class="craft-character-sprite craft-character-${esc(kind)}">${craftSvgImage(href,left,top,size,size,`${imageClass} craft-pose-idle`)}${craftSvgImage(frame('windup'),left,top,size,size,`${imageClass} craft-pose-windup`)}${craftSvgImage(frame('strike'),left,top,size,size,`${imageClass} craft-pose-strike`)}</g>`;
 return `<g class="craft-character-wrap craft-character-wrap-${esc(kind)}" transform="translate(${x} ${y})" aria-label="${esc(label)}">${marker}${sprites}</g>`;
}
function craftProjectileMarkup(kind){if(kind==='archer')return `<g id="craft-projectile" opacity="0"><path d="M164 100L260 98" stroke="#9aece2" stroke-width="4" stroke-linecap="round"/><path d="M248 91L262 98L248 105" fill="none" stroke="#9aece2" stroke-width="4" stroke-linecap="round"/></g>`;if(kind==='mage')return `<g id="craft-projectile" opacity="0"><circle cx="192" cy="100" r="10" fill="#b896ff"/><path d="M192 100L266 100" stroke="#b896ff" stroke-width="6" stroke-linecap="round"/></g>`;if(kind==='guns')return `<g id="craft-projectile" opacity="0"><circle cx="214" cy="98" r="4" fill="#ffd6a2"/><path d="M214 98L290 98" stroke="#ffd6a2" stroke-width="4" stroke-linecap="round"/></g>`;if(kind==='alch')return `<g id="craft-projectile" opacity="0"><circle cx="204" cy="102" r="12" fill="#9ad4ff"/><circle cx="204" cy="102" r="20" fill="#9ad4ff" opacity=".18"/></g>`;if(kind==='dual')return `<g id="craft-projectile" opacity="0"><path d="M212 116Q278 60 334 88" fill="none" stroke="#edf3ff" stroke-width="7" stroke-linecap="round"/></g>`;if(kind==='puppet')return `<g id="craft-projectile" opacity="0"><path d="M168 86Q256 52 342 84" fill="none" stroke="#f6c7ef" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 6"/><path d="M168 118Q256 84 342 110" fill="none" stroke="#f6c7ef" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 6"/></g>`;if(kind==='guardian')return `<g id="craft-projectile" opacity="0"><path d="M210 106Q278 72 334 90" fill="none" stroke="#c9d6e7" stroke-width="10" stroke-linecap="round"/></g>`;if(kind==='brawler')return `<g id="craft-projectile" opacity="0"><path d="M218 102Q286 80 332 96" fill="none" stroke="#ffd38f" stroke-width="9" stroke-linecap="round"/></g>`;if(kind==='lance')return `<g id="craft-projectile" opacity="0"><path d="M198 104L404 104" stroke="#dce7f0" stroke-width="5" stroke-linecap="round"/></g>`;return ''}
function craftSceneSvg(kind){const meta={archer:{hero:'archer',target:'archer',heroX:120,heroY:159,targetX:428,targetY:100,targetSize:96,label:'Shadow wraith'},mage:{hero:'mage',target:'mage',heroX:120,heroY:159,targetX:428,targetY:100,targetSize:96,label:'Crom invader'},guns:{hero:'guns',target:'guns',heroX:132,heroY:159,targetX:428,targetY:100,targetSize:96,label:'Crom invader'},alch:{hero:'alch',target:'alch',heroX:124,heroY:159,targetX:426,targetY:100,targetSize:96,label:'Crom invader'},dual:{hero:'dual',target:'dual',heroX:146,heroY:159,targetX:324,targetY:100,targetSize:100,label:'Crom brute'},puppet:{hero:'puppet',target:'puppet',heroX:126,heroY:159,targetX:416,targetY:98,targetSize:96,label:'Masked disciple'},guardian:{hero:'guardian',target:'guardian',heroX:144,heroY:159,targetX:324,targetY:100,targetSize:100,label:'Crom brute'},brawler:{hero:'brawler',target:'dual',heroX:144,heroY:159,targetX:324,targetY:100,targetSize:100,label:'Crom brute'},lance:{hero:'lance',target:'guardian',heroX:136,heroY:159,targetX:422,targetY:98,targetSize:96,label:'Crom invader'}}[kind]||{hero:'archer',target:'archer',heroX:120,heroY:159,targetX:428,targetY:100,targetSize:96,label:'Crom target'};return `<svg viewBox="0 0 540 220" role="img" aria-label="Stylized ${esc(kind)} rotation crafter scene">${craftBackdrop(kind)}${craftCharacterFigure(meta.hero,{x:meta.heroX,y:meta.heroY,label:meta.hero+' trainee'})}${craftProjectileMarkup(kind)}${craftTargetSprite(meta.target,meta.targetX,meta.targetY,meta.targetSize,meta.label)}</svg>`}
function craftSaintAllyFigure(t){const map={'ally-archer':'archer','ally-knight':'dual','ally-mage':'mage','ally-guardian':'guardian','ally-gunner':'guns','ally-brawler':'brawler','ally-lancer':'lance','ally-alch':'alch','ally-puppet':'puppet','ally-saint':'saint'};const kind=map[t.className]||'archer';return `<svg class="ally-figure-svg" viewBox="0 0 180 205" role="img" aria-label="${esc(t.label)}"><defs><filter id="ally-shadow"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000915" flood-opacity=".8"/></filter></defs>${craftCharacterFigure(kind,{x:90,y:156,label:t.label,small:false}).replace('filter="url(#craft-shadow)"','filter="url(#ally-shadow)"')}</svg>`}
function craftSaintScene(){const targets=(craftSession?.saintTargets||[]);return `<div class="craft-healing-stage" id="craft-animation"><div class="craft-saint-caster">${craftSaintAllyFigure({label:'Harmonic Saint',className:'ally-saint'})}<small>Harmonic Saint</small></div><div class="craft-heal-targets">${targets.length?targets.map((t,i)=>`<div class="craft-ally-card ${esc(t.className)}" data-heal-target="${i}">${craftSaintAllyFigure(t)}<strong>${esc(t.label)}</strong><div class="ally-health"><span style="width:${t.hp}%"></span></div><div class="ally-plus">+</div></div>`).join(''):'<p class="hint">Press Begin to generate 1–3 random party targets.</p>'}</div></div>`}
function craftScene(){if(state.arcana==='hs')return craftSaintScene();return `<div class="craft-animation" id="craft-animation" data-scene="${esc(craftMeta().scene)}">${craftSceneSvg(craftMeta().scene)}<div id="craft-fireworks-left" class="craft-fireworks left" aria-hidden="true"></div><div id="craft-fireworks-right" class="craft-fireworks right" aria-hidden="true"></div></div>`}
function craftSlot(key){const skill=craftSkill(craftProfile().slots[key]);return `<button type="button" class="craft-slot ${skill?'assigned':''}" data-craft-key="${esc(key)}" aria-label="${esc(craftKeyLabel(key))}: ${skill?esc(skill.name):'Empty slot'}" title="${skill?esc(skill.name):'Drop a skill here'}"><small>${esc(craftKeyLabel(key))}</small>${skill?craftIcon(skill):'<span class="craft-empty">+</span>'}<span class="craft-cool" data-craft-cool="${esc(key)}"></span></button>`}
function craftSettingsTable(){return `<div class="scroll"><table class="craft-settings-table"><tr><th>Skill</th><th>Cooldown</th><th>Delay</th><th>Charge ms</th><th>Shape</th></tr>${craftSkills().map(skill=>`<tr><td>${craftIcon(skill)}<span class="craft-setting-name">${esc(skill.name)}</span></td><td><input type="number" min="0" step="0.1" data-craft-setting="${skill.id}" data-field="cd" value="${esc(craftField(skill,'cd'))}"></td><td><input type="number" min="0" step="0.1" data-craft-setting="${skill.id}" data-field="lock" value="${esc(craftField(skill,'lock'))}"></td><td>${skill.charge!==undefined?`<input type="number" min="0" step="50" data-craft-setting="${skill.id}" data-field="charge" value="${esc(craftField(skill,'charge'))}">`:'—'}</td><td><small>${esc(skill.shape||'')}</small></td></tr>`).join('')}</table></div>`}
function craftGearControls(){if(!['mp','bb','ek','sg','ag','ev'].includes(state.arcana))return '';const p=craftProfile(),g=p.gear||{};const check=(id,label)=>`<label><input type="checkbox" data-craft-gear="${id}" ${g[id]?'checked':''}> ${label}</label>`;const num=(id,label,value,min,max,step=1)=>`<label>${label} <input type="number" min="${min}" max="${max}" step="${step}" data-craft-number="${id}" value="${g[id]??value}"></label>`;let rows='';if(state.arcana==='mp')rows=check('ergS50','S50 Control Bars · −50% Marionette Show cooldown')+check('puppetSet','Puppetry set · −50% Puppet Skill cooldown')+check('mpLinkX','Link X · Cutting Chorus cooldown −2 seconds')+'<p class="hint">Puppet-only reductions do not shorten Arcana skills. Server-imposed minimums still apply to resummoning and repeated targets.</p>';if(state.arcana==='bb')rows=check('bbLink5','Arcana Link 5+ · Ignite crits reduce Ignite and Combo cooldowns')+check('knuckleErgS50','S50 Erg · Combo cooldown −50%')+check('critReset','Equipment · 50% cooldown reset on a qualifying critical hit')+num('critChance','Critical hit chance (%)',30,0,100)+num('critHits','Hit events per action',1,1,24)+'<p class="hint">Each hit event is evaluated separately. Pummel and Somersault Kick always register 3 separate hits for critical-reset checks; other skills use the configurable hit count. Any Ignite or Combo critical hit refreshes Tumble. At Link 5+, each critical Ignite hit also reduces all Ignite and Combo cooldowns by 20% of their full duration; this is separate from equipment resets.</p>';if(state.arcana==='ek')rows=`<label>Weapon configuration <select data-craft-option="ekWeapon"><option value="twohand" ${g.ekWeapon==='twohand'?'selected':''}>Two-handed sword</option><option value="shield" ${g.ekWeapon==='shield'?'selected':''}>One-handed + shield</option><option value="dual" ${g.ekWeapon==='dual'?'selected':''}>Dual-wield one-handed swords</option></select></label>`+check('ekSpirit','Two-handed sword spirit · Rage Impact reset possibility')+num('ekSpiritChance','Spirit reset chance (%) — configure for your build',0,0,100)+check('ekHitConfirmed','Bash hits connect (uncheck to train invulnerability whiffs)');if(state.arcana==='sg')rows=check('sgOathStart','Start training with Virtuous Oath active')+num('sgOathVirtue','Virtue gained per second from Oath',0.5,0,100,.1)+num('sgRelic','Murias Relic Virtue-generation modifier (percentage)',0,0,100,1)+'<p class="hint">Watch the dummy raise its weapon, then Parry during the highlighted reaction window. A successful parry grants 7 Virtue and resets Rend Armor.</p>';if(state.arcana==='ev'){
 const reforge=Math.min(7,Math.max(0,Number(g.evLanceCooldownReforge??5)||0));
 const lance=craftEvCooldown(craftSkill('lancecharge'));
 const dread=craftEvCooldown(craftSkill('dreadnought'));
 rows=`<label>Lance Charge cooldown reforge <select data-craft-number="evLanceCooldownReforge"><option value="0" ${reforge===0?'selected':''}>None</option>${[1,2,3,4,5,6,7].map(i=>`<option value="${i}" ${reforge===i?'selected':''}>${i}/5${i>5?' · Limit Break':''}</option>`).join('')}</select></label>`+
 `<label><input type="checkbox" data-craft-gear="evMaxSpirit" ${g.evMaxSpirit!==false?'checked':''}> Maximum Lance Spirit · Amplitude</label>`+
 `<label><input type="checkbox" data-craft-gear="evLink9" ${g.evLink9!==false?'checked':''}> Arcana Link 9+ · Dreadnought cooldown benefit</label>`+
 `<p class="hint">With these settings: Lance Charge <strong>${lance.toFixed(1)}s</strong>; Dreadnought Burst <strong>${dread.toFixed(1)}s</strong>. Dreadnought uses a conservative 6s minimum; a game-imposed minimum has not been verified. Spirit and Link bonuses start enabled. 5/5 is the starting reforge; 6/5 and 7/5 are rare limit breaks. No additional Echostone or damage reforge is presumed.</p>`;
}
if(state.arcana==='ag')rows=check('agSpirit','Dual Gun spirit · instantaneous bullet reload (Transmutation Energy still required)')+'<p class="hint">Gunner’s Crest grants +50 energy per Dual Gun skill for 240 seconds. Tracer Pod and Detonation Field increase Fatal Scope aim speed by 100% against affected targets (not additive). The crafter treats the active setup as applying to its practice target.</p>';return `<details class="craft-secondary-config"><summary>Equipment and combat configuration · ${esc(craftMeta().name)}</summary><p class="hint">Settings persist for this Arcana.</p>${rows}</details>`}
function craftSecondaryControls(){if(state.arcana!=='as')return '';return `<details class="craft-secondary-config"><summary>Secondary orb elements</summary><p class="hint">Choose the secondary element generated by each AS orb-building skill. Values are capped at 100%.</p><div class="craft-secondary-grid">${Object.entries(craftOrbGains).map(([id,g])=>`<label>${esc(craftSkill(id)?.name||id)} <small>${craftOrbLabels[g.primary]} +${g.main}% · second +${g.secondary}%</small><select data-craft-secondary="${id}">${craftElements.filter(e=>e!==g.primary).map(e=>`<option value="${e}" ${craftSecondary(id)===e?'selected':''}>${craftOrbLabels[e]}</option>`).join('')}</select></label>`).join('')}</div></details>`}
function craftSequenceEditor(){const profile=craftProfile();return `<details class="craft-builder"><summary>Edit Skills & Presets ${profile.sequence.length?'· '+profile.sequence.length+' steps':''}</summary><div class="craft-builder-body"><p class="hint">Choose assigned hotbar keys in any order. Leave this empty for free practice. Cooldowns, delays and charged hold time can all be customized below.</p><div class="craft-sequence">${profile.sequence.map((key,i)=>`<button type="button" data-craft-remove="${i}" title="Remove step">${esc(craftKeyLabel(key))} <span>×</span></button>`).join('')||'<span class="hint">No planned rotation</span>'}</div><div class="craft-seq-actions"><button type="button" data-craft-clear="1">Clear rotation</button><button type="button" data-craft-reset="1">Reset custom skill values</button></div><div class="craft-key-choices">${craftKeys.filter(k=>craftSkill(profile.slots[k])).map(k=>`<button type="button" data-craft-add="${esc(k)}">${esc(craftKeyLabel(k))} · ${esc(craftSkill(profile.slots[k]).name)}</button>`).join('')||'<span class="hint">Assign skills to your bar to build a rotation.</span>'}</div><h3>Skill settings</h3><p class="hint">Set the cooldowns and action delays to match your build before practicing.</p>${craftSettingsTable()}${craftSecondaryControls()}${craftGearControls()}</div></details>`}
function craftDrawerContent(){return `<aside class="craft-drawer ${craftDrawer?'open':''}" id="craft-drawer" ${craftDrawer?'':'hidden'}><div class="craft-drawer-head"><strong>Skills</strong><button id="craft-drawer-close" aria-label="Close skill drawer">×</button></div><p class="hint">Drag or tap a skill to assign it to a slot. On mobile, hold and drag a skill onto a hotkey; tap a hotkey to cast during practice.</p><div class="craft-drawer-list">${craftSkills().map(skill=>`<div class="craft-skill-pick ${craftSelected===skill.id?'selected':''}" draggable="true" data-craft-skill="${skill.id}" tabindex="0" role="button" aria-label="Choose ${esc(skill.name)}">${craftIcon(skill)}<div><strong>${esc(skill.name)}</strong><small>${skill.timingUnknown&&!craftProfile().skillSettings?.[skill.id]?.hasOwnProperty('cd')?'Set cooldown':(state.arcana==='ev'?craftEvCooldown(skill):craftFieldNumber(skill,'cd')).toFixed(1)+'s cooldown'} · ${esc(skill.shape||'')} · ${craftFieldNumber(skill,'lock')}s delay</small><span class="hint">${esc(skill.note||'')}</span></div></div>`).join('')}</div></aside>`}
// BB stage-chain inputs deliberately use 1–3: browsers reserve F1 and other function keys.
const BB_CHAIN={1:['chargingstrike','focusfist','flurry'],2:['uppercut','talent-somersault-kick','cyclone'],3:['pummel','talent-drop-kick','hammer']};
function bbChainSkill(stage,index){return craftSkill((BB_CHAIN[stage]||[])[index])}
function bbChainStage(id){for(const [stage,ids] of Object.entries(BB_CHAIN))if(ids.includes(id))return Number(stage);return 0}
function bbChainCooldown(id){const skill=craftSkill(id);if(!skill||!craftSession)return 0;return Math.max(0,((craftSession.ready[id]||0)-performance.now())/1000)}
function bbChainMarkup(){if(state.arcana!=='bb')return '';const stage=craftSession?.bbComboStage||0;return `<section class="bb-combo-box" id="bb-combo-box" aria-live="polite"><strong>${stage?'Combo · Stage '+stage+' complete — choose Stage '+(stage+1):'Combo shortcuts'}</strong><p class="hint">${stage?'The first three hotbar bindings temporarily select combo skills. Cooling skills stay visible, but cannot be used until ready.':'Use any Stage 1 attack to open Stage 2. Other hotbar slots remain available for normal assignments.'}</p><div class="bb-combo-options">${(stage?BB_CHAIN[stage+1]:BB_CHAIN[1]).map((id,i)=>{const sk=craftSkill(id),cool=stage?bbChainCooldown(id):0;return `<button type="button" data-bb-combo="${i}" data-bb-skill="${esc(id)}" class="${cool>0?'bb-on-cooldown':''}" ${!craftSession||!stage||cool>0?'disabled':''} aria-label="${stage?'Use':'Preview'} ${esc(sk?.name||id)}${cool>0?', cooldown '+cool.toFixed(1)+' seconds':''}"><kbd>${esc(craftKeyLabel(String(i+1)))}</kbd>${sk?craftIcon(sk):''}<span>${esc(sk?.name||id)}</span><small class="bb-cooldown-time" ${cool>0?'':'hidden'}>${cool>0?cool.toFixed(1)+'s':''}</small></button>`}).join('')}</div></section>`}
function bbChainUpdate(){const el=$('bb-combo-box');if(el)el.outerHTML=bbChainMarkup()}
function bbChainCooldownTick(){if(state.arcana!=='bb'||!craftSession)return;const root=$('bb-combo-box');if(!root)return;for(const btn of root.querySelectorAll('[data-bb-skill]')){const left=craftSession.bbComboStage?bbChainCooldown(btn.dataset.bbSkill):0;const cooling=left>0;btn.classList.toggle('bb-on-cooldown',cooling);btn.disabled=!craftSession.bbComboStage||cooling;const timer=btn.querySelector('.bb-cooldown-time');if(timer){timer.hidden=!cooling;timer.textContent=cooling?left.toFixed(1)+'s':''}const sk=craftSkill(btn.dataset.bbSkill);btn.setAttribute('aria-label',`${craftSession.bbComboStage?'Use':'Preview'} ${sk?.name||btn.dataset.bbSkill}${cooling?', cooldown '+left.toFixed(1)+' seconds':''}`)}}
function bbPummelKeyLabel(){return craftSession?.bbPummel?.key||'1'}
function bbPummelMarkup(){const p=craftSession?.bbPummel;if(!p)return '';return `<div class="bb-pummel-panel" id="bb-pummel-panel" aria-live="polite"><strong>Pummel — Rapid Press!</strong><p>Press <kbd>${esc(craftKeyLabel(p.key))}</kbd> or tap this button 10 times before the five-second animation finishes. <span id="bb-pummel-count">0 / 10</span></p><button type="button" id="bb-pummel-tap">Tap</button><div class="bb-pummel-track"><div id="bb-pummel-fill" style="width:0%"></div></div><small id="bb-pummel-time">5.0s remaining</small></div>`}
function bbPummelInput(key){const p=craftSession?.bbPummel;if(!p||key.toLowerCase()!==p.key.toLowerCase())return false;if(performance.now()>p.end)return true;p.count=Math.min(10,p.count+1);const label=$('bb-pummel-count');if(label)label.textContent=p.count+' / 10';const fill=$('bb-pummel-fill');if(fill)fill.style.width=p.count*10+'%';if(p.count===10)craftMessage('Pummel · 10/10 rapid inputs!');return true}
function bbPummelBegin(key){if(!craftSession)return;const now=performance.now();craftSession.bbPummel={key:key||'1',count:0,end:now+5000};const stage=$('bb-combo-box');if(stage)stage.insertAdjacentHTML('afterend',bbPummelMarkup());$('bb-pummel-tap')?.addEventListener('click',()=>bbPummelInput(bbPummelKeyLabel()));craftMessage('Pummel! Tap '+craftKeyLabel(key||'1')+' ten times quickly.');}
function bbPummelTick(){const p=craftSession?.bbPummel;if(!p)return;const remaining=Math.max(0,(p.end-performance.now())/1000);const el=$('bb-pummel-time');if(el)el.textContent=remaining.toFixed(1)+'s remaining';if(remaining<=0){const total=p.count;craftSession.bbPummel=null;$('bb-pummel-panel')?.remove();craftMessage('Pummel complete · '+total+'/10 rapid inputs.')}}
function bbChainInput(index){if(state.arcana!=='bb'||!craftSession||!craftSession.bbComboStage)return;const session=craftSession,stage=session.bbComboStage+1,skill=bbChainSkill(stage,index);if(!skill)return;if(bbChainCooldown(skill.id)>0){craftMessage(skill.name+' is cooling down.');return;}const actions=session.actions.length;craftFire(skill);if(craftSession!==session||session.actions.length===actions)return;session.bbComboStage=stage===3?0:stage;bbChainUpdate();if(skill.id==='pummel')bbPummelBegin(String(index+1))}
function craftNextMarkup(){const seq=craftSession?.sequence||craftProfile().sequence;const idx=craftSession?.index||0;if(seq.length){const key=seq[idx%seq.length],skill=craftSkill(craftProfile().slots[key]);return `<div class="craft-next-card">${skill?craftIcon(skill):''}<div><strong>${esc(skill?.name||key)}</strong><small>Next expected key: ${esc(craftKeyLabel(key))}</small></div></div>`}return 'Free practice · no required rotation'}
function craftView(){const meta=craftMeta();const profile=craftProfile();return `<h2>${esc(meta.name)} · Rotation Crafter</h2><div class="craft-layout"><section class="craft-primary">${craftSequenceEditor()}<div class="craft-bar-head"><strong>Skill Bar</strong><button type="button" id="craft-key-bindings">Customize key bindings</button><button id="craft-drawer-toggle" aria-expanded="${craftDrawer}" aria-controls="craft-drawer">${craftDrawer?'Close skills':'Skills ☷'}</button></div><div class="craft-hotbar"><div class="craft-hotbar-row">${craftKeys.slice(12).map(craftSlot).join('')}</div><div class="craft-hotbar-row">${craftKeys.slice(0,12).map(craftSlot).join('')}</div></div><p id="craft-assignment-help" class="hint">Drag or tap a skill, then choose a slot. During practice, tap or hold an assigned hotkey to cast. Right-click or long-press a slot to clear it.</p>${craftDamagePanel()}<div class="craft-stage">${['as','fa'].includes(state.arcana)?`<div class="craft-orbs" id="craft-orbs" aria-label="Alchemy orbs">${craftOrbMarkup()}</div>${state.arcana==='fa'?'<p class="hint craft-fa-orb-note">Practice-only orb estimates. Elemental attacks build their matching orb; Serpentcall spends all four.</p>':''}`:''}<div id="craft-next" class="craft-next">${craftNextMarkup()}</div>${state.arcana==='ag'?'<div class="ag-energy-panel"><strong>Transmutation Energy</strong><div class="ag-energy-bullets" id="craft-ag-energy" aria-live="polite"></div><small id="craft-ag-status">Each bullet holds 100 energy. Gold means ready to spend. Hold Fatal Scope to aim; press its key again for additional re-aim shots.</small></div>':''}${state.arcana==='ek'?'<div id="craft-bash-count">Bash stacks: 0/5</div>':''}${state.arcana==='sg'?'<div id="craft-sg-warning" class="craft-sg-warning" aria-live="polite">Watch the dummy; use your assigned Rend Armor hotkey during the parry window.</div><div id="craft-virtue" aria-live="polite">Virtue: 0 / 100</div><div id="craft-pledge">Pledge inactive</div>':''}${state.arcana==='bb'?bbChainMarkup():''}${craftScene()}<div id="craft-charge-meter" class="craft-charge-meter" hidden><div id="craft-charge-fill"></div><span id="craft-charge-label">Charging…</span></div><p class="hint" id="craft-feedback" aria-live="polite">Assign your skills, then Begin. Hold Bullet Barrage for up to 3 seconds to gain energy; release after at least 0.5s. Focused Fist also supports charging; Pummel needs ten rapid presses.</p></div><div class="craft-bottom"><button class="primary" id="craft-begin" ${craftSession?'hidden':''}>Begin</button><button id="craft-finish" ${craftSession?'':'hidden'}>Finish</button><span class="hint" id="craft-timer"></span></div></section>${craftDrawerContent()}</div>`}
function craftMessage(msg){const node=$('craft-feedback');if(node)node.textContent=msg}
function craftRandomSaintTargets(){const count=1+Math.floor(Math.random()*3),pool=[...saintTargetRoster].sort(()=>Math.random()-.5).slice(0,count);return pool.map(p=>({...p,hp:60+Math.floor(Math.random()*31),drainRate:1.15+Math.random()*1.1}))}
// Cosmetic support pressure only: allies never die or disappear when their HP reaches zero.
function craftSaintHealthTick(now){const s=craftSession;if(state.arcana!=='hs'||!s||!s.saintTargets?.length)return;const last=s.saintHealthTick??now;const dt=Math.min(.3,Math.max(0,(now-last)/1000));s.saintHealthTick=now;if(!dt)return;for(const [i,t] of s.saintTargets.entries()){t.hp=Math.max(0,t.hp-(t.drainRate||1.6)*dt);const bar=document.querySelector(`[data-heal-target="${i}"] .ally-health span`);if(bar){bar.style.width=t.hp.toFixed(2)+'%';bar.parentElement?.setAttribute('aria-label',`${t.label}: ${Math.round(t.hp)}% HP`);bar.parentElement?.classList.toggle('ally-health-low',t.hp<26);}}}
function craftUpdateSaintDom(){if(state.arcana!=='hs'||!craftSession)return;const wrap=$('craft-animation');if(!wrap)return;wrap.outerHTML=craftSaintScene()}
function craftSgDelay(){return 3000+Math.random()*7000}
function craftSgEnemyVisual(phase){const stage=$('craft-animation');if(stage&&stage.dataset.scene==='guardian')stage.dataset.sgAttack=phase;const warning=$('craft-sg-warning');if(warning){warning.textContent=phase==='windup'?'Guardian winding up — watch the weapon!':phase==='window'?'PARRY WINDOW — press your Rend Armor hotkey!':phase==='strike'?'The dummy swings!':phase==='blocked'?'Perfect parry! +7 Virtue · Rend Armor ready':phase==='miss'?'Missed. No damage or penalty.':'Watch the dummy for its next attack.';warning.dataset.phase=phase}}
function craftSgEnemyUpdate(now){const attack=craftSession?.sgEnemy;if(!attack||state.page!=='rotation'||rotationView!=='craft')return;
 if(attack.phase==='idle'&&now>=attack.next){attack.phase='windup';attack.started=now;attack.parried=false;craftSgEnemyVisual('windup')}
 if(attack.phase==='windup'&&now-attack.started>=850){attack.phase='window';craftSgEnemyVisual('window')}
 if(attack.phase==='window'&&now-attack.started>=1700){attack.phase='strike';attack.struck=now;craftSgEnemyVisual('strike')}
 if(attack.phase==='strike'&&now-attack.struck>=400){attack.phase='miss';attack.finished=now;craftSgEnemyVisual('miss')}
 if((attack.phase==='miss'||attack.phase==='blocked')&&now-attack.finished>=650){attack.phase='idle';attack.next=now+craftSgDelay();craftSgEnemyVisual('idle')}
}
function craftSgParry(now=performance.now()){craftSgEnemyUpdate(now);const session=craftSession,attack=session?.sgEnemy;if(state.arcana!=='sg'||!attack||attack.phase!=='window'||now-attack.started<850||now-attack.started>=1700)return false;session.virtue=Math.min(100,(session.virtue||0)+7);session.ready.rend=0;attack.parried=true;attack.phase='blocked';attack.finished=now;craftSgEnemyVisual('blocked');return true;}
function craftStateTick(now){const s=craftSession;if(!s)return;
 if(state.arcana==='ek'&&s.bashStacks>0&&Number.isFinite(s.bashExpires)){
  while(s.bashStacks>0&&now>=s.bashExpires){s.bashStacks--;s.bashExpires+=20000;}
 }
 if(state.arcana==='sg'){
  if(s.pledgeUntil>0&&now>=s.pledgeUntil)s.pledgeUntil=0;
  const stage=$('craft-animation');if(stage&&stage.dataset.scene==='guardian')stage.classList.toggle('sg-pledge-active',s.pledgeUntil>now);
  const indicator=$('craft-pledge');if(indicator)indicator.textContent=s.pledgeUntil>now?'Pledge active · '+((s.pledgeUntil-now)/1000).toFixed(1)+'s':'Pledge inactive';
 }
 const bash=$('craft-bash-count');if(bash)bash.textContent='Bash stacks: '+(s.bashStacks||0)+'/5'+(s.bashStacks?' · next decay '+(Math.max(0,s.bashExpires-now)/1000).toFixed(1)+'s':'');
}
const craftLiveMarkup=new WeakMap();function craftSetLiveMarkup(node,html){if(node&&craftLiveMarkup.get(node)!==html){node.innerHTML=html;craftLiveMarkup.set(node,html)}}
function craftUpdate(){const bindings=$('craft-key-bindings');if(bindings&&bindings.disabled!==!!craftSession)bindings.disabled=!!craftSession;const frameNow=performance.now();craftStateTick(frameNow);craftSaintHealthTick(frameNow);if(craftSession&&state.arcana==='sg'){craftSgEnemyUpdate(performance.now());craftSgEnemyVisual(craftSession.sgEnemy.phase);const now=performance.now(),g=craftProfile().gear||{},dt=Math.max(0,now-(craftSession.lastVirtueTick||now))/1000;craftSession.lastVirtueTick=now;if(craftSession.oathActive)craftSession.virtue=Math.min(100,craftSession.virtue+dt*Math.max(0,Number(g.sgOathVirtue??0.5))*(1+Math.max(0,Number(g.sgRelic)||0)/100));if(craftSession.pledgeUntil>now)craftSession.virtue=Math.min(100,craftSession.virtue+dt/1.5);const readout=$('craft-virtue');if(readout)readout.textContent='Virtue: '+craftSession.virtue.toFixed(1)+' / 100 · Oath '+(craftSession.oathActive?'active':'inactive')}if(state.page!=='rotation'||rotationView!=='craft')return;if(['as','fa'].includes(state.arcana))craftUpdateOrbs();const beginControl=$('craft-begin'),finishControl=$('craft-finish');if(beginControl)beginControl.hidden=!!craftSession;if(finishControl)finishControl.hidden=!craftSession;if(state.arcana==='ag')craftAgEnergyPaint();if(state.arcana==='bb'){bbChainCooldownTick();bbPummelTick();}const profile=craftProfile();for(const k of craftKeys){const el=document.querySelector(`[data-craft-cool="${CSS.escape(k)}"]`);if(!el)continue;const sk=craftSkill(profile.slots[k]);const left=sk&&craftSession?Math.max(0,(craftSession.ready[sk.id]||0)-performance.now())/1000:0;el.textContent=left?left.toFixed(1)+'s':'';el.closest('.craft-slot')?.classList.toggle('cooling',left>0)}const next=$('craft-next');if(next)craftSetLiveMarkup(next,craftNextMarkup());craftDamageUpdate();if(craftSession){const timer=$('craft-timer');if(timer)timer.textContent=''}}
function craftBegin(){if(craftSession)craftEnd();const profile=craftProfile();craftSession={start:performance.now(),ready:{},busyUntil:0,orbs:{fire:0,water:0,wind:0,earth:0},triBusy:false,triTimers:[],actions:[],damageReference:craftDamageReference(),sequence:profile.sequence.filter(k=>craftSkill(profile.slots[k])),index:0,hand:'left',saintTargets:state.arcana==='hs'?craftRandomSaintTargets():[],saintHealthTick:performance.now(),virtue:0,pledgeUntil:0,zealousStage:1,bashStacks:0,bashExpires:0,oathActive:state.arcana==='sg'&&!!profile.gear?.sgOathStart,lastVirtueTick:performance.now(),transmutation:0,agMarks:0,agCrestUntil:0,agTracerUntil:0,agFieldUntil:0,agFatalReaim:false,agFatalKey:null,bbComboStage:0,bbPummel:null,sgEnemy:state.arcana==='sg'?{phase:'idle',next:performance.now()+craftSgDelay(),parried:false}:null};$('craft-begin').hidden=true;$('craft-finish').hidden=false;if(state.arcana==='hs')craftUpdateSaintDom();craftMessage('Ready. Use your assigned keys.');craftSession.clock=setInterval(craftUpdate,85);bbChainUpdate();craftUpdate()}
function craftEnd(){if(!craftSession)return;const s=craftSession;clearInterval(s.clock);(s.triTimers||[]).forEach(clearTimeout);craftSession=null;craftCharge=null;craftSgEnemyVisual('idle');if(s.actions.length){const practice=state.sandboxPractice||={};const stat=practice[state.arcana]||={sessions:0,actions:0,activeSeconds:0};stat.sessions=(Number(stat.sessions)||0)+1;stat.actions=(Number(stat.actions)||0)+s.actions.length;const times=s.actions.map(a=>Number(a.time)).filter(Number.isFinite).sort((a,b)=>a-b);stat.activeSeconds=(Number(stat.activeSeconds)||0)+times.slice(1).reduce((n,t,i)=>n+(t-times[i]<=15?Math.max(0,t-times[i]):0),0);}if(s.actions.length)state.drillHistory.push({type:'craft-'+state.arcana,date:Date.now(),actions:s.actions.length,seconds:Math.max(1,(performance.now()-s.start)/1000),sequence:s.sequence.join(' ')});save();if($('craft-begin'))$('craft-begin').hidden=false;if($('craft-finish'))$('craft-finish').hidden=true;$('craft-charge-meter')?.setAttribute('hidden','');craftDamageCompleted(s);craftMessage('Finished · '+s.actions.length+' accepted skill actions.');if(state.arcana==='hs')craftUpdateSaintDom();craftUpdate()}
function craftProjectileHue(skill){if(state.arcana==='fa'){const cycle=['dust','fire','wind','water'];const idx=((craftSession?.actions?.length||0)-1)%cycle.length;return cycle[idx]}return ''}
function craftAnimateAction(skill,{celebrate=false}={}){const stage=$('craft-animation');if(!stage)return;const hand=craftSession?craftSession.hand=(craftSession.hand==='left'?'right':'left'):'right';stage.dataset.hand=hand;stage.dataset.effect=craftProjectileHue(skill);stage.classList.remove('acting','projectile','melee','left','right');void stage.offsetWidth;const scene=craftMeta().scene;const projectileScenes=new Set(['archer','mage','guns','alch']);const type=scene==='puppet'?'strings':scene==='guardian'?'block':scene==='brawler'?'punch':scene==='lance'?'thrust':scene==='dual'?'slash':scene==='guns'?'firearms':scene==='alch'?'alchemy':scene==='mage'?'cast':'bow';stage.dataset.attackStyle=type;stage.classList.add('acting',projectileScenes.has(scene)?'projectile':'melee',hand);if(celebrate)craftCelebrate();setTimeout(()=>{if(stage.isConnected)stage.classList.remove('acting','projectile','melee','left','right')},430)}
function craftApplySaintHeal(skill){if(state.arcana!=='hs'||!craftSession)return;const party=craftSession.saintTargets;const multi=['partyheal','blessing','echoes','hymn','pall','pulse','voice'].includes(skill.id);const targets=multi?party.map((_,i)=>i):party.length?[Math.floor(Math.random()*party.length)]:[];for(const i of targets){const t=party[i];if(!t)continue;t.hp=Math.min(100,t.hp+(skill.id==='heal'||skill.id==='hand'?26:18));const card=document.querySelector(`[data-heal-target="${i}"]`);if(card){card.classList.remove('heal-pop');void card.offsetWidth;card.classList.add('heal-pop');const bar=card.querySelector('.ally-health span');if(bar)bar.style.width=t.hp+'%';}}setTimeout(()=>document.querySelectorAll('.craft-ally-card.heal-pop').forEach(el=>el.classList.remove('heal-pop')),650)}
function craftUseRotationProgress(skillId){if(!craftSession?.sequence.length)return;const profile=craftProfile();const actual=craftKeys.find(k=>profile.slots[k]===skillId);const expected=craftSession.sequence[craftSession.index%craftSession.sequence.length];if(actual===expected)craftSession.index++}
function craftIsFighterSkill(skill){return /^(talent-(focused-fist|charging-strike|spinning-uppercut|pummel|drop-kick|somersault-kick|tumble)|combo|charging|uppercut|pummel|focusfist|dropkick|somersault|tumble|respite|counterpunch|talent-counter-punch|dashpunch)/i.test(skill.id)&&!/(ignite|piercing|radiant|earthshaker)/i.test(skill.id)}
function craftIsBbIgniteOrCombo(skill){return /^(hammer|flurry|cyclone|ignite|talent-ignite-|talent-(focused-fist|charging-strike|spinning-uppercut|pummel|drop-kick|somersault-kick)|chargingstrike|uppercut|pummel|focusfist|dropkick|somersault|counterpunch|talent-counter-punch|combo)/i.test(skill.id)}
function craftAgEnergyPaint(){const host=$('craft-ag-energy');if(!host)return;const energy=Math.max(0,Math.min(500,Number(craftSession?.transmutation)||0));craftSetLiveMarkup(host,Array.from({length:5},(_,i)=>{const fill=Math.max(0,Math.min(100,energy-i*100));return `<span class="ag-bullet ${fill>=100?'charged':fill>0?'partial':'empty'}" title="Bullet ${i+1}: ${Math.round(fill)}%" style="--ag-fill:${fill}%">⬤</span>`}).join(''));host.setAttribute('aria-label',`${Math.round(energy)} of 500 Transmutation Energy (${(energy/100).toFixed(2)} of 5 bullets)`)}
function craftBarrageFinish(heldSeconds){if(!craftSession||state.arcana!=='ag')return;const duration=Math.max(.5,Math.min(3,Number(heldSeconds)||0));const energy=Math.round(60+(duration-.5)/2.5*240);const cooldown=1+(duration-.5)/2.5*8;const skill=craftSkill('barrage');const before=craftSession.actions.length;craftFire(skill,{barrage:{duration,energy,cooldown}});if(craftSession&&craftSession.actions.length>before)craftMessage(`Bullet Barrage · ${duration.toFixed(2)}s firing · +${energy} energy · ${cooldown.toFixed(1)}s cooldown`)}

function craftFire(skill,options={}){if(!craftSession||craftSession.triBusy)return;const session=craftSession,now=performance.now();session.sgParrySuccess=false;if((session.ready[skill.id]||0)>now && !(state.arcana==='ek'&&skill.id==='flashing'&&(session.bashStacks||0)>0&&session.bashExpires>now)){craftMessage(skill.name+' is cooling down.');return}if(session.busyUntil>now){craftMessage('Action delay still active.');return}if(state.arcana==='sg'&&skill.id==='retribution'&&session.virtue<100){craftMessage('Divine Retribution requires 100 Virtue.');return}if(state.arcana==='as'&&skill.id==='tri'&&(session.orbs.fire<craftOrbMax||session.orbs.water<craftOrbMax)){craftMessage('Tri-Assault needs full Fire and Water orbs.');return}if(state.arcana==='ag'){
 if(['detonation','tracer','crest'].includes(skill.id)&&session.transmutation<100){craftMessage(skill.name+' needs one full Energy Bullet.');return}
 if(options.fatalFollowup&&session.transmutation<100){craftMessage('Fatal Scope re-aim needs one full Energy Bullet.');return}
}
const flashingCooling=state.arcana==='ek'&&skill.id==='flashing'&&(session.ready.flashing||0)>now;let cooldown=state.arcana==='ev'?craftEvCooldown(skill):craftFieldNumber(skill,'cd');if(state.arcana==='ag'&&skill.id==='barrage'&&options.barrage)cooldown=options.barrage.cooldown;const gear=craftProfile().gear||{};
if(state.arcana==='mp'){const puppet=/^(act[0-9]|puppet|summon|desummon)/i.test(skill.id);if(puppet)cooldown=Math.max(0,cooldown*(1-(gear.ergS50?0.5:0)-(gear.puppetSet?0.5:0)));if(gear.mpLinkX&&/chorus|cutting/i.test(skill.id))cooldown=Math.max(0,cooldown-2);if(/summon|desummon/i.test(skill.id))cooldown=Math.max(2,cooldown)}
if(state.arcana==='bb'&&gear.knuckleErgS50&&craftIsFighterSkill(skill))cooldown*=0.5;
if(!flashingCooling)session.ready[skill.id]=now+cooldown*1000;
if(state.arcana==='bb'){
 const hits=/^(pummel|talent-pummel|talent-somersault-kick|somersault)$/i.test(skill.id)?3:Math.max(1,Math.min(24,Math.floor(Number(gear.critHits)||1)));
 const crits=Array.from({length:hits},()=>Math.random()*100<Math.max(0,Math.min(100,Number(gear.critChance)||0)));
 const isIgnite=/^(hammer|flurry|cyclone|talent-ignite-|ignite)/i.test(skill.id);
 // A crit from any Ignite or Combo attack refreshes Tumble, independently of Link 5 and equipment resets.
 const isCombo=/^(talent-(focused-fist|charging-strike|spinning-uppercut|pummel|drop-kick|somersault-kick)|chargingstrike|uppercut|pummel|focusfist|dropkick|somersault|counterpunch|talent-counter-punch|combo)/i.test(skill.id);
 if((isIgnite||isCombo)&&crits.some(Boolean))for(const tumbleId of ['talent-tumble','tumble'])session.ready[tumbleId]=now;
 // Link 5 reduces REMAINING cooldowns by a fraction of each skill's full configured cooldown per crit.
 // Never decrease cooldowns that are already ready, and never create negative cooldowns.
 if(gear.bbLink5&&isIgnite){const count=crits.filter(Boolean).length;
  if(count)for(const ability of craftSkills())if(craftIsBbIgniteOrCombo(ability)){
   const full=craftFieldNumber(ability,'cd')*(gear.knuckleErgS50&&craftIsFighterSkill(ability)?.5:1);
   if((session.ready[ability.id]||0)>now)session.ready[ability.id]=Math.max(now,session.ready[ability.id]-full*200*count);
  }
  session.bbLastLinkCrits=count;
 }
 if(gear.critReset&&crits.some(critical=>critical&&Math.random()<0.5)){
  for(const ability of craftSkills())if(craftIsFighterSkill(ability))session.ready[ability.id]=now;
  session.lastCritReset=true;
 }else session.lastCritReset=false;
}session.busyUntil=now+craftFieldNumber(skill,'lock')*1000;session.actions.push({skill:skill.id,time:(now-session.start)/1000});if(state.arcana==='bb'&&bbChainStage(skill.id)===1){session.bbComboStage=1;bbChainUpdate();}
if(state.arcana==='ek'){
 if(skill.id==='bash'){
  session.bashStacks=Math.min(5,(session.bashStacks||0)+((gear.ekHitConfirmed===false)?0:(gear.ekWeapon==='dual'?2:1)));
  session.bashExpires=now+20000;
 }
 if(skill.id==='flashing'&&flashingCooling&&session.bashStacks>0)session.bashStacks--;if(gear.ekWeapon==='twohand'&&gear.ekSpirit&&Math.random()*100<(Number(gear.ekSpiritChance)||0))session.ready.rageimpact=now;
}
if(state.arcana==='ag'){
 if(skill.id!=='fatal')session.agFatalReaim=false;
 const spending=['detonation','tracer','crest'];
 if(spending.includes(skill.id))session.transmutation-=100;
 if(skill.id==='barrage'&&options.barrage)session.transmutation=Math.min(500,session.transmutation+options.barrage.energy);
 if(skill.id==='artillery'||skill.id==='calamity')session.transmutation=Math.min(500,session.transmutation+100);
 if(skill.id==='fatal'){
  if(options.fatalFollowup){session.transmutation-=100;session.agFatalReaim=true;}
  else {session.transmutation=Math.min(500,session.transmutation+100);session.agFatalReaim=!!options.fatalFullyAimed;session.agFatalKey=options.fatalKey||null;}
 }
 if(skill.id==='crest')session.agCrestUntil=now+240000;
 if(skill.id==='tracer')session.agTracerUntil=now+Math.max(1000,Number(options.tracerDurationMs)||15000);
 if(skill.id==='detonation')session.agFieldUntil=now+Math.max(1000,Number(options.fieldDurationMs)||15000);
 if(session.agCrestUntil>now&&['flashlauncher','rush','storm','grapple','bulletslide'].includes(skill.id))session.transmutation=Math.min(500,session.transmutation+50);
 session.agMarks=session.transmutation/100;
 craftAgEnergyPaint();
}
if(state.arcana==='sg'){
 if(skill.id==='oath'||skill.id==='virtuousoath')session.oathActive=!session.oathActive;
 if(skill.id==='retribution'){session.virtue=0;if(session.pledgeUntil>now)session.pledgeUntil=Math.min(now+15000,session.pledgeUntil+2000);}
 else {
  let gain=0;
  if(skill.id==='pledge')session.pledgeUntil=now+15000;
  if(skill.id==='ardent')gain=1;
  if(skill.id==='rend'){gain=1;if(craftSgParry(now))session.sgParrySuccess=true;}
  if(skill.id==='judgment')gain=10;
  if(skill.id==='zealous'){gain=session.zealousStage-1;session.zealousStage=session.zealousStage===3?1:session.zealousStage+1;}
  session.virtue=Math.min(100,session.virtue+gain);
  if(session.pledgeUntil>now&&['pledge','ardent','rend','judgment','zealous','retribution','provoke'].includes(skill.id)&&skill.id!=='pledge')session.pledgeUntil=Math.min(now+15000,session.pledgeUntil+2000);
 }
}craftUseRotationProgress(skill.id);if(state.arcana==='as'&&skill.id==='tri'){session.orbs.fire=0;session.orbs.water=0;session.triBusy=true;craftUpdateOrbs();craftAnimateAction(skill);craftMessage('Tri-Assault · shot 1 of 3');session.triTimers.push(setTimeout(()=>{if(craftSession!==session)return;craftAnimateAction(skill);craftMessage('Tri-Assault · shot 2 of 3')},320));session.triTimers.push(setTimeout(()=>{if(craftSession!==session)return;craftAnimateAction(skill,{celebrate:true});craftMessage('Tri-Assault · shot 3 of 3!');session.triBusy=false;craftUpdate()},1070))}else{if(state.arcana==='as'){const gain=craftOrbGains[skill.id];if(gain){session.orbs[gain.primary]=Math.min(craftOrbMax,session.orbs[gain.primary]+gain.main);const secondary=craftSecondary(skill.id);session.orbs[secondary]=Math.min(craftOrbMax,session.orbs[secondary]+gain.secondary)}if(skill.id==='golden')for(const element of craftElements)session.orbs[element]=craftOrbMax;craftUpdateOrbs()}if(state.arcana==='fa'){if(['serpent','carnival'].includes(skill.id)){for(const element of craftElements)session.orbs[element]=0;}else{const gain=craftFaOrbGains[skill.id];if(gain)for(const [element,amount] of Object.entries(gain))session.orbs[element]=Math.min(craftOrbMax,session.orbs[element]+amount);}craftUpdateOrbs()}if(state.arcana==='hs')craftApplySaintHeal(skill);craftAnimateAction(skill);craftMessage(session.sgParrySuccess?'Perfect parry! Rend Armor intercepted the strike · +7 Virtue · cooldown reset.':skill.name+' · released!'+(state.arcana==='ek'?' · Bash stacks: '+(session.bashStacks||0):'')+(session.lastCritReset?' · Critical reset!':''))}craftUpdate()}
function craftKeyDown(e){if(state.page!=='rotation'||rotationView!=='craft'||!craftSession||document.querySelector('#companion-hotkey-dialog')||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if(state.arcana==='bb'&&craftSession.bbPummel){if(craftInputSlot(e)===bbPummelKeyLabel()){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)bbPummelInput(bbPummelKeyLabel());}return;}if(state.arcana==='bb'&&craftSession.bbComboStage&&/^[123]$/.test(craftInputSlot(e)||'')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!craftCharge&&!craftSession.triBusy)bbChainInput(Number(craftInputSlot(e))-1);return;}const k=craftInputSlot(e);if(!k)return;const profile=craftProfile();const sk=craftSkill(profile.slots[k]);if(!sk)return;
if(state.arcana==='ag'&&sk.id==='fatal'&&craftSession.agFatalReaim&&craftSession.agFatalKey===k&&!craftCharge){
 e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(craftSession.transmutation<100){craftMessage('Fatal Scope · not enough energy for re-aim.');craftSession.agFatalReaim=false;return}
 craftSession.transmutation-=100;craftSession.agMarks=craftSession.transmutation/100;
 craftSession.actions.push({skill:'fatal-followup',time:(performance.now()-craftSession.start)/1000});
 craftAgEnergyPaint();craftAnimateAction(sk);craftMessage('Fatal Scope · re-aim shot! −100 energy');return;
}e.preventDefault();e.stopImmediatePropagation();if(e.repeat||craftCharge||craftSession.triBusy)return;if((craftSession.ready[sk.id]||0)>performance.now()&&!(state.arcana==='ek'&&sk.id==='flashing'&&(craftSession.bashStacks||0)>0&&craftSession.bashExpires>performance.now()))return;if(craftSession.busyUntil>performance.now())return;const charged=craftFieldNumber(sk,'charge')>0;if(charged){const agAimBoost=state.arcana==='ag'&&sk.id==='fatal'&&(craftSession.agTracerUntil>performance.now()||craftSession.agFieldUntil>performance.now());
craftCharge={key:k,skill:sk,start:performance.now(),full:agAimBoost?1000:craftFieldNumber(sk,'charge')};const meter=$('craft-charge-meter');if(meter)meter.hidden=false;const tick=()=>{if(!craftCharge||craftCharge.key!==k)return;const ratio=Math.min(1,(performance.now()-craftCharge.start)/craftCharge.full);if($('craft-charge-fill'))$('craft-charge-fill').style.width=(ratio*100)+'%';if($('craft-charge-label'))$('craft-charge-label').textContent=state.arcana==='ag'&&sk.id==='barrage'?`Bullet Barrage · ${Math.max(.5,ratio*3).toFixed(2)}s / 3.00s`:state.arcana==='ag'&&sk.id==='fatal'?`Fatal Scope aim · ${Math.round(ratio*100)}% (${(craftCharge.full/1000).toFixed(1)}s full aim)`:ratio===1?'Fully charged · release!':'Charging…';if(ratio>=1&&state.arcana==='ag'&&sk.id==='barrage'){const held=craftCharge;craftCharge=null;$('craft-charge-meter')?.setAttribute('hidden','');craftBarrageFinish(3);return}if(ratio<1)craftCharge.frame=requestAnimationFrame(tick)};tick()}else{const before=craftSession.actions.length;craftFire(sk);if(state.arcana==='bb'&&sk.id==='pummel'&&craftSession&&craftSession.actions.length>before)bbPummelBegin(k)}}
function craftKeyUp(e){if(!craftCharge)return;const k=craftCharge.key;if(craftInputSlot(e)!==k)return;e.preventDefault();e.stopImmediatePropagation();const skill=craftCharge.skill;const heldStart=craftCharge.start;const fraction=Math.min(1,(performance.now()-craftCharge.start)/craftCharge.full);cancelAnimationFrame(craftCharge.frame);craftCharge=null;$('craft-charge-meter')?.setAttribute('hidden','');if(state.arcana==='ag'&&skill.id==='barrage'){craftBarrageFinish(Math.max(.5,(performance.now()-heldStart)/1000));return}if(!craftSession?.triBusy){const before=craftSession?.actions.length||0;craftFire(skill,state.arcana==='ag'&&skill.id==='fatal'?{fatalFullyAimed:fraction>=1,fatalKey:k}:{});if(state.arcana==='bb'&&skill.id==='focusfist'&&craftSession&&craftSession.actions.length>before)craftMessage('Focused Fist · '+(fraction>=1?'fully charged':'released at '+Math.round(fraction*100)+'% charge'))}}
function craftAssign(key,id){if(!craftKeys.includes(key)||!craftSkill(id))return;craftProfile().slots[key]=id;save();render()}
function craftMove(from,to){const profile=craftProfile();if(!craftKeys.includes(from)||!craftKeys.includes(to)||from===to)return;const previous=profile.slots[to];profile.slots[to]=profile.slots[from];if(previous)profile.slots[from]=previous;else delete profile.slots[from];save();render()}
function craftClearSlot(key){const profile=craftProfile();delete profile.slots[key];profile.sequence=profile.sequence.filter(k=>k!==key);save();render()}
function craftEvRefresh(){
 if(state.arcana!=='ev'||craftSession)return;
 const outer=document.querySelector('details.craft-builder');
 const inner=document.querySelector('details.craft-secondary-config');
 const outerOpen=!!outer?.open,innerOpen=!!inner?.open;
 render();
 if(outerOpen){const next=document.querySelector('details.craft-builder');if(next)next.open=true;}
 if(innerOpen){const next=document.querySelector('details.craft-secondary-config');if(next)next.open=true;}
}
// Mobile pointer input feeds the SAME hotkey handlers used by physical keyboards.
// This preserves charging, cooldowns, BB combo stages, Pummel, and Fatal Scope re-aim.
let craftTouchDrag=null,craftTouchHotkey=null,craftTouchLongPress=null,craftTouchSuppressClickUntil=0;
function craftTouchKeyEvent(key){return {key,companionSlot:true,repeat:false,altKey:false,ctrlKey:false,metaKey:false,preventDefault(){},stopImmediatePropagation(){}}}
function craftTouchRelease(){if(!craftTouchHotkey)return;const active=craftTouchHotkey;craftTouchHotkey=null;craftKeyUp(craftTouchKeyEvent(active.key));active.el?.classList.remove('craft-touch-pressed')}
function craftTouchDragEnd(cancelled=false){const drag=craftTouchDrag;if(!drag)return;craftTouchDrag=null;drag.ghost?.remove();document.querySelectorAll('.craft-touch-target').forEach(el=>el.classList.remove('craft-touch-target'));if(cancelled||!drag.moved)return;craftTouchSuppressClickUntil=performance.now()+450;const target=document.elementFromPoint(drag.x,drag.y)?.closest('[data-craft-key]');if(!target)return;if(drag.kind==='skill')craftAssign(target.dataset.craftKey,drag.value);else craftMove(drag.value,target.dataset.craftKey);craftSelected=null}
function craftTouchBind(){
 document.querySelectorAll('[data-craft-skill]').forEach(el=>{
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.button!==0)return;craftTouchDrag={pointer:e.pointerId,kind:'skill',value:el.dataset.craftSkill,source:el,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,ghost:null};el.setPointerCapture?.(e.pointerId)});
  el.addEventListener('pointermove',e=>{const d=craftTouchDrag;if(!d||d.pointer!==e.pointerId)return;d.x=e.clientX;d.y=e.clientY;if(!d.moved&&Math.hypot(d.x-d.startX,d.y-d.startY)>9){d.moved=true;const ghost=document.createElement('div');ghost.className='craft-touch-ghost';ghost.textContent=el.querySelector('strong')?.textContent||'Skill';document.body.appendChild(ghost);d.ghost=ghost}if(d.moved){e.preventDefault();d.ghost.style.left=d.x+'px';d.ghost.style.top=d.y+'px';document.querySelectorAll('.craft-touch-target').forEach(n=>n.classList.remove('craft-touch-target'));document.elementFromPoint(d.x,d.y)?.closest('[data-craft-key]')?.classList.add('craft-touch-target')}});
  el.addEventListener('pointerup',e=>{if(craftTouchDrag?.pointer===e.pointerId)craftTouchDragEnd()});el.addEventListener('pointercancel',e=>{if(craftTouchDrag?.pointer===e.pointerId)craftTouchDragEnd(true)});
 });
 document.querySelectorAll('[data-craft-key]').forEach(el=>{
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.button!==0)return;const key=el.dataset.craftKey;if(craftSession&&!craftSelected&&craftSkill(craftProfile().slots[key])){craftTouchRelease();craftTouchHotkey={pointer:e.pointerId,key,el};el.classList.add('craft-touch-pressed');el.setPointerCapture?.(e.pointerId);craftKeyDown(craftTouchKeyEvent(key));return}if(!craftSession&&!craftSelected&&craftSkill(craftProfile().slots[key])){craftTouchDrag={pointer:e.pointerId,kind:'slot',value:key,source:el,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,ghost:null};el.setPointerCapture?.(e.pointerId);craftTouchLongPress=setTimeout(()=>{if(craftTouchDrag?.pointer===e.pointerId&&!craftTouchDrag.moved){craftTouchDragEnd(true);craftClearSlot(key)}},650)}});
  el.addEventListener('pointermove',e=>{const d=craftTouchDrag;if(!d||d.pointer!==e.pointerId||d.kind!=='slot')return;d.x=e.clientX;d.y=e.clientY;if(!d.moved&&Math.hypot(d.x-d.startX,d.y-d.startY)>10){clearTimeout(craftTouchLongPress);d.moved=true;d.ghost=document.createElement('div');d.ghost.className='craft-touch-ghost';d.ghost.textContent=d.value;document.body.appendChild(d.ghost)}if(d.moved){e.preventDefault();d.ghost.style.left=d.x+'px';d.ghost.style.top=d.y+'px';document.querySelectorAll('.craft-touch-target').forEach(n=>n.classList.remove('craft-touch-target'));document.elementFromPoint(d.x,d.y)?.closest('[data-craft-key]')?.classList.add('craft-touch-target')}});
  el.addEventListener('pointerup',e=>{clearTimeout(craftTouchLongPress);if(craftTouchHotkey?.pointer===e.pointerId)craftTouchRelease();if(craftTouchDrag?.pointer===e.pointerId)craftTouchDragEnd()});el.addEventListener('pointercancel',e=>{clearTimeout(craftTouchLongPress);if(craftTouchHotkey?.pointer===e.pointerId)craftTouchRelease();if(craftTouchDrag?.pointer===e.pointerId)craftTouchDragEnd(true)});
 });
}
function craftBind(){if(state.page!=='rotation'||rotationView!=='craft')return;$('craft-key-bindings')?.addEventListener('click',()=>{if(!craftSession)craftEditBindings(craftProfile(),k=>craftSkill(craftProfile().slots[k])?.name,render);});document.querySelectorAll('[data-craft-gear]').forEach(el=>el.addEventListener('change',()=>{craftProfile().gear??={};craftProfile().gear[el.dataset.craftGear]=el.checked;save();craftEvRefresh()}));document.querySelectorAll('[data-craft-option]').forEach(el=>el.addEventListener('change',()=>{craftProfile().gear??={};craftProfile().gear[el.dataset.craftOption]=el.value;save()}));document.querySelectorAll('[data-craft-number]').forEach(el=>el.addEventListener('change',()=>{craftProfile().gear??={};craftProfile().gear[el.dataset.craftNumber]=Math.max(Number(el.min)||0,Math.min(Number(el.max)||100,Number(el.value)||0));save();craftEvRefresh()}));document.querySelectorAll('[data-craft-crit]').forEach(el=>el.addEventListener('change',()=>{craftProfile().gear??={};craftProfile().gear.critChance=Math.max(0,Math.min(100,Number(el.value)||0));save()}));document.querySelectorAll('[data-craft-secondary]').forEach(sel=>sel.addEventListener('change',()=>{craftProfile().secondary[sel.dataset.craftSecondary]=sel.value;save();craftMessage('Secondary orb choice saved.')}));document.querySelectorAll('[data-craft-setting]').forEach(input=>input.addEventListener('change',()=>{const profile=craftProfile();const id=input.dataset.craftSetting,field=input.dataset.field;profile.skillSettings[id]??={};profile.skillSettings[id][field]=field==='charge'?Math.max(0,Number(input.value)||0):Math.max(0,Number(input.value)||0);save();if(rotationView==='craft')render()}));$('craft-drawer-toggle')?.addEventListener('click',()=>{craftDrawer=!craftDrawer;render()});$('craft-drawer-close')?.addEventListener('click',()=>{craftDrawer=false;render()});$('craft-begin')?.addEventListener('click',craftBegin);$('craft-finish')?.addEventListener('click',craftEnd);document.querySelectorAll('[data-craft-skill]').forEach(el=>{el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain','skill:'+el.dataset.craftSkill);e.dataTransfer.effectAllowed='copyMove'});el.addEventListener('click',()=>{if(performance.now()<craftTouchSuppressClickUntil||craftSession)return;craftSelected=el.dataset.craftSkill;document.querySelectorAll('[data-craft-skill]').forEach(x=>x.classList.toggle('selected',x.dataset.craftSkill===craftSelected))});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}})});document.querySelectorAll('[data-craft-key]').forEach(el=>{const key=el.dataset.craftKey;el.draggable=!!craftSkill(craftProfile().slots[key]);el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain','slot:'+key);e.dataTransfer.effectAllowed='move'});el.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='move';el.classList.add('drop-ready')});el.addEventListener('dragleave',()=>el.classList.remove('drop-ready'));el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drop-ready');const data=e.dataTransfer.getData('text/plain');if(data.startsWith('skill:'))craftAssign(key,data.slice(6));else if(data.startsWith('slot:'))craftMove(data.slice(5),key)});el.addEventListener('click',()=>{if(performance.now()<craftTouchSuppressClickUntil)return;if(craftSelected&&!craftSession){const chosen=craftSelected;craftSelected=null;craftAssign(key,chosen)}});el.addEventListener('contextmenu',e=>{e.preventDefault();craftClearSlot(key)})});document.querySelectorAll('[data-craft-add]').forEach(b=>b.addEventListener('click',()=>{craftProfile().sequence.push(b.dataset.craftAdd);save();render()}));document.querySelectorAll('[data-craft-remove]').forEach(b=>b.addEventListener('click',()=>{craftProfile().sequence.splice(Number(b.dataset.craftRemove),1);save();render()}));document.querySelectorAll('[data-craft-clear]').forEach(b=>b.addEventListener('click',()=>{craftProfile().sequence=[];save();render()}));document.querySelectorAll('[data-craft-reset]').forEach(b=>b.addEventListener('click',()=>{craftProfile().skillSettings={};save();render()}));craftTouchBind();craftUpdate()}

// Rotation Crafter damage bridge. Reuses the exact shared non-critical per-hit
// reference used by Rotation Highlights; never reads raw crit damage as the score.
// One accepted action counts as one conservative boss-equivalent strike until
// per-cast strike and multi-target attribution can be independently verified.
let craftDamageLast=null;
function craftDamageReference(){
 if(recordedShell||rhBoundedJob?.pending||rhBackground?.pending||reportDetailsLoading)return null;
 const bounded=typeof rhBoundedResult==='function'?rhBoundedResult():null;
 if(!(bounded?.eligible??rhEligible().length))return null;
 const result=rhBackgroundResult('highlights')||rhInteractiveBuild();if(!result.baseline?.size)return null;
 const eligible=bounded?[]:rhEligible(),names=new Map(bounded?.craftNames||[]);
 for(const {p,r} of eligible){
  for(const sk of p.skills||[]){const id=String(sk.skillId??sk.id??'');if(id&&sk.name)names.set(id,sk.name);}
  for(const use of r.skillUseEvents||[])if(use.skillName&&use.skillId!=null)names.set(String(use.skillId),use.skillName);
 }
 const ref=new Map();const ambiguous=new Set();
 for(const [id,entry] of result.baseline){
  const key=rhKey(names.get(String(id))||'');
  if(!key||/^(redoubledoffensive|flare|blast)$/.test(key))continue;
  if(ref.has(key)&&ref.get(key).id!==String(id))ambiguous.add(key);
  else ref.set(key,{...entry,id:String(id),name:names.get(String(id))});
 }
 for(const key of ambiguous)ref.delete(key);
 return {ref,sourceCount:result.eligible,encounters:result.encounters,gate2:result.gate2};
}
function craftDamageCalculate(actions,reference){
 let total=0,matched=0,unmatched=0,estimated=0;const bySkill=new Map();
 for(const a of actions||[]){const skill=craftSkill(a.skill);const key=rhKey(skill?.name||'');const unit=reference?.ref.get(key);
  if(!unit){unmatched++;continue;}
  total+=unit.value;matched++;if(unit.estimated)estimated++;
  const row=bySkill.get(key)||{name:skill.name,count:0,total:0,estimated:unit.estimated};row.count++;row.total+=unit.value;bySkill.set(key,row);
 }
 return {total,matched,unmatched,estimated,bySkill:[...bySkill.values()].sort((a,b)=>b.total-a.total)};
}
function craftDamagePanel(){
 const reference=craftSession?.damageReference||craftDamageReference();
 if(!reference)return recordedShell&&companionPrefs().secretSauce?'<section class="craft-damage-panel"><div class="craft-damage-title"><strong>Estimated boss damage</strong></div><div class="craft-damage-total">—</div><p class="hint">Calculating recorded results…</p></section>':'';
 const result=craftSession?craftDamageCalculate(craftSession.actions,reference):craftDamageLast?.arcana===state.arcana&&craftDamageLast?.character===state.characterName?craftDamageLast.result:null;
 return `<section class="craft-damage-panel" aria-label="Estimated rotation damage"><div class="craft-damage-title"><strong>Estimated boss damage</strong><span class="hint">From Rotation Highlights · ${reference.sourceCount} imported player evidence source(s)</span></div><div class="craft-damage-total" id="craft-damage-total">${fmt(Math.round(result?.total||0))}</div><div class="hint" id="craft-damage-breakdown">${result?`${result.matched} scored actions · ${result.unmatched} without matched boss data${result.estimated?' · '+result.estimated+' estimated-value actions':''}`:'Begin practicing to estimate your damage.'}</div><p class="hint">One normalized single-target strike per accepted action; uses the same pooled non-critical skill values as Rotation Highlights. Not actual DPS, a crit simulation, or a verified damage-per-cast model. Unmatched skills add no estimated damage.</p>${result?.bySkill?.length?`<details><summary>Damage by skill</summary>${result.bySkill.map(r=>`<div class="craft-damage-row"><span>${esc(r.name)} ×${r.count}${r.estimated?' · inferred reference':''}</span><strong>${fmt(Math.round(r.total))}</strong></div>`).join('')}</details>`:''}</section>`;
}
function craftDamageUpdate(){
 const element=$('craft-damage-total');if(!element||!craftSession?.damageReference)return;
 const session=craftSession,count=session.actions.length,reference=session.damageReference;let cached=session.damageDisplayCache;
 if(!cached||cached.count!==count||cached.reference!==reference){cached={count,reference,result:craftDamageCalculate(session.actions,reference)};session.damageDisplayCache=cached;}
 const result=cached.result,total=fmt(Math.round(result.total)),breakdown=$('craft-damage-breakdown'),text=`${result.matched} scored actions · ${result.unmatched} without matched boss data${result.estimated?' · '+result.estimated+' estimated-value actions':''}`;
 if(element.textContent!==total)element.textContent=total;if(breakdown&&breakdown.textContent!==text)breakdown.textContent=text;
}
function craftDamageCompleted(session){
 if(!session.damageReference)return;
 craftDamageLast={arcana:state.arcana,character:state.characterName,result:craftDamageCalculate(session.actions,session.damageReference)};
 const total=$('craft-damage-total'),breakdown=$('craft-damage-breakdown');if(total)total.textContent=fmt(Math.round(craftDamageLast.result.total));
 if(breakdown)breakdown.textContent=`Completed · ${craftDamageLast.result.matched} scored actions · ${craftDamageLast.result.unmatched} unscored${craftDamageLast.result.estimated?' · '+craftDamageLast.result.estimated+' inferred-value actions':''}`;
}
const oldCraftRotation=rotation;
rotation=function(){if(rotationView==='craft')return `<div class="rotation-back"><button data-act="hub:home">← Arcana Simulators</button></div>`+craftView();return oldCraftRotation()};
const craftRenderOriginal=render;render=function(){craftRenderOriginal();craftBind()};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-bb-combo]');if(b&&state.page==='rotation'&&rotationView==='craft'&&state.arcana==='bb')bbChainInput(Number(b.dataset.bbCombo))},true);
document.addEventListener('keydown',craftKeyDown,true);document.addEventListener('keyup',craftKeyUp,true);


// Companion-42: Harmonic Saint "Rate isn't a Lie" music buff calculator + simulator.
state.musicBuffLab=state.musicBuffLab&&typeof state.musicBuffLab==='object'?state.musicBuffLab:{inputs:{},slots:{},duration:60};state.musicBuffLab.inputs=state.musicBuffLab.inputs||{};state.musicBuffLab.slots=state.musicBuffLab.slots||{};state.musicBuffLab.duration=Number(state.musicBuffLab.duration||60);if(typeof state.musicBuffLab.calculatorOpen!=='boolean')state.musicBuffLab.calculatorOpen=true;
let musicBuffSession=null,musicBuffDrawer=false,musicBuffSelected=null;
const musicFieldDefs=[
 ['musicGrandmaster','Grandmaster',[['Off',0],['On',5]]],
 ['musicPlayingRankBuff','Playing Rank',[['N',0],['F',1],['E',2],['D',3],['C',4],['B',5],['A',6],['9',7],['8',8],['7',9],['6',10],['5',11],['4',12],['3',13],['2',14],['1',15]]],
 ['musicSongRankBuff','Song Rank',[['N',0],['F',1],['E',2],['D',3],['C',4],['B',5],['A',6],['9',7],['8',8],['7',9],['6',10],['5',11],['4',12],['3',13],['2',14],['1',15]]],
 ['musicPotionBuff','Music Buff Potion',[['No Potion Active',0],['Music Buff Potion (30 min)',2]]],
 ['musicCairbreBugle','Cairbre\'s Bugle',[['No Bugle Active',0],["Cairbre's Bugle",3],['_ of Abundant Blessings',5]]],
 ['roseBraceletBuff','Rose Couples Bracelet',[['Loving Bond Inactive',0],['Loving Bond Active',1]]],
 
 ['fairyDragonSonicEffectBuff','Fairy Dragon Sonic Wave',[['Not Summoned',0],['Sonic Wave Bonus',3]]],
 ['musicBuffTitleEffect','Title Effects',null],['musicInstrumentUpgrades','Upgrade Effects',null],['musicBuffEnchants','Enchant Effects',null],['playingInstrumentReforge','Playing Instrument Effect Reforge',null],['homesteadMusicBuffEffect','Homestead Effects',null],['fleurGrassTiaraBuff','Fleur\'s Grass Tiara',null,0,4],
 ['fairyDragonHarmonyEffectBuff','Fairy Dragon Harmony',[['Not Summoned',0],['Harmony Specialty Bonus',2]]],
 ['harmonicSaintLinkEffect','Harmonic Saint Link Effect',[['No Link Bonus',0],['Link IX Bonus',3]]],
 ['itemGradeQuality','Item Grade (Masterwork Quality)',[['No Item Grade',0],['Soul Liberator',7]]],
 ['musicSpecialUpgrades','Special Upgrade',[['Step Upgrade Lv 0',0],['Step Upgrade Lv 1',0.5],['Step Upgrade Lv 2',1],['Step Upgrade Lv 3',1.5],['Step Upgrade Lv 4',2.3],['Step Upgrade Lv 5',3],['Step Upgrade Lv 6',3.8],['Step Upgrade Lv 7',4.5],['Step Upgrade Lv 8',5.5]]],
 ['musicDollBags','Doll Bag Effects',null],['musicMuriasWater','Holy Water of Murias',null],
 ['marchWalkingSpeed','March Song · Walking Speed Reforge',null,0,9999],['enduringDefenseReforge','Enduring Melody · Defense Reforge',null,0,3],
 ['enduringProtectionReforge','Enduring Melody · Protection Reforge',null,0,3],['enduringMpRecoveryReforge','Enduring Melody · MP Recovery Speed Reforge',null,0,10],['enduringStaminaRecoveryReforge','Enduring Melody · Stamina Recovery Speed Reforge',null,0,10],['harvestGatheringSpeedReforge','Harvest Song · Gathering Speed Reforge',null,0,20],
 ['vivaceMagicCastingReforge','Vivace · Magic Casting Speed Reforge',null,0,20],['vivaceAlchemyCastingReforge','Vivace · Alchemy Casting Speed Reforge',null,0,20],
 ['musicNormalEffect','Normal Performance Effect',null,0,9999],['musicExcellentEffect','Excellent Performance Effect',null,0,9999],['musicInspiringEffect','Inspiring Performance Effect',null,0,9999]
];
const musicBaseEffects={
 'bo_damage':{label:'Battlefield Overture / Vivace Damage',value:0.20,percent:true,digits:2},
 'bo_crit':{label:'Battlefield Overture Critical',value:0.11,percent:true,digits:2},
 'enduring_def':{label:'Enduring Melody Defenses',value:11,percent:false,digits:1},
 'enduring_prot':{label:'Enduring Melody Protections',value:5,percent:false,digits:1},
 'enduring_recovery':{label:'Enduring Melody MP Recovery Speed',value:4.10,percent:true,digits:2},
 'enduring_stamina_recovery':{label:'Enduring Melody Stamina Recovery Speed',value:4.10,percent:true,digits:2},
 'harvest_solo':{label:'Harvest Song Solo Gathering Speed',value:0.25,percent:true,digits:2},
 'harvest_party':{label:'Harvest Song Party Max Gathering Speed',value:0.35,percent:true,digits:2},
 'lullaby_damage':{label:'Lullaby Damage',value:300,percent:false,digits:0},
 'march_ally':{label:'March Song Ally Speed',value:0.12,percent:true,digits:2},
 'vivace_speed':{label:'Vivace Attack/Charge Speed',value:0.11,percent:true,digits:2},
 'vivace_magic':{label:'Vivace Magic Casting Speed',value:0.11,percent:true,digits:2},
 'vivace_alchemy':{label:'Vivace Alchemy Casting Speed',value:0.11,percent:true,digits:2}
};
const musicDefaultInputs={musicGrandmaster:0,musicPlayingRankBuff:0,musicSongRankBuff:0,musicPotionBuff:0,musicCairbreBugle:0,roseBraceletBuff:0,troubadourSetEffectBuff:0,fairyDragonSonicEffectBuff:0,musicBuffTitleEffect:0,musicInstrumentUpgrades:0,musicBuffEnchants:0,playingInstrumentReforge:0,homesteadMusicBuffEffect:0,fleurGrassTiaraBuff:0,fairyDragonHarmonyEffectBuff:0,harmonicSaintLinkEffect:0,itemGradeQuality:0,musicSpecialUpgrades:0,musicDollBags:0,musicMuriasWater:0,marchWalkingSpeed:0,enduringDefenseReforge:0,enduringProtectionReforge:0,enduringMpRecoveryReforge:0,enduringStaminaRecoveryReforge:0,harvestGatheringSpeedReforge:0,vivaceMagicCastingReforge:0,vivaceAlchemyCastingReforge:0,musicNormalEffect:0,musicExcellentEffect:0,musicInspiringEffect:0,musicSkillBaseEffectKey:'bo_damage'};
const musicSimSkills=[
 {id:'battlefield',name:'Battlefield Overture',cd:1,shape:'song buff',note:'Min/Max Attack and critical chance party buff'},
 {id:'march',name:'March Song',cd:1,shape:'song buff',note:'Movement speed song'},
 {id:'enduring',name:'Enduring Melody',cd:1,shape:'song buff',note:'Defensive and recovery song'},
 {id:'vivace',name:'Vivace',cd:1,shape:'song buff',note:'Magic / alchemy damage and speed song'},
 {id:'harvest',name:'Harvest Song',cd:1,shape:'song buff',note:'Gathering speed song'},
 {id:'lullaby',name:'Lullaby',cd:3,shape:'debuff song',note:'Sleep-inducing support skill'},
 {id:'dischord',name:'Dischord',cd:3,shape:'debuff song',note:'Movement-speed reduction song'},
 {id:'dance',name:'Dance of Death',cd:6,shape:'aoe performance',note:'Performance pressure skill'},
 {id:'fantastic',name:'Fantastic Chorus',cd:8,shape:'support performance',note:'Supportive chorus effect'},
 {id:'enthralling',name:'Enthralling Performance',cd:8,shape:'control performance',note:'Bewildering performance skill'},
 {id:'encore',name:'Encore',cd:12,shape:'support',note:'Repeat or refresh a recent performance'},
 {id:'instrument',name:'Playing Instrument',cd:0,shape:'performance',note:'Baseline instrument practice'},
 {id:'song',name:'Song',cd:0,shape:'performance',note:'Sing freely without a specific buff'}
];

// Music Buff Effect enchant catalog; current options only (user-verified slot table).
const MUSIC_ENCHANT_SLOTS=['Accessory 1','Accessory 2','Wings','Hat','Body','Boots','Gloves','Instrument','Blue Echostone'];
const MUSIC_ENCHANT_CATALOG={
 'Accessory':{prefix:[['Allegro',3,3],['Dynamic',1,2],['Andante',1,1]],suffix:[['Cadenza',1,1]]},
 'Wings':{prefix:[['Alleo',5,5],['Icarus',2,5]],suffix:[]},
 'Hat':{prefix:[],suffix:[['Chorus',2,3]]},
 'Body':{prefix:[['Pure',3,8],['Sonata',4,6],['Solace',4,4],['Encore',3,3]],suffix:[['Whisperer',1,3]]},
 'Boots':{prefix:[['Technical',1,4],['Solo',2,2]],suffix:[['the Maestro',1,2]]},
 'Gloves':{prefix:[['Technical',1,4],['Solo',2,2]],suffix:[['the Maestro',1,2]]},
 'Instrument':{prefix:[['Polyphony',6,9],['Ensemble',5,5],['Allegro',3,3],['Moderato',2,2],['Andante',1,1]],suffix:[['Tempo',4,5],['Chord',1,1]]}
};
// 0.3.11a: Named music buff sets reference physical equipment records. An item can be
// shared by multiple tabs; only an explicit "Make separate copy" duplicates it.
// Old flat 0.3.11 values are retained as visibly unassigned lines until allocated.
const MUSIC_GEAR_REFORGES=['playingInstrumentReforge','musicNormalEffect','musicExcellentEffect','musicInspiringEffect','marchWalkingSpeed','enduringDefenseReforge','enduringProtectionReforge','enduringMpRecoveryReforge','enduringStaminaRecoveryReforge','harvestGatheringSpeedReforge','vivaceMagicCastingReforge','vivaceAlchemyCastingReforge'];
const MUSIC_ECHO_RATE_KEY='musicInspiringRateReforge';
const MUSIC_ECHO_KEYS=[...MUSIC_GEAR_REFORGES,MUSIC_ECHO_RATE_KEY];
const MUSIC_INSTRUMENT_STATS=['musicInstrumentUpgrades','itemGradeQuality','musicSpecialUpgrades'];
const MUSIC_REFORGE_LABELS=Object.fromEntries(musicFieldDefs.filter(row=>MUSIC_GEAR_REFORGES.includes(row[0])).map(row=>[row[0],row[1]]));
// Source: the very same MIDIR_REFORGE_TABLE used by the Reforge Simulator.
// Avoid duplicating slot rules or assuming that accessory and instrument caps match.
const MUSIC_REFORGE_SOURCE={
 playingInstrumentReforge:'Playing Instrument Music Buff Effect',
 musicNormalEffect:'Musical Knowledge Normal Performance Effect',
 musicExcellentEffect:'Musical Knowledge Excellent Performance Effect',
 musicInspiringEffect:'Musical Knowledge Inspiring Performance Effect',
 marchWalkingSpeed:'March Song Walking Speed',
 enduringDefenseReforge:'Enduring Melody Defense',
 enduringProtectionReforge:'Enduring Melody Protection',
 enduringMpRecoveryReforge:'Enduring Melody MP Recovery Speed',
 enduringStaminaRecoveryReforge:'Enduring Melody Stamina Recovery Speed',
 harvestGatheringSpeedReforge:'Harvest Song Gathering Speed',
 vivaceMagicCastingReforge:'Vivace Magic Casting Speed',
 vivaceAlchemyCastingReforge:'Vivace Alchemy Charging Speed'
};
const MUSIC_REFORGE_TYPES={Accessory:'Accessories','Blue Echostone':null,Wings:null,Hat:'Headgear',Body:'Bodywear',Boots:'Footwear',Gloves:'Handgear',Instrument:'Instruments'};
function musicGearReforgeRule(slot,key){
 const type=MUSIC_REFORGE_TYPES[musicEnchantKind(slot)],name=MUSIC_REFORGE_SOURCE[key];
 if(!type||!name)return null;
 return (window.MIDIR_REFORGE_TABLE?.reforge||[]).find(r=>r.name===name&&r.type.split(/\s*,\s*/).includes(type))||null;
}
function musicEchoReforgeRule(key){
 const name=key===MUSIC_ECHO_RATE_KEY?'Musical Knowledge Inspiring Performance Rate':MUSIC_REFORGE_SOURCE[key];
 if(!name)return null;
 const records=(window.MIDIR_REFORGE_TABLE?.reforge||[]).filter(x=>x.name===name&&window.MIDIR_ECHOSTONE_TALENTS?.matches('Blue',x));
 // Simulator's Blue Echostone pool draws from eligible talent reforges;
 // Echostones roll exactly one line, using normal maximum, never limit breaks.
 return records.sort((a,b)=>(Number(b.max)||0)-(Number(a.max)||0))[0]||null;
}
function musicEchoLine(tabId){const line=musicGearItem('Blue Echostone',tabId)?.reforges?.[0];return line&&musicEchoReforgeRule(line.key)?line:null}
function musicEchoActive(key,tabId){const line=musicEchoLine(tabId);if(!line||line.key!==key)return 0;
 const level=Number(line.level)||0,rule=musicEchoReforgeRule(key);
 if(level<rule.min||level>rule.max)return 0;
 const strongest=MUSIC_ENCHANT_SLOTS.filter(s=>s!=='Blue Echostone').reduce((max,slot)=>Math.max(max,...(musicGearItem(slot,tabId)?.reforges||[]).filter(r=>r.key===key).map(r=>Number(r.level)||0),0),0);
 return level>strongest?level:0;
}
function musicGearReforgeEligibleSlots(key){return MUSIC_ENCHANT_SLOTS.filter(slot=>musicGearReforgeRule(slot,key))}
// The set-item table comes from the three accompanying Mabinogi Wiki captures.
// Only music-buff calculation effects are included. Duration and Fantastic Chorus
// are intentionally excluded; Inspiring rate is informational, not buff strength.
const MUSIC_SLOT_SET_EFFECTS={
 'Wings':[{id:'ethereal-chiffon',label:'Special Ethereal Chiffon Wings',detail:'Music Buff Effect +1 · Inspiring Performance Rate +2',allStat:1,rate:2}],
 'Hat':[{id:'troubadour-hat',label:'Troubadour hat / wig',detail:'Vivace Buff Effect +3%',bonuses:[{name:'Vivace Buff Effect',skillEffect:['vivace_speed','vivace_magic','vivace_alchemy'],bonus:3}]}],
 'Body':[{id:'troubadour-body',label:'Special Troubadour bodywear',detail:'Battlefield Overture +3% · Enduring Melody +3%',bonuses:[{name:'Battlefield Overture Buff Effect',skillEffect:['bo_damage','bo_crit'],bonus:3},{name:'Enduring Melody Buff Effect',skillEffect:['enduring_def','enduring_prot','enduring_recovery','enduring_stamina_recovery'],bonus:3}]}],
 'Boots':[{id:'troubadour-boots',label:'Troubadour boots / heels',detail:'March Song Buff Effect +3%',bonuses:[{name:'March Song Buff Effect',skillEffect:['march_ally'],bonus:3}]}],
 'Gloves':[{id:'seraphic-bangles',label:'Seraphic Cantabile bangles',detail:'Battlefield Overture Buff Effect +5%',bonuses:[{name:'Battlefield Overture Buff Effect',skillEffect:['bo_damage','bo_crit'],bonus:5}]},
            {id:'troubadour-gloves',label:'Troubadour gloves',detail:'Harvest Song +3% · Lullaby +3%',bonuses:[{name:'Harvest Song Buff Effect',skillEffect:['harvest_solo','harvest_party'],bonus:3},{name:'Lullaby Buff Effect',skillEffect:['lullaby_damage'],bonus:3}]}]
};
const MUSIC_MURIAS_SLOTS=MUSIC_ENCHANT_SLOTS.filter(slot=>slot!=='Wings'&&slot!=='Blue Echostone');
const MUSIC_SLOT_ICONS={'Accessory 1':'💍','Accessory 2':'💍',Wings:'🪽',Hat:'🎩',Body:'👕',Boots:'👢',Gloves:'🧤',Instrument:'🎻','Blue Echostone':'🔵'};
function musicGearSetRule(slot,tabId){const id=musicGearItem(slot,tabId)?.setEffect||'';return (MUSIC_SLOT_SET_EFFECTS[slot]||[]).find(x=>x.id===id)||null}
// Each named equipment combination bonus is applied once, at its strongest
// equipped value. Different bonus names can coexist (e.g. Seraphic BFO +5
// overrides Troubadour BFO +3, but Troubadour Enduring Melody +3 remains).
function musicGearSetStat(key,tabId){
 const strongest=new Map();
 function apply(name,value){strongest.set(name,Math.max(strongest.get(name)||0,Number(value)||0))}
 for(const slot of MUSIC_ENCHANT_SLOTS){const rule=musicGearSetRule(slot,tabId);if(!rule)continue;
  if(rule.allStat)apply(rule.allStatName||'Music Buff Effect',rule.allStat);
  for(const named of rule.bonuses||[])if(named.skillEffect?.includes(key))apply(named.name,named.bonus);
 }
 // 0.3.11a's global selector cannot identify a physical equipment item.
 // Treat its pending legacy value as the named BFO effect, never an extra
 // stack on top of the new BFO slot toggles. Keep it visible for reassignment.
 if(key==='bo_damage'||key==='bo_crit')apply('Battlefield Overture Buff Effect',musicGearTab(tabId).legacySetEffect||0);
 return Array.from(strongest.values()).reduce((sum,n)=>sum+n,0);
}
function musicGearInspiringRate(tabId){return MUSIC_ENCHANT_SLOTS.reduce((total,slot)=>total+(musicGearSetRule(slot,tabId)?.rate||0),0)+musicEchoActive(MUSIC_ECHO_RATE_KEY,tabId)}

// Detail disclosure state must survive component re-render after any value edit.
let musicExtraSourcesOpen=false,musicManageSetsOpen=false;
let musicEnchantEditStep=-1;
// Renovation: Season 8 (September 2026) raised existing enchanted instruments
// in place, as well as newly enchanted ones: Polyphony +2, Tempo +2.
// Migrate each physical instrument exactly once, leaving any per-item or
// per-set manual enchant overrides untouched.
function musicUpgradeInstrumentEnchantRolls(g){
 for(const item of Object.values(g.items||{})){
  if(item?.kind!=='Instrument')continue;
  for(const [side,name,min,max] of [['prefix','Polyphony',6,9],['suffix','Tempo',4,5]]){
   const record=item[side];if(record?.name!==name)continue;
   const old=Number(record.roll);
   record.roll=Number.isFinite(old)&&old>0?Math.max(min,Math.min(max,old+2)):min;
  }
 }
}

function musicEnchantKind(slot){return slot.startsWith('Accessory')?'Accessory':slot}
function musicEnchantEntries(slot,side){return MUSIC_ENCHANT_CATALOG[musicEnchantKind(slot)]?.[side]||[]}
function musicGearState(){
 const lab=state.musicBuffLab;
   if(lab.gearTabs&&Array.isArray(lab.gearTabs.tabs)&&lab.gearTabs.tabs.length){
   const g=lab.gearTabs;
   if(g.version<2){
    // The old global selector had no record of which physical item supplied it.
    // Preserve its effect visibly as legacy/unassigned until explicitly replaced.
    for(const tab of g.tabs)if(tab.legacySetEffect===undefined)tab.legacySetEffect=Math.max(0,Number(lab.inputs?.troubadourSetEffectBuff)||0);
    g.version=2;
   }
   if(g.version<3){
    // 0.3.11b/c stored Murias Water as one flat field. Its original gear
    // attribution cannot be recovered: retain nonzero values as a visible
    // per-set manual override, never as phantom water on a guessed item.
    const legacy=Number(lab.inputs?.musicMuriasWater);
    for(const tab of g.tabs)if(tab.muriasOverride===undefined)tab.muriasOverride=Number.isFinite(legacy)&&legacy>0?legacy:null;
    g.version=3;
   }
   if(g.version<4){
    for(const tab of g.tabs){if(!tab.slots)tab.slots={};if(!tab.slots['Blue Echostone']){
      const id='item-'+g.nextId++;
      g.items[id]={kind:'Blue Echostone',name:'Blue Echostone',reforges:[{key:'',level:0}]};
      tab.slots['Blue Echostone']=id;
    }}g.version=4;
   }
   if(g.version<5){musicUpgradeInstrumentEnchantRolls(g);g.version=5;}
   return g;
  }
 const inputs=lab.inputs||{};
 const savedGear=lab.enchantGear&&typeof lab.enchantGear==='object'?lab.enchantGear:{};
 const items={},slots={};let nextId=1;
 for(const slot of MUSIC_ENCHANT_SLOTS){
  const id='item-'+nextId++,old=savedGear[slot]||{};
  const item={kind:musicEnchantKind(slot),name:slot,prefix:old.prefix||{name:'',roll:0},suffix:old.suffix||{name:'',roll:0},enchantOverride:null,setEffect:'',muriasWater:0,reforges:[{key:'',level:0},{key:'',level:0},{key:'',level:0}]};
  if(slot==='Blue Echostone')item.reforges=[{key:'',level:0}];
  if(slot==='Instrument')item.stats=Object.fromEntries(MUSIC_INSTRUMENT_STATS.map(k=>[k,Math.max(0,Number(inputs[k])||0)]));
  items[id]=item;slots[slot]=id;
 }
 const unassigned=Object.fromEntries(MUSIC_GEAR_REFORGES.filter(k=>Number(inputs[k])>0).map(k=>[k,Number(inputs[k])]));
 // Preserve the 0.3.11 enchant manual override, but not a synthetic zero.
 const hasEnchantSelection=MUSIC_ENCHANT_SLOTS.some(slot=>['prefix','suffix'].some(side=>savedGear[slot]?.[side]?.name));
 const manual=lab.enchantManual===true||(!hasEnchantSelection&&Number(inputs.musicBuffEnchants)>0);
 const tabs=[{id:'set-1',name:'Buff Set 1',slots,unassigned,enchantOverride:manual?Number(inputs.musicBuffEnchants)||0:null,muriasOverride:Number(inputs.musicMuriasWater)>0?Number(inputs.musicMuriasWater):null,legacySetEffect:Math.max(0,Number(inputs.troubadourSetEffectBuff)||0)}];
 lab.gearTabs={version:5,nextId,tabs,items,active:'set-1'};
 // The pre-gear-library legacy enchant selections use the old roll ranges.
 musicUpgradeInstrumentEnchantRolls(lab.gearTabs);
 return lab.gearTabs;
}
function musicGearTab(tabId){const g=musicGearState();return g.tabs.find(x=>x.id===tabId)||g.tabs.find(x=>x.id===g.active)||g.tabs[0]}
function musicGearItem(slot,tabId){const g=musicGearState(),tab=musicGearTab(tabId);return g.items[tab.slots?.[slot]]||null}
function musicEnchantChoice(slot,side,tabId){return musicGearItem(slot,tabId)?.[side]||{name:'',roll:0}}
function musicGearEnchantAutoTotal(slot,tabId){return ['prefix','suffix'].reduce((total,side)=>{const choice=musicEnchantChoice(slot,side,tabId),entry=musicEnchantEntries(slot,side).find(e=>e[0]===choice.name);return total+(entry?Math.max(entry[1],Math.min(entry[2],Number(choice.roll)||entry[1])):0)},0)}
function musicGearEnchantItemTotal(slot,tabId){if(slot==='Blue Echostone')return 0;const item=musicGearItem(slot,tabId);if(!item)return 0;return item.enchantOverride===null||item.enchantOverride===undefined?musicGearEnchantAutoTotal(slot,tabId):Math.max(0,Number(item.enchantOverride)||0)}
function musicEnchantTotal(tabId){return MUSIC_ENCHANT_SLOTS.reduce((s,slot)=>s+musicGearEnchantItemTotal(slot,tabId),0)}
function musicGearMuriasTotal(tabId){return MUSIC_MURIAS_SLOTS.reduce((total,slot)=>total+(musicGearItem(slot,tabId)?.muriasWater?1:0),0)}
function musicGearMuriasApplied(tabId){const override=musicGearTab(tabId).muriasOverride;return override===null||override===undefined?musicGearMuriasTotal(tabId):Math.max(0,Number(override)||0)}
function musicGearReforgeTotal(key,tabId){const tab=musicGearTab(tabId);let total=Number(tab.unassigned?.[key])||0;
 for(const slot of MUSIC_ENCHANT_SLOTS){if(slot==='Blue Echostone')continue;const item=musicGearItem(slot,tabId);if(!item)continue;for(const line of item.reforges||[])if(line.key===key)total+=Number(line.level)||0}
 // A higher Echostone line replaces ALL ordinary matching gear reforges,
 // not their sum. Compare to each individual gear line, not to their total.
 // Legacy unassigned value is retained separately to avoid destructive migration.
 const echo=musicEchoActive(key,tabId);
 if(echo){let equipped=0;for(const slot of MUSIC_ENCHANT_SLOTS){if(slot==='Blue Echostone')continue;for(const line of musicGearItem(slot,tabId)?.reforges||[])if(line.key===key)equipped+=Number(line.level)||0}
  return total-equipped+echo;
 }
 return total;
}
function musicGearValue(key,tabId){const tab=musicGearTab(tabId);
 if(key==='musicBuffEnchants')return tab.enchantOverride===null?musicEnchantTotal(tabId):Number(tab.enchantOverride)||0;
 if(key==='musicMuriasWater')return musicGearMuriasApplied(tabId);
 if(MUSIC_GEAR_REFORGES.includes(key))return musicGearReforgeTotal(key,tabId);
 if(MUSIC_INSTRUMENT_STATS.includes(key))return Number(musicGearItem('Instrument',tabId)?.stats?.[key])||0;
 return null;
}
function musicGearNextItem(source,slot){const g=musicGearState(),id='item-'+g.nextId++;
   g.items[id]=source?JSON.parse(JSON.stringify(source)):{name:slot,setEffect:'',muriasWater:0,enchantOverride:null,prefix:{name:'',roll:0},suffix:{name:'',roll:0},reforges:[{key:'',level:0},{key:'',level:0},{key:'',level:0}],...(slot==='Instrument'?{stats:{}}:{})};return id;
}
function musicGearEditItem(){const slot=MUSIC_ENCHANT_SLOTS[musicEnchantEditStep];return musicGearItem(slot)}
function musicGearOptionList(slot){const g=musicGearState(),tab=musicGearTab(),current=tab.slots[slot],otherEquipped=new Set(Object.entries(tab.slots).filter(([k])=>k!==slot).map(([,id])=>id));return Object.entries(g.items).filter(([id,item])=>item&&item.kind===musicEnchantKind(slot)&&(!otherEquipped.has(id)||id===current)).map(([id,item])=>`<option value="${esc(id)}" ${id===current?'selected':''}>${esc(item.name||slot)}</option>`).join('')}
function musicEnchantRollOptions(slot,side){const choice=musicEnchantChoice(slot,side),entry=musicEnchantEntries(slot,side).find(e=>e[0]===choice.name);if(!entry)return '<option value="0">0</option>';return Array.from({length:entry[2]-entry[1]+1},(_,i)=>{const n=entry[1]+i;return `<option value="${n}" ${Number(choice.roll)===n?'selected':''}>+${n}</option>`}).join('')}
function musicGearReforgeMax(key,slot){const rule=musicGearReforgeRule(slot||'Accessory 1',key);return rule?Number(rule.limitMax??rule.max):0}
function musicGearReforgeLines(item,slot){
 if(slot==='Blue Echostone'){
  const line=item.reforges?.[0]||{key:'',level:0},rule=musicEchoReforgeRule(line.key),keys=MUSIC_ECHO_KEYS.filter(k=>musicEchoReforgeRule(k));
  const gearTotal=line.key?MUSIC_ENCHANT_SLOTS.filter(s=>s!==slot).reduce((total,s)=>total+(musicGearItem(s)?.reforges||[]).filter(r=>r.key===line.key).reduce((a,r)=>a+(Number(r.level)||0),0),0):0;
  const applied=line.key?musicEchoActive(line.key):0;
  return `<div class="music-gear-reforge"><label>Blue Echostone · single reforge<select data-music-gear-reforge="0"><option value="">None</option>${keys.map(k=>`<option value="${k}" ${line.key===k?'selected':''}>${esc(k===MUSIC_ECHO_RATE_KEY?'Inspiring Performance Rate':MUSIC_REFORGE_LABELS[k]||k)}</option>`).join('')}</select></label><label>Level<input type="number" min="${rule?.min||1}" max="${rule?.max||0}" step="1" data-music-gear-level="0" value="${Number(line.level)||0}" ${rule?'':'disabled'}></label><small class="music-reforge-rule">${rule?`Lv ${rule.min}–${rule.max} · no limit break · ${applied?'Echo overrides matching gear total +'+gearTotal:gearTotal?'Gear reforges remain active (echo must exceed each individual matching line)':'Echo reforge active'}`:'Choose one eligible Blue Echostone reforge. No enchantments or Murias Water.'}</small></div>`;
 }
 if(slot==='Wings')return '<p class="hint">These wings cannot be reforged (the supplied item page specifies Reforge ✘).</p>';
 return [0,1,2].map(i=>{
  const line=item.reforges?.[i]||{key:'',level:0},current=musicGearReforgeRule(slot,line.key),used=new Set((item.reforges||[]).filter((x,j)=>j!==i&&x.key).map(x=>x.key));
  const allowed=MUSIC_GEAR_REFORGES.filter(k=>musicGearReforgeRule(slot,k)&&!used.has(k));
  const level=Number(line.level)||0,normal=current?.max??0,limit=current?.limitMax??normal;
  const legacyInvalid=line.key&&!current;
  return `<div class="music-gear-reforge"><label>Line ${i+1} · Reforge<select data-music-gear-reforge="${i}"><option value="">None</option>${allowed.map(k=>`<option value="${k}" ${line.key===k?'selected':''}>${esc(MUSIC_REFORGE_LABELS[k])}</option>`).join('')}${legacyInvalid?`<option value="${esc(line.key)}" selected>⚠ Legacy: ${esc(MUSIC_REFORGE_LABELS[line.key]||line.key)} (ineligible slot)</option>`:''}</select></label><label>Level<input type="number" min="${Number(current?.min||1)}" max="${Number(limit)}" step="1" data-music-gear-level="${i}" value="${esc(level)}" ${line.key?'':'disabled'}></label><small class="music-reforge-rule">${legacyInvalid?'⚠ Existing value retained pending reassignment':current?`Normal Lv ${current.min}–${normal} · ${limit>normal?'✨ Limit Break '+current.limitMin+'–'+limit:'No limit break'}${level>normal&&level<=limit?' · ✨ LIMIT BREAK ACTIVE':''}`:'Choose an eligible reforge'}</small></div>`;
 }).join('');
}
function musicGearSetEffectsEditor(slot,item){const entries=MUSIC_SLOT_SET_EFFECTS[slot]||[];
 if(!entries.length)return '';
 return `<section class="music-gear-set-editor"><h4>Equipment combination effects</h4><p class="hint">Select the bonus actually present on this physical item. The strongest same-name bonus wins; different song bonuses still apply.</p><label>Set bonus / item type<select data-music-gear-set-effect="${esc(slot)}"><option value="">None / inactive</option>${entries.map(e=>`<option value="${e.id}" ${item.setEffect===e.id?'selected':''}>${esc(e.label)}</option>`).join('')}</select></label>${entries.filter(e=>e.id===item.setEffect).map(e=>`<p class="music-gear-set-details">${esc(e.detail)}${e.rate?' · Rate boost is informational; not added to buff strength.':''}</p>`).join('')}</section>`;
}
function musicEnchantEditor(){if(musicEnchantEditStep<0)return '';const slot=MUSIC_ENCHANT_SLOTS[musicEnchantEditStep],item=musicGearEditItem(),g=musicGearState(),id=musicGearTab().slots[slot],used=g.tabs.filter(t=>Object.values(t.slots).includes(id)).length;
 const selected=musicInputs().musicSkillBaseEffectKey||'bo_damage',preview=musicCalcForKey(selected);
 return `<div class="music-enchant-backdrop" id="music-enchant-backdrop"><section class="music-enchant-editor card" role="dialog" aria-modal="true" aria-label="Edit Music Buff Gear"><div class="music-gear-editor-head"><div class="music-enchant-heading"><div><small>Item ${musicEnchantEditStep+1} of ${MUSIC_ENCHANT_SLOTS.length} · ${esc(musicGearTab().name)}</small><h3>${esc(slot)}</h3></div><button type="button" data-music-gear-action="close" aria-label="Close gear editor">×</button></div><div class="music-gear-live-preview"><small>${esc(musicBaseEffects[selected]?.label||selected)} · Live result</small><span>Normal <b>${musicFormat(preview.normal,selected)}</b></span><span>Excellent <b>${musicFormat(preview.excellent,selected)}</b></span><span>Inspiring <b>${musicFormat(preview.inspiring,selected)}</b></span></div></div>${slot==='Blue Echostone'?'':`<div class="music-gear-slot-manual"><label>Manual enchant bonus · this slot<input type="number" min="0" step="0.1" inputmode="decimal" data-music-gear-item-override="${esc(slot)}" placeholder="Auto +${musicGearEnchantAutoTotal(slot)}" value="${item.enchantOverride===null||item.enchantOverride===undefined?'':esc(item.enchantOverride)}"></label>${item.enchantOverride===null||item.enchantOverride===undefined?`<small>Auto +${musicGearEnchantAutoTotal(slot)} · Blank = automatic.</small>`:`<button type="button" data-music-gear-action="auto-item" data-music-gear-slot="${esc(slot)}">Use this item's enchants (+${musicGearEnchantAutoTotal(slot)})</button>`}<small>Overrides this item’s enchant subtotal; reforges and set bonuses are separate. Whole-set override still wins.</small></div>`}<label>Gear name<input type="text" maxlength="64" data-music-gear-name value="${esc(item.name||slot)}"></label><p class="hint">${used>1?'Shared by '+used+' buff sets. Changes appear in every set using this item.':''}</p><label>Equipped physical item<select data-music-gear-equip="${esc(slot)}">${musicGearOptionList(slot)}</select></label><div class="music-gear-editor-quick"><button type="button" data-music-gear-action="copy-item" data-music-gear-slot="${esc(slot)}">Make separate copy</button><button type="button" data-music-gear-action="new-item" data-music-gear-slot="${esc(slot)}">New blank item</button></div>${slot==='Blue Echostone'?'': ['prefix','suffix'].map(side=>{const choice=musicEnchantChoice(slot,side),entries=musicEnchantEntries(slot,side);return `<div class="music-enchant-choice"><label>${side==='prefix'?'Prefix':'Suffix'}<select data-music-enchant-slot="${esc(slot)}" data-music-enchant-side="${side}"><option value="">None</option>${entries.map(e=>`<option value="${esc(e[0])}" ${choice.name===e[0]?'selected':''}>${esc(e[0])} · +${e[1]}${e[1]!==e[2]?'–'+e[2]:''}</option>`).join('')}</select></label><label>Actual roll<select data-music-enchant-roll="${side}" ${choice.name?'':'disabled'}>${musicEnchantRollOptions(slot,side)}</select></label></div>`}).join('')}${slot==='Wings'||slot==='Blue Echostone'?'':`<label class="music-gear-murias"><input type="checkbox" data-music-gear-murias="${esc(slot)}" ${item.muriasWater?'checked':''}><span><strong>Holy Water of Murias</strong><small>+1 Music Buff Effect on this item (maximum 1). Separate from its enchant and reforge bonuses.</small></span></label>`}${musicGearSetEffectsEditor(slot,item)}<h4>${slot==='Blue Echostone'?'Blue Echostone · one reforge':'Reforge lines · up to 3'}</h4><p class="hint">${slot==='Blue Echostone'?'One Blue Echostone line, normal simulator caps only. A higher level overrides matching reforge lines on ordinary equipment; it does not stack.':'Options, normal caps and ✨ limit-break caps are read from the Reforge Simulator. Duplicate effects cannot occupy multiple lines.'}</p>${musicGearReforgeLines(item,slot)}${slot==='Instrument'?`<h4>Instrument grade and upgrades</h4><div class="music-gear-instrument">${MUSIC_INSTRUMENT_STATS.map(k=>{const [,,options]=musicFieldDefs.find(d=>d[0]===k);return `<label>${esc(musicFieldDefs.find(d=>d[0]===k)[1])}${options?`<select data-music-instrument-stat="${k}">${options.map(([name,v])=>`<option value="${v}" ${Number(item.stats?.[k]||0)===v?'selected':''}>${esc(name)}</option>`).join('')}</select>`:`<input type="number" min="0" step="0.1" data-music-instrument-stat="${k}" value="${esc(item.stats?.[k]||0)}">`}</label>`}).join('')}</div>`:''}<div class="music-enchant-total"><strong>Active gear enchant total: +${musicEnchantTotal()}</strong><span>${musicGearTab().enchantOverride===null?'Calculated from equipped items':'Manual override active for this tab'}</span></div><div class="music-enchant-actions"><button type="button" data-music-gear-action="prev" ${musicEnchantEditStep===0?'disabled':''}>← Previous</button><button type="button" class="primary" data-music-gear-action="${musicEnchantEditStep===MUSIC_ENCHANT_SLOTS.length-1?'close':'next'}">${musicEnchantEditStep===MUSIC_ENCHANT_SLOTS.length-1?'Done':'Next →'}</button></div></section></div>`;
}
function musicGearItemSummary(slot){const item=musicGearItem(slot),ench=musicGearEnchantItemTotal(slot),names=['prefix','suffix'].map(side=>item?.[side]?.name).filter(Boolean),lines=(item?.reforges||[]).filter(x=>x.key&&Number(x.level)>0).map(x=>`${MUSIC_REFORGE_LABELS[x.key]||x.key} ${x.level}`),setRule=musicGearSetRule(slot);
 return `<div class="music-gear-item" data-music-slot="${esc(slot)}"><button type="button" class="music-gear-slot-button" data-music-gear-action="edit" data-music-gear-slot="${esc(slot)}" aria-label="Edit ${esc(slot)}: ${esc(item.name||slot)}"><span class="music-gear-icon" aria-hidden="true">${MUSIC_SLOT_ICONS[slot]}</span><strong>${esc(slot)}</strong><small>${esc(item.name||slot)}</small><span class="music-gear-slot-flags">${item?.enchantOverride!==null&&item?.enchantOverride!==undefined?'Manual +'+ench:ench?'Enchants +'+ench:''}${lines.length?' · '+lines.length+'R':''}${setRule?' · ★':''}${slot!=='Wings'&&slot!=='Blue Echostone'&&item?.muriasWater?' · 💧+1':''}</span></button><p class="music-gear-item-description">${names.length?esc(names.join(' + '))+' · ':''}${lines.length?esc(lines.join(' · ')):'No reforge lines'}${setRule?' · '+esc(setRule.label):''}${slot!=='Wings'&&slot!=='Blue Echostone'&&item?.muriasWater?' · Murias +1':''}${slot==='Instrument'?' · Instrument upgrades attached':''}</p></div>`;
}
function musicGearUnassigned(){const tab=musicGearTab(),keys=MUSIC_GEAR_REFORGES.filter(k=>Number(tab.unassigned?.[k])>0);
 const legacy=Number(tab.legacySetEffect)||0;
 if(!keys.length&&!legacy)return '';
 return `<details class="music-gear-unassigned" open><summary>Legacy reforges awaiting equipment assignment / set bonuses (${keys.length+(legacy?1:0)})</summary><p class="hint">Older calculator values stay visible and counted until explicitly assigned, without guessing the physical item. Reforge slot choices use the simulator table.</p>${keys.map(k=>`<div class="music-gear-legacy"><span>${esc(MUSIC_REFORGE_LABELS[k])}: ${tab.unassigned[k]}</span><select data-music-gear-assign="${k}"><option value="">Choose eligible gear slot</option>${musicGearReforgeEligibleSlots(k).map(slot=>`<option value="${esc(slot)}">${esc(slot)}</option>`).join('')}</select></div>`).join('')}${legacy?`<div class="music-gear-legacy"><span>Legacy Battlefield Overture set effect: +${legacy}% (combined by highest named effect, not stacked)</span><button type="button" data-music-gear-action="clear-legacy-set">Replace with equipped slot toggles</button></div>`:''}</details>`;
}
function musicGearCompare(){const key=musicInputs().musicSkillBaseEffectKey||'bo_damage',g=musicGearState();return `<div class="music-gear-compare"><h4>Compare equipped sets · ${esc(musicBaseEffects[key]?.label||key)}</h4><div class="music-gear-compare-scroll"><table><thead><tr><th>Set</th><th>Enchant</th><th>Murias</th><th>Normal</th><th>Excellent</th><th>Inspiring</th></tr></thead><tbody>${g.tabs.map(tab=>{const r=musicCalcForKey(key,tab.id);return `<tr ${tab.id===g.active?'class="active"':''}><th>${esc(tab.name)}</th><td>+${musicGearValue('musicBuffEnchants',tab.id)}</td><td>+${musicGearMuriasApplied(tab.id)}</td><td>${musicFormat(r.normal,key)}</td><td>${musicFormat(r.excellent,key)}</td><td>${musicFormat(r.inspiring,key)}</td></tr>`}).join('')}</tbody></table></div></div>`}
function musicGearPanel(){const g=musicGearState(),tab=musicGearTab(),ench=musicEnchantTotal(),rate=musicGearInspiringRate();return `<section class="card music-calc-card music-gear-panel"><div class="music-gear-panel-heading"><h3>Equipment · ${esc(tab.name)}</h3><small>Tap any slot to edit its enchants, reforges, and bonuses.</small></div><div class="music-gear-tabs" role="group" aria-label="Music gear sets">${g.tabs.map(t=>`<button type="button" data-music-gear-tab="${esc(t.id)}" class="${t.id===g.active?'primary':''}" aria-pressed="${t.id===g.active}">${esc(t.name)}</button>`).join('')}</div><div class="music-gear-equipped" aria-label="Interactive music equipment slots">${MUSIC_ENCHANT_SLOTS.map(musicGearItemSummary).join('')}</div><div class="music-gear-totals music-gear-totals-compact"><span>Equipped enchants <strong>+${ench}</strong></span><label>Overall Enchant Effects override<input type="number" step="0.1" min="0" inputmode="decimal" data-music-gear-override value="${tab.enchantOverride===null?'':tab.enchantOverride}" placeholder="Auto +${ench}" aria-label="Overall Enchant Effects override"></label>${tab.enchantOverride===null?'<small>Automatic total</small>':'<button type="button" data-music-gear-action="auto">Use equipped total</button>'}<span>Applied <strong>+${musicGearValue('musicBuffEnchants')}</strong></span><div class="music-gear-murias-total"><span>Murias Water <strong>+${musicGearMuriasTotal()}</strong> / ${MUSIC_MURIAS_SLOTS.length} slots</span><label>Whole-set Murias override<input type="number" step="1" min="0" inputmode="numeric" data-music-murias-override placeholder="Auto +${musicGearMuriasTotal()}" aria-label="Whole-set Murias Water override" value="${tab.muriasOverride===null||tab.muriasOverride===undefined?'':esc(tab.muriasOverride)}"></label>${tab.muriasOverride===null||tab.muriasOverride===undefined?'':`<button type="button" data-music-gear-action="auto-murias">Use slot total</button>`}<span>Applied <strong>+${musicGearMuriasApplied()}</strong></span></div>${rate?`<small>Inspiring Rate +${rate} (not buff strength)</small>`:''}</div>${musicGearUnassigned()}<details class="music-gear-more" ${musicManageSetsOpen?'open':''}><summary>Manage sets · compare bonuses</summary><div class="music-gear-tab-tools"><label>Set name<input maxlength="48" data-music-gear-tab-name value="${esc(tab.name)}"></label><button type="button" data-music-gear-action="copy-tab">Copy tab</button><button type="button" data-music-gear-action="delete-tab" ${g.tabs.length===1?'disabled':''}>Delete tab</button></div>${musicGearCompare()}</details>${musicEnchantEditor()}</section>`}

function musicEnchantSet(slot,side,name,roll){const entry=musicEnchantEntries(slot,side).find(e=>e[0]===name),item=musicGearItem(slot);if(!item)return;item[side]=entry?{name:entry[0],roll:Math.max(entry[1],Math.min(entry[2],Number(roll)||entry[1]))}:{name:'',roll:0}}
function musicInputs(){const saved=state.musicBuffLab.inputs||{};
 for(const key of ['musicKnowledgeReforge','musicKnowledgeNormalReforge','musicKnowledgeExcellentReforge','musicKnowledgeInspiringReforge'])delete saved[key];
 state.musicBuffLab.inputs={...musicDefaultInputs,...saved};return state.musicBuffLab.inputs}
function musicValue(key,tabId){const g=musicGearValue(key,tabId);if(g!==null)return g;const v=musicInputs()[key];return typeof v==='number'?v:Number(v)||0}
function musicCalcForKey(key,tabId){const data=musicBaseEffects[key];if(!data)return {totalStat:0,normal:0,excellent:0,inspiring:0};const base=data.value,total=musicValue('musicGrandmaster',tabId)+musicValue('musicPlayingRankBuff',tabId)+musicValue('musicSongRankBuff',tabId)+musicValue('musicPotionBuff',tabId)+musicValue('musicCairbreBugle',tabId)+musicValue('roseBraceletBuff',tabId)+musicValue('musicBuffTitleEffect',tabId)+musicValue('musicInstrumentUpgrades',tabId)+musicValue('musicBuffEnchants',tabId)+musicValue('playingInstrumentReforge',tabId)+musicValue('homesteadMusicBuffEffect',tabId)+musicValue('fleurGrassTiaraBuff',tabId)+musicGearSetStat(key,tabId)+musicValue('fairyDragonSonicEffectBuff',tabId)+musicValue('harmonicSaintLinkEffect',tabId)+musicValue('musicDollBags',tabId)+musicValue('musicMuriasWater',tabId),harmony=musicValue('fairyDragonHarmonyEffectBuff',tabId),item=musicValue('itemGradeQuality',tabId),special=musicValue('musicSpecialUpgrades',tabId);
 // March Song calculator models walking speed only; legacy mount speed is not counted.
 const marchAdd=key==='march_ally'?musicValue('marchWalkingSpeed',tabId)*0.01:0;
 // Retain existing reforge coefficients. Enduring Defense adds +1 base Defense per level (max 3).
 const skillAdd=key==='enduring_def'?musicValue('enduringDefenseReforge',tabId):
  key==='enduring_prot'?musicValue('enduringProtectionReforge',tabId):
  key==='enduring_recovery'?musicValue('enduringMpRecoveryReforge',tabId)*0.10:
  key==='enduring_stamina_recovery'?musicValue('enduringStaminaRecoveryReforge',tabId)*0.10:
  key==='harvest_solo'||key==='harvest_party'?musicValue('harvestGatheringSpeedReforge',tabId)*0.01:
  key==='vivace_magic'?musicValue('vivaceMagicCastingReforge',tabId)*0.01:
  key==='vivace_alchemy'?musicValue('vivaceAlchemyCastingReforge',tabId)*0.01:0;
 const effectiveBase=base+marchAdd+skillAdd;
 // February 2026's instrument-exclusive upgrade benefits Battlefield Overture
 // and Vivace only. Shared music-buff-effect sources still apply to every song.
 const applicableSpecial=(key.startsWith('bo_')||key.startsWith('vivace_'))?special:0;
 const calc=(performance,tierEffect)=>((((1+total*0.01)*effectiveBase*(performance+tierEffect*0.01))+((harmony*0.01)*effectiveBase))*(1+(item*0.01)+(applicableSpecial*0.01)));
 return {totalStat:total+harmony,simpleTotal:total,harmony,data,normal:calc(1.0,musicValue('musicNormalEffect',tabId)),excellent:calc(1.1,musicValue('musicExcellentEffect',tabId)),inspiring:calc(1.3,musicValue('musicInspiringEffect',tabId))};
}
function musicFormat(calcValue,key){const data=musicBaseEffects[key]||{percent:false,digits:2};const number=data.percent?calcValue*100:calcValue;return number.toLocaleString(undefined,{minimumFractionDigits:data.digits,maximumFractionDigits:data.digits})+(data.percent?'%':'')}
function musicPossessive(){const n=(state.characterName||'').trim();return n?`${n}'s`:'your'}
function musicSkillIcon(skill){return craftIcon(skill)}
function musicLabSlot(key){const skill=musicSimSkills.find(s=>s.id===state.musicBuffLab.slots?.[key]);return `<button type="button" class="craft-slot ${skill?'assigned':''}" data-music-key="${esc(key)}" aria-label="${esc(craftKeyLabel(key,state.musicBuffLab))}: ${skill?esc(skill.name):'Empty slot'}" title="${skill?esc(skill.name):'Drop a skill here'}"><small>${esc(craftKeyLabel(key,state.musicBuffLab))}</small>${skill?musicSkillIcon(skill):'<span class="craft-empty">+</span>'}<span class="craft-cool" data-music-cool="${esc(key)}"></span></button>`}
function musicBuffSections(){const inputs=musicInputs();const groupA=['musicGrandmaster','musicPlayingRankBuff','musicSongRankBuff','musicPotionBuff','musicCairbreBugle','roseBraceletBuff','fairyDragonSonicEffectBuff'];
 const groupB=['musicBuffTitleEffect','homesteadMusicBuffEffect','fleurGrassTiaraBuff','fairyDragonHarmonyEffectBuff','harmonicSaintLinkEffect'];
 const groupC=['musicDollBags'];
 const groups=[['Core Buff Effect Sources',groupA],['Additional Buff Sources',groupB],['Other Effects',groupC]];
 const fieldMap=Object.fromEntries(musicFieldDefs.map(d=>[d[0],d]));
 const nonzero=Object.entries(inputs).filter(([key,value])=>[...groupA,...groupB,...groupC].includes(key)&&Number(value)>0).length;
 return `<details class="card music-calc-card music-calc-extra" ${musicExtraSourcesOpen?'open':''}><summary>Other buff sources &amp; settings${nonzero?' · '+nonzero+' configured':''}</summary>${groups.map(([title,keys])=>`<fieldset class="music-extra-group"><legend>${title}</legend><div class="music-calc-grid">${keys.map(key=>{const [id,label,options,min,max]=fieldMap[key];const val=inputs[id]??0;return `<label><span>${esc(label)}</span>${options?`<select data-music-input="${id}">${options.map(([name,value])=>`<option value="${value}" ${String(val)===String(value)?'selected':''}>${esc(name)}</option>`).join('')}</select>`:`<input type="number" data-music-input="${id}" value="${esc(val)}" min="${min??0}" ${max!==undefined?`max="${max}"`:''} step="0.1">`}</label>`}).join('')}</div></fieldset>`).join('')}</details>`}

function musicSpecificFieldPanel(){return musicGearPanel()}
function musicBuffResultPanel(){const selected=musicInputs().musicSkillBaseEffectKey||'bo_damage';const calc=musicCalcForKey(selected);return `<section class="card music-calc-card music-result-dock" aria-label="Live music buff bonuses"><div class="music-result-heading"><label><span>Buff preview · ${esc(musicGearTab().name)}</span><select data-music-input="musicSkillBaseEffectKey" aria-label="Music skill to calculate">${Object.entries(musicBaseEffects).map(([k,v])=>`<option value="${k}" ${selected===k?'selected':''}>${esc(v.label)}</option>`).join('')}</select></label></div><div class="music-result-strip"><div><small>Total Music Buff Effect</small><strong>${musicFormat(calc.totalStat,'enduring_def').replace('.0','')}</strong></div><div><small>Normal</small><strong>${musicFormat(calc.normal,selected)}</strong></div><div><small>Excellent</small><strong>${musicFormat(calc.excellent,selected)}</strong></div><div><small>Inspiring</small><strong>${musicFormat(calc.inspiring,selected)}</strong></div></div><div class="music-gear-tier-values">${[['musicNormalEffect','Normal'],['musicExcellentEffect','Excellent'],['musicInspiringEffect','Inspiring']].map(([k,label])=>`<span>${label} reforge <strong>+${musicValue(k)}</strong></span>`).join('')}<span>Murias Water <strong>+${musicGearMuriasApplied()}</strong>${musicGearTab().muriasOverride===null||musicGearTab().muriasOverride===undefined?'':' (manual)'}</span></div></section>`}

function musicSimScene(){return `<div class="music-stage" id="music-stage"><div class="music-bard" id="music-bard"><div class="music-bard-head"></div><div class="music-bard-hair"></div><div class="music-bard-body"></div><div class="music-bard-arm left"></div><div class="music-bard-arm right"></div><div class="music-bard-leg left"></div><div class="music-bard-leg right"></div><div class="music-bard-instrument"></div><div class="music-notes"><span>♪</span><span>♫</span><span>♬</span></div></div><div class="music-overlay" id="music-overlay" aria-live="polite"></div></div>`}
function musicBuffLabView(){const profile=state.musicBuffLab;return `<h2>Harmonic Saint · Rate isn't a Lie</h2><p class="muted">Fine-tune your music buffs, then take the stage and bring them to life.</p><p class="hint sim-rate-disclaimer">Any similarities to in game rates are purely an accident.</p><div class="music-lab"><details class="music-calculator-details" id="music-calculator" ${(companionMobileMode()||profile.calculatorOpen)?'open':''}><summary>Music Buff Effect Calculator</summary><div class="music-calculator-body music-compact-workspace">${musicBuffResultPanel()}${musicSpecificFieldPanel()}${musicBuffSections()}</div></details><section class="card music-sim-card"><h3>Buff Simulator</h3><p class="hint">Assign Bard skills to your hotbar, press Begin, then tap a hotkey or use your keyboard. This simulator shows the current haunting / inspiring buff text using your calculator values.</p><div class="craft-layout music-sim-layout"><section class="craft-primary"><div class="craft-bar-head"><strong>Skill Bar</strong><button type="button" id="music-key-bindings">Customize key bindings</button><button id="music-drawer-toggle" aria-expanded="${musicBuffDrawer}" aria-controls="music-drawer">${musicBuffDrawer?'Close skills':'Skills ☷'}</button></div><div class="craft-hotbar"><div class="craft-hotbar-row">${craftKeys.slice(12).map(musicLabSlot).join('')}</div><div class="craft-hotbar-row">${craftKeys.slice(0,12).map(musicLabSlot).join('')}</div></div><p class="hint">Drag or tap Bard skills to assign them. During a performance, tap a hotkey to play. Long-press or right-click a slot to clear it during setup.</p>${musicSimScene()}<div class="craft-bottom"><button class="primary" id="music-begin">Begin</button><button id="music-finish" hidden>Finish</button><span class="hint" id="music-timer"></span></div></section><aside class="craft-drawer ${musicBuffDrawer?'open':''}" id="music-drawer" ${musicBuffDrawer?'':'hidden'}><div class="craft-drawer-head"><strong>Bard skills</strong><button id="music-drawer-close" aria-label="Close skill drawer">×</button></div><p class="hint">Drag a skill onto a slot, or tap a skill and then its slot.</p><div class="craft-drawer-list">${musicSimSkills.map(skill=>`<div class="craft-skill-pick ${musicBuffSelected===skill.id?'selected':''}" draggable="true" data-music-skill="${skill.id}" tabindex="0" role="button">${musicSkillIcon(skill)}<div><strong>${esc(skill.name)}</strong><small>${skill.cd}s cooldown · ${esc(skill.shape)}</small><span class="hint">${esc(skill.note)}</span></div></div>`).join('')}</div></aside></div></section></div>`}
function musicBuffOverlay(skillId){const owner=musicPossessive();const line=(text)=>`<div>${esc(text)}</div>`;const calcMarch=musicCalcForKey('march_ally'),calcDef=musicCalcForKey('enduring_def'),calcProt=musicCalcForKey('enduring_prot'),calcRec=musicCalcForKey('enduring_recovery'),calcStamina=musicCalcForKey('enduring_stamina_recovery'),calcDmg=musicCalcForKey('bo_damage'),calcCrit=musicCalcForKey('bo_crit'),calcViv=musicCalcForKey('vivace_speed'),calcVivMagic=musicCalcForKey('vivace_magic'),calcVivAlchemy=musicCalcForKey('vivace_alchemy'),calcHarvest=musicCalcForKey('harvest_party'),calcLullaby=musicCalcForKey('lullaby_damage');
 const box=(body)=>`<div class="music-overlay-block">${body}</div>`;
 switch(skillId){
  case 'march': return box(`<div>${esc(`The haunting sound of ${owner} March Song fills the air.`)}</div>${line(`Your Movement Speed increased by ${musicFormat(calcMarch.inspiring,'march_ally')}.`)}`);
  case 'enduring': return box(`<div>${esc(`The haunting sound of ${owner} Enduring Melody fills the air.`)}</div>${line(`Your Defense increased by ${musicFormat(calcDef.inspiring,'enduring_def')}.`)}${line(`Your Protection increased by ${musicFormat(calcProt.inspiring,'enduring_prot')}.`)}${line(`Magic defense increased by ${musicFormat(calcDef.inspiring,'enduring_def')}.`)}${line(`Magic protection increased by ${musicFormat(calcProt.inspiring,'enduring_prot')}.`)}${line(`Your MP Recovery Speed increased by ${musicFormat(calcRec.inspiring,'enduring_recovery')}.`)}${line(`Your Stamina Recovery Speed increased by ${musicFormat(calcStamina.inspiring,'enduring_stamina_recovery')}.`)}`);
  case 'vivace': return box(`<div>${esc(`The haunting sound of ${owner} Vivace fills the air.`)}</div>${line(`Your Magic Attack increased by ${musicFormat(calcDmg.inspiring,'bo_damage')}.`)}${line(`Your Alchemic Damage increased by ${musicFormat(calcDmg.inspiring,'bo_damage')}.`)}${line(`Your Magic Charging Speed increased by ${musicFormat(calcVivMagic.inspiring,'vivace_magic')}.`)}${line(`Your Alchemic Charging Speed increased by ${musicFormat(calcVivAlchemy.inspiring,'vivace_alchemy')}.`)}${line(`Your Attack Speed increased by ${musicFormat(calcViv.inspiring,'vivace_speed')}.`)}`);
  case 'battlefield': return box(`<div>${esc(`The haunting sound of ${owner} Battlefield Overture fills the air.`)}</div>${line(`Your Min ATT increased by ${musicFormat(calcDmg.inspiring,'bo_damage')}.`)}${line(`Your Max ATT increased by ${musicFormat(calcDmg.inspiring,'bo_damage')}.`)}${line(`Your critical chance increased by ${musicFormat(calcCrit.inspiring,'bo_crit')}.`)}`);
  case 'harvest': return box(`<div>${esc(`The haunting sound of ${owner} Harvest Song fills the air.`)}</div>${line('Your Gathering Success Rate increased by 5.00%.')}${line('Your Production Success Rate increased by 5.00%.')}${line(`Your Gathering Speed increased by ${musicFormat(calcHarvest.inspiring,'harvest_party')}.`)}`);
  case 'lullaby': return box(`<div>${esc(`The haunting sound of ${owner} Lullaby fills the air.`)}</div>${line(`Lullaby Damage increased by ${musicFormat(calcLullaby.inspiring,'lullaby_damage')}.`)}`);
  case 'dischord': return box(`<div>${esc(`The haunting sound of ${owner} Dischord fills the air.`)}</div>${line('Dischord ripples outward with a harsh, unsettling performance.')}`);
  case 'dance': return box(`<div>${esc(`${owner[0].toUpperCase()+owner.slice(1)} Dance of Death sends the stage into motion.`)}</div>${line('The performance erupts wildly as the rhythm takes over.')}`);
  case 'fantastic': return box(`<div>${esc(`The haunting sound of ${owner} Fantastic Chorus fills the air.`)}</div>${line('Fantastic Chorus resonates through the field.')}`);
  case 'enthralling': return box(`<div>${esc(`The haunting sound of ${owner} Enthralling Performance fills the air.`)}</div>${line('The audience is captivated by the performance.')}`);
  case 'encore': return box(`<div>${esc(`The haunting sound of ${owner} Encore fills the air.`)}</div>${line('Encore rings out, urging the melody onward.')}`);
  case 'instrument': return box(`<div>${esc(`${owner[0].toUpperCase()+owner.slice(1)} instrument practice fills the air with a lively sound.`)}</div>`);
  case 'song': return box(`<div>${esc(`The haunting sound of ${owner} Song fills the air.`)}</div>`);
  default: return box(`<div>${esc(`The haunting sound of ${owner} performance fills the air.`)}</div>`);
 }
}
function musicBuffUpdate(){if(state.page!=='rotation'||rotationView!=='music-lie')return;const begin=$('music-begin'),finish=$('music-finish');if(begin)begin.hidden=!!musicBuffSession;if(finish)finish.hidden=!musicBuffSession;const bindings=$('music-key-bindings');if(bindings&&bindings.disabled!==!!musicBuffSession)bindings.disabled=!!musicBuffSession;for(const k of craftKeys){const el=document.querySelector(`[data-music-cool="${CSS.escape(k)}"]`);if(!el)continue;const skill=musicSimSkills.find(s=>s.id===state.musicBuffLab.slots?.[k]);const left=skill&&musicBuffSession?Math.max(0,(musicBuffSession.ready[skill.id]||0)-performance.now())/1000:0;el.textContent=left?left.toFixed(1)+'s':'';el.closest('.craft-slot')?.classList.toggle('cooling',left>0)}}
function musicBuffBegin(){if(musicBuffSession)musicBuffEnd();musicBuffSession={start:performance.now(),ready:{},clock:setInterval(musicBuffUpdate,100)};$('music-begin').hidden=true;$('music-finish').hidden=false;musicBuffUpdate()}
// End live sessions before route/Arcana changes so timers and practice credit belong to their original activity.
function finishInteractivePractice(){if(craftSession)craftEnd();if(musicBuffSession)musicBuffEnd();}
function musicBuffEnd(){if(!musicBuffSession)return;clearInterval(musicBuffSession.clock);musicBuffSession=null;if($('music-begin'))$('music-begin').hidden=false;if($('music-finish'))$('music-finish').hidden=true;if($('music-timer'))$('music-timer').textContent='';const overlay=$('music-overlay');if(overlay)overlay.innerHTML='';musicBuffStopPerformance();save()}
function musicBuffStopPerformance(){const stage=$('music-stage'),overlay=$('music-overlay');if(stage)stage.classList.remove('pulse','acting','hop','spin','riff','performing');if(overlay)overlay.innerHTML='';if(musicBuffSession)musicBuffSession.playing=null}
function musicBuffPulse(skillId){const overlay=$('music-overlay'),stage=$('music-stage');if(!overlay||!stage)return;musicBuffStopPerformance();overlay.innerHTML=musicBuffOverlay(skillId);const move=['hop','spin','riff'][Math.floor(Math.random()*3)];void stage.offsetWidth;stage.classList.add('pulse','acting','performing',move);if(musicBuffSession)musicBuffSession.playing=skillId}
function musicBuffFire(skill){if(!musicBuffSession)return;const now=performance.now();if((musicBuffSession.ready[skill.id]||0)>now)return;musicBuffSession.ready[skill.id]=now+(Number(skill.cd)||0)*1000;musicBuffPulse(skill.id);musicBuffUpdate()}
function musicBuffKeyDown(e){if(state.page!=='rotation'||rotationView!=='music-lie'||!musicBuffSession||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;const key=craftInputSlot(e,state.musicBuffLab);if(!key)return;const skill=musicSimSkills.find(s=>s.id===state.musicBuffLab.slots?.[key]);if(!skill)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;musicBuffFire(skill)}
function musicBuffAssign(key,id){if(musicBuffSession||!craftKeys.includes(key)||!musicSimSkills.find(s=>s.id===id))return;state.musicBuffLab.slots[key]=id;save();render()}
function musicBuffMove(from,to){if(musicBuffSession||from===to)return;const slots=state.musicBuffLab.slots||{};const prev=slots[to];slots[to]=slots[from];if(prev)slots[from]=prev;else delete slots[from];save();render()}
function musicBuffClear(key){if(musicBuffSession)return;delete state.musicBuffLab.slots[key];save();render()}
// Rate Isn't a Lie uses the same mobile assignment gestures as Rotation Crafter,
// but playback calls musicBuffFire directly (music skills do not charge).
let musicTouchDrag=null,musicTouchLongPress=null,musicTouchSuppressClickUntil=0;
function musicTouchEnd(cancelled=false){
 const d=musicTouchDrag;if(!d)return;musicTouchDrag=null;clearTimeout(musicTouchLongPress);
 d.ghost?.remove();document.querySelectorAll('.music-touch-target').forEach(el=>el.classList.remove('music-touch-target'));
 if(cancelled||!d.moved)return;
 musicTouchSuppressClickUntil=performance.now()+450;
 const target=document.elementFromPoint(d.x,d.y)?.closest('[data-music-key]');if(!target)return;
 if(d.kind==='skill')musicBuffAssign(target.dataset.musicKey,d.value);
 else musicBuffMove(d.value,target.dataset.musicKey);
 musicBuffSelected=null;
}
function musicTouchBind(){
 document.querySelectorAll('[data-music-skill]').forEach(el=>{
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.button!==0||musicBuffSession)return;
   musicTouchDrag={pointer:e.pointerId,kind:'skill',value:el.dataset.musicSkill,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,ghost:null};el.setPointerCapture?.(e.pointerId)});
  el.addEventListener('pointermove',e=>{const d=musicTouchDrag;if(!d||d.pointer!==e.pointerId)return;
   d.x=e.clientX;d.y=e.clientY;if(!d.moved&&Math.hypot(d.x-d.startX,d.y-d.startY)>9){d.moved=true;d.ghost=document.createElement('div');d.ghost.className='craft-touch-ghost';d.ghost.textContent=el.querySelector('strong')?.textContent||'Bard skill';document.body.appendChild(d.ghost)}
   if(d.moved){e.preventDefault();d.ghost.style.left=d.x+'px';d.ghost.style.top=d.y+'px';document.querySelectorAll('.music-touch-target').forEach(n=>n.classList.remove('music-touch-target'));document.elementFromPoint(d.x,d.y)?.closest('[data-music-key]')?.classList.add('music-touch-target')}});
  el.addEventListener('pointerup',e=>{if(musicTouchDrag?.pointer===e.pointerId)musicTouchEnd()});
  el.addEventListener('pointercancel',e=>{if(musicTouchDrag?.pointer===e.pointerId)musicTouchEnd(true)});
 });
 document.querySelectorAll('[data-music-key]').forEach(el=>{
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.button!==0)return;const key=el.dataset.musicKey;
   if(musicBuffSession){if(!musicBuffSelected){const skill=musicSimSkills.find(s=>s.id===state.musicBuffLab.slots?.[key]);if(skill){e.preventDefault();musicBuffFire(skill);el.classList.add('craft-touch-pressed');el.setPointerCapture?.(e.pointerId)}}return}
   if(musicBuffSelected||!state.musicBuffLab.slots?.[key])return;
   musicTouchDrag={pointer:e.pointerId,kind:'slot',value:key,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,ghost:null};el.setPointerCapture?.(e.pointerId);
   musicTouchLongPress=setTimeout(()=>{if(musicTouchDrag?.pointer===e.pointerId&&!musicTouchDrag.moved){musicTouchEnd(true);musicTouchSuppressClickUntil=performance.now()+450;musicBuffClear(key)}},650);
  });
  el.addEventListener('pointermove',e=>{const d=musicTouchDrag;if(!d||d.pointer!==e.pointerId||d.kind!=='slot')return;
   d.x=e.clientX;d.y=e.clientY;if(!d.moved&&Math.hypot(d.x-d.startX,d.y-d.startY)>10){clearTimeout(musicTouchLongPress);d.moved=true;d.ghost=document.createElement('div');d.ghost.className='craft-touch-ghost';d.ghost.textContent=d.value;document.body.appendChild(d.ghost)}
   if(d.moved){e.preventDefault();d.ghost.style.left=d.x+'px';d.ghost.style.top=d.y+'px';document.querySelectorAll('.music-touch-target').forEach(n=>n.classList.remove('music-touch-target'));document.elementFromPoint(d.x,d.y)?.closest('[data-music-key]')?.classList.add('music-touch-target')}});
  el.addEventListener('pointerup',e=>{clearTimeout(musicTouchLongPress);el.classList.remove('craft-touch-pressed');if(musicTouchDrag?.pointer===e.pointerId)musicTouchEnd()});
  el.addEventListener('pointercancel',e=>{clearTimeout(musicTouchLongPress);el.classList.remove('craft-touch-pressed');if(musicTouchDrag?.pointer===e.pointerId)musicTouchEnd(true)});
 });
}
// Keep the independent gear editor scroll position when an input change refreshes live totals.
// The app replaces the editor DOM during render; without this, scrollTop resets to zero.
function musicGearRefresh(){
 const editor=document.querySelector('#music-enchant-backdrop .music-enchant-editor');
 const slot=editor&&musicEnchantEditStep>=0?MUSIC_ENCHANT_SLOTS[musicEnchantEditStep]:null;
 const top=editor?editor.scrollTop:0;
 const pageX=window.scrollX,pageY=window.scrollY;
 // Details nodes are recreated on refresh: capture their open states first.
 const extra=document.querySelector('.music-calc-extra');
 const sets=document.querySelector('.music-gear-more');
 if(extra)musicExtraSourcesOpen=extra.open;
 if(sets)musicManageSetsOpen=sets.open;
 const active=document.activeElement;
 const attrs=['data-music-gear-level','data-music-gear-item-override','data-music-enchant-roll','data-music-instrument-stat','data-music-gear-name'];
 const attr=active&&attrs.find(a=>active.hasAttribute?.(a));
 const focusValue=attr?active.getAttribute(attr):null;
 const selection=attr&&active.tagName==='INPUT'&&active.type==='text'?{start:active.selectionStart,end:active.selectionEnd}:null;
 render();
 if(slot&&MUSIC_ENCHANT_SLOTS[musicEnchantEditStep]===slot){
  const next=document.querySelector('#music-enchant-backdrop .music-enchant-editor');
  if(next){next.scrollTop=top;
   if(attr){const field=Array.from(next.querySelectorAll(`[${attr}]`)).find(el=>el.getAttribute(attr)===focusValue);if(field){field.focus({preventScroll:true});if(selection)field.setSelectionRange(selection.start,selection.end)}}
  }
 }
 window.scrollTo(pageX,pageY);
}
function musicBuffBind(){if(state.page!=='rotation'||(rotationView!=='music-lie'&&rotationView!=='music-calc'))return;$('music-key-bindings')?.addEventListener('click',()=>{if(!musicBuffSession)craftEditBindings(state.musicBuffLab,k=>musicSimSkills.find(x=>x.id===state.musicBuffLab.slots?.[k])?.name,render);});document.querySelectorAll('[data-music-gear-tab]').forEach(el=>el.addEventListener('click',()=>{musicGearState().active=el.dataset.musicGearTab;musicEnchantEditStep=-1;save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-action]').forEach(el=>el.addEventListener('click',()=>{const g=musicGearState(),tab=musicGearTab(),act=el.dataset.musicGearAction,slot=el.dataset.musicGearSlot;
 if(act==='edit')musicEnchantEditStep=MUSIC_ENCHANT_SLOTS.indexOf(slot);
 else if(act==='close')musicEnchantEditStep=-1;
 else if(act==='next')musicEnchantEditStep=Math.min(MUSIC_ENCHANT_SLOTS.length-1,musicEnchantEditStep+1);
 else if(act==='prev')musicEnchantEditStep=Math.max(0,musicEnchantEditStep-1);
 else if(act==='copy-item'||act==='new-item'){const original=act==='copy-item'?musicGearItem(slot):null;const id=musicGearNextItem(original,slot);g.items[id].kind=musicEnchantKind(slot);if(act==='copy-item')g.items[id].name=(g.items[id].name||slot)+' · copy';tab.slots[slot]=id;musicEnchantEditStep=MUSIC_ENCHANT_SLOTS.indexOf(slot)}
 else if(act==='copy-tab'&&g.tabs.length<16){const id='set-'+Date.now()+'-'+g.tabs.length;g.tabs.push({id,name:tab.name+' · copy',slots:{...tab.slots},unassigned:{...tab.unassigned},enchantOverride:tab.enchantOverride,muriasOverride:tab.muriasOverride??null,legacySetEffect:tab.legacySetEffect||0});g.active=id;musicEnchantEditStep=-1}
 else if(act==='delete-tab'&&g.tabs.length>1){g.tabs=g.tabs.filter(t=>t.id!==tab.id);g.active=g.tabs[0].id;musicEnchantEditStep=-1}
 else if(act==='auto')tab.enchantOverride=null;
 else if(act==='auto-murias')tab.muriasOverride=null;
 else if(act==='auto-item'&&slot){const item=musicGearItem(slot);if(item)item.enchantOverride=null;}
  else if(act==='clear-legacy-set')tab.legacySetEffect=0;
 save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-equip]').forEach(el=>el.addEventListener('change',()=>{const slot=el.dataset.musicGearEquip,g=musicGearState(),it=g.items[el.value];if(it&&it.kind===musicEnchantKind(slot)){musicGearTab().slots[slot]=el.value;save();musicGearRefresh()}}));
 document.querySelectorAll('[data-music-gear-tab-name]').forEach(el=>el.addEventListener('change',()=>{musicGearTab().name=el.value.trim().slice(0,48)||'Buff Set';save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-name]').forEach(el=>el.addEventListener('change',()=>{const item=musicGearEditItem();item.name=el.value.trim().slice(0,64)||MUSIC_ENCHANT_SLOTS[musicEnchantEditStep];save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-override]').forEach(el=>el.addEventListener('change',()=>{musicGearTab().enchantOverride=el.value.trim()===''?null:Math.max(0,Number(el.value)||0);save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-item-override]').forEach(el=>el.addEventListener('change',()=>{const item=musicGearEditItem(),slot=MUSIC_ENCHANT_SLOTS[musicEnchantEditStep];if(!item||el.dataset.musicGearItemOverride!==slot)return;item.enchantOverride=el.value.trim()===''?null:Math.max(0,Number(el.value)||0);save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-murias-override]').forEach(el=>el.addEventListener('change',()=>{const raw=el.value.trim(),parsed=Number(raw);musicGearTab().muriasOverride=raw===''?null:Number.isFinite(parsed)?Math.max(0,parsed):null;save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-murias]').forEach(el=>el.addEventListener('change',()=>{const slot=el.dataset.musicGearMurias,item=musicGearEditItem();if(!item||slot==='Wings'||slot!==MUSIC_ENCHANT_SLOTS[musicEnchantEditStep])return;item.muriasWater=el.checked?1:0;save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-assign]').forEach(el=>el.addEventListener('change',()=>{const key=el.dataset.musicGearAssign,slot=el.value,g=musicGearState(),tab=musicGearTab(),original=musicGearItem(slot);if(!original||!tab.unassigned[key])return;const index=[0,1,2].find(i=>!original.reforges[i]?.key);if(index===undefined||!musicGearReforgeRule(slot,key)||(original.reforges||[]).some(line=>line.key===key)){el.value='';return;}let item=original;const itemId=tab.slots[slot];if(g.tabs.filter(t=>Object.values(t.slots).includes(itemId)).length>1){const id=musicGearNextItem(item,slot);item=g.items[id];item.kind=musicEnchantKind(slot);item.name=(item.name||slot)+' · assigned';tab.slots[slot]=id;}const allocated=Math.min(musicGearReforgeRule(slot,key).max,Number(tab.unassigned[key])||0);item.reforges[index]={key,level:allocated};const remainder=(Number(tab.unassigned[key])||0)-allocated;if(remainder>0)tab.unassigned[key]=remainder;else delete tab.unassigned[key];save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-enchant-slot]').forEach(el=>el.addEventListener('change',()=>{const slot=el.dataset.musicEnchantSlot,side=el.dataset.musicEnchantSide;musicEnchantSet(slot,side,el.value,0);save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-enchant-roll]').forEach(el=>el.addEventListener('change',()=>{const slot=MUSIC_ENCHANT_SLOTS[musicEnchantEditStep],side=el.dataset.musicEnchantRoll;musicEnchantSet(slot,side,musicEnchantChoice(slot,side).name,Number(el.value));save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-reforge]').forEach(el=>el.addEventListener('change',()=>{const item=musicGearEditItem(),slot=MUSIC_ENCHANT_SLOTS[musicEnchantEditStep],i=Number(el.dataset.musicGearReforge);const key=el.value,eligible=slot==='Blue Echostone'?musicEchoReforgeRule(key):musicGearReforgeRule(slot,key),duplicate=(item.reforges||[]).some((r,j)=>j!==i&&r.key===key);if(key&&(!eligible||duplicate)){musicGearRefresh();return}item.reforges[i]={key:eligible?key:'',level:eligible?Math.max(eligible.min,Math.min(eligible.max,Number(item.reforges[i]?.level)||1)):0};save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-level]').forEach(el=>el.addEventListener('change',()=>{const item=musicGearEditItem(),slot=MUSIC_ENCHANT_SLOTS[musicEnchantEditStep],i=Number(el.dataset.musicGearLevel),line=item.reforges?.[i],rule=slot==='Blue Echostone'?musicEchoReforgeRule(line?.key):musicGearReforgeRule(slot,line?.key);if(!rule){musicGearRefresh();return}line.level=Math.max(rule.min,Math.min(slot==='Blue Echostone'?rule.max:(rule.limitMax??rule.max),Math.round(Number(el.value)||rule.min)));save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-gear-set-effect]').forEach(el=>el.addEventListener('change',()=>{const slot=el.dataset.musicGearSetEffect,item=musicGearEditItem();if(!item||slot!==MUSIC_ENCHANT_SLOTS[musicEnchantEditStep])return;item.setEffect=(MUSIC_SLOT_SET_EFFECTS[slot]||[]).some(rule=>rule.id===el.value)?el.value:'';save();musicGearRefresh()}));
 document.querySelectorAll('[data-music-instrument-stat]').forEach(el=>el.addEventListener('change',()=>{const item=musicGearEditItem();item.stats=item.stats||{};item.stats[el.dataset.musicInstrumentStat]=Math.max(0,Number(el.value)||0);save();musicGearRefresh()}));
 document.querySelector('.music-calc-extra')?.addEventListener('toggle',e=>{musicExtraSourcesOpen=e.target.open});
 document.querySelector('.music-gear-more')?.addEventListener('toggle',e=>{musicManageSetsOpen=e.target.open});
 const calculator=$('music-calculator');if(calculator)calculator.addEventListener('toggle' ,()=>{state.musicBuffLab.calculatorOpen=calculator.open;save()});document.querySelectorAll('[data-music-input]').forEach(el=>el.addEventListener('change',()=>{const key=el.dataset.musicInput;if(key==='musicBuffEnchants')state.musicBuffLab.enchantManual=true;state.musicBuffLab.inputs[key]=el.tagName==='SELECT'?(key==='musicSkillBaseEffectKey'?el.value:Number(el.value)): (key==='musicSkillBaseEffectKey'?el.value:Number(el.value)||0);save();musicGearRefresh()}));$('music-drawer-toggle')?.addEventListener('click',()=>{musicBuffDrawer=!musicBuffDrawer;musicGearRefresh()});$('music-drawer-close')?.addEventListener('click',()=>{musicBuffDrawer=false;musicGearRefresh()});$('music-begin')?.addEventListener('click',musicBuffBegin);$('music-finish')?.addEventListener('click',musicBuffEnd);document.querySelectorAll('[data-music-skill]').forEach(el=>{el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain','music-skill:'+el.dataset.musicSkill);e.dataTransfer.effectAllowed='copy'});el.addEventListener('click',()=>{if(musicBuffSession||performance.now()<musicTouchSuppressClickUntil)return;musicBuffSelected=el.dataset.musicSkill;document.querySelectorAll('[data-music-skill]').forEach(x=>x.classList.toggle('selected',x.dataset.musicSkill===musicBuffSelected))});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}})});document.querySelectorAll('[data-music-key]').forEach(el=>{const key=el.dataset.musicKey;el.draggable=!!state.musicBuffLab.slots[key];el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain','music-slot:'+key);e.dataTransfer.effectAllowed='move'});el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('drop-ready')});el.addEventListener('dragleave',()=>el.classList.remove('drop-ready'));el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drop-ready');const data=e.dataTransfer.getData('text/plain');if(data.startsWith('music-skill:'))musicBuffAssign(key,data.slice(12));else if(data.startsWith('music-slot:'))musicBuffMove(data.slice(11),key)});el.addEventListener('click',()=>{if(performance.now()<musicTouchSuppressClickUntil)return;if(musicBuffSelected&&!musicBuffSession){const chosen=musicBuffSelected;musicBuffSelected=null;musicBuffAssign(key,chosen)}});el.addEventListener('contextmenu',e=>{e.preventDefault();musicBuffClear(key)})});musicTouchBind();musicBuffUpdate()}
const musicRenderOriginal=render;render=function(){musicRenderOriginal();musicBuffBind()};
document.addEventListener('keydown',e=>{if(state.page==='rotation'&&rotationView==='music-lie'&&e.key==='Escape'){musicBuffStopPerformance();e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('pointerdown',e=>{if(state.page==='rotation'&&rotationView==='music-lie'&&musicBuffSession?.playing&&!e.target.closest('#music-stage'))musicBuffStopPerformance()},true);
document.addEventListener('keydown',musicBuffKeyDown,true);

Object.assign(window.MIDIR_ROTATION_ICONS||={}, {
  'Charge':(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_001_3_0.png')||'assets/icons/skills/gui_icon_skill_001_3_0.png'),
  'Counterattack':(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_000_7_0.png')||'assets/icons/skills/gui_icon_skill_000_7_0.png'),
  'Natural Shield':(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_000_2_15.png')||'assets/icons/skills/gui_icon_skill_000_2_15.png'),
  'Stomp':(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_000_1_13.png')||'assets/icons/skills/gui_icon_skill_000_1_13.png')
});

const renderBeforeStorageRecovery=render;
render=function(){
 if(reportStorageBlocked){
  $('app').innerHTML='<section class="card"><h2>Vault storage recovery required</h2><p>A saved report index references structured data that could not be opened in IndexedDB. To protect your achievements and report history, all profile writes are paused.</p><p>Do not clear site data. If you have a previously exported full profile backup, restore it here. Otherwise, keep this browser profile and investigate browser storage permissions.</p><button type="button" data-act="backup">Backup</button><p class="hint">Restore is allowed once IndexedDB is accessible again. Interactive HTML archives remain in their existing database.</p><div id="notice" class="notice" hidden></div></section>';
  return;
 }
 renderBeforeStorageRecovery();
 window.MIDIR_HERBS?.onRender();
 window.MIDIR_PIG?.onRender();
 window.MIDIR_BB?.onRender();
 window.MIDIR_MP_RHYTHM?.onRender();
};
window.MIDIR_RENDER_LANGUAGE=()=>{render();syncOverviewSidebar();window.MIDIR_I18N?.apply(document);};
window.MIDIR_I18N?.setup();
// Companion 277: lifetime archive ledger is independent from skill-median comparisons.
// Individual report milestones are intentionally NOT retained after archival compaction.
let archiveSelectedArcana='as',archiveBusy=false,archiveRestoreId=null;
let archiveFilePicker=null;if(typeof document!=='undefined'){archiveFilePicker=document.createElement('input');archiveFilePicker.type='file';archiveFilePicker.accept='.html,.json,.ndjson';archiveFilePicker.hidden=true;archiveFilePicker.id='archive-reselect-picker';document.body.appendChild(archiveFilePicker);}
function archiveLedger(){
 if(!state.archiveLedger||typeof state.archiveLedger!=='object')state.archiveLedger={version:1,awards:{},skillMedians:{},winners:{},sources:{},collectibles:{}};
 const l=state.archiveLedger;
 for(const key of ['awards','skillMedians','winners','sources','collectibles'])if(!l[key]||typeof l[key]!=='object')l[key]={};
 return l;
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
async function archiveRotationAsync(r,characterName,signal=null){
 const worker=typeof window!=='undefined'?window.MIDIR_COMBAT_WORKER:null;
 if(!characterName?.trim()||!worker?.available())return null;
 const handle=worker.start('archive',{characterName,arcana:'',reports:[r],burstComparisons:[]},[]);
 const cancel=()=>handle.cancel();signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)cancel();
 try{const result=await handle.promise;if(!result||!result.medians||!Array.isArray(result.rotations))throw Error('Invalid archive rotation result');return result;}
 catch(error){if(signal?.aborted)throw Error('Backup cancelled.');console.warn('Archive worker unavailable; using local scorer',error);return null;}
 finally{signal?.removeEventListener('abort',cancel);}
}
function archiveExtract(r,prepared=null,priorHistory=null){
 const summary={version:1,dps:null,awards:[],collectibles:{},rotations:[],medians:{},playerNames:[],createdAt:Date.now(),tuanEvidence:achTuanArchiveEvidence(r)};
 const p=chosenPlayer(r);if(p&&typeof achStoreExtra==='function')try{achStoreExtra(r,p)}catch(error){console.warn('Additional achievement evidence could not be retained',error)}if(p){if(typeof distinctionRawReport==='function')try{summary.distinctionRaw=distinctionRawReport(r,p);}catch(error){console.warn('Could not retain damage receipts',error);}summary.playerNames.push(p.name);summary.dps=participantStats(r,p).dps;summary.arcanaByEncounter=rhEncounterArcanaLabel(r,p);}
 const seenAwards=new Set(),awardCounts=new Map();const addAward=(e,key)=>{if(seenAwards.has(key))return;seenAwards.add(key);const type=String(e.type);const old=awardCounts.get(type)||{type,title:String(e.title||type),count:0};old.count++;awardCounts.set(type,old)};
 // Existing saved milestone events are authoritative and are banked once per report.
 for(const e of state.metricMilestones||[]){if(e.reportId!==r.id||!e.type)continue;const key=String(e.id||[e.type,e.attemptKey||'',e.encounter||''].join('|'));addAward(e,key);}
 // Also evaluate reports that have not yet generated saved milestone entries.
 try{for(const e of vaultEventsForImport(r,priorHistory)){const key=String(e.id||[e.reportId,e.player,e.type,e.attemptKey||''].join('|'));addAward(e,key);}}catch(error){console.warn('Archive achievement evaluation skipped',error)}
 summary.awards=[...awardCounts.values()];
 if(p&&r.provenance==='companion-v1')for(const c of D.collectibles||[]){try{const rows=gateForTarget(r,c.gate).map(a=>{const result=awardFor(r,c,p,a);return {run:r.title||r.name,reportId:r.id,player:p.name,...result}});summary.collectibles[c.id]={delta:rows.reduce((a,x)=>a+(x.delta===1||x.delta===-1?x.delta:0),0),qualified:rows.filter(x=>x.delta===1||x.delta===-1).length};}catch(error){console.warn('Archive collectible evaluation skipped',error)}}
 if(prepared){summary.medians=prepared.medians;summary.rotations=prepared.rotations;}else{const projection=archiveRotationProjection(r,p);summary.medians=projection.medians;summary.rotations=projection.rotations;}
 return summary;
}
function archiveCredit(r){
 const l=archiveLedger(),summary=r.archiveSummary;if(!summary)return false;
 const existing=l.sources[r.id];
 const signature=hash(JSON.stringify([summary.awards||[],summary.collectibles||{},summary.medians||{},summary.rotations||[]]));
 if(existing?.signature===signature){const date=achRecordingDate(r);if(date!=null&&existing.recordingDate!==date){existing.recordingDate=date;return true;}return false;}
 const awarded={...existing?.awardCredits};
 for(const e of summary.awards||[]){const k=String(e.type||'');if(!k)continue;
  const recorded=Math.max(0,Number(e.count)||0),old=Number(awarded[k])||0;
  if(recorded>old){const a=l.awards[k]??={title:e.title||k,count:0};a.count+=recorded-old;awarded[k]=recorded;}
 }
 const collectibleCredits={...existing?.collectibleCredits};
 for(const [id,t] of Object.entries(summary.collectibles||{})){
  const old=collectibleCredits[id]||{delta:0,qualified:0};const next={delta:Number(t.delta)||0,qualified:Number(t.qualified)||0};
  const col=l.collectibles[id]??={delta:0,qualified:0};
  col.delta+=next.delta-old.delta;col.qualified+=next.qualified-old.qualified;
  collectibleCredits[id]=next;
 }
 l.sources[r.id]={name:r.name,date:r.importedAt||Date.now(),recordingDate:achRecordingDate(r)??achAbsoluteDate(existing?.recordingDate),signature,awardCredits:awarded,collectibleCredits};
 // Only newly archived evidence changes medians; re-scoring a winner never changes awards.
 for(const [arc,skills] of Object.entries(summary.medians||{})){
  const med=l.skillMedians[arc]??={};for(const [id,item] of Object.entries(skills))if(Number(item.value)>0)med[id]={value:Number(item.value),name:String(item.name||id),source:r.id,estimated:item.estimated===true};
 }
 for(const seq of summary.rotations||[]){const key=seq.mode+':'+seq.seconds;
  const winners=l.winners[seq.arc]??={};const previous=winners[key],medians=l.skillMedians[seq.arc]||{};
  const policyRank=w=>seq.mode==='repeatable'&&[1,2,3].includes(w?.timeShiftPolicy)?w.timeShiftPolicy:0;
  if(!previous||policyRank(seq)>policyRank(previous)||(policyRank(seq)===policyRank(previous)&&archiveScore(seq,medians)>archiveScore(previous,medians)))winners[key]=seq;
 }
 return true;
}
function archiveRecoverCredits(){let changed=false;for(const r of state.reports){if(r.archiveCompact&&archiveCredit(r))changed=true;}return changed;}
async function archiveReadCold(id){const db=await openVaultDb();try{return await new Promise((res,rej)=>{const q=db.transaction('cold','readonly').objectStore('cold').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error||Error('Cold record read failed'))})}finally{db.close()}}
async function archiveDeleteStored(id){const db=await openVaultDb();try{await new Promise((res,rej)=>{const tx=db.transaction(['details','cold'],'readwrite');tx.objectStore('details').delete(id);tx.objectStore('cold').delete(id);tx.oncomplete=res;tx.onerror=()=>rej(tx.error||Error('Archived delete failed'));tx.onabort=()=>rej(tx.error||Error('Archived delete aborted'))})}finally{db.close()}}
async function archiveCompactWrite(r,summary){
 const digest=r.archiveDigest||await archiveParsedFingerprint(r);
 const compact={...reportIndexEntry(r),archiveCompact:true,archiveSummary:summary,
  archiveDigest:digest,archiveFileDigest:r.archiveFileDigest||null,htmlSaved:false};
 // Stage a temporary recovery copy and compact index atomically. If the
 // separate localStorage profile commit fails, the full record remains in cold.
 const db=await openVaultDb();try{await new Promise((resolve,reject)=>{
  const tx=db.transaction(['details','cold'],'readwrite');
  tx.objectStore('cold').put(r,r.id);tx.objectStore('details').put(compact,r.id);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('Archive staging failed'));
  tx.onabort=()=>reject(tx.error||Error('Archive staging aborted'));
 })}finally{db.close()}
 return compact;
}
async function archivePurgeRecovery(id){
 const db=await openVaultDb();try{await new Promise((resolve,reject)=>{
  const tx=db.transaction(['cold','reports'],'readwrite');
  tx.objectStore('cold').delete(id);tx.objectStore('reports').delete(id);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('Archive purge failed'));
  tx.onabort=()=>reject(tx.error||Error('Archive purge aborted'));
 })}finally{db.close()}
}
async function archiveCompactAll(){
 if(archiveBusy||!reportDbReady||reportStorageBlocked||reportDetailsDeferred)return;
 archiveBusy=true;try{
 state.settings??={};
 if(!state.reports.some(r=>reportIsArchived(r)))return;
 for(const r of state.reports){if(!reportIsArchived(r)||!r.retainOriginalHtml||r.archiveCompact)continue;if(!r.archiveSummary){const character=state.characterName,prepared=await archiveRotationAsync(r,character);if(!state.reports.includes(r)||!reportIsArchived(r))continue;r.archiveSummary=archiveExtract(r,character===state.characterName?prepared:null);await reportDbWriteBatch([r]);}if(archiveCredit(r)){state.metricMilestones=state.metricMilestones.filter(e=>e.reportId!==r.id);if(!save())throw Error('Archive credits could not be saved; original report retained');}}
 if(!state.reports.some(r=>reportIsArchived(r)&&!r.retainOriginalHtml))return;
 if(!state.settings.archiveCompactApproved){
  if(state.settings.archiveCompactionDeferred)return;
  if(!confirm('Compact archived imports to save browser disk space? Their detailed report data and stored HTML will be removed after summaries are saved. Reactivation then requires reselecting the original export. Keep your original files and an external backup before proceeding.')){
   state.settings.archiveCompactionDeferred=true;save();return;
  }
  state.settings.archiveCompactApproved=true;state.settings.archiveCompactionDeferred=false;
  if(!save())throw Error('Could not save archive compaction consent. No report data was discarded.');
 }
 let changed=archiveRecoverCredits();const purge=[];
  for(let i=0;i<state.reports.length;i++){
   const r=state.reports[i];if(!reportIsArchived(r)||r.retainOriginalHtml)continue;
   if(r.archiveCompact){
    if(r.archiveDigest){purge.push(r.id);continue;}
    // Build 277 cold data is needed once to migrate its original identity.
    const cold=await archiveReadCold(r.id);
    if(!cold){console.warn('Legacy archive has no recoverable report for fingerprint migration:',r.id);continue;}
    const compact={...r,archiveDigest:await archiveParsedFingerprint(cold),archiveFileDigest:cold.archiveFileDigest||null,htmlSaved:false};
    await reportDbWriteBatch([compact]);state.reports[i]=compact;changed=true;purge.push(r.id);continue;
   }
   const character=state.characterName,prepared=typeof archiveRotationAsync==='function'?await archiveRotationAsync(r,character):null;
   if(state.reports[i]!==r||!reportIsArchived(r))continue;
   const summary=archiveExtract(r,character===state.characterName?prepared:null);
   const compact=await archiveCompactWrite(r,summary);state.reports[i]=compact;
   archiveCredit(compact);state.metricMilestones=state.metricMilestones.filter(e=>e.reportId!==r.id);
   changed=true;purge.push(r.id);
  }
  if(changed&&!save())throw Error('Archive index could not be saved. Recovery copies were kept.');
  // Disk reclamation occurs only after the summary and ledger have committed.
  for(const id of purge){try{await archivePurgeRecovery(id)}catch(e){console.warn('Archive recovery purge deferred:',id,e)}}
 }finally{archiveBusy=false}
}
async function archiveToggle(id){if(archiveBusy)return message('Finish the current archive operation first.');const r=state.reports.find(x=>x.id===id);if(!r)return;
 if(r.retainOriginalHtml&&!r.archiveCompact){r.archived=!reportIsArchived(r);r.archiveReason=r.archived?'manual':null;if(!r.archived){state.reports=state.reports.filter(x=>x!==r);state.reports.push(r);reportAutoArchive()}await reportDbWriteBatch(state.reports);save();await archiveCompactAll();render();return;}
 if(reportIsArchived(r)){
  archiveRestoreId=r.id;archiveFilePicker.value='';archiveFilePicker.click();return;
 }
 try{
  if(!confirm('Archive this import? The original report details and HTML will be deleted from browser storage. To return it to active, you will need to select its original export file again. Keep the file externally.'))return;
  state.settings.archiveCompactApproved=true;state.settings.archiveCompactionDeferred=false;
  r.archived=true;r.archiveReason='manual';await reportDbWriteBatch([r]);
  if(!save())throw Error('Unable to save archive status');await archiveCompactAll();render();
 }catch(error){message('Unable to archive report: '+error.message)}
}
async function archiveRestoreFromFile(file,id){
 if(archiveBusy)throw Error('Finish the current archive operation first.');
 if(typeof companionMobileMode==='function'&&companionMobileMode()&&!(await companionMobileImportCheck([file],'reactivation')))throw Error('File selection cancelled.');
 const old=state.reports.find(r=>r.id===id);
 if(!old||!reportIsArchived(old))throw Error('Archived session not found.');
 if(file.size>90*1024*1024)throw Error('Selected file exceeds the 90 MB single-import safety limit.');
 const contents=await file.text();
 const restored=typeof parseRecordingAsync==='function'?await parseRecordingAsync(contents,file.name):(/\.ndjson$/i.test(file.name)?cleanExport(window.MIDIR_SESSION_IMPORT.convert(contents,file.name).comp,null,file.name):parseReport(contents,file.name));
 const digest=await archiveParsedFingerprint(restored);
 const fileDigest=await archiveFileFingerprint(contents);
 // Strong, evidence-based identity, never just a matching name or date.
 if(old.archiveDigest){if(digest!==old.archiveDigest)throw Error('Wrong export: the parsed report fingerprint does not match the archived session.');}
 else if(old.archiveFileDigest){if(fileDigest!==old.archiveFileDigest)throw Error('Wrong export: the original file fingerprint does not match.');}
 else throw Error('This older archive has no verified identity. It cannot be reactivated automatically; restore a full 277 backup first.');
 const oldIndex=state.reports.indexOf(old);if(oldIndex<0||archiveBusy||!reportIsArchived(old))throw Error('Archived session changed; retry reactivation.');
 const original={...old};const previousReports=state.reports.map(r=>({...r}));
 restored.id=old.id;restored.importedAt=Date.now();restored.archived=false;restored.archiveReason=null;
 restored.archiveCompact=false;restored.archiveSummary=null;restored.sourceFingerprint=old.sourceFingerprint;restored.bundleIdentity=old.bundleIdentity||null;restored.bundleHistory=old.bundleHistory||[];if(/\.html?$/i.test(file.name)&&old.bundleIdentity&&!old.playerScope){const identity=await MIDIR_BUNDLE.identify(contents);if(identity?.id===old.bundleIdentity.id&&identity.payloadHash===old.bundleIdentity.payloadHash){restored.bundleIdentity=identity;restored.bundleHistory=bundleHistory(old,identity).filter(x=>x.payloadHash!==identity.payloadHash||x.scopeKey===identity.scopeKey)}}restored.retainOriginalHtml=old.retainOriginalHtml===true||old.archiveReason==='standard-backup';restored.bundleFileHash=old.bundleFileHash||null;
 restored.archiveDigest=digest;restored.archiveFileDigest=fileDigest;
 restored.isHtml=/\.html?$/i.test(file.name);restored.htmlSaved=false;
 await reportDbWriteBatch([restored]);
 state.reports.splice(oldIndex,1);state.reports.push(restored);
 reportAutoArchive();
 if(!save()){
  state.reports=previousReports;await reportDbWriteBatch([original]);
  throw Error('Profile storage is full; archived entry kept.');
 }
 if(restored.isHtml){try{await storeHtml(restored.id,contents);restored.htmlSaved=true;await reportDbWriteBatch([restored]);save()}catch(e){message('Session reactivated, but HTML viewer storage unavailable: '+e.message)}}
 // Credited archive awards stay banked. Re-importing does not award them again.
 await archiveCompactAll();render();message('Verified original selected. Session returned to active reports.');
}
archiveFilePicker?.addEventListener('change',async()=>{
 const file=archiveFilePicker.files?.[0],id=archiveRestoreId;
 archiveRestoreId=null;archiveFilePicker.value='';if(!file||!id)return;
 try{await archiveRestoreFromFile(file,id)}catch(e){message('Reactivation cancelled: '+e.message)}
});
function archiveOverviewHtml(){
 const l=archiveLedger(),arcs=Object.keys(RH_ARCANA);
 const awards=Object.entries(l.awards).sort((a,b)=>a[1].title.localeCompare(b[1].title));
 const collect=Object.entries(l.collectibles).filter(([,x])=>x.qualified).map(([id,x])=>`<span>${esc(D.collectibles.find(c=>c.id===id)?.name||id)}: ${x.delta>=0?'+':''}${fmt(x.delta)} (${fmt(x.qualified)} scored)</span>`).join(' · ');
 const wins=l.winners[archiveSelectedArcana]||{},med=l.skillMedians[archiveSelectedArcana]||{};
 const records=['best:10','best:30','best:60','repeatable:10','repeatable:30','repeatable:60'].map(k=>{const w=wins[k];const label=({'best:10':'Recorded 10s peak','best:30':'Recorded 30s peak','best:60':'Recorded 60s peak','repeatable:10':'Cooldown-aware 10s','repeatable:30':'Cooldown-aware 30s','repeatable:60':'Cooldown-aware 60s'})[k];if(!w)return `<div class="lesson"><strong>${label}</strong> · No archived rotation</div>`;const score=archiveScore(w,med);return `<div class="lesson"><strong>${label}</strong> · ${fmt(Math.round(score))} normalized <small class="hint">${esc(w.title||'Historical session')}${k.startsWith('repeatable:')&&archiveOverrideLabel(w.timeShiftPolicy)?' · '+esc(window.MIDIR_I18N?.t(archiveOverrideLabel(w.timeShiftPolicy))||archiveOverrideLabel(w.timeShiftPolicy)):''}</small><details><summary>Winning sequence (${w.hits.length} recorded skill events)</summary>${w.hits.map(h=>`<span class="hint">+${Number(h.time).toFixed(2)}s ${esc(h.name)} ×${fmt(h.count)} · median ${fmt(Math.round(med[h.id]?.value||0))}</span>`).join(' · ')}</details></div>`}).join('');
 return `<div class="card archive-overview"><h3>Lifetime archive summary</h3><p class="hint">Earned award credits are independent of rotation comparisons. The individual milestone history beyond 30 active reports is not retained.</p><p><strong>Banked achievements / awards</strong> · ${awards.length} types, ${awards.reduce((sum,[,a])=>sum+a.count,0)} credits</p><details><summary>Show banked awards</summary>${awards.length?awards.map(([,a])=>`<span class="hint">${esc(a.title)} ×${fmt(a.count)}</span>`).join(' · '):'<p class="hint">No banked awards yet.</p>'}</details>${collect?`<p class="hint">${collect}</p>`:''}<p><label>Archived Rotation Highlights Arcana <select id="archive-arcana">${arcs.map(a=>`<option value="${a}" ${archiveSelectedArcana===a?'selected':''}>${esc(RH_ARCANA[a])}</option>`).join('')}</select></label></p>${records}<p class="hint">All compared sequences use the same current archive median per skill. Missing newer skill values use the stored fallback median. Updating these values cannot award achievements.</p></div>`;
}

const reportStorageReady=reportStorageInitialize().then(async()=>{if(reportStorageBlocked)return;if(reportDbReady&&state.settings?.secretSauce!==true){if(!reportDetailsDeferred)releaseReportDetails();return;}if(reportDetailsDeferred){if(reportCurrentRouteNeedsEvidence()&&!rhBoundedRoute()&&!vaultIndexedRoute())await ensureReportDetails();return;}await hydrateBurstRotationEvidence();await achPreparePersistentProjection();}).finally(()=>{reportStartupPending=false;render()});
reportStorageReady.then(()=>{perfHydrated=performance.now()-perfBoot;},()=>{perfHydrated=performance.now()-perfBoot;});

// Positioning Lab: keyboard rotation independent of field dragging.
document.addEventListener('keydown',e=>{if(state.page!=='rotation'||rotationView!=='position'||!positionIntroSeen)return;if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();positionSandbox.angle=((positionSandbox.angle+(e.key==='ArrowRight'?5:-5)+540)%360)-180;const input=$('pos-angle'),label=$('pos-angle-value');if(input)input.value=positionSandbox.angle;if(label)label.textContent=positionSandbox.angle+'°';positionSandbox.eliminated.clear();posPaint();}},true);


// Companion 141 — imported boss-rotation highlights; strictly scoped to Vault character + Arcana.
const RH_ARCANA={as:'Alchemic Sharpshooter',dd:'Dark Diviner',ek:'Elemental Knight',hs:'Harmonic Saint',sg:'Sacred Guardian',ev:'Explosive Vanguard',ag:'Arsenal Gunner',fa:'Forbidden Alchemist',mp:'Melodic Puppeteer',bb:'Blazing Brawler'};
const rhSafe=x=>Number.isFinite(Number(x))?Number(x):0;
const rhKey=x=>String(x||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');
function rhArcana(value){const v=rhKey(value);return Object.keys(RH_ARCANA).find(k=>v===k||v===rhKey(RH_ARCANA[k]))||null}
// Arcana is fixed within a single encounter, but NOT across a whole export.
// Strong actor-attributed use or damage evidence for an exclusive Arcana skill
// overrides session Arcana. Shared basic skills are not Arcana identifiers.
const RH_ARCANA_SIGNATURE_SKILLS={hs:['Resonant Litany'],ag:['Bullet Barrage','Heavy Artillery','Calamity Cannon','Fatal Scope'],bb:['Ignite: Hammerblow','Ignite: Cyclone Drive'],ev:['Dreadnought Burst'],fa:['Hydra Transmutation'],mp:['Cutting Chorus']};
const RH_GENERIC_ARCANA_SKILLS=new Set(['healing','party healing','bash','defense','counterattack','charge','smash','windmill','rage impact','death mark','thunder','fireball','ice spear','meteor strike','magnum shot','support shot','reload','redoubled offensive','flare','blast','final hit']);
function rhArcanaSkillMap(){
 const names=new Map();for(const [arc,skills] of Object.entries(RH_MIN_COOLDOWNS))for(const name of [...Object.keys(skills),...(RH_ARCANA_SIGNATURE_SKILLS[arc]||[])]){
  const key=rhCanonicalName(name);if(RH_GENERIC_ARCANA_SKILLS.has(key))continue;
  if(!names.has(key))names.set(key,new Set());names.get(key).add(arc);
 }
 return names;
}
function rhEncounterArcana(r,p,win){
 const specific=rhArcanaSkillMap(),byId=new Map();
 for(const sk of p.skills||[])if(sk.name&&sk.skillId!=null)byId.set(String(sk.skillId),String(sk.name));
 for(const u of r.skillUseEvents||[])if(u.skillName&&u.skillId!=null)byId.set(String(u.skillId),String(u.skillName));
 for(const o of r.skillObservations||[])if(o.skillName&&(o.skillId||o.candidateSkillId))byId.set(String(o.skillId||o.candidateSkillId),String(o.skillName));
 const scores=new Map();const add=(id,label,weight)=>{
  const arcs=specific.get(rhCanonicalName(label||byId.get(String(id))||''));
  if(arcs?.size!==1)return;const arc=[...arcs][0];scores.set(arc,(scores.get(arc)||0)+weight);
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
 for(const o of r.skillObservations||[])if(String(o.playerId)===pid&&o.actorVerified===true&&within(Number(o.relativeMs)/1000))add(o.skillId,o.skillName,4);
 if(scores.size===1)return {arc:[...scores.keys()][0],evidence:'encounter-skill'};
 if(scores.size>1)return {arc:null,evidence:'conflicting-encounter-skills'};
 // Absence of an exclusive ability is not proof that the session label is
 // correct; keep the previous session fallback for older sparse recordings.
 return {arc:rhArcana(p.arcana),evidence:'session-fallback'};
}
function rhEncounterArcanaLabel(r,p){
 const windows=rhEncounter({r,p});if(!windows.length)return p.arcana||'Arcana unknown';
 const items=windows.map(w=>{const identified=rhEncounterArcana(r,p,w);const arc=identified.arc?RH_ARCANA[identified.arc]:'Unresolved Arcana';return `Gate ${w.gate||'?'}: ${arc}${identified.evidence==='session-fallback'?' (session label)':''}`;});
 return [...new Set(items)].join(' · ');
}
function rhEligible(key=state.arcana,includeBursts=true){return rhEligibleFrom(state.reports,state.burstComparisons,String(state.characterName||'').trim().toLowerCase(),key,includeBursts);}
function rhEligibleFrom(records,comparisons,name,key,includeBursts=true,options=null){
 if(!name)return [];
 const reports=(records||[]).flatMap((r,i)=>(r.players||[]).filter(p=>String(p.name||'').trim().toLowerCase()===name&&
  (r.damageHitEvents?.some(e=>String(e.playerId)===String(p.entityId))||r.skillUseEvents?.some(e=>String(e.playerId)===String(p.entityId))||Array.isArray(p.damageEvents)&&p.damageEvents.length)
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
// The exporter labels Wireless Puppet activations with an " AI" suffix.
// For Melodic Puppeteer these are active Acts, not passive procs. Preserve
// skill IDs and raw labels in evidence; present the ordinary Act name in UI.
function rhDisplaySkillName(name,arcana=state.arcana){
 const raw=String(name||'');
 return arcana==='mp'&&/^Act\s+\d+\s*:/i.test(raw)&&/\s+AI$/i.test(raw)
  ?raw.replace(/\s+AI$/i,'').trim():raw;
}
function rhClock(s){const n=Math.floor(s);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function rhAbbr(name){const words=String(name||'').trim().split(/\s+/).filter(Boolean);return words.length<=1?(words[0]||'SK').slice(0,2).toUpperCase():words.slice(0,2).map(x=>x[0]).join('').toUpperCase()}
// Offline display-only fallback generated from icon-registry.json and the existing
// packed skill assets. Only registered IDs with available PNGs are included.
const RH_RECORDED_ICON_GROUPS=[
 ["GUI_Option_weapon_4040icon_0_0.png","58102"],
 ["GUI_Option_weapon_4040icon_1_0.png","58103"],
 ["GUI_icon_skill_003_0_13.png","50204 50205"],
 ["GUI_icon_skill_003_3_11.png","50070 50071"],
 ["GUI_icon_skill_003_3_3.png","50511 50512 50513 50514 50515 50516 50517"],
 ["GUI_icon_skill_003_4_11.png","50190"],
 ["GUI_icon_skill_003_4_8.png","21014"],
 ["GUI_icon_skill_003_5_11.png","50192"],
 ["GUI_icon_skill_004_0_4.png","50207"],
 ["GUI_icon_skill_004_1_4.png","50208"],
 ["GUI_icon_skill_004_2_12.png","27100"],
 ["GUI_icon_skill_004_3_12.png","27101"],
 ["GUI_icon_skill_004_3_15.png","50229"],
 ["GUI_icon_skill_004_4_12.png","27103"],
 ["GUI_icon_skill_004_5_0.png","52058"],
 ["GUI_icon_skill_004_5_11.png","50223"],
 ["GUI_icon_skill_004_5_12.png","27102"],
 ["GUI_icon_skill_004_5_15.png","50232"],
 ["GUI_icon_skill_004_6_12.png","27104"],
 ["GUI_icon_skill_004_6_15.png","50233 50236"],
 ["GUI_icon_skill_004_7_15.png","50234"],
 ["GUI_icon_skill_004_7_3.png","50213"],
 ["GUI_icon_skill_005_0_0.png","50235"],
 ["GUI_icon_skill_005_0_10.png","50651"],
 ["GUI_icon_skill_005_0_2.png","50242"],
 ["GUI_icon_skill_005_0_3.png","20022"],
 ["GUI_icon_skill_005_0_7.png","50260"],
 ["GUI_icon_skill_005_1_14.png","50273"],
 ["GUI_icon_skill_005_1_2.png","50244"],
 ["GUI_icon_skill_005_1_3.png","50250"],
 ["GUI_icon_skill_005_1_7.png","50261"],
 ["GUI_icon_skill_005_2_10.png","50269 50270"],
 ["GUI_icon_skill_005_2_13.png","50527"],
 ["GUI_icon_skill_005_2_14.png","50274"],
 ["GUI_icon_skill_005_2_2.png","50245"],
 ["GUI_icon_skill_005_2_3.png","50252"],
 ["GUI_icon_skill_005_2_7.png","50262"],
 ["GUI_icon_skill_005_3_10.png","50266"],
 ["GUI_icon_skill_005_3_14.png","50275"],
 ["GUI_icon_skill_005_3_2.png","50246"],
 ["GUI_icon_skill_005_3_3.png","50251"],
 ["GUI_icon_skill_005_3_6.png","50256"],
 ["GUI_icon_skill_005_4_10.png","50267"],
 ["GUI_icon_skill_005_4_14.png","50276"],
 ["GUI_icon_skill_005_4_3.png","50253"],
 ["GUI_icon_skill_005_5_10.png","50268"],
 ["GUI_icon_skill_005_5_13.png","50528"],
 ["GUI_icon_skill_005_5_3.png","50255"],
 ["GUI_icon_skill_005_6_10.png","50265"],
 ["GUI_icon_skill_005_6_13.png","50271"],
 ["GUI_icon_skill_005_6_3.png","50254"],
 ["GUI_icon_skill_005_7_13.png","59028"],
 ["GUI_icon_skill_005_7_5.png","50300"],
 ["GUI_icon_skill_005_7_6.png","50259"],
 ["GUI_icon_skill_006_0_1.png","51110 51112"],
 ["GUI_icon_skill_006_0_4.png","50280"],
 ["GUI_icon_skill_006_1_1.png","51104"],
 ["GUI_icon_skill_006_1_2.png","50085"],
 ["GUI_icon_skill_006_1_4.png","50284"],
 ["GUI_icon_skill_006_2_1.png","51105"],
 ["GUI_icon_skill_006_2_2.png","50086"],
 ["GUI_icon_skill_006_3_1.png","51106"],
 ["GUI_icon_skill_006_4_0.png","51107"],
 ["GUI_icon_skill_006_5_0.png","51108"],
 ["GUI_icon_skill_006_5_3.png","50281"],
 ["GUI_icon_skill_006_6_0.png","51109"],
 ["GUI_icon_skill_006_6_2.png","59047"],
 ["GUI_icon_skill_006_6_3.png","50282"],
 ["GUI_icon_skill_006_7_0.png","50083"],
 ["GUI_icon_skill_006_7_3.png","50283"],
 ["GUI_icon_skill_kmn_0_0.png","50521"],
 ["GUI_icon_skill_kmn_1_0.png","50519"],
 ["GUI_icon_skill_kmn_2_0.png","50520"],
 ["GUI_icon_skill_kmn_3_0.png","50523"],
 ["GUI_icon_skill_kmn_4_0.png","50522"],
 ["GUI_icon_skill_kmn_5_0.png","50230"],
 ["GUI_icon_skill_kmn_6_0.png","50231"],
 ["GUI_icon_skill_kmn_7_0.png","50518"],
 ["gui_icon_customskill_001_0_2.png","50526"],
 ["gui_icon_skill_000_0_0.png","10010 20010 20015 21008 22009 23001 23010 23015 23017 23023 23024 23025 23036 23041 23042 23044 23045 23047 23053 23054 23055 23057 30009 30010 30011 30012 30020 30021 30472 30473 35020 42001 50015 50031 50033 50035 50046 50051 50060 50063 50067 50101 50108 50110 50111 50112 50113 50114 50115 50116 50117 50118 50121 50122 50123 50124 50129 50130 50132 50133 50135 50168 50169 50176 50177 50178 50183 50184 50188 50189 50191 50193 50203 50210 50217 50237 50243 50247 50248 50249 50257 50258 50263 50264 50272 50301 50500 50501 50502 50503 50504 50505 50506 50507 50508 50509 50510 50700 50701 50702 52003 52004 52005 52006 52007 52008 52009 52011 52012 52013 52014 52015 52020 52021 52022 52023 52024 52025 52026 52027 52028 52029 52030 52031 52032 52033 52034 52035 52036 52037 52039 52040 52041 52042 52043 52044 52045 52046 52047 52048 52049 52050 52051 52052 52053 52054 52055 52056 52057 52059 52060 52061 52062 52063 52064 52065 52066 52067 52068 52069 52070 52071 52072 52073 52074 52075 52076 52077 52078 52079 52080 52081 52082 52083 52084 52085 52086 52087 52088 52089 52090 52091 52092 52093 52094 52095 52096 52097 52098 52099 52100 52101 52102 52103 52104 52105 52106 52107 52108 52109 52110 52111 52112 52113 52114 52115 52116 52117 52118 52119 52120 52121 52122 52123 52124 52161 52162 52163 52164 52165 52166 52200 52201 52202 52203 52204 52205 52206 52207 52208 52209 52400 52401 52402 52403 52404 52405 52406 52407 52408 52409 52410 52411 52412 52413 52414 52415 52416 52417 52418 52419 52420 52421 52422 52423 52424 52501 52502 52503 52504 57004 65005 65006"],
 ["gui_icon_skill_000_0_1.png","10012 10025"],
 ["gui_icon_skill_000_0_10.png","41011"],
 ["gui_icon_skill_000_0_11.png","23011"],
 ["gui_icon_skill_000_0_12.png","50019"],
 ["gui_icon_skill_000_0_13.png","22005"],
 ["gui_icon_skill_000_0_14.png","43001"],
 ["gui_icon_skill_000_0_15.png","44012"],
 ["gui_icon_skill_000_0_2.png","50004"],
 ["gui_icon_skill_000_0_3.png","10009"],
 ["gui_icon_skill_000_0_4.png","55001"],
 ["gui_icon_skill_000_0_5.png","55006"],
 ["gui_icon_skill_000_0_6.png","20009"],
 ["gui_icon_skill_000_0_7.png","21006"],
 ["gui_icon_skill_000_0_9.png","23033 23050 30102 30103 50125 50174 50179"],
 ["gui_icon_skill_000_1_0.png","50650"],
 ["gui_icon_skill_000_1_1.png","20002 23035 23051 52000 52131"],
 ["gui_icon_skill_000_1_10.png","41012"],
 ["gui_icon_skill_000_1_11.png","50013"],
 ["gui_icon_skill_000_1_13.png","22007 22008"],
 ["gui_icon_skill_000_1_14.png","43021"],
 ["gui_icon_skill_000_1_15.png","44023"],
 ["gui_icon_skill_000_1_2.png","21002"],
 ["gui_icon_skill_000_1_3.png","55005"],
 ["gui_icon_skill_000_1_4.png","30013"],
 ["gui_icon_skill_000_1_5.png","55002"],
 ["gui_icon_skill_000_1_8.png","40001"],
 ["gui_icon_skill_000_1_9.png","10013 50306"],
 ["gui_icon_skill_000_2_0.png","10001"],
 ["gui_icon_skill_000_2_10.png","41013"],
 ["gui_icon_skill_000_2_11.png","50014 50303"],
 ["gui_icon_skill_000_2_12.png","50017"],
 ["gui_icon_skill_000_2_13.png","21010 50131"],
 ["gui_icon_skill_000_2_14.png","43022"],
 ["gui_icon_skill_000_2_15.png","44021"],
 ["gui_icon_skill_000_2_2.png","30006 50202"],
 ["gui_icon_skill_000_2_3.png","30004 30005 50001 50011"],
 ["gui_icon_skill_000_2_4.png","65001"],
 ["gui_icon_skill_000_2_5.png","50006 50009 50034 50038 50277"],
 ["gui_icon_skill_000_2_6.png","30202 30203 30204"],
 ["gui_icon_skill_000_2_7.png","50010"],
 ["gui_icon_skill_000_2_8.png","40004"],
 ["gui_icon_skill_000_2_9.png","50005"],
 ["gui_icon_skill_000_3_0.png","10002 52019"],
 ["gui_icon_skill_000_3_10.png","41022"],
 ["gui_icon_skill_000_3_11.png","23104"],
 ["gui_icon_skill_000_3_12.png","50020"],
 ["gui_icon_skill_000_3_13.png","50022"],
 ["gui_icon_skill_000_3_14.png","43023"],
 ["gui_icon_skill_000_3_15.png","44022"],
 ["gui_icon_skill_000_3_2.png","23039 30301 30304 50308"],
 ["gui_icon_skill_000_3_3.png","22001 22003 42002 50120 50309 52133 52134 52135 52136 52137 52138 52139 52140 52141 52142 52214 52215 52216 52217 52218 52219 52220 52221 52222 52223 52224 52225 52226 52227 52300 52301 52302 52303 52304 52305 52306 52307 52308 65002 65003 65004"],
 ["gui_icon_skill_000_3_4.png","10015"],
 ["gui_icon_skill_000_3_5.png","10023"],
 ["gui_icon_skill_000_3_6.png","23032 23101 30302 30306"],
 ["gui_icon_skill_000_3_7.png","23009"],
 ["gui_icon_skill_000_3_8.png","40003"],
 ["gui_icon_skill_000_3_9.png","30007"],
 ["gui_icon_skill_000_4_1.png","10007"],
 ["gui_icon_skill_000_4_10.png","41023"],
 ["gui_icon_skill_000_4_11.png","22004 23034"],
 ["gui_icon_skill_000_4_12.png","21007"],
 ["gui_icon_skill_000_4_13.png","50102"],
 ["gui_icon_skill_000_4_14.png","43002"],
 ["gui_icon_skill_000_4_15.png","44002 52500"],
 ["gui_icon_skill_000_4_2.png","23038 30201 50307"],
 ["gui_icon_skill_000_4_4.png","10016"],
 ["gui_icon_skill_000_4_5.png","20007"],
 ["gui_icon_skill_000_4_6.png","20005 23005 23007 23008 23021 23022 23103 50008"],
 ["gui_icon_skill_000_4_7.png","10020 50058 50305"],
 ["gui_icon_skill_000_4_8.png","40002"],
 ["gui_icon_skill_000_4_9.png","50012"],
 ["gui_icon_skill_000_5_0.png","23002 50313"],
 ["gui_icon_skill_000_5_1.png","23003"],
 ["gui_icon_skill_000_5_10.png","41021"],
 ["gui_icon_skill_000_5_13.png","43011"],
 ["gui_icon_skill_000_5_14.png","44001"],
 ["gui_icon_skill_000_5_15.png","30461"],
 ["gui_icon_skill_000_5_2.png","23040 30101"],
 ["gui_icon_skill_000_5_4.png","10011 10014"],
 ["gui_icon_skill_000_5_5.png","20008"],
 ["gui_icon_skill_000_5_6.png","20006 23006"],
 ["gui_icon_skill_000_5_8.png","40012"],
 ["gui_icon_skill_000_5_9.png","10024"],
 ["gui_icon_skill_000_6_0.png","20001"],
 ["gui_icon_skill_000_6_1.png","10004"],
 ["gui_icon_skill_000_6_10.png","41002"],
 ["gui_icon_skill_000_6_11.png","50018"],
 ["gui_icon_skill_000_6_12.png","55004"],
 ["gui_icon_skill_000_6_13.png","43012"],
 ["gui_icon_skill_000_6_14.png","44013"],
 ["gui_icon_skill_000_6_15.png","30462"],
 ["gui_icon_skill_000_6_2.png","10008 50007 50304"],
 ["gui_icon_skill_000_6_3.png","50002 50068"],
 ["gui_icon_skill_000_6_4.png","55003"],
 ["gui_icon_skill_000_6_5.png","21003 21004"],
 ["gui_icon_skill_000_6_6.png","20004 23004"],
 ["gui_icon_skill_000_6_7.png","10022 10038"],
 ["gui_icon_skill_000_6_8.png","40013"],
 ["gui_icon_skill_000_6_9.png","30008"],
 ["gui_icon_skill_000_7_0.png","20003"],
 ["gui_icon_skill_000_7_1.png","21001"],
 ["gui_icon_skill_000_7_11.png","50016"],
 ["gui_icon_skill_000_7_12.png","50021 50069"],
 ["gui_icon_skill_000_7_13.png","43013"],
 ["gui_icon_skill_000_7_14.png","44011"],
 ["gui_icon_skill_000_7_15.png","30460"],
 ["gui_icon_skill_000_7_2.png","30003"],
 ["gui_icon_skill_000_7_3.png","50003"],
 ["gui_icon_skill_000_7_4.png","55007"],
 ["gui_icon_skill_000_7_5.png","21005"],
 ["gui_icon_skill_000_7_7.png","10021"],
 ["gui_icon_skill_000_7_8.png","40011"],
 ["gui_icon_skill_000_7_9.png","23031 23046 41001"],
 ["gui_icon_skill_001_0_0.png","30463"],
 ["gui_icon_skill_001_0_1.png","10029"],
 ["gui_icon_skill_001_0_10.png","50045"],
 ["gui_icon_skill_001_0_11.png","50107"],
 ["gui_icon_skill_001_0_12.png","30014"],
 ["gui_icon_skill_001_0_14.png","23013"],
 ["gui_icon_skill_001_0_6.png","50032"],
 ["gui_icon_skill_001_0_7.png","35009"],
 ["gui_icon_skill_001_0_8.png","45001 45004"],
 ["gui_icon_skill_001_0_9.png","50040 50041"],
 ["gui_icon_skill_001_1_0.png","10026"],
 ["gui_icon_skill_001_1_1.png","21011 21013"],
 ["gui_icon_skill_001_1_10.png","35013"],
 ["gui_icon_skill_001_1_11.png","35014"],
 ["gui_icon_skill_001_1_12.png","50050"],
 ["gui_icon_skill_001_1_13.png","30016"],
 ["gui_icon_skill_001_1_14.png","23014"],
 ["gui_icon_skill_001_1_15.png","30307"],
 ["gui_icon_skill_001_1_4.png","50029 50119"],
 ["gui_icon_skill_001_1_6.png","35004"],
 ["gui_icon_skill_001_1_8.png","23049 45003 45006"],
 ["gui_icon_skill_001_2_0.png","10027"],
 ["gui_icon_skill_001_2_1.png","50025"],
 ["gui_icon_skill_001_2_10.png","45007"],
 ["gui_icon_skill_001_2_11.png","10034"],
 ["gui_icon_skill_001_2_13.png","30017"],
 ["gui_icon_skill_001_2_14.png","35017"],
 ["gui_icon_skill_001_2_15.png","10036"],
 ["gui_icon_skill_001_2_4.png","23028"],
 ["gui_icon_skill_001_2_6.png","35006"],
 ["gui_icon_skill_001_2_7.png","50036 50147"],
 ["gui_icon_skill_001_2_8.png","50039"],
 ["gui_icon_skill_001_2_9.png","50042"],
 ["gui_icon_skill_001_3_0.png","20011"],
 ["gui_icon_skill_001_3_1.png","50103"],
 ["gui_icon_skill_001_3_11.png","50048"],
 ["gui_icon_skill_001_3_12.png","23052"],
 ["gui_icon_skill_001_3_13.png","30018"],
 ["gui_icon_skill_001_3_14.png","35016"],
 ["gui_icon_skill_001_3_15.png","50138 50142"],
 ["gui_icon_skill_001_3_4.png","23030"],
 ["gui_icon_skill_001_3_5.png","35001"],
 ["gui_icon_skill_001_3_6.png","22002"],
 ["gui_icon_skill_001_3_7.png","50037"],
 ["gui_icon_skill_001_3_8.png","50126"],
 ["gui_icon_skill_001_3_9.png","50043"],
 ["gui_icon_skill_001_4_0.png","10028"],
 ["gui_icon_skill_001_4_1.png","50026 50027"],
 ["gui_icon_skill_001_4_11.png","50049"],
 ["gui_icon_skill_001_4_12.png","35015"],
 ["gui_icon_skill_001_4_13.png","30019"],
 ["gui_icon_skill_001_4_14.png","35019"],
 ["gui_icon_skill_001_4_4.png","23029"],
 ["gui_icon_skill_001_4_5.png","35005"],
 ["gui_icon_skill_001_4_6.png","35007"],
 ["gui_icon_skill_001_4_7.png","35011"],
 ["gui_icon_skill_001_4_8.png","50127"],
 ["gui_icon_skill_001_5_1.png","30464"],
 ["gui_icon_skill_001_5_10.png","10033"],
 ["gui_icon_skill_001_5_12.png","22011"],
 ["gui_icon_skill_001_5_13.png","30453"],
 ["gui_icon_skill_001_5_14.png","35018"],
 ["gui_icon_skill_001_5_15.png","30104 50136"],
 ["gui_icon_skill_001_5_4.png","35002"],
 ["gui_icon_skill_001_5_5.png","35003"],
 ["gui_icon_skill_001_5_6.png","23102 30305"],
 ["gui_icon_skill_001_5_7.png","35010"],
 ["gui_icon_skill_001_5_8.png","50128"],
 ["gui_icon_skill_001_5_9.png","23037"],
 ["gui_icon_skill_001_6_0.png","30471 50023"],
 ["gui_icon_skill_001_6_10.png","50047 50052 50081"],
 ["gui_icon_skill_001_6_11.png","45008"],
 ["gui_icon_skill_001_6_12.png","20012"],
 ["gui_icon_skill_001_6_13.png","23012"],
 ["gui_icon_skill_001_6_14.png","35021"],
 ["gui_icon_skill_001_6_15.png","50139 50149 50151 50156 50162 50163 50166 50175 50194 50200 50206 50214"],
 ["gui_icon_skill_001_6_4.png","50030"],
 ["gui_icon_skill_001_6_5.png","10030"],
 ["gui_icon_skill_001_6_6.png","50105"],
 ["gui_icon_skill_001_6_7.png","10032"],
 ["gui_icon_skill_001_6_8.png","35012"],
 ["gui_icon_skill_001_6_9.png","50044 50059"],
 ["gui_icon_skill_001_7_0.png","50024"],
 ["gui_icon_skill_001_7_10.png","50106"],
 ["gui_icon_skill_001_7_11.png","45009"],
 ["gui_icon_skill_001_7_12.png","20013 20014"],
 ["gui_icon_skill_001_7_13.png","10035"],
 ["gui_icon_skill_001_7_15.png","50140"],
 ["gui_icon_skill_001_7_5.png","10031 50134"],
 ["gui_icon_skill_001_7_6.png","35008"],
 ["gui_icon_skill_001_7_7.png","23048 45002 45005"],
 ["gui_icon_skill_001_7_8.png","30470"],
 ["gui_icon_skill_001_7_9.png","23043"],
 ["gui_icon_skill_002_0_0.png","50197 51002"],
 ["gui_icon_skill_002_0_1.png","20017"],
 ["gui_icon_skill_002_0_10.png","54082"],
 ["gui_icon_skill_002_0_11.png","54202"],
 ["gui_icon_skill_002_0_12.png","50154 50155"],
 ["gui_icon_skill_002_0_13.png","52017"],
 ["gui_icon_skill_002_0_14.png","50075 50209 50302"],
 ["gui_icon_skill_002_0_15.png","54307"],
 ["gui_icon_skill_002_0_2.png","50055"],
 ["gui_icon_skill_002_0_3.png","51007"],
 ["gui_icon_skill_002_0_4.png","35101"],
 ["gui_icon_skill_002_0_5.png","24001"],
 ["gui_icon_skill_002_0_8.png","30015"],
 ["gui_icon_skill_002_0_9.png","53106"],
 ["gui_icon_skill_002_1_0.png","51003"],
 ["gui_icon_skill_002_1_1.png","50053 50054 50073 50074"],
 ["gui_icon_skill_002_1_10.png","54081"],
 ["gui_icon_skill_002_1_11.png","54201"],
 ["gui_icon_skill_002_1_13.png","23058"],
 ["gui_icon_skill_002_1_15.png","54402"],
 ["gui_icon_skill_002_1_2.png","50143"],
 ["gui_icon_skill_002_1_3.png","50146"],
 ["gui_icon_skill_002_1_4.png","23063 52001 52038"],
 ["gui_icon_skill_002_1_5.png","25001 59188"],
 ["gui_icon_skill_002_1_8.png","10003"],
 ["gui_icon_skill_002_1_9.png","53102"],
 ["gui_icon_skill_002_2_0.png","51001"],
 ["gui_icon_skill_002_2_1.png","50109"],
 ["gui_icon_skill_002_2_10.png","54101 54151"],
 ["gui_icon_skill_002_2_12.png","56001"],
 ["gui_icon_skill_002_2_13.png","30105"],
 ["gui_icon_skill_002_2_14.png","54302"],
 ["gui_icon_skill_002_2_15.png","10042"],
 ["gui_icon_skill_002_2_2.png","50145"],
 ["gui_icon_skill_002_2_3.png","50148"],
 ["gui_icon_skill_002_2_4.png","24201"],
 ["gui_icon_skill_002_2_6.png","52002"],
 ["gui_icon_skill_002_2_8.png","10005"],
 ["gui_icon_skill_002_2_9.png","53001"],
 ["gui_icon_skill_002_3_0.png","50211"],
 ["gui_icon_skill_002_3_1.png","50104"],
 ["gui_icon_skill_002_3_10.png","54102 54152"],
 ["gui_icon_skill_002_3_12.png","22010"],
 ["gui_icon_skill_002_3_13.png","23107"],
 ["gui_icon_skill_002_3_14.png","54401"],
 ["gui_icon_skill_002_3_15.png","10043"],
 ["gui_icon_skill_002_3_2.png","23105"],
 ["gui_icon_skill_002_3_3.png","23106"],
 ["gui_icon_skill_002_3_4.png","24102"],
 ["gui_icon_skill_002_3_5.png","25000"],
 ["gui_icon_skill_002_3_8.png","10006"],
 ["gui_icon_skill_002_3_9.png","10037"],
 ["gui_icon_skill_002_4_0.png","23061"],
 ["gui_icon_skill_002_4_1.png","51005"],
 ["gui_icon_skill_002_4_10.png","54103 54153"],
 ["gui_icon_skill_002_4_12.png","23027"],
 ["gui_icon_skill_002_4_13.png","24103"],
 ["gui_icon_skill_002_4_14.png","54303"],
 ["gui_icon_skill_002_4_15.png","10040"],
 ["gui_icon_skill_002_4_2.png","50057"],
 ["gui_icon_skill_002_4_3.png","50150"],
 ["gui_icon_skill_002_4_4.png","24101"],
 ["gui_icon_skill_002_4_8.png","53101"],
 ["gui_icon_skill_002_4_9.png","50160 50195"],
 ["gui_icon_skill_002_5_0.png","23060"],
 ["gui_icon_skill_002_5_1.png","51006"],
 ["gui_icon_skill_002_5_10.png","54104 54154 65007"],
 ["gui_icon_skill_002_5_12.png","23026 52016"],
 ["gui_icon_skill_002_5_13.png","21012 52018"],
 ["gui_icon_skill_002_5_14.png","54304"],
 ["gui_icon_skill_002_5_15.png","10041"],
 ["gui_icon_skill_002_5_4.png","24202"],
 ["gui_icon_skill_002_5_8.png","53104"],
 ["gui_icon_skill_002_5_9.png","50161 50196"],
 ["gui_icon_skill_002_6_0.png","20016"],
 ["gui_icon_skill_002_6_1.png","51004"],
 ["gui_icon_skill_002_6_10.png","54105 54155"],
 ["gui_icon_skill_002_6_12.png","50158"],
 ["gui_icon_skill_002_6_14.png","54305"],
 ["gui_icon_skill_002_6_15.png","50137"],
 ["gui_icon_skill_002_6_3.png","21009"],
 ["gui_icon_skill_002_6_4.png","24301"],
 ["gui_icon_skill_002_6_7.png","22006"],
 ["gui_icon_skill_002_6_8.png","53103"],
 ["gui_icon_skill_002_6_9.png","55100"],
 ["gui_icon_skill_002_7_0.png","23062"],
 ["gui_icon_skill_002_7_1.png","50056"],
 ["gui_icon_skill_002_7_10.png","54106 54156"],
 ["gui_icon_skill_002_7_11.png","50061"],
 ["gui_icon_skill_002_7_12.png","50157 50159"],
 ["gui_icon_skill_002_7_13.png","10039"],
 ["gui_icon_skill_002_7_14.png","54306"],
 ["gui_icon_skill_002_7_15.png","50164"],
 ["gui_icon_skill_002_7_3.png","30401"],
 ["gui_icon_skill_002_7_4.png","24302"],
 ["gui_icon_skill_002_7_5.png","50152"],
 ["gui_icon_skill_002_7_7.png","50153"],
 ["gui_icon_skill_002_7_8.png","53105"],
 ["gui_icon_skill_002_7_9.png","54001"],
 ["gui_icon_skill_003_0_0.png","50165"],
 ["gui_icon_skill_003_0_1.png","50144"],
 ["gui_icon_skill_003_0_10.png","60003"],
 ["gui_icon_skill_003_0_12.png","50201"],
 ["gui_icon_skill_003_0_14.png","27001"],
 ["gui_icon_skill_003_0_15.png","27009"],
 ["gui_icon_skill_003_0_2.png","35024"],
 ["gui_icon_skill_003_0_3.png","10045"],
 ["gui_icon_skill_003_0_5.png","26006"],
 ["gui_icon_skill_003_0_8.png","20019"],
 ["gui_icon_skill_003_1_0.png","23018"],
 ["gui_icon_skill_003_1_1.png","53002"],
 ["gui_icon_skill_003_1_10.png","60006"],
 ["gui_icon_skill_003_1_12.png","45010"],
 ["gui_icon_skill_003_1_14.png","27002"],
 ["gui_icon_skill_003_1_15.png","27010"],
 ["gui_icon_skill_003_1_2.png","50065 50076"],
 ["gui_icon_skill_003_1_3.png","10046"],
 ["gui_icon_skill_003_1_4.png","50173"],
 ["gui_icon_skill_003_1_5.png","26007"],
 ["gui_icon_skill_003_1_7.png","46003"],
 ["gui_icon_skill_003_1_8.png","20018"],
 ["gui_icon_skill_003_1_9.png","50186 50187"],
 ["gui_icon_skill_003_2_0.png","23019"],
 ["gui_icon_skill_003_2_1.png","53200"],
 ["gui_icon_skill_003_2_10.png","60007"],
 ["gui_icon_skill_003_2_13.png","50072"],
 ["gui_icon_skill_003_2_14.png","27003"],
 ["gui_icon_skill_003_2_15.png","27011"],
 ["gui_icon_skill_003_2_2.png","50066"],
 ["gui_icon_skill_003_2_4.png","50172"],
 ["gui_icon_skill_003_2_5.png","26004"],
 ["gui_icon_skill_003_2_8.png","30106"],
 ["gui_icon_skill_003_2_9.png","50185"],
 ["gui_icon_skill_003_3_0.png","23016"],
 ["gui_icon_skill_003_3_1.png","53003"],
 ["gui_icon_skill_003_3_10.png","60005"],
 ["gui_icon_skill_003_3_12.png","23108"],
 ["gui_icon_skill_003_3_14.png","27004"],
 ["gui_icon_skill_003_3_15.png","27012"],
 ["gui_icon_skill_003_3_2.png","35025"],
 ["gui_icon_skill_003_3_4.png","26000"],
 ["gui_icon_skill_003_3_5.png","50180"],
 ["gui_icon_skill_003_3_6.png","46002"],
 ["gui_icon_skill_003_3_8.png","30482"],
 ["gui_icon_skill_003_4_0.png","30205"],
 ["gui_icon_skill_003_4_1.png","50064"],
 ["gui_icon_skill_003_4_10.png","60004"],
 ["gui_icon_skill_003_4_12.png","23109"],
 ["gui_icon_skill_003_4_14.png","27005"],
 ["gui_icon_skill_003_4_2.png","57001 57005"],
 ["gui_icon_skill_003_4_3.png","50167 50182 50529"],
 ["gui_icon_skill_003_4_4.png","26001"],
 ["gui_icon_skill_003_4_5.png","50181"],
 ["gui_icon_skill_003_5_0.png","30480"],
 ["gui_icon_skill_003_5_10.png","46004"],
 ["gui_icon_skill_003_5_12.png","23110"],
 ["gui_icon_skill_003_5_14.png","27006"],
 ["gui_icon_skill_003_5_2.png","57002"],
 ["gui_icon_skill_003_5_3.png","50170"],
 ["gui_icon_skill_003_5_4.png","26002"],
 ["gui_icon_skill_003_5_5.png","46001"],
 ["gui_icon_skill_003_5_9.png","60000"],
 ["gui_icon_skill_003_6_0.png","30481"],
 ["gui_icon_skill_003_6_1.png","35022"],
 ["gui_icon_skill_003_6_11.png","50199"],
 ["gui_icon_skill_003_6_12.png","23111"],
 ["gui_icon_skill_003_6_14.png","27007"],
 ["gui_icon_skill_003_6_2.png","57003"],
 ["gui_icon_skill_003_6_3.png","50171"],
 ["gui_icon_skill_003_6_4.png","26003"],
 ["gui_icon_skill_003_6_9.png","60001"],
 ["gui_icon_skill_003_7_0.png","30022"],
 ["gui_icon_skill_003_7_1.png","35023"],
 ["gui_icon_skill_003_7_11.png","50198"],
 ["gui_icon_skill_003_7_12.png","53107"],
 ["gui_icon_skill_003_7_13.png","27000"],
 ["gui_icon_skill_003_7_14.png","27008"],
 ["gui_icon_skill_003_7_2.png","10044"],
 ["gui_icon_skill_003_7_3.png","52010"],
 ["gui_icon_skill_003_7_4.png","26005"],
 ["gui_icon_skill_003_7_7.png","23064"],
 ["gui_icon_skill_003_7_9.png","60002"],
 ["gui_icon_skill_004_0_0.png","50224 52128 52129 52130 58200 58201 58202"],
 ["gui_icon_skill_004_0_10.png","35121"],
 ["gui_icon_skill_004_0_11.png","58016"],
 ["gui_icon_skill_004_0_13.png","50484"],
 ["gui_icon_skill_004_0_14.png","50431"],
 ["gui_icon_skill_004_0_15.png","50226"],
 ["gui_icon_skill_004_0_5.png","50215"],
 ["gui_icon_skill_004_0_6.png","20020"],
 ["gui_icon_skill_004_0_7.png","58012"],
 ["gui_icon_skill_004_0_9.png","35112"],
 ["gui_icon_skill_004_1_0.png","46006"],
 ["gui_icon_skill_004_1_10.png","35122"],
 ["gui_icon_skill_004_1_11.png","50219"],
 ["gui_icon_skill_004_1_13.png","50485"],
 ["gui_icon_skill_004_1_14.png","50432"],
 ["gui_icon_skill_004_1_5.png","50216"],
 ["gui_icon_skill_004_1_7.png","58013"],
 ["gui_icon_skill_004_1_9.png","35114"],
 ["gui_icon_skill_004_2_0.png","46007"],
 ["gui_icon_skill_004_2_10.png","35123"],
 ["gui_icon_skill_004_2_11.png","50220 52125 52126 52127 52143 52144 52145 52146 52147 52148 52149 52150 52151 52152 52153 52154 52155 52156 52157 52158 52159 52160 52167 52168 52169 52170 52171 52172 52173 52174 52175 52176 52177 52178 52179 52180 52181 52182 52183 52184 52185 52186 52187 52188 52210 52211 52212 52213 52350 52351 52352 52353 52354 52355 52356 52357 52358 52359 52360 52361 52362"],
 ["gui_icon_skill_004_2_13.png","50483"],
 ["gui_icon_skill_004_2_14.png","50433"],
 ["gui_icon_skill_004_2_15.png","50228"],
 ["gui_icon_skill_004_2_4.png","58000"],
 ["gui_icon_skill_004_2_5.png","50218"],
 ["gui_icon_skill_004_2_7.png","58014"],
 ["gui_icon_skill_004_2_8.png","50400"],
 ["gui_icon_skill_004_2_9.png","35116"],
 ["gui_icon_skill_004_3_0.png","46008"],
 ["gui_icon_skill_004_3_10.png","35125"],
 ["gui_icon_skill_004_3_11.png","50221"],
 ["gui_icon_skill_004_3_13.png","50482"],
 ["gui_icon_skill_004_3_14.png","50434"],
 ["gui_icon_skill_004_3_4.png","58001"],
 ["gui_icon_skill_004_3_5.png","20021"],
 ["gui_icon_skill_004_3_8.png","50401"],
 ["gui_icon_skill_004_3_9.png","35117"],
 ["gui_icon_skill_004_4_0.png","46005"],
 ["gui_icon_skill_004_4_10.png","35126"],
 ["gui_icon_skill_004_4_11.png","50222"],
 ["gui_icon_skill_004_4_13.png","50481"],
 ["gui_icon_skill_004_4_14.png","50435"],
 ["gui_icon_skill_004_4_15.png","50077"],
 ["gui_icon_skill_004_4_4.png","58005"],
 ["gui_icon_skill_004_4_8.png","50402"],
 ["gui_icon_skill_004_4_9.png","35115"],
 ["gui_icon_skill_004_5_10.png","35124"],
 ["gui_icon_skill_004_5_13.png","50403"],
 ["gui_icon_skill_004_5_14.png","50436"],
 ["gui_icon_skill_004_5_4.png","58006"],
 ["gui_icon_skill_004_5_9.png","35118"],
 ["gui_icon_skill_004_6_10.png","35127"],
 ["gui_icon_skill_004_6_13.png","50404"],
 ["gui_icon_skill_004_6_14.png","50227"],
 ["gui_icon_skill_004_6_4.png","58007"],
 ["gui_icon_skill_004_6_6.png","58010"],
 ["gui_icon_skill_004_6_8.png","35111"],
 ["gui_icon_skill_004_6_9.png","35120"],
 ["gui_icon_skill_004_7_10.png","35128"],
 ["gui_icon_skill_004_7_12.png","50480"],
 ["gui_icon_skill_004_7_13.png","50405"],
 ["gui_icon_skill_004_7_14.png","50225"],
 ["gui_icon_skill_004_7_4.png","58002 58003 58004 58015 58017"],
 ["gui_icon_skill_004_7_6.png","58011"],
 ["gui_icon_skill_004_7_8.png","35113"],
 ["gui_icon_skill_004_7_9.png","35119"],
 ["gui_icon_skill_005_0_11.png","27201"],
 ["gui_icon_skill_005_0_12.png","27209"],
 ["gui_icon_skill_005_0_13.png","27215 27217"],
 ["gui_icon_skill_005_0_14.png","59027"],
 ["gui_icon_skill_005_0_15.png","59144"],
 ["gui_icon_skill_005_0_4.png","59001"],
 ["gui_icon_skill_005_0_5.png","59022"],
 ["gui_icon_skill_005_0_8.png","59065"],
 ["gui_icon_skill_005_0_9.png","30450"],
 ["gui_icon_skill_005_1_0.png","58018"],
 ["gui_icon_skill_005_1_10.png","59008"],
 ["gui_icon_skill_005_1_11.png","27202"],
 ["gui_icon_skill_005_1_12.png","27210"],
 ["gui_icon_skill_005_1_13.png","50078"],
 ["gui_icon_skill_005_1_15.png","59145"],
 ["gui_icon_skill_005_1_4.png","59002"],
 ["gui_icon_skill_005_1_5.png","59023"],
 ["gui_icon_skill_005_1_8.png","59040"],
 ["gui_icon_skill_005_1_9.png","30451"],
 ["gui_icon_skill_005_2_1.png","51100"],
 ["gui_icon_skill_005_2_11.png","27203"],
 ["gui_icon_skill_005_2_12.png","27211"],
 ["gui_icon_skill_005_2_15.png","59120"],
 ["gui_icon_skill_005_2_4.png","59005"],
 ["gui_icon_skill_005_2_5.png","59024"],
 ["gui_icon_skill_005_2_8.png","59041"],
 ["gui_icon_skill_005_2_9.png","30452"],
 ["gui_icon_skill_005_3_0.png","10100"],
 ["gui_icon_skill_005_3_1.png","50238"],
 ["gui_icon_skill_005_3_11.png","27204"],
 ["gui_icon_skill_005_3_12.png","35129"],
 ["gui_icon_skill_005_3_13.png","50079"],
 ["gui_icon_skill_005_3_15.png","59121"],
 ["gui_icon_skill_005_3_4.png","59006"],
 ["gui_icon_skill_005_3_5.png","59025"],
 ["gui_icon_skill_005_3_7.png","59060"],
 ["gui_icon_skill_005_3_8.png","59042"],
 ["gui_icon_skill_005_4_0.png","10101"],
 ["gui_icon_skill_005_4_1.png","50239"],
 ["gui_icon_skill_005_4_11.png","27205"],
 ["gui_icon_skill_005_4_12.png","27216"],
 ["gui_icon_skill_005_4_13.png","51111"],
 ["gui_icon_skill_005_4_15.png","59122"],
 ["gui_icon_skill_005_4_4.png","59007"],
 ["gui_icon_skill_005_4_5.png","59026"],
 ["gui_icon_skill_005_4_6.png","51101"],
 ["gui_icon_skill_005_4_7.png","59061"],
 ["gui_icon_skill_005_4_8.png","59043"],
 ["gui_icon_skill_005_4_9.png","50524"],
 ["gui_icon_skill_005_5_0.png","10102"],
 ["gui_icon_skill_005_5_1.png","50240"],
 ["gui_icon_skill_005_5_11.png","27206"],
 ["gui_icon_skill_005_5_12.png","27212"],
 ["gui_icon_skill_005_5_14.png","59141"],
 ["gui_icon_skill_005_5_15.png","59123"],
 ["gui_icon_skill_005_5_4.png","59004"],
 ["gui_icon_skill_005_5_6.png","51102"],
 ["gui_icon_skill_005_5_7.png","59062"],
 ["gui_icon_skill_005_5_8.png","59044"],
 ["gui_icon_skill_005_5_9.png","50525"],
 ["gui_icon_skill_005_6_0.png","10103"],
 ["gui_icon_skill_005_6_1.png","50241"],
 ["gui_icon_skill_005_6_11.png","27207"],
 ["gui_icon_skill_005_6_12.png","27213"],
 ["gui_icon_skill_005_6_14.png","59142"],
 ["gui_icon_skill_005_6_15.png","59124"],
 ["gui_icon_skill_005_6_4.png","59020"],
 ["gui_icon_skill_005_6_6.png","51103"],
 ["gui_icon_skill_005_6_7.png","59063"],
 ["gui_icon_skill_005_6_8.png","59045"],
 ["gui_icon_skill_005_6_9.png","21015"],
 ["gui_icon_skill_005_7_0.png","10104"],
 ["gui_icon_skill_005_7_10.png","27200"],
 ["gui_icon_skill_005_7_11.png","27208"],
 ["gui_icon_skill_005_7_12.png","27214"],
 ["gui_icon_skill_005_7_14.png","59143"],
 ["gui_icon_skill_005_7_15.png","59125"],
 ["gui_icon_skill_005_7_3.png","59000"],
 ["gui_icon_skill_005_7_4.png","59021"],
 ["gui_icon_skill_005_7_7.png","59064"],
 ["gui_icon_skill_005_7_8.png","59046"],
 ["gui_icon_skill_005_7_9.png","21016"],
 ["gui_icon_skill_006_0_0.png","59126"],
 ["gui_icon_skill_006_0_3.png","58008"],
 ["gui_icon_skill_006_1_0.png","59140"],
 ["gui_icon_skill_006_1_3.png","58101"],
 ["gui_icon_skill_006_2_3.png","58100"],
 ["gui_icon_skill_006_3_0.png","50082"],
 ["gui_icon_skill_006_3_2.png","35130"],
 ["gui_icon_skill_006_3_3.png","58104"],
 ["gui_icon_skill_006_4_1.png","50310"],
 ["gui_icon_skill_006_4_2.png","59009"],
 ["gui_icon_skill_006_4_3.png","35131"],
 ["gui_icon_skill_006_5_1.png","50311"],
 ["gui_icon_skill_006_6_1.png","50312"],
 ["gui_icon_skill_006_7_2.png","58009"],
 ["gui_icon_skill_AR_BL_0_0.png","59100"],
 ["gui_icon_skill_AR_BL_1_0.png","59101"],
 ["gui_icon_skill_AR_BL_2_0.png","59102"],
 ["gui_icon_skill_AR_BL_3_0.png","59103"],
 ["gui_icon_skill_AR_BL_4_0.png","59104"],
 ["gui_icon_skill_AR_BL_5_0.png","59105"],
 ["gui_icon_skill_AR_BL_6_0.png","59106"],
 ["gui_icon_skill_AR_FF_0_0.png","59180"],
 ["gui_icon_skill_AR_FF_1_0.png","59181"],
 ["gui_icon_skill_AR_FF_2_0.png","59182"],
 ["gui_icon_skill_AR_FF_3_0.png","59183"],
 ["gui_icon_skill_AR_FF_4_0.png","59184"],
 ["gui_icon_skill_AR_FF_5_0.png","59185"],
 ["gui_icon_skill_AR_FF_6_0.png","59186"],
 ["gui_icon_skill_AR_FF_7_0.png","59187"],
 ["gui_icon_skill_AR_MP_0_0.png","59160"],
 ["gui_icon_skill_AR_MP_1_0.png","59161 59167"],
 ["gui_icon_skill_AR_MP_2_0.png","59162 59168"],
 ["gui_icon_skill_AR_MP_3_0.png","59163 59169"],
 ["gui_icon_skill_AR_MP_4_0.png","59164"],
 ["gui_icon_skill_AR_MP_5_0.png","59165"],
 ["gui_icon_skill_AR_MP_6_0.png","59166"],
 ["gui_icon_skill_AR_SG_0_0.png","59080"],
 ["gui_icon_skill_AR_SG_0_1.png","59087"],
 ["gui_icon_skill_AR_SG_1_0.png","59081"],
 ["gui_icon_skill_AR_SG_2_0.png","59082"],
 ["gui_icon_skill_AR_SG_3_0.png","59083"],
 ["gui_icon_skill_AR_SG_4_0.png","59084"],
 ["gui_icon_skill_AR_SG_5_0.png","59085"],
 ["gui_icon_skill_AR_SG_6_0.png","59086"],
 ["gui_icon_skill_AR_SG_7_0.png","59088"]
];
// Defer the index until the first recorded skill actually needs the fallback.
let rhRecordedIconIndex;
function rhRecordedSkillIcon(id){
 const numeric=String(id??'');
 if(!/^\d+$/.test(numeric))return '';
 if(!rhRecordedIconIndex){rhRecordedIconIndex=new Map();for(const [file,ids] of RH_RECORDED_ICON_GROUPS)for(const key of ids.split(' '))rhRecordedIconIndex.set(key,'assets/icons/skills/'+file);}
 const path=rhRecordedIconIndex.get(numeric);
 // A registry path is not a URL unless the packed resolver actually has it.
 return path&&window.MIDIR_ICON_ATLAS?.dimensions(path)?window.MIDIR_ICON_URL?.(path)||'':'';
}
function rhSkillIcon(name,id){
 const exact=window.MIDIR_ROTATION_ICONS?.[name]||window.MIDIR_ROTATION_ICONS?.[String(name||'').replace(/\s+AI$/i,'').trim()];
 if(typeof exact==='string'&&exact)return exact;
 const numeric=id!=null?String(id):'';
 const byData=window.MIDIR_DATA?.arcana&&Object.values(window.MIDIR_DATA.arcana).flatMap(a=>Array.isArray(a.skills)?a.skills:[]).find(s=>String(s.id)===numeric||String(s.name||'').trim().toLowerCase()===String(name||'').trim().toLowerCase());
 const dataIcon=byData&&window.MIDIR_ICONS?.skills?.[byData.id];
 return (typeof dataIcon==='string'&&dataIcon)||rhRecordedSkillIcon(numeric);
}
function rhTileInner(e){const icon=rhSkillIcon(e.name,e.id);return icon?`<img src="${esc(icon)}" alt="" loading="lazy"><small>${esc(rhAbbr(e.name))}</small>`:`<b>${esc(rhAbbr(e.name))}</b>`}
function rhTrackTitle(name,id){const icon=id==='__other'?'':rhSkillIcon(name,id);return icon?`<span class="rh-track-title"> <img src="${esc(icon)}" alt="" loading="lazy"><span>${esc(name)}</span></span>`:`${esc(name)}`}
// Combine independent player-attributed evidence without interpreting packet counts
// as cast counts. A typed effect addressed to this player is deliberately absent.
function rhEvidenceTimelineActions(w,seconds){
 const start=w.start,end=start+seconds;
 return (w.useEvents||[]).filter(u=>u.relativeMs/1000>=start&&u.relativeMs/1000<end)
  .map(u=>({u:{...u,skillName:rhDisplaySkillName(u.skillName)},sourceSkillName:u.skillName,
   t:u.relativeMs/1000,count:u.hitCount,crits:u.criticalHits,damage:u.damage}));
}
function rhVisualTimeline(w, actions, displayDetails, seconds, mode="best"){
 const events=actions.map((a,i)=>({t:a.t,id:String(a.u.skillId),name:a.u.skillName||w.skillNameById?.[String(a.u.skillId)]||'Unidentified skill',
  crits:a.crits||0,hitCount:a.count||0,noHit:!a.count,i})).sort((a,b)=>a.t-b.t||a.i-b.i);
 if(!events.length)return '<p class="hint">No skill uses identified inside this window.</p>';
 // Display a separate skill lane even for one-off puppet Acts; previously
 // uncommon skills were collapsed into a generic Other skills lane.
 const trackKeys=[...new Set(events.map(e=>state.arcana==='mp'&&/^Act\s+\d+\s*:/i.test(e.name)?'act:'+rhCanonicalName(e.name):'id:'+e.id))];
 const label=e=>`${e.name} · +${Math.max(0,e.t-w.start).toFixed(2)}s${e.hitCount?' · '+e.hitCount+' hits':''}${e.crits?' · '+e.crits+' critical hits':''}`;
 const chip=e=>`<span class="rh-tile${e.noHit?' no-hit':''}${e.crits?' has-crit':''}" tabindex="0" title="${esc(label(e))}" aria-label="${esc(label(e))}">${rhTileInner(e)}${e.crits?'<sup>✦'+e.crits+'</sup>':''}</span>`;
 const stream=`<div class="rh-flow-events">${events.map(chip).join('')}</div>`;
 const width=seconds===60?960:seconds===30?800:680;
 const trackHtml=trackKeys.map(trackKey=>{const list=events.filter(e=>(state.arcana==='mp'&&/^Act\s+\d+\s*:/i.test(e.name)?'act:'+rhCanonicalName(e.name):'id:'+e.id)===trackKey);
  const name=list[0]?.name||'Skill',id=list[0]?.id;
  const marks=list.map(e=>{const pct=Math.max(0,Math.min(98,(e.t-w.start)/seconds*100));return `<span class="rh-track-event" style="left:${pct.toFixed(3)}%">${chip(e)}</span>`}).join('');
  return `<div class="rh-track-row"><div class="rh-track-name" title="${esc(name)}">${rhTrackTitle(name,id)}</div><div class="rh-track-lane">${marks}</div></div>`;
 }).join('');
 const ticks=Array.from({length:6},(_,i)=>`<span style="left:${i*20}%">${Math.round(seconds*i/5)}s</span>`).join('');
 const tracks=`<div class="rh-track-scroll"><div class="rh-track-content" style="min-width:${width}px"><div class="rh-track-axis"><div></div><div class="rh-track-ticks">${ticks}</div></div>${trackHtml}</div></div>`;
 const uid='rh-view-'+mode+'-'+seconds;
 return `<div class="rh-visual"><div class="rh-view-options"><input type="radio" id="${uid}-stream" name="${uid}" checked><label for="${uid}-stream">Single stream</label><input type="radio" id="${uid}-tracks" name="${uid}"><label for="${uid}-tracks">Skill tracks</label></div><div class="rh-stream-panel"><p class="hint">Skill Uses · ${events.length} in this window</p>${stream}</div><div class="rh-tracks-panel"><p class="hint">Position follows recorded time. Each recognized skill gets its own track; hover or focus a tile for timestamps and hits.</p>${tracks}</div><p class="hint">✦ indicates critical hits. Skill Uses with no damage appear dimmed; multi-hit skills appear once per recognized use.</p></div>`;
}
function rhShortlistScope(){return JSON.stringify([String(state.characterName||'').trim().toLowerCase(),state.arcana]);}
function rhReadShortlist(){return state.rotationShortlists?.[rhShortlistScope()]||null;}
function rhStoreShortlist(value){if(!value||value.version!==1)return;const key=rhShortlistScope();if(JSON.stringify(rhReadShortlist())===JSON.stringify(value))return;
 state.rotationShortlists={...(state.rotationShortlists||{}),[key]:value};save();
}
var rhInteractiveCache=null;
function rhInteractiveBuild(){const snapshot=achCombatSnapshot(),arcana=state.arcana;if(rhInteractiveCache?.arcana===arcana&&rhInteractiveCache.generation===achProjectionGeneration&&achSameSnapshot(rhInteractiveCache.snapshot,snapshot))return rhInteractiveCache.result;const result=rhBuild(true,false,rhReadShortlist());rhStoreShortlist(result.shortlist);rhInteractiveCache={arcana,generation:achProjectionGeneration,snapshot,result};return result;}
let rhExpanded=null;
function rhOverview(result,pending){
 const tr=x=>esc(window.MIDIR_I18N?.t(x)||x), modes=[['best','Recorded peak'],['repeatable','Cooldown-aware']];
 return `<div class="rh-results rh-overview" aria-label="${tr('Rotation overview')}"><div class="rh-overview-label"></div>${[10,30,60].map(n=>`<strong class="rh-duration">${n}s</strong>`).join('')}${modes.map(([mode,label])=>`<div class="rh-overview-label">${tr(label)}</div>${[10,30,60].map(n=>{const w=result?.[mode]?.[n],value=w?fmt(Math.round(w.score)):'—';return `<button type="button" class="rh-overview-score rh-metric" data-act="rh-expand:${mode}-${n}" ${pending||!result?'disabled':''} aria-label="${tr(label)} ${n}s · ${value} · ${tr('View rotation')}"><strong>${value}</strong><small>${tr(w?'View rotation':pending?'Calculating…':'No result')}</small></button>`}).join('')}`).join('')}</div>`;
}
function rotationHighlightsView(){const key=state.arcana,result=recordedShell?null:rhBackgroundResult('highlights')||rhInteractiveBuild();
 const heading=`<h2>${esc(RH_ARCANA[key]||key)} · Rotation Highlights</h2>`;
 if(recordedShell)return heading+rhOverview(null,!reportStorageBlocked);
 const panel=(seconds,mode="best")=>{const w=result[mode][seconds];if(!w)return `<section class="card"><h3>${esc(window.MIDIR_I18N?.t(`${seconds}-second ${seconds<=30?'Peak Burst':'Peak Rotation'}`)||`${seconds}-second ${seconds<=30?'Peak Burst':'Peak Rotation'}`)}</h3><p class="muted">${mode==='repeatable'?(result.uncertainFiltered[seconds]?'Unresolved override timing; re-import original evidence.':result.overrideFiltered[seconds]?'No qualifying window outside Time Shift and between Bachram Boost resets.':'No boss hits within the selected cooldown and hit rules.'):'No recorded peak yet.'}</p></section>`;
  const dotLabels=['live wire','pulse of purification','pledge of penance'];const dotGroups=new Map();const displayDetails=[];for(const e of w.details){const name=String(e.name||'').toLowerCase();if(dotLabels.some(x=>name.includes(x))){const key=String(e.id);if(!dotGroups.has(key)){const row={...e,time:w.start,dot:true};dotGroups.set(key,row);displayDetails.push(row);}else{const row=dotGroups.get(key);row.credited+=e.credited;row.normalized+=e.normalized;row.crits+=e.crits;}}else displayDetails.push(e);}displayDetails.sort((a,b)=>a.time-b.time);const details=displayDetails.map(e=>`<div class="rh-hit"><span class="rh-time">+${(e.time-w.start).toFixed(2)}s</span><span>${esc(e.name)}${e.dot?' · damage over time (combined)':''} ${key==='bb'&&e.crits?' <strong class="gold">✦ '+e.crits+' crit'+(e.crits===1?'':'s')+'</strong>':''}</span><span>${fmt(e.credited)} hit${e.credited===1?'':'s'} · ${fmt(Math.round(e.normalized))}</span></div>`).join('');
  const actions=rhEvidenceTimelineActions(w,seconds);
  const actionRows=actions.map(a=>`<div class="rh-hit"><span class="rh-time">+${(a.t-w.start).toFixed(2)}s</span><span>${esc(a.u.skillName)}</span><span>${a.count?fmt(a.count)+' hits · '+fmt(Math.round(a.damage))+' damage':'No damage hits'}</span></div>`).join('');
  const visualTimeline=rhVisualTimeline(w,actions,displayDetails,seconds,mode);
  const excluded=w.unscoredHits||[];
  const omitted=new Map();for(const e of excluded)omitted.set(e.name,(omitted.get(e.name)||0)+1);
  const excludedNotice=mode==='repeatable'?`<p class="hint">Skill cooldowns and maximum hits per use are applied. Default rules: 0s cooldown, 1 hit per use.${omitted.size?' Hits above a skill limit: '+esc([...omitted].map(([name,count])=>name+' ('+count+')').join(', '))+'.':''}</p>`:'';
  const actionPanel=actions.length?`<details class="rh-actions"><summary>Skill Uses · ${actions.length}</summary><div class="rh-sequence">${actionRows}</div></details>`:'';
  return `<section class="card"><h3>${esc(window.MIDIR_I18N?.t(`${seconds}-second ${seconds<=30?'Burst':'Rotation'} · ${mode==='repeatable'?'Cooldown-aware':'Recorded peak'}`)||`${seconds}-second ${seconds<=30?'Burst':'Rotation'} · ${mode==='repeatable'?'Cooldown-aware':'Recorded peak'}`)}</h3><div class="rh-metric"><strong>${fmt(Math.round(w.score))}</strong><span>Boss Damage Score</span></div><p>${esc(w.target)} · Gate ${w.gate||'—'} · ${rhClock(w.start)}–${rhClock(w.start+seconds)}</p><p class="hint">${esc(w.r.name)}${w.r.burstWindow?` · ${esc((window.MIDIR_I18N?.t("Exported window · limited history")||"Exported window · limited history")+` (${w.r.burstSeconds||30}s)`)}`:""} · ${w.details.length} recorded boss-hit events${w.hasEstimate?' · includes estimated non-critical averages':''}</p>${excludedNotice}${visualTimeline}${actionPanel}<details><summary>Damage Timeline</summary><div class="rh-sequence">${details}</div></details></section>`;
 };
 const selected=rhExpanded?.owner===state&&rhExpanded.arcana===key?rhExpanded:null;
 if(selected)return heading+`<div class="rotation-back"><button data-act="rh-collapse">← Rotation overview</button></div><div class="rh-detail">${panel(selected.seconds,selected.mode)}</div>`;
 return heading+rhOverview(result,false)+`<details class="card rh-method"><summary>Scoring information</summary><p class="muted">Your strongest recorded boss-hit sequences, with per-skill cooldown and hit-count rules. Skill resets and temporary cooldown overrides may affect these windows. Using a shared non-critical damage baseline across eligible runs of ${esc(state.characterName||'your character')} as this Arcana. Precise references favor recent recordings using a per-skill budget of 100 hits or twice the largest retained recording sample, whichever is greater. Up to three distinct rotation candidates per duration and mode carry forward; new recordings can challenge them at current reference damage.</p><p class="hint">${result.eligible} imported player evidence source(s) · ${result.encounters} qualifying boss interval(s) · ${result.bossOnly?'Boss-only hit evidence prioritized':result.gate2?'Boss-only hits unavailable; Gate 2 prioritized':'Boss-only hits and Gate 2 unavailable; using other encounter windows'}. ${key==='bb'?'Blazing Brawler preserves all registered hits and marks critical hits; cooldown anomalies are not rejected.':'Single-target-equivalent strikes use conservative caps; recorded hits are scored without assuming general skill cooldowns.'} Boss-target hits are used when available. Skill Uses include skills without damage when their identifying signatures are available. Rules can be tuned as more recordings become available.</p><h3>Cooldown-aware Rotation Highlights</h3><p class="hint">Time Shift windows are excluded. Bachram Boost resets cooldowns once; windows may begin or end at that reset, but cannot cross it. Other cooldowns and hit limits use current skill rules. Missing condition evidence does not prove either effect was absent.</p><p class="hint">Burst exports supply independent 10-, 30- or 60-second windows; unresolved override timing prevents cooldown-aware scoring.</p><p class="hint">Midir 45 records are filtered to observed boss target IDs. When precise hits are absent, results are approximate one-second hit sequences and may include other targets.</p></details>`;
}

// Background Rotation Highlights and the rotation component of imported awards.
// Never pass index-only reports to the scorer; keep a synchronous portable fallback.
function rhBackgroundMatches(job,kind){return !!job&&job.kind===kind&&(kind!=='highlights'||job.arcana===state.arcana)&&job.generation===achProjectionGeneration&&achSameSnapshot(job.snapshot,achCombatSnapshot())&&(kind!=='projection'||job.aux===achProjectionInputs());}
function rhBackgroundResult(kind){if(kind==='highlights'&&typeof rhBoundedResult==='function'){const bounded=rhBoundedResult();if(bounded?.baseline)return bounded;}return rhBackgroundMatches(rhBackground,kind)?rhBackground.result||null:null;}
function rhBackgroundClear(){const old=rhBackground;rhBackground=null;old?.handle?.cancel();}
function rhBackgroundGate(on){
 const kind=on&&state.page==='rotation'&&['highlights','craft'].includes(rotationView)?'highlights':on&&state.page==='vault'?'projection':null;
 if(!kind||reportDetailsDeferred||reportStorageBlocked||backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy||!state.characterName.trim()||!window.MIDIR_COMBAT_WORKER?.available()||!(state.reports.length||state.burstComparisons?.length)){rhBackgroundClear();return false;}
 if(kind==='projection'&&((achImportedProjectionCache?.combat===achievementCombatCache?.value&&achImportedProjectionCache?.key===achProjectionInputs()&&achSameSnapshot(achievementCombatCache,achCombatSnapshot()))||(achWorkerProjection?.aux===achProjectionInputs()&&achSameSnapshot(achWorkerProjection.snapshot,achCombatSnapshot()))||(achPersistentTicket?.rows&&achPersistentTicket.aux===achProjectionInputs()&&achSameSnapshot(achPersistentTicket.snapshot,achCombatSnapshot())))){rhBackgroundClear();return false;}
 if(!rhBackgroundMatches(rhBackground,kind)){
  rhBackgroundClear();const job={kind,arcana:state.arcana,generation:achProjectionGeneration,snapshot:achCombatSnapshot(),aux:kind==='projection'?achProjectionInputs():null,pending:true};rhBackground=job;
  // Paint before feeding individually acknowledged records. No worker on portable file://.
  setTimeout(()=>{if(rhBackground!==job||!rhBackgroundMatches(job,kind)){if(rhBackground===job){rhBackgroundClear();render();}return;}try{
   const comparisons=state.burstComparisons||[],cache=window.MIDIR_BURST_COMPARISON?.cache;
   job.handle=kind==='projection'&&window.MIDIR_DISTINCTIONS?.projection?{promise:window.MIDIR_DISTINCTIONS.projection(),cancel(){}}:window.MIDIR_COMBAT_WORKER.start(kind,{characterName:state.characterName,arcana:job.arcana,reports:state.reports,burstComparisons:comparisons,...(kind==='highlights'?{rotationShortlist:rhReadShortlist()}:{}),achievementCombatFacts:state.achievementCombatFacts||{},checklistOrder:window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order},comparisons.filter(e=>!e.backupFileOmitted&&cache?.has(e.id)).map(e=>[e.id,cache.get(e.id)]));
   job.handle.promise.then(result=>{
    if(kind==='projection'&&window.MIDIR_DISTINCTIONS?.projection){job.aux=achProjectionInputs();job.snapshot=achCombatSnapshot();}
    if(rhBackground!==job||!rhBackgroundMatches(job,kind))return;
    if(kind==='projection'){
     if(!achProjectionAllowedRows(result?.rows)||!result.facts||typeof result.facts!=='object'||Array.isArray(result.facts))return;
     if(JSON.stringify(state.achievementCombatFacts||{})!==JSON.stringify(result.facts)){state.achievementCombatFacts=result.facts;save();}
     achWorkerProjection={snapshot:achCombatSnapshot(),aux:achProjectionInputs(),rows:result.rows};job.aux=achWorkerProjection.aux;void achPersistProjection(result.rows);
    }else{rhStoreShortlist(result.shortlist);job.result=result;}
   },()=>{job.result=null;}).finally(()=>{job.pending=false;job.handle=null;if(rhBackground!==job)return;if(!rhBackgroundMatches(job,kind))rhBackgroundClear();render();});
  }catch{job.pending=false;render();}},0);
 }
 if(!rhBackground.pending)return false;
 return renderRecordedShell();
}
// Local derived cache. IndexedDB transactions store a complete group atomically;
// an interrupted migration can resume at the next missing group. Cache failure
// must not affect originals or profile backups. Restore changes the epoch.
// Index-backed Vault view: cache small character-scoped facts, never a second
// report library. A revision/epoch change invalidates the individual entry.
function vaultIndexedRoute(){
 return state.settings?.secretSauce===true&&state.page==='vault'&&reportDbReady&&reportDetailsDeferred&&!reportStorageBlocked&&!!window.MIDIR_COMBAT_WORKER?.available()&&state.reports.filter(r=>!reportIsArchived(r)).length<=companionActiveReportLimit()&&state.reports.every(r=>{
  if(r.bundleIdentity&&Number.parseInt(r.bundleIdentity.exporterVersion,10)>=51&&!r.playerScope&&r.htmlSaved&&!r.archiveCompact)return false;
  if(r.archiveCompact)return !!r.archiveDigest&&!!archiveLedger().sources[r.id];
  return (!reportIsArchived(r)||r.retainOriginalHtml&&!!r.archiveSummary&&!!archiveLedger().sources[r.id])&&!!(r.rhRevision||r.bundleFileHash||r.archiveFileDigest||r.archiveDigest);
 });
}
function vaultIndexedClear(){if(typeof vaultIndexedJob==='undefined')return;const old=vaultIndexedJob;vaultIndexedJob=null;old?.handle?.cancel();}
function vaultIndexedMatches(job){return !!job&&vaultIndexedRoute()&&job.owner===state&&job.generation===achProjectionGeneration&&job.aux===achProjectionInputs()&&achSameSnapshot(job.snapshot,achCombatSnapshot());}
function vaultIndexedResult(){return vaultIndexedMatches(vaultIndexedJob)?vaultIndexedJob.result:null;}
function vaultFactsRecord(r){
 const p=chosenPlayer(r),collectibles={};
 if(!r.archiveCompact&&p&&r.provenance==='companion-v1')for(const c of D.collectibles){const seen=new Set();collectibles[c.id]=[];for(const a of gateForTarget(r,c.gate)){const key=[r.id,c.id,a.key,p.entityId||p.name].join('|');if(seen.has(key))continue;seen.add(key);collectibles[c.id].push({run:r.title,reportId:r.id,player:p.name,...awardFor(r,c,p,a)});}}
 return {present:!!p,stats:p?participantStats(r,p):null,arcana:p?rhEncounterArcanaLabel(r,p):null,history:r.archiveCompact?null:vaultHistoryRecord(r),collectibles,needsArchive:r.archived==null&&!reportIsFull(r)};
}
async function vaultReadFacts(entry,name,current){
 const key=['midir-vault-facts-v1',name,entry.id],sig=await archiveDigest(JSON.stringify([1,state.rhCacheEpoch||'',Intl.DateTimeFormat().resolvedOptions().locale,reportIndexEntry(entry)]));
 const saved=await rhCacheAccess('readonly',key);if(!current())throw Error('Vault calculation cancelled');
 if(saved?.signature===sig&&saved?.summary?.hash&&saved.summary.collectibles)return saved.summary;
 const r=await readIndexedDetail(entry);if(!current())throw Error('Vault calculation cancelled');const summary={...vaultFactsRecord(r),hash:await archiveDigest(JSON.stringify(r))};
 if(!current())throw Error('Vault calculation cancelled');await rhCacheAccess('readwrite',key,{signature:sig,summary});return summary;
}
async function vaultIndexedRun(job){
 const current=()=>vaultIndexedJob===job&&vaultIndexedMatches(job)&&!bundleImportBusy&&!bundleSelectionBusy&&!archiveBusy&&!backupBusy,check=()=>{if(!current())throw Error('Vault calculation cancelled');},api=window.MIDIR_BURST_COMPARISON,entries=state.reports.slice(),comparisons=state.burstComparisons||[],name=String(state.characterName||'').trim().toLowerCase();
 // Load only bounded comparison imports (separate existing limit of 20), never standalone report bodies here.
 for(const entry of comparisons){check();if(entry.backupFileOmitted)continue;if(!api.cache.has(entry.id)){const raw=await readHtml(entry.id);check();const parsed=JSON.parse(raw);if(parsed?.kind!=='midir-burst-comparison'||!Array.isArray(parsed.players))throw Error('Comparison evidence unavailable');api.cache.set(entry.id,parsed);}job.snapshot=achCombatSnapshot();}
 const facts=new Map(),hashes=[];for(const entry of entries){check();const summary=await vaultReadFacts(entry,name,current);check();if(summary.needsArchive&&!reportIsArchived(entry)&&!entry.archiveCompact)throw Error('Archive classification needs repair');facts.set(entry.id,summary);hashes.push(summary.hash);await MIDIR_BUNDLE.pause();}
 for(const entry of comparisons){check();hashes.push(await archiveDigest(JSON.stringify([entry,entry.backupFileOmitted?null:api.cache.get(entry.id)])));}
 const evidence=await archiveDigest(JSON.stringify([entries.length,comparisons.length,hashes]));check();
 // Only the active (capped) set needs detailed current-report milestone evaluation.
 const milestoneKey=['midir-vault-milestones-v1',name];let milestoneStamp=null;
 if(name){const input=await archiveDigest(JSON.stringify([1,state.rhCacheEpoch||'',name,Intl.DateTimeFormat().resolvedOptions().locale,evidence,entries.map(e=>[e.id,!!archiveLedger().sources[e.id]])]));
  const signature=()=>archiveDigest(JSON.stringify((state.metricMilestones||[]).filter(e=>e.reportId)));const existing=await rhCacheAccess('readonly',milestoneKey);check();
  if(existing?.input!==input||existing?.checksum!==await signature()){await rebuildOwnedMilestonesBounded(entries.map(e=>facts.get(e.id).history),current);check();milestoneStamp={input,checksum:await signature()};}
 }check();
 let rows=null;try{const raw=localStorage.getItem(ACH_PROJECTION_STORAGE),saved=raw&&raw.length<=ACH_PROJECTION_MAX?JSON.parse(raw):null;if(saved?.rules===ACH_PROJECTION_RULES&&achProjectionAllowedRows(saved.rows)&&saved.key===await achProjectionKey(evidence,job.aux)&&saved.checksum===await archiveDigest(JSON.stringify(saved.rows)))rows=saved.rows;}catch{}
 check();if(rows===null){
  if(name&&(entries.length||comparisons.length)){if(window.MIDIR_DISTINCTIONS?.projection){const projected=await window.MIDIR_DISTINCTIONS.projection();job.aux=achProjectionInputs();job.snapshot=achCombatSnapshot();check();if(!achProjectionAllowedRows(projected?.rows))throw Error('Invalid award projection');state.achievementCombatFacts=projected.facts;rows=projected.rows;}else{job.handle=window.MIDIR_COMBAT_WORKER.start('projection',{characterName:state.characterName,arcana:state.arcana,reports:entries,burstComparisons:comparisons,achievementCombatFacts:state.achievementCombatFacts||{},checklistOrder:window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order,readReport:async entry=>{check();const r=await readIndexedDetail(entry);check();return r;}},comparisons.filter(e=>!e.backupFileOmitted&&api.cache.has(e.id)).map(e=>[e.id,api.cache.get(e.id)]));let projected;try{projected=await job.handle.promise;}finally{job.handle=null;}check();if(!achProjectionAllowedRows(projected?.rows)||!projected.facts||typeof projected.facts!=='object'||Array.isArray(projected.facts))throw Error('Invalid award projection');state.achievementCombatFacts=projected.facts;rows=projected.rows;}
  }else rows=[];
  job.aux=achProjectionInputs();job.snapshot=achCombatSnapshot();check();
  try{const key=await achProjectionKey(evidence,job.aux),checksum=await archiveDigest(JSON.stringify(rows)),raw=JSON.stringify({rules:ACH_PROJECTION_RULES,key,checksum,rows});check();if(raw.length<=ACH_PROJECTION_MAX)localStorage.setItem(ACH_PROJECTION_STORAGE,raw);}catch(e){check();}
 }
 check();if(!save())throw Error('Could not save milestone projection');if(milestoneStamp){await rhCacheAccess('readwrite',milestoneKey,milestoneStamp);check();}achWorkerProjection={snapshot:achCombatSnapshot(),aux:achProjectionInputs(),rows};job.aux=achWorkerProjection.aux;job.snapshot=achWorkerProjection.snapshot;
 return {facts,present:[...facts.values()].filter(x=>x.present).length};
}
function vaultIndexedGate(on){
 if(!on||!vaultIndexedRoute()){if(!on||vaultIndexedJob?.pending||vaultIndexedJob?.owner!==state)vaultIndexedClear();return false;}
 if(vaultIndexedFallback||reportStartupPending||reportDetailsLoading||backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy)return false;
 if(!vaultIndexedMatches(vaultIndexedJob)){vaultIndexedClear();const job={owner:state,generation:achProjectionGeneration,snapshot:achCombatSnapshot(),aux:achProjectionInputs(),pending:true,result:null};vaultIndexedJob=job;
  setTimeout(async()=>{try{if(vaultIndexedJob!==job||!vaultIndexedMatches(job))return;job.result=await vaultIndexedRun(job);}catch(e){if(vaultIndexedJob===job){vaultIndexedFallback=true;console.warn('Indexed Vault unavailable; using full evidence fallback',e);}}finally{job.pending=false;if(vaultIndexedJob===job)render();}},0);
 }
 if(!vaultIndexedJob.pending)return false;
 return renderRecordedShell();
}
function vaultCharacterCount(){if(recordedShell)return '—';return vaultIndexedResult()?.present??state.reports.filter(r=>chosenPlayer(r)).length;}
async function rhCacheAccess(mode,key,value){let db;try{db=await openVaultDb();return await new Promise((resolve,reject)=>{const tx=db.transaction('cold',mode),os=tx.objectStore('cold'),q=mode==='readonly'?os.get(key):os.put(value,key);let result; q.onsuccess=()=>{result=q.result;};tx.oncomplete=()=>resolve(result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('Reference cache unavailable'));});}catch{return null;}finally{db?.close();}}
async function rhCachePrune(scope,active=new Set(),sharedActive=active){let db;try{db=await openVaultDb();await new Promise((resolve,reject)=>{const tx=db.transaction('cold','readwrite'),os=tx.objectStore('cold'),q=os.openKeyCursor();tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error);q.onsuccess=()=>{const c=q.result;if(!c)return;const k=c.key;if(Array.isArray(k)&&((k[0]==='midir-rh-summary-v1'&&(!scope||(k[1]===scope[0]&&k[2]===scope[1]&&!active.has(k[3]))))||(k[0]==='midir-rh-shared-v1'&&(!scope||(k[1]===scope[0]&&!sharedActive.has(k[2]))))||(!scope&&['midir-vault-facts-v1','midir-vault-milestones-v1'].includes(k[0]))))os.delete(k);c.continue();};});}catch{/* Derived cache cleanup cannot block evidence access. */}finally{db?.close();}}
async function rhSharedSummaryContext(entries,comparisons,name,cache,current){
 const groups=rhBoundedGroups(entries,comparisons,name,cache),byKey=new Map(groups.map(g=>[g.key,g])),hashes=[];
 // Derived disk cache is optional: limit new shared entries per character and
 // prefer dated recent groups; older/oversized groups keep the exact streaming path.
 const stamp=g=>g.key.startsWith('session:')?Number(g.key.slice(8))||0:0;
 const retained=new Set(groups.slice().sort((a,b)=>stamp(b)-stamp(a)).slice(0,256).map(g=>g.key));
 const check=()=>{if(!current())throw Error('Recording summary inputs changed');};
 for(const entry of comparisons){check();hashes.push(await archiveDigest(JSON.stringify([entry,entry.backupFileOmitted?null:cache.get(entry.id)])));}
 const comparisonDigest=hashes.length?await archiveDigest(JSON.stringify(hashes)):'';const epoch=state.rhCacheEpoch||'',signatures=new Map();
 const key=id=>['midir-rh-shared-v1',name,id];
 const signature=async id=>{check();if(signatures.has(id))return signatures.get(id);const g=byKey.get(id);if(!g||!retained.has(id)||g.entries.some(r=>!r.rhRevision&&!r.bundleFileHash&&!r.archiveFileDigest&&!r.archiveDigest))return null;const sig=await archiveDigest(JSON.stringify([1,epoch,g.orders,g.entries.map(reportIndexEntry),g.comparison?comparisonDigest:'']));check();signatures.set(id,sig);return sig;};
 return {comparisonDigest,groups,retained,read:async id=>{const sig=await signature(id);if(!sig)return null;const row=await rhCacheAccess('readonly',key(id));check();return row?.signature===sig&&rhValidSharedSummary(row.value)?row.value:null;},
 write:async(id,value)=>{const sig=await signature(id);if(!sig||!rhValidSharedSummary(value))return;try{const size=JSON.stringify(value,(_k,v)=>v instanceof Map?[...v]:v).length;if(size>64*1024)return;}catch{return;}check();await rhCacheAccess('readwrite',key(id),{signature:sig,value});check();}};
}
function rhBoundedRoute(){return state.settings?.secretSauce===true&&state.page==='rotation'&&['highlights','craft'].includes(rotationView)&&reportDbReady&&reportDetailsDeferred&&!reportStorageBlocked;}
const rhCompletedRoutes=new Map();
function rhBoundedClear(){const old=rhBoundedJob;rhBoundedJob=null;old?.handle?.cancel();}
function rhRememberCompleted(job){if(!job?.result||job.failed||job.pending)return;const key=job.snapshot.arcana;rhCompletedRoutes.delete(key);rhCompletedRoutes.set(key,job);while(rhCompletedRoutes.size>3)rhCompletedRoutes.delete(rhCompletedRoutes.keys().next().value);}
function rhBoundedSnapshot(){return {state,refs:state.reports.slice(),comparisonKey:JSON.stringify(state.burstComparisons||[]),name:String(state.characterName||'').trim().toLowerCase(),arcana:state.arcana,generation:achProjectionGeneration};}
function rhBoundedMatches(job){if(!job||!rhBoundedRoute()||job.snapshot.state!==state||job.snapshot.arcana!==state.arcana||job.snapshot.name!==String(state.characterName||'').trim().toLowerCase()||job.snapshot.generation!==achProjectionGeneration)return false;const s=job.snapshot;return s.comparisonKey===JSON.stringify(state.burstComparisons||[])&&s.refs.length===state.reports.length&&s.refs.every((r,i)=>r===state.reports[i]);}
function rhBoundedResult(){if(typeof rhBoundedJob==='undefined')return null;return rhBoundedMatches(rhBoundedJob)?rhBoundedJob.result||null:null;}
function rhDisplayEligible(){return recordedShell?Boolean(state.characterName.trim()&&(state.reports.length||state.burstComparisons?.length)):rhBoundedResult()?.eligible??rhEligible().length;}
async function rhBoundedRun(job){
 const {snapshot:s,referenceOnly}=job,comparisons=state.burstComparisons||[],api=window.MIDIR_BURST_COMPARISON,current=()=>rhBoundedJob===job&&rhBoundedMatches(job);
 // Read comparison evidence without hydrating standalone reports. Keep the
 // existing reconciliation contract, including positive Time Shift evidence.
 for(const entry of comparisons){if(!current())throw Error('Rotation calculation cancelled');if(entry.backupFileOmitted)continue;if(!api.cache.has(entry.id)){const raw=await readHtml(entry.id);if(!current())throw Error('Rotation calculation cancelled');const parsed=JSON.parse(raw);if(parsed?.kind!=='midir-burst-comparison'||!Array.isArray(parsed.players))throw Error('Comparison evidence unavailable');api.cache.set(entry.id,parsed);}}
 const shared=await rhSharedSummaryContext(s.refs,comparisons,s.name,api.cache,current),comparisonDigest=shared.comparisonDigest;
 const key=g=>['midir-rh-summary-v1',s.name,s.arcana,g.key];
 const signature=async g=>{if(g.entries.some(r=>!r.rhRevision&&!r.bundleFileHash&&!r.archiveFileDigest&&!r.archiveDigest))return null;return archiveDigest(JSON.stringify([1,state.rhCacheEpoch||'',g.orders,g.entries.map(reportIndexEntry),g.comparison?comparisonDigest:'']));};
 const scoreWorker=window.MIDIR_COMBAT_WORKER?.available()&&window.MIDIR_COMBAT_WORKER?.startBounded?async(prepared,retention,readGroup)=>{job.handle=window.MIDIR_COMBAT_WORKER.startBounded(s.arcana,prepared,retention,readGroup);try{return await job.handle.promise;}finally{job.handle=null;}}:null;
 const result=await rhBoundedCompute({entries:s.refs,comparisons,name:s.name,arcana:s.arcana,retention:rhReadShortlist(),read:e=>reportDbRead(e.id),signature,current,pause:()=>new Promise(resolve=>setTimeout(resolve,0)),referenceOnly,scoreWorker,
  cacheRead:async(g,sig)=>{const row=await rhCacheAccess('readonly',key(g));if(row?.signature===sig&&row.summary?.version===1)return row.summary;const all=await shared.read(g.key);return all?all.arcs.find(([arc])=>arc===s.arcana)?.[1]||rhGroupSummary([],[]):null;},cacheWrite:(g,sig,summary)=>rhCacheAccess('readwrite',key(g),{signature:sig,summary})});
 if(current())await rhCachePrune([s.name,s.arcana],new Set(shared.groups.map(g=>g.key)),shared.retained);return result;
}
function rhBoundedGate(on){
 if(!on||!rhBoundedRoute()){if(!on||rhBoundedJob?.pending||rhBoundedJob?.snapshot.state!==state)rhBoundedClear();return false;}
 if(reportStartupPending||reportDetailsLoading||backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy)return false;
 const referenceOnly=rotationView==='reference';
 if(!rhBoundedMatches(rhBoundedJob)||(!referenceOnly&&rhBoundedJob.referenceOnly&&!rhBoundedJob.failed)){
  rhRememberCompleted(rhBoundedJob);rhBoundedClear();const retained=rhCompletedRoutes.get(state.arcana);
  if(rhBoundedMatches(retained)&&!retained.pending&&retained.result&&(!retained.referenceOnly||referenceOnly)){rhBoundedJob=retained;rhRememberCompleted(retained);return false;}
  const job={snapshot:rhBoundedSnapshot(),referenceOnly,pending:true,result:null,failed:false};rhBoundedJob=job;
  setTimeout(async()=>{try{if(!rhBoundedMatches(job)||rhBoundedJob!==job)return;job.result=await rhBoundedRun(job);if(rhBoundedJob!==job||!rhBoundedMatches(job))return;if(!referenceOnly)rhStoreShortlist(job.result.shortlist);}catch(error){if(rhBoundedJob===job){job.failed=true;rhBoundedFallback=true;console.warn('Bounded rotation reader unavailable; using full evidence fallback',error);}}finally{job.pending=false;if(rhBoundedJob===job)render();}},0);
 }
 if(!rhBoundedJob.pending)return false;
 return renderRecordedShell();
}
const rhReferenceOriginal=referencePage;
referencePage=function(){let html=rhReferenceOriginal();if(!companionPrefs().secretSauce||!state.characterName.trim()||!(state.reports.length||state.burstComparisons?.length))return html;const item=`<button class="rotation-shortcut" data-act="hub:highlights"><strong>Rotation Highlights</strong><span>${esc(window.MIDIR_I18N?.t("Best normalized 10-, 30- and 60-second boss rotations")||"Best normalized 10-, 30- and 60-second boss rotations")} · ${esc(RH_ARCANA[state.arcana])}</span></button>`;return html.replace('<button class="rotation-shortcut" data-act="hub:craft">',item+'<button class="rotation-shortcut" data-act="hub:craft">');};
// The earlier selector wrapper calls referencePage() dynamically, so routing remains intact.
const rhHubOriginal=rotationHub;
rotationHub=function(){if(rotationView==='highlights')return `<div class="rotation-back"><button data-act="hub:home">← Arcana Simulators</button></div>`+((recordedShell||rhDisplayEligible())?rotationHighlightsView():`<h2>${esc(RH_ARCANA[state.arcana]||state.arcana)} · Rotation Highlights</h2>${rhOverview(null,false)}<p>No matching character and Arcana data imported.</p>`);return rhHubOriginal()};
rotation=rotationHub;

// Companion 152: frame challenge is a separate mode within the existing AS / AG positioning labs.
const framePreviousPosition=positionStudio,framePreviousAg=agPositionView,framePreviousBind=bind;
positionStudio=function(){return window.MIDIR_FRAMES.active('as')?'<div id="fb-host">'+window.MIDIR_FRAMES.view('as')+'</div>':framePreviousPosition().replace('<h2>Positioning Lab</h2>','<h2>Positioning Lab</h2><div class="button-row"><button type="button" class="primary" data-fb-enter="as">Play Target Frames · 10 + bonus</button></div>')};
agPositionView=function(){return window.MIDIR_FRAMES.active('ag')?'<div id="fb-host">'+window.MIDIR_FRAMES.view('ag')+'</div>':framePreviousAg().replace('<h2>Arsenal Gunner · Field & Firing Lane Lab</h2>','<h2>Arsenal Gunner · Field & Firing Lane Lab</h2><div class="button-row"><button type="button" class="primary" data-fb-enter="ag">Play Target Frames · 10 + bonus</button></div>')};
window.MIDIR_FRAME_EXIT=function(){render()};
// Frame, Tower Defense, and Invaders bind from one route-aware hook below.


// EV tower lab is an independent Arcana tool; never replace the existing Crafter.
const evtdPreviousReference=referencePage;
referencePage=function(){const html=evtdPreviousReference();if(state.arcana!=='ev')return html;return html.replace('<button class="rotation-shortcut" data-act="hub:craft">','<button class="rotation-shortcut" data-act="hub:ev-defense"><strong>Tower Range Lab · Prototype</strong><span>Buy skill towers, visualize ranges and cooldowns, and defend waves with saved upgrades.</span></button><button class="rotation-shortcut" data-act="hub:craft">');};
const evtdPreviousHub=rotationHub;
rotationHub=function(){if(rotationView==='ev-defense'&&state.arcana==='ev')return '<div class="rotation-back"><button data-act="hub:home">← Arcana Simulators</button></div>'+window.MIDIR_EV_DEFENSE.view();return evtdPreviousHub();};
rotation=rotationHub;



/* Crom Bás Invaders integration */
const asciPreviousHub=rotationHub,asciPreviousAction=action;
// Crom Bás Invaders is registered directly in referencePage's shortcuts and overviewLinks.
rotationHub=function(){if(rotationView==='as-invaders'&&state.arcana==='as')return '<div class="rotation-back"><button data-act="hub:home">← Arcana Simulators</button></div>'+window.MIDIR_AS_INVADERS.view();return asciPreviousHub();};
// A single binder for standalone simulator modes; keep the base form bindings intact.
bind=function(){
 framePreviousBind();
 if(state.page!=='rotation')return;
 if((rotationView==='position'&&state.arcana==='as')||(rotationView==='ag-position'&&state.arcana==='ag')){
  const key=state.arcana,enter=document.querySelector('[data-fb-enter]');
  if(enter)enter.addEventListener('click',()=>{window.MIDIR_FRAMES.begin(key);render()});
  if(window.MIDIR_FRAMES.active(key))window.MIDIR_FRAMES.bind(key);
 }
 if(state.arcana==='ev'&&rotationView==='ev-defense')window.MIDIR_EV_DEFENSE.bind();
 if(state.arcana==='as'&&rotationView==='as-invaders')window.MIDIR_AS_INVADERS.bind();
};
action=function(s){if(s.startsWith('hub:')&&rotationView==='as-invaders')window.MIDIR_AS_INVADERS?.leave?.();return asciPreviousAction(s);};
rotation=rotationHub;


/* Companion 225: player presentation and preferences. The parser remains separate
 * from the UI; disabling Secret Sauce changes discoverability, not stored data.
 * Preference fields live under state.settings and are automatically included in
 * the existing full-profile backup / restore flow. */
const companionBackgrounds={
 midnight:['#0c111b','#172838','#172130','#1d2b3b','#344359'],
 charcoal:['#101114','#292b31','#202226','#292c31','#44474f'],
 ocean:['#071a26','#153c50','#102c3b','#18394a','#385b70'],
 forest:['#0b1914','#203d2d','#192b23','#243b2d','#42604e'],
 amethyst:['#171121','#38284c','#271e36','#332644','#59466b'],
 ember:['#211310','#462820','#30211e','#412c25','#6a493e']
};
const companionAccentColors={
 teal:{accent:'#5ad2c3',gold:'#f2bb65'},
 blue:{accent:'#70b9ff',gold:'#f2c67b'},
 violet:{accent:'#b7a1ff',gold:'#ffca84'},
 amber:{accent:'#efbd68',gold:'#ffd18b'},
 rose:{accent:'#ff96b6',gold:'#f2c87b'},
 green:{accent:'#8cd6a3',gold:'#f2bb65'}
};
function companionPrefs(){
 const opt=(state.settings&&typeof state.settings==='object'&&!Array.isArray(state.settings))?state.settings:{};
 const accent=Object.hasOwn(companionAccentColors,opt.accentColor)?opt.accentColor:'teal';
 const detail=Number(opt.detailedTooltipSeconds);
 return {secretSauce:opt.secretSauce===true,accentColor:accent,backgroundTheme:Object.hasOwn(companionBackgrounds,opt.backgroundTheme)?opt.backgroundTheme:'midnight',
   detailedTooltipSeconds:[3,5,8,12,15,20].includes(detail)?detail:8,
   runeOrientation:opt.runeOrientation==='vertical'?'vertical':'horizontal',textSize:opt.textSize==='large'?'large':'normal',reduceMotion:opt.reduceMotion===true};
}
function companionApplyAppearance(){
 const opt=companionPrefs(),palette=companionAccentColors[opt.accentColor],root=document.documentElement;
 root.style.setProperty('--accent',palette.accent);
 root.style.setProperty('--gold',palette.gold);
 const bg=companionBackgrounds[opt.backgroundTheme];['--bg','--bg-glow','--panel','--panel2','--line'].forEach((key,i)=>root.style.setProperty(key,bg[i]));
 root.dataset.companionBackground=opt.backgroundTheme;
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',bg[0]);
 root.dataset.companionTextSize=opt.textSize;
 root.dataset.runeOrientation=opt.runeOrientation;
 root.dataset.companionReduceMotion=opt.reduceMotion?'on':'off';
 root.dataset.companionSecret=opt.secretSauce?'on':'off';
 window.MIDIR_COMPANION_PREFS={detailedTooltipSeconds:opt.detailedTooltipSeconds};
 const heading=document.querySelector('header h1');
 if(heading)heading.innerHTML=opt.secretSauce?'Midir <span>Companion</span>':'Arcana <span>Companion</span>';
 document.title=opt.secretSauce?'Midir Companion — The Vault & Training':'Arcana Companion — Practice & Play';
}
function settingsPage(){
 const cfg=companionPrefs();
 const palettes=[['teal','Sea Glass'],['blue','Sky Blue'],['violet','Violet'],['amber','Golden'],['rose','Rose'],['green','Forest']];
 return `<div class="settings-page"><div class="settings-title"><div><p class="eyebrow">COMPANION PREFERENCES</p><h2>Settings</h2><p class="muted">Customize your training space. Changes are saved automatically.</p></div><button type="button" data-act="settings-close">Return to practice</button></div>
 <section class="card settings-section"><h3>Appearance</h3>
 <fieldset class="settings-color-choices"><legend>Accent color</legend><div class="settings-swatch-grid">${palettes.map(([id,label])=>`<label class="settings-swatch ${cfg.accentColor===id?'is-selected':''}"><input type="radio" name="companion-accent" value="${id}" data-setting="accentColor" ${cfg.accentColor===id?'checked':''}><span class="settings-swatch-dot" style="background:${companionAccentColors[id].accent}"></span><span>${label}</span></label>`).join('')}</div></fieldset>
 <fieldset class="settings-color-choices"><legend>Background theme</legend><div class="settings-swatch-grid">${[['midnight','Midnight'],['charcoal','Charcoal'],['ocean','Deep Ocean'],['forest','Deep Forest'],['amethyst','Amethyst'],['ember','Ember']].map(([id,label])=>`<label class="settings-swatch ${cfg.backgroundTheme===id?'is-selected':''}"><input type="radio" name="companion-background" value="${id}" data-setting="backgroundTheme" ${cfg.backgroundTheme===id?'checked':''}><span class="settings-swatch-dot" style="background:${companionBackgrounds[id][1]};border:1px solid ${companionBackgrounds[id][4]}"></span><span>${label}</span></label>`).join('')}</div></fieldset>
 <div class="settings-control"><label for="companion-text-size"><strong>Text size</strong><small>Increase the interface text if you prefer.</small></label><select id="companion-text-size" data-setting="textSize"><option value="normal" ${cfg.textSize==='normal'?'selected':''}>Standard</option><option value="large" ${cfg.textSize==='large'?'selected':''}>Larger</option></select></div>
 <div class="settings-control"><label for="companion-rune-orientation"><strong>Rune orientation</strong><small>Display Ogham stones horizontally or vertically.</small></label><select id="companion-rune-orientation" data-setting="runeOrientation"><option value="horizontal" ${cfg.runeOrientation==='horizontal'?'selected':''}>Horizontal (game)</option><option value="vertical" ${cfg.runeOrientation==='vertical'?'selected':''}>Vertical (traditional)</option></select></div>
 <label class="settings-toggle"><span><strong>Reduce motion</strong><small>Minimize decorative animations and transitions.</small></span><input type="checkbox" data-setting="reduceMotion" ${cfg.reduceMotion?'checked':''}></label>
 </section>
 <section class="card settings-section"><h3>Help & tooltips</h3>
 <div class="settings-control"><label for="companion-detail-delay"><strong>Detailed tooltip delay</strong><small>Controls the extended numerical help in Tower Range Lab. Normal tooltips still appear quickly.</small></label><select id="companion-detail-delay" data-setting="detailedTooltipSeconds">${[3,5,8,12,15,20].map(n=>`<option value="${n}" ${cfg.detailedTooltipSeconds===n?'selected':''}>${n} seconds${n===8?' (default)':''}</option>`).join('')}</select></div>
 </section>
 ${typeof deliverySettingsMarkup==='function'?deliverySettingsMarkup():''}
 <section class="card settings-section"><h3>Your progress</h3><p class="hint">Keep your games, training records, workshop progress, and preferences safe.${cfg.secretSauce?' Choose Standard for progress or Transfer for a device move.':''}</p><div class="button-row"><button type="button" class="primary" data-act="backup" ${backupBusy?'disabled':''}>Backup</button></div></section>
 <section class="card settings-section"><h3>Storage &amp; Performance</h3><p class="hint">Local measurements from this device. No personal data is sent anywhere.</p><label class="settings-toggle"><span><strong>Start in lightweight Settings</strong><small>Skip the Vault on launch and load features when needed.</small></span><input type="checkbox" data-setting="lightweightStartup" ${state.settings?.lightweightStartup===true?'checked':''}></label><p id="performance-status" class="hint" role="status" aria-live="polite">Select Refresh to measure storage.</p><p id="storage-diagnostic" class="hint" role="status" aria-live="polite"></p><div class="button-row"><button type="button" data-act="performance-refresh">Refresh</button><button type="button" data-act="storage-diagnostic">Test local storage</button><button type="button" data-act="storage-persist">Request persistent storage</button><button type="button" data-act="backup-temp-clean">Clear old temporary backup data</button>${cfg.secretSauce?`<button type="button" data-act="report-memory-release" ${reportDetailsDeferred||!reportDbReady||reportStorageBlocked||backupBusy||reportDetailsLoading||reportStartupPending||bundleImportBusy||bundleSelectionBusy||archiveBusy?'disabled':''}>Release loaded recording data</button>`:''}</div>${cfg.secretSauce?`<p class="hint">${reportDetailsDeferred?'Recording details are not loaded in memory.':'Recording details are loaded. Release them without deleting saved data; analysis views will load them again.'}</p>`:''}</section>
 ${cfg.secretSauce?recordingLibraryMarkup():''}
 <section class="card settings-section settings-secret"><h3>Advanced features</h3><p class="hint">Optional collections and session tools can be hidden when you only want games and practice.</p><label class="settings-toggle settings-secret-toggle"><span><strong>See Secret Sauce</strong><small>${cfg.secretSauce?'Show Midir imports, report-based achievements, collectibles, and performance highlights. The Achievement Book is always available.':'Unlock additional collections and tools. The Achievement Book is always available.'}</small></span><input type="checkbox" id="companion-secret-sauce" data-setting="secretSauce" ${cfg.secretSauce?'checked':''}></label><p class="hint">Hidden features and their saved progress are not deleted. This setting is saved with your profile. Restoring while it is off keeps it off.</p></section>
 </div>`;
}
async function companionSettingsChange(field,el){
 if(!state.settings||typeof state.settings!=='object'||Array.isArray(state.settings))state.settings={};
 const opt=companionPrefs(),oldLightweight=state.settings.lightweightStartup;
 if(field==='secretSauce'){
  if(backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy||archiveBulkBusy||reportDetailsLoading||reportStartupPending){el.checked=opt.secretSauce;return;}
  // Settings is independent of recorded evidence; activation is validated when an evidence view is opened.
  if(reportStorageBlocked){el.checked=opt.secretSauce;return;}
  state.settings.secretSauce=!!el.checked;
 }
 else if(field==='accentColor'&&Object.hasOwn(companionAccentColors,el.value))state.settings.accentColor=el.value;
 else if(field==='backgroundTheme'&&Object.hasOwn(companionBackgrounds,el.value))state.settings.backgroundTheme=el.value;
 else if(field==='detailedTooltipSeconds'&&[3,5,8,12,15,20].includes(Number(el.value)))state.settings.detailedTooltipSeconds=Number(el.value);
 else if(field==='textSize'&&['normal','large'].includes(el.value))state.settings.textSize=el.value;
 else if(field==='runeOrientation'&&['horizontal','vertical'].includes(el.value))state.settings.runeOrientation=el.value;
 else if(field==='reduceMotion')state.settings.reduceMotion=!!el.checked;
 else if(field==='lightweightStartup')state.settings.lightweightStartup=!!el.checked;
 else if(/^achievementGrade[0-4]$/.test(field)){deliverySaveGrade(Number(field.slice(-1)),!!el.checked);return render();}
 else if(field==='achievementRestorePopups'){const old=state.settings.achievementRestorePopups;state.settings.achievementRestorePopups=!!el.checked;if(save()===false)state.settings.achievementRestorePopups=old;return render();}
 else return;
 // Vault and the Achievement Book stay accessible with Secret Sauce off.
 if(save()!==false){if(field==='secretSauce'&&!el.checked){archiveSelection.clear();releaseReportDetails();}companionApplyAppearance();render();}
 else {state.settings.secretSauce=opt.secretSauce;if(field==='backgroundTheme')state.settings.backgroundTheme=opt.backgroundTheme;if(field==='accentColor')state.settings.accentColor=opt.accentColor;if(field==='lightweightStartup'){if(oldLightweight===undefined)delete state.settings.lightweightStartup;else state.settings.lightweightStartup=oldLightweight;}if(field==='runeOrientation')state.settings.runeOrientation=opt.runeOrientation;render();}
}
// The Settings link is accessible only from the slide-out menu.
const companionSidebarContents=sidebarContents;
sidebarContents=function(){return companionSidebarContents().replace('</div><h2>Recent training</h2>',
 '<button type="button" class="companion-settings-entry" data-overview-page="settings">⚙ Settings</button></div><h2>Recent training</h2>');};
// Don't list Vault from the primary navigation in ordinary game mode.
const companionPreviousRender=render;
render=function(){
 const on=companionPrefs().secretSauce;
 if(['home','imports','records','encounter'].includes(state.page))state.page='vault';
 // Keep the Vault accessible during a batch; the shell disables conflicting controls.
 // Normalize the hub before the evidence gate, including the Overview's two-step navigation.
 if(lastHubArcana!==state.arcana){rotationView='reference';lastHubArcana=state.arcana}
 if(state.page!=='vault')achievementBookModel=null;
 if(!on&&['imports','records','encounter'].includes(state.page))state.page='vault';
 if(!on&&rotationView==='highlights')rotationView='home';
 companionApplyAppearance();
 const rotationEvidenceRoute=on&&state.page==='rotation'&&['highlights','craft'].includes(rotationView);
 if(!rotationEvidenceRoute)rhBoundedFallback=false;
 // Release already-hydrated, revision-identified persisted reports before
 // switching to rotation analysis. Legacy/unversioned libraries keep the
 // established hydrated path until explicitly released; never retry a failed
 // bounded route by repeatedly discarding the full fallback.
 if((rotationEvidenceRoute&&!rhBoundedFallback||!reportCurrentRouteNeedsEvidence())&&reportDbReady&&!reportDetailsDeferred&&!reportStorageBlocked&&!reportStartupPending&&!reportDetailsLoading&&!backupBusy&&!bundleImportBusy&&!bundleSelectionBusy&&!archiveBusy&&!archiveBulkBusy&&state.reports.length&&state.reports.every(r=>r.archiveCompact||r.rhRevision||r.bundleFileHash||r.archiveDigest))releaseReportDetails();
 if(state.page!=='vault')vaultIndexedFallback=false;
 if(on&&reportStorageBlocked&&reportCurrentRouteNeedsEvidence()&&['vault','rotation'].includes(state.page))return renderRecordedShell();
 if(on&&(bundleImportBusy||bundleSelectionBusy||archiveBusy||archiveBulkBusy||reportDetailsLoading||reportStartupPending)&&reportCurrentRouteNeedsEvidence()&&['vault','rotation'].includes(state.page))return renderRecordedShell();
 if(vaultIndexedGate(on))return;
 if(rhBoundedGate(on))return;
 const boundedReady=(rhBoundedRoute()&&rhBoundedResult()!=null)||vaultIndexedResult()!=null;
 if(!boundedReady&&on&&!reportStorageBlocked&&(reportDetailsDeferred||reportStartupPending||reportDetailsLoading)&&reportCurrentRouteNeedsEvidence()){
  requestReportRouteDetails();
  if(['vault','rotation'].includes(state.page))return renderRecordedShell();
  $('app').innerHTML=pane('The Vault','<p class="hint" role="status">'+esc(window.MIDIR_I18N?.t(reportStorageBlocked?'Saved data could not be opened. Reload Companion to retry.':'Loading saved data…')||(reportStorageBlocked?'Saved data could not be opened. Reload Companion to retry.':'Loading saved data…'))+'</p>');return;
 }
 if(rhBackgroundGate(on))return;
 const reportPicker=$('reports-picker');if(reportPicker)reportPicker.disabled=!on;
 syncBackupDialogMode();
 const draft=recordedDraft();companionPreviousRender();recordedRestore(draft);
 for(const b of document.querySelectorAll('nav [data-page="vault"]')){
   b.hidden=false;b.setAttribute('aria-hidden','false');b.style.display='';
 }
 if(state.page==='settings'){document.querySelector('nav button.active')?.classList.remove('active');recordingLibraryMount();}
};
const companionPreviousPage=page;
page=function(name){
 if(!companionPrefs().secretSauce&&['imports','records','encounter'].includes(name))name='vault';
 if(name!=='rotation'&&state.page==='rotation'&&rotationView==='as-invaders')window.MIDIR_AS_INVADERS?.leave?.();
 return companionPreviousPage(name);
};
const companionPreviousAction=action;
action=function(code){
 const enabled=companionPrefs().secretSauce;
 if(code.startsWith('rh-expand:')||code==='rh-collapse'){if(!enabled||state.page!=='rotation'||rotationView!=='highlights')return;const old=rhExpanded;if(code==='rh-collapse'){rhExpanded=null;render();document.querySelector(`[data-act="rh-expand:${old?.mode}-${old?.seconds}"]`)?.focus({preventScroll:true});return;}const match=/^rh-expand:(best|repeatable)-(10|30|60)$/.exec(code);if(!match)return;rhExpanded={owner:state,arcana:state.arcana,mode:match[1],seconds:Number(match[2])};render();document.querySelector('[data-act="rh-collapse"]')?.focus({preventScroll:true});return;}
 if(archiveBulkBusy&&/^(?:active-select-|archive-|vault-archive:|vault-remove:|remove:|burst-remove:|character-save$|pick$|backup$|restore$|report-memory-release$)/.test(code))return message(archiveTr('Finish the current archive operation first.'));
 if(enabled&&reportDetailsDeferred&&state.page==='vault'&&code.startsWith('vault-archive:')){const row=state.reports.find(r=>r.id===code.slice(14));if(row?.retainOriginalHtml&&!row.archiveCompact)return archiveBulk(reportIsArchived(row)?'return':'archive',row);}
 if(enabled&&reportDetailsDeferred&&state.page==='vault'&&/^(?:vault-archive:|vault-remove:|remove:|character-save$|archive-compact-optin$)/.test(code)){if(backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy)return message('Finish the current import before changing saved reports.');const owner=state;vaultIndexedFallback=true;vaultIndexedClear();return ensureReportDetails().then(ok=>{if(ok&&state===owner&&state.page==='vault')return companionPreviousAction(code);if(!ok)message('Saved data could not be opened. Reload Companion to retry.');});}
 if(code==='settings-close')return page('rotation');
 if(code==='performance-refresh')return refreshPerformanceStatus();if(code==='storage-diagnostic')return runStorageDiagnostic();
 if(code==='backup-temp-clean')return cleanupOldBackupData();
 if(code==='report-memory-release'){if(!enabled||state.page!=='settings'||backupBusy||reportDetailsLoading||reportStartupPending||bundleImportBusy||bundleSelectionBusy||archiveBusy)return;releaseReportDetails();render();return;}
 if(!enabled&&(code.startsWith('active-select-')||code==='archive-active-selected'||code.startsWith('archive-select-')||code.startsWith('archive-return-')||code.startsWith('archive-delete-')||code==='pick'||code==='inspect'||code.startsWith('vault-')||code==='vault-open'||code==='vault-inline'||code.startsWith('hub:highlights')))
   return message('Enable additional features from Settings to open this section.');
 return companionPreviousAction(code);
};
const companionPreviousBind=bind;
bind=function(){
 companionPreviousBind();
 bindAchievementBookJump();bindVaultLazyPanels();
 if(companionPrefs().secretSauce&&state.page==='vault'){const attr=showReportArchive?'data-archive-select':'data-active-select',selection=showReportArchive?archiveSelection:activeArchiveSelection;document.querySelectorAll('['+attr+']').forEach(el=>el.addEventListener('change',()=>{if(archiveBusy||archiveBulkBusy)return;showReportArchive?archiveSelectedRows():activeArchiveSelectedRows();const id=el.getAttribute(attr);if(el.checked)selection.add(id);else selection.delete(id);refreshArchiveSelectionUi();}));}
 if(state.page==='settings'){
  document.querySelectorAll('[data-setting]').forEach(el=>el.addEventListener('change',()=>companionSettingsChange(el.dataset.setting,el)));
 }
};
// Stop report-driven highlight shortcuts from appearing when optional data is hidden.
const companionOriginalEligible=rhEligible;
rhEligible=function(...args){return companionPrefs().secretSauce?companionOriginalEligible(...args):[];};
// Vertrag is listed exclusively under Content Simulation, Brí Leith Gate 1.
const vertragRotationPrevious=rotation;
rotation=function(){
 if(rotationView==='vertrag'){window.MIDIR_VERTRAG.setArcana(state.arcana);return '<div class="rotation-back"><button data-act="page:content">← Content Simulation</button></div>'+window.MIDIR_VERTRAG.view();}
 return vertragRotationPrevious();
};
const vertragRenderPrevious=render;
render=function(){
 vertragRenderPrevious();
 window.MIDIR_VERTRAG?.mount?.();
 window.MIDIR_PIZZA_UI?.mount?.();
 window.MIDIR_RUSH_UI?.mount?.();
 window.MIDIR_DDR_UI?.mount?.();
};
// Apply all preferences and hide optional features on the initial page, too.
// Companion 281: mobile report reader, ten active imports, and touch-ready SG Oath checklist.
// Desktop layout, controls and simulator behavior are untouched.
// Only modules still requiring keyboard-specific controls stay gated on mobile.
// Only the legacy drill lacks a mobile input design. All converted activities are available.
const MIDIR_MOBILE_DESKTOP_ONLY=new Set(['drill']);
const MIDIR_MOBILE_ENABLED_GAMES=['vertrag','craft','theta','position','ag-position','as-invaders','music-lie','rhythm','pig','ev-defense','bb-bandit','herbs','erg','reforge','oath','special'];
const mobilePreviousAction=action;
action=function(code){
 if(companionMobileMode()&&code==='mobile-open-settings')return page('settings');
 if(companionMobileMode()&&code.startsWith('mobile-tool:')){const target=code.slice(12),routes={'sg-full':['sg','oath'],'sg-quick':['sg','oath'],'music-calc':['hs','music-lie'],special:['ag','special'],erg:['mp','erg']};if(!Object.prototype.hasOwnProperty.call(routes,target))return;const [arc,view]=routes[target];finishInteractivePractice();state.arcana=arc;state.page='rotation';rotationView=view;lastHubArcana=arc;if(target==='sg-full'||target==='sg-quick'){sg.page=target==='sg-full'?'full':'quick';sg.mode=sg.page;sg.prep=sgPrepByMode[sg.page]}save();return render()}
 if(companionMobileMode()&&code==='mobile-sg-checklist'){
  finishInteractivePractice();state.arcana='sg';state.page='rotation';rotationView='oath';lastHubArcana='sg';sg.page='checklist';sg.checkMode=sg.checkMode==='quick'?'quick':'full';
  save();return render();
 }
 if(companionMobileMode()&&code.startsWith('hub:')&&MIDIR_MOBILE_DESKTOP_ONLY.has(code.slice(4))){
  return message('Desktop only — keyboard and mouse required.');
 }
 return mobilePreviousAction(code);
};
const mobilePreviousRender=render;
render=function(){
 mobilePreviousRender();
 if(!companionMobileMode())return;
 document.documentElement.dataset.midirMobile='true';
 if(state.page==='vault'){
  const top=document.querySelector('#app .vault-header');
  if(top){const box=document.createElement('section');box.className='mobile-companion-banner';box.setAttribute('aria-label','Mobile Companion tools');
   const advanced=companionPrefs().secretSauce;
   const active=advanced?state.reports.filter(r=>!reportIsArchived(r)).length:0;
   const reportNotes=advanced?`<details class="mobile-report-notes"><summary>Report storage &amp; memory</summary><p class="hint">${active} / 10 active detailed reports on mobile. Older sessions move to the Archive. ZIP and identified HTML reports stay viewable in the Archive. Older imports may require original exports for recovery.</p><p class="hint">⚠ Large files can exceed phone memory even when storage space is available. Keep an external profile backup and the original HTML files.</p></details>`:'';
   box.innerHTML=`<h3>Mobile Companion</h3><div class="mobile-tools-grid"><button type="button" class="primary" data-act="mobile-sg-checklist">SG Oath checklist</button><button type="button" data-act="mobile-tool:sg-full">Oath Max setup</button><button type="button" data-act="mobile-tool:sg-quick">Emergency Oath</button><button type="button" data-act="mobile-tool:music-calc">Music calculator</button><button type="button" data-act="mobile-tool:special">Special Upgrade</button><button type="button" data-act="mobile-tool:erg">Erg Simulator</button></div>${reportNotes}`;
   top.insertAdjacentElement('afterend',box);
  }
 }

 if(state.page==='rotation'){
  for(const b of document.querySelectorAll('[data-act^="hub:"]')){
   const id=b.dataset.act.slice(4);
   if(!MIDIR_MOBILE_DESKTOP_ONLY.has(id)){
    b.disabled=false;b.classList.remove('mobile-desktop-only');b.removeAttribute('title');
    b.querySelector('.mobile-na')?.remove();
   }
  }
  for(const b of document.querySelectorAll('[data-act^="hub:"]')){
   const id=b.dataset.act.slice(4);if(!MIDIR_MOBILE_DESKTOP_ONLY.has(id))continue;
   b.disabled=true;b.classList.add('mobile-desktop-only');b.title='N/A on mobile — requires a keyboard and mouse';
   if(!b.querySelector('.mobile-na')){const notice=document.createElement('small');notice.className='mobile-na';notice.textContent='N/A on mobile · desktop only';b.appendChild(notice)}
  }
 }
};


// 0.3.12b: Midir-46.b leaderboard comparisons remain outside combat reports,
// encounter awards, archived rotations, and full-session 60-second evidence.
if(!Array.isArray(state.burstComparisons))state.burstComparisons=[];
async function hydrateBurstRotationEvidence(){achInvalidateDerived();const cache=window.MIDIR_BURST_COMPARISON.cache;cache.clear();for(const entry of state.burstComparisons||[]){if(entry.backupFileOmitted)continue;try{const raw=await readHtml(entry.id);const parsed=JSON.parse(raw);if(parsed?.kind==='midir-burst-comparison'&&Array.isArray(parsed.players))cache.set(entry.id,parsed);}catch(e){console.warn('Burst evidence unavailable',e)}}}

let burstViewId=null,burstViewPlayer=0,burstViewDuration=30;
const burstLabels={
 en:{title:'30s Boss Burst Comparisons',empty:'No comparisons imported.',partial:'Independent 30-second boss windows; not a complete encounter or all-time 10-second record.',view:'Inspect comparison',remove:'Remove comparison',player:'Player',arcana:'Arcana',rank:'Rank',session:'Source session',recorded:'Exported 30s',within:'Best 10s Within Exported 30s',hit:'Recorded hits',uses:'Observed uses',skills:'Skill damage in 10s',skills30:'Original 30s · skill breakdown',time:'Window',timeline:'30-second timeline',not60:'60s unavailable: import an ordinary combat report.',mismatch:'Exported comparison total may omit passive damage; personal hit totals include the supplied events.',none:'No events in this selection.',prefix:'Damage hits',suffix:'Observed skill-use markers',skill:'Skill',damage:'Damage',total:'total',inside:'within 10s',markers:'markers shown'},
 ko:{title:'30초 보스 폭딜 비교',empty:'가져온 비교 파일이 없습니다.',partial:'각각 별개의 30초 보스 구간입니다. 전체 전투나 개인 최고 10초 기록은 아닙니다.',view:'비교 보기',remove:'비교 삭제',player:'플레이어',arcana:'아르카나',rank:'순위',session:'출처 세션',recorded:'내보낸 30초',within:'내보낸 30초 내 최고 10초',hit:'기록된 타격',uses:'관측된 스킬 사용',skills:'10초 스킬별 피해량',skills30:'원본 30초 · 스킬별 피해량',time:'구간',timeline:'30초 타임라인',not60:'60초는 계산할 수 없습니다. 일반 전투 보고서를 가져오세요.',mismatch:'비교용 총합은 패시브 피해를 제외할 수 있습니다. 개인 타격 합계는 제공된 이벤트를 포함합니다.',none:'해당 구간에 이벤트가 없습니다.',prefix:'피해 타격',suffix:'관측된 스킬 사용 표시',skill:'스킬',damage:'피해량',total:'전체',inside:'10초 구간',markers:'개 표시됨'},
 es:{title:'Comparaciones de ráfagas de jefe de 30 s',empty:'No se han importado comparaciones.',partial:'Ventanas de jefe independientes de 30 s; no son un combate completo ni un récord absoluto de 10 s.',view:'Ver comparación',remove:'Eliminar comparación',player:'Jugador',arcana:'Arcana',rank:'Puesto',session:'Sesión de origen',recorded:'30 s exportados',within:'Mejores 10 s dentro de los 30 s exportados',hit:'Impactos registrados',uses:'Usos observados',skills:'Daño por habilidad en 10 s',skills30:'30 s originales · daño por habilidad',time:'Ventana',timeline:'Línea de 30 segundos',not60:'60 s no disponibles: importa un informe normal.',mismatch:'El total comparativo puede omitir daño pasivo; el total personal incluye los eventos suministrados.',none:'Sin eventos en la selección.',prefix:'Impactos de daño',suffix:'Marcadores de uso observado',skill:'Habilidad',damage:'Daño',total:'en total',inside:'en 10 s',markers:'marcadores mostrados'}};
const burstDurationLabels={en:{title:'Boss Burst Comparisons',partial:'Independent boss windows, not complete encounters.',recorded:'Exported window',within:'Best 10s within exported window',skills30:'Original window · skill breakdown',timeline:'Exported window timeline',not60:'Only supplied durations and shorter windows can be scored.',duration:'Duration',record:'Record'},ko:{title:'보스 폭딜 비교',partial:'독립적인 보스 구간이며 전체 전투가 아닙니다.',recorded:'내보낸 구간',within:'내보낸 구간 내 최고 10초',skills30:'원본 구간 · 스킬별 피해량',timeline:'내보낸 구간 타임라인',not60:'제공된 길이 이하의 구간만 평가할 수 있습니다.',duration:'길이',record:'기록'},es:{title:'Comparaciones de ráfagas de jefe',partial:'Ventanas de jefe independientes, no combates completos.',recorded:'Ventana exportada',within:'Mejores 10 s de la ventana exportada',skills30:'Ventana original · daño por habilidad',timeline:'Cronología de la ventana exportada',not60:'Solo se evalúan las duraciones disponibles o inferiores.',duration:'Duración',record:'Registro'}};
function bt(id){const lang=window.MIDIR_I18N?.language?.()||'en';const updated=burstDurationLabels[lang]?.[id];if(updated)return updated;return (burstLabels[window.MIDIR_I18N?.language?.()]||burstLabels.en)[id]||id}
function burstComparisonMarkup(){if(!companionPrefs().secretSauce)return '';
 const entries=state.burstComparisons.map(b=>`<div class="burst-entry"><div><strong>${esc(b.name)}</strong><small>${esc(b.arcana||'')} · ${fmt(b.playerCount)} ${bt('player').toLowerCase()}</small></div><div class="button-row"><button data-act="burst-open:${esc(b.id)}">${bt('view')}</button><button class="danger" data-act="burst-remove:${esc(b.id)}">${bt('remove')}</button></div></div>`).join('');
 return `<section class="vault-section burst-comparisons" aria-labelledby="burst-section-title"><h2 id="burst-section-title">${bt('title')}</h2><p class="hint">${bt('partial')}</p><p class="hint">${bt('not60')}</p>${entries||`<p class="hint">${bt('empty')}</p>`}<div id="burst-comparison-detail"></div></section>`;
}
const vaultWithoutBurst=vault;vault=function(){return vaultWithoutBurst()+burstComparisonMarkup()};
function burstTimeline(p,window10){const seconds=p.windowSeconds||30,binsCount=seconds*5,scale=t=>Math.max(0,Math.min(100,t/(seconds*10)));let hits='';const bins=new Map();for(const h of p.hits){const bin=Math.min(binsCount-1,Math.floor(h.t/200));const prev=bins.get(bin)||0;bins.set(bin,prev+h.damage)}const max=Math.max(1,...bins.values());for(const [bin,value] of bins)hits+=`<i style="left:${(bin/binsCount*100).toFixed(3)}%;height:${Math.max(12,value/max*100).toFixed(1)}%" title="${(bin*.2).toFixed(1)}s · ${fmt(value)}"></i>`;
 const markers=p.uses.slice(0,1500).map(e=>`<b style="left:${scale(e.t).toFixed(3)}%" title="${esc(e.skillName||e.skillId)} · ${(e.t/1000).toFixed(3)}s"></b>`).join('');
 return `<div class="burst-visual" role="img" aria-label="${bt('timeline')}"><div class="burst-window" style="left:${scale(window10.start).toFixed(3)}%;width:${1000/seconds}%"></div><div class="burst-hit-track" title="${bt('prefix')}">${hits}</div><div class="burst-use-track" title="${bt('suffix')}">${markers}</div></div><div class="burst-axis">${[0,seconds/3,seconds*2/3,seconds].map(t=>`<span>${Number(t.toFixed(1))}s</span>`).join('')}</div><div class="hint">${bt('prefix')} · ${bt('suffix')}</div>`;
}
function renderBurstComparison(c){const durations=[10,30,60].filter(d=>d===30?c.players.length:c.durationWindows?.[d]?.length);if(!durations.includes(burstViewDuration))burstViewDuration=durations[0]||30;const rows=burstViewDuration===30?c.players:c.durationWindows[burstViewDuration];const selected=Math.min(Math.max(0,burstViewPlayer),rows.length-1),p=rows[selected],w=p.best10;
 const durationSelect=`<label>${bt('duration')} <select id="burst-duration">${durations.map(d=>`<option value="${d}" ${d===burstViewDuration?'selected':''}>${d}s</option>`).join('')}</select></label>`;
 const select=rows.map((x,i)=>`<option value="${i}" ${i===selected?'selected':''}>${esc(x.name)}${x.rank!=null?' · #'+x.rank:''}</option>`).join('');
 const uses=p.uses.filter(u=>u.t>=w.start&&u.t<w.end),skillNames=new Map(p.skillStats.map(s=>[s.skillId,s.name]));
 const grouped=w.skills.map(s=>`<tr><td>${esc(s.name||skillNames.get(s.skillId)||s.skillId)}</td><td>${fmt(s.hits)}</td><td>${fmt(s.damage)}</td></tr>`).join('');
 const markers=uses.slice(0,150).map(u=>`<span class="burst-use-marker"><time>${(u.t/1000).toFixed(3)}s</time> ${esc(u.skillName||skillNames.get(u.skillId)||u.skillId)}</span>`).join('');
 const perSkillUses=new Map();for(const u of p.uses)perSkillUses.set(u.skillId,(perSkillUses.get(u.skillId)||0)+1);
 const all30Rows=p.skillStats.map(s=>`<tr><td>${esc(s.name||s.skillId)}</td><td>${fmt(s.hits)}</td><td>${fmt(s.damage)}</td><td>${fmt(perSkillUses.get(s.skillId)||0)}</td></tr>`).join('');
 return `<div class="card"><div class="row between"><h3>${bt('title')}</h3><button data-act="burst-close">✕</button></div><div class="row">${durationSelect}<label>${bt(c.personalComparison?'record':'player')} <select id="burst-player">${select}</select></label><span class="hint">${bt('arcana')}: ${esc(p.arcana||c.arcana||'—')}</span>${p.sourceSession?`<span class="hint">${bt('session')}: ${esc(p.sourceSession)}</span>`:''}</div><div class="burst-summary"><div><small>${bt('recorded')} · ${p.windowSeconds||30}s</small><strong>${fmt(p.recordedTotal??p.derivedTotal)}</strong><small>${fmt(p.hits.length)} ${bt('hit').toLowerCase()}</small></div><div><small>${bt('within')}</small><strong>${fmt(w.damage)}</strong><small>${(w.start/1000).toFixed(3)}–${(w.end/1000).toFixed(3)}s · ${fmt(w.hits)} ${bt('hit').toLowerCase()}</small></div></div>${p.recordedTotal!==null&&Math.abs(p.recordedTotal-p.derivedTotal)>.001?`<p class="hint">${bt('mismatch')}</p>`:''}${burstTimeline(p,w)}<h4>${bt('skills')}</h4><div class="scroll"><table><thead><tr><th>${bt('skill')}</th><th>${bt('hit')}</th><th>${bt('damage')}</th></tr></thead><tbody>${grouped||`<tr><td colspan="3">${bt('none')}</td></tr>`}</tbody></table></div><details class="burst-full-30"><summary>${bt('skills30')}</summary><div class="scroll"><table><thead><tr><th>${bt('skill')}</th><th>${bt('hit')}</th><th>${bt('damage')}</th><th>${bt('uses')}</th></tr></thead><tbody>${all30Rows||`<tr><td colspan="4">${bt('none')}</td></tr>`}</tbody></table></div></details><details><summary>${bt('uses')} (${fmt(p.uses.length)} ${bt('total')} · ${fmt(uses.length)} ${bt('inside')})</summary><div class="burst-use-list">${markers||bt('none')}</div>${uses.length>150?`<small>150 ${bt('markers')}</small>`:''}</details><p class="hint">${bt('partial')} ${bt('not60')}</p></div>`;
}
async function openBurst(id){const host=$('burst-comparison-detail');if(!host)return;host.textContent='…';try{const raw=await readHtml(id);if(!raw)throw Error('Comparison evidence unavailable. Re-import original file.');const data=JSON.parse(raw);if(data.kind!=='midir-burst-comparison')throw Error('Unexpected comparison evidence format');burstViewId=id;
 const draw=()=>{if(!host.isConnected)return;host.innerHTML=renderBurstComparison(data);host.querySelector('#burst-duration')?.addEventListener('change',e=>{burstViewDuration=Number(e.target.value)||30;burstViewPlayer=0;draw()});host.querySelector('#burst-player')?.addEventListener('change',e=>{burstViewPlayer=Number(e.target.value)||0;draw()})};draw();
 }catch(e){host.textContent=e.message}}
async function importBurst(file,text){if(file.size>90*1024*1024)throw Error('Comparison file exceeds the import safety limit');if(!(await companionMobileImportCheck([file],'comparisons')))throw Error('Import cancelled');const parsed=window.MIDIR_BURST_COMPARISON.read(text,file.name);const id='burst-'+hash(text.slice(0,8192)+'|'+file.size+'|'+text.slice(-8192));const existing=state.burstComparisons.find(b=>b.id===id);if(existing){if(!existing.backupFileOmitted&&!window.MIDIR_BURST_COMPARISON.cache.has(id)){try{const old=JSON.parse(await readHtml(id));if(old?.kind==='midir-burst-comparison')window.MIDIR_BURST_COMPARISON.cache.set(id,old);}catch{}}if(!existing.backupFileOmitted&&window.MIDIR_BURST_COMPARISON.cache.get(id)?.rotationEvidenceVersion&&window.MIDIR_BURST_COMPARISON.cache.get(id)?.musicEvidenceVersion&&window.MIDIR_BURST_COMPARISON.cache.get(id)?.durationEvidenceVersion)throw Error('Comparison already imported');await storeHtml(id,JSON.stringify(parsed));window.MIDIR_BURST_COMPARISON.cache.set(id,parsed);existing.backupFileOmitted=false;existing.playerCount=new Set(window.MIDIR_BURST_COMPARISON.windows(parsed).map(p=>p.name.trim().toLowerCase())).size;save();return existing.playerCount;}if(state.burstComparisons.length>=20)throw Error('Maximum 20 saved comparisons; remove an older comparison first');await storeHtml(id,JSON.stringify(parsed));state.burstComparisons.push({id,name:file.name,arcana:parsed.arcana,playerCount:new Set(window.MIDIR_BURST_COMPARISON.windows(parsed).map(p=>p.name.trim().toLowerCase())).size,importedAt:Date.now()});if(!save()){state.burstComparisons.pop();await removeHtml(id);throw Error('Could not save comparison index')}window.MIDIR_BURST_COMPARISON.cache.set(id,parsed);return new Set(window.MIDIR_BURST_COMPARISON.windows(parsed).map(p=>p.name.trim().toLowerCase())).size}
const previousVaultFileSelection=filesSelectedVault;
let bundleSelectionBusy=false;
filesSelectedVault=async function(files){if(!companionPrefs().secretSauce)return;if(backupBusy){bundleMessage('Finish preparing the profile backup before importing.');return}if(bundleSelectionBusy||archiveBusy){bundleMessage('An import or archive operation is already in progress.');return}bundleSelectionBusy=true;try{try{await reportStorageReady;await requireImportStorage();if(!await prepareIndexedImport())throw reportStorageError||storageFailure('recovery',Error('Saved data could not be opened'));}catch(e){const c=bundleCounts();c.errors.push(storageExplanation(e)+' — '+(window.MIDIR_I18N?.t('No files processed. Existing reports were not deleted.')||'No files processed. Existing reports were not deleted.'));bundleMessage(bundleStatus(c));return c;}const normal=[],failure=[];let imported=0;for(const file of files){if(!/\.html?$/i.test(file.name)){normal.push(file);continue}try{const preview=await file.slice(0,Math.min(file.size,512*1024)).text();if(!window.MIDIR_BURST_COMPARISON?.isComparison(preview)){normal.push(file);continue}imported+=await importBurst(file,await file.text());}catch(e){if(e?.vaultStorageFailure||['QuotaExceededError','SecurityError','NotAllowedError','AbortError','InvalidStateError','UnknownError'].includes(e?.name)){bundleMessage((imported?`${imported} comparison player(s) imported. `:'')+storageExplanation(storageFailure('comparison-write',e))+' — '+(window.MIDIR_I18N?.t('Import stopped; remaining reports were not attempted.')||'Import stopped; remaining reports were not attempted.'));return;}failure.push(file.name+': '+e.message)}}if(normal.length){const result=await previousVaultFileSelection(normal);if(failure.length||imported)bundleMessage(bundleStatus(result||bundleCounts())+' · '+(imported?`${imported} comparison player(s) imported. `:'')+failure.join(' · '));return result;}else if(imported||failure.length){render();bundleMessage(`${imported} comparison player(s) imported. ${failure.join(' · ')}`)}}finally{bundleSelectionBusy=false;window.MIDIR_DISTINCTIONS?.changed();if(reportDetailsDeferred)render();}};
filesSelected=filesSelectedVault;
const actionBeforeBurst=action;action=function(s){if(s==='burst-close'){burstViewId=null;$('burst-comparison-detail')?.replaceChildren();return}if(s.startsWith('burst-open:')){burstViewPlayer=0;burstViewDuration=30;return openBurst(s.slice(11))}if(s.startsWith('burst-remove:')){if(backupBusy)return message('Finish preparing the profile backup first.');const id=s.slice(13);state.burstComparisons=state.burstComparisons.filter(x=>x.id!==id);window.MIDIR_DISTINCTIONS?.changed();window.MIDIR_BURST_COMPARISON.cache.delete(id);save();removeHtml(id);render();return}return actionBeforeBurst(s)};

// 0.3.12e Ogham draft: inventory is part of the normal profile and full backup.
// Reroll practice is in the existing EV Reforge Simulator, never mutates inventory.
state.ogham=window.MIDIR_OGHAM.init(state.ogham);
const oghamReferenceOriginal=referencePage;
referencePage=function(){const markup=oghamReferenceOriginal();const label=window.MIDIR_OGHAM.tr('title');return markup.replace('<div class="rotation-shortcuts">',`<div class="rotation-shortcuts"><button class="rotation-shortcut" data-act="hub:ogham"><strong>${esc(label)}</strong><span>${esc(window.MIDIR_OGHAM.tr('inventory'))} · 5 ${esc(window.MIDIR_OGHAM.tr('slot'))}</span></button>`)};
const oghamRotationOriginal=rotation;
rotation=function(){if(rotationView==='ogham')return `<div class="rotation-back"><button data-act="hub:home">← ${esc(window.MIDIR_OGHAM.tr('arcana'))}</button></div>`+window.MIDIR_OGHAM.view();return oghamRotationOriginal()};
// Add a mode to the existing EV simulator without changing its normal reforge or echostone engine.
// Enter the existing EV reroll workspace from either Ogham inventory.
window.addEventListener('midir-ogham-open-sim',()=>{
 state.arcana='ev';state.page='rotation';lastHubArcana='ev';rotationView='reforge';oghamEvMode='ogham';save();render();
});

// One Item Type selector controls normal reforges, Echostone stimulants and
// independent Ogham rune rerolls. The old three-button mode row is retired.
let oghamEvMode='reforge',oghamPreviousEquipCategory='Hat';
let boundReforgeApi=null;
function bindReforgeApi(){const api=window.MIDIR_REFORGE;if(!api||api===boundReforgeApi)return;boundReforgeApi=api;const oghamReforgeRenderOriginal=api.render;
api.render=function(){
 const root=$('reforge-sim-root');if(!root)return;
 const categories=['Hat','Body','Shoe','Glove','Weapon','Shield','Orb','Spellbook','Tool','Accessory','Echostone','Rune'];
 if(oghamEvMode==='ogham'){
  root.innerHTML=`<div class="reforge-sim ogham-rune-item"><div class="reforge-controls"><label>${esc(window.MIDIR_OGHAM.tr('itemType'))}<select id="reforge-type">${categories.map(x=>`<option value="${x}" ${x==='Rune'?'selected':''}>${esc(x)}</option>`).join('')}</select></label></div>${window.MIDIR_OGHAM.simView()}</div>`;
  root.querySelector('#reforge-type')?.addEventListener('change',e=>{
   const next=e.target.value;if(next==='Rune')return;
   oghamEvMode='reforge';oghamReforgeRenderOriginal();
   const type=root.querySelector('#reforge-type');if(type&&type.value!==next){type.value=next;type.dispatchEvent(new Event('change',{bubbles:true}));}
   window.MIDIR_REFORGE.render();
  });
  window.MIDIR_OGHAM.mountSim(state.ogham,save);
 }else{
  oghamReforgeRenderOriginal();
  const type=root.querySelector('#reforge-type');if(type){
   type.insertAdjacentHTML('beforeend','<option value="Rune">Rune</option>');
   // A capture listener handles Rune before the original reforge change listener;
   // no incomplete reforge pool or accidental reroll is constructed for Rune.
   type.addEventListener('change',e=>{
    if(e.target.value!=='Rune')return;
    e.stopImmediatePropagation();oghamPreviousEquipCategory=window.MIDIR_REFORGE.getState?.().category||'Hat';
    oghamEvMode='ogham';window.MIDIR_REFORGE.render();
   },true);
  }
 }
 window.MIDIR_I18N?.apply?.(root);
};}
bindReforgeApi();
const oghamRenderOriginal=render;
render=function(){oghamRenderOriginal();if(state.page==='rotation'&&rotationView==='ogham')window.MIDIR_OGHAM.mount(state.ogham,state.arcana,save);if(perfFirstRender===null)perfFirstRender=performance.now();};
// Do not render a progress-dependent view until every required feature API is available.
const lazyRenderOriginal=render;let lazyRenderTicket=0;
render=function(){
 const ticket=++lazyRenderTicket,loader=window.MIDIR_LAZY_FEATURES;
 const view=state.page==='content'?contentView:lastHubArcana===state.arcana?rotationView:'reference';if(state.page!=='rotation'||view!=='highlights')rhExpanded=null;if(state.page!=='rotation'||!['highlights','craft'].includes(view))rhInteractiveCache=null;const keys=loader?.required(state.page,view,state)||[];loader?.claim(keys);
 if(state.page!=='rotation'||view!=='reforge')window.MIDIR_REFORGE?.releasePool?.();
 if(state.page!=='vault'&&vaultIndexedJob?.pending)vaultIndexedClear();
 if((state.page!=='rotation'||!['highlights','craft'].includes(view))&&rhBoundedJob?.pending)rhBoundedClear();
 if(!reportStorageBlocked&&keys.some(key=>!loader.ready(key))){
  rhBackgroundClear();
  const tr=x=>window.MIDIR_I18N?.t(x)||x;
  $('app').innerHTML=pane(tr('Loading feature…'),'<div class="recorded-progress" role="status"><span>'+esc(tr('Loading feature…'))+'</span><progress id="lazy-feature-progress" max="'+keys.length+'" value="'+keys.filter(key=>loader.ready(key)).length+'" aria-label="'+esc(tr('Loading feature…'))+'"></progress></div><div class="button-row"><button type="button" id="lazy-feature-back">'+esc(tr('Settings'))+'</button><button type="button" id="lazy-feature-hub">'+esc(tr('Arcana Simulators'))+'</button></div>');
  $('lazy-feature-hub')?.addEventListener('click',()=>{state.page='rotation';rotationView='reference';lastHubArcana=state.arcana;render();});
  $('lazy-feature-back')?.addEventListener('click',()=>page('settings'));
  Promise.all(keys.map(key=>loader.ensure([key]).then(()=>{if(ticket===lazyRenderTicket){const p=$('lazy-feature-progress');if(p)p.value=keys.filter(k=>loader.ready(k)).length;}}))).then(()=>{if(ticket===lazyRenderTicket)render();},()=>{if(ticket!==lazyRenderTicket)return;$('app').innerHTML=pane(tr('Feature unavailable'),'<p role="alert">'+esc(tr('Could not load feature. Check offline availability and retry.'))+'</p><div class="button-row"><button id="lazy-feature-retry">'+esc(tr('Retry'))+'</button><button id="lazy-feature-back">'+esc(tr('Settings'))+'</button></div>');$('lazy-feature-retry')?.addEventListener('click',()=>render());$('lazy-feature-back')?.addEventListener('click',()=>page('settings'));});return;
 }
 bindLitanyApi();bindReforgeApi();
 lazyRenderOriginal();
};
// Achievement delivery is presentation-only. Persist compact occurrence watermarks and
// pending notifications separately from profile backups; never retain report evidence.
const DELIVERY_KEY='midir-achievement-delivery-v1';
const deliveryDefinitions=new Map(achievementKinds.map(k=>[k.id,k]));
function deliveryNumber(n){return Number.isSafeInteger(n)&&n>0?n:0;}
function deliveryAllowed(id){const k=deliveryDefinitions.get(id);if(!k||k.planned||(!companionPrefs().secretSauce&&achBookCombat(k)))return false;
 if(achBookGrade(k)!==5&&state.settings?.achievementPopups?.[achBookGrade(k)]===false)return false;
 // Collection thresholds that are not available in ordinary mode must not leak.
 if(!companionPrefs().secretSauce&&/^achievement-\d+$/.test(id)){const owned=achOwnedIds(),count=achPublicKinds().filter(x=>!x.planned&&!achMeta(x.id)&&owned.has(x.id)).length;if(Number(id.split('-')[1])>count)return false;}return true;}
function deliverySettingsMarkup(){const tr=x=>esc(window.MIDIR_I18N?.t(x)||x);return `<section class="card settings-section"><h3>${tr('Achievement notifications')}</h3><p class="hint">${tr('Choose which prestige grades appear on screen. All achievements are still saved in your book.')}</p>${ACH_BOOK_GRADES.slice(0,5).map((name,i)=>`<label class="settings-toggle"><span><strong>${tr(name)}${companionPrefs().secretSauce&&ACH_COMBAT_GRADES[i]!==name?' / '+tr(ACH_COMBAT_GRADES[i]):''}</strong></span><input type="checkbox" data-setting="achievementGrade${i}" ${state.settings?.achievementPopups?.[i]!==false?'checked':''}></label>`).join('')}<label class="settings-toggle"><span><strong>${tr('Profile restore celebrations')}</strong><small>${tr('Welcome back! Replay earned achievements after restoring a profile.')}</small></span><input type="checkbox" data-setting="achievementRestorePopups" ${state.settings?.achievementRestorePopups!==false?'checked':''}></label></section>`;}
// A recording can migrate from the milestone list into the archive ledger. Reconcile
// counts by existing source identity, never count the same source twice. Local and
// projection awards have a single occurrence; archive credits can be repeatable.
function deliverySaveGrade(grade,enabled){
 if(!Number.isInteger(grade)||grade<0||grade>4)return false;
 const prior=state.settings.achievementPopups,oldAwards=state.minigameUnlocked,grades=Array.from({length:5},(_,i)=>prior?.[i]!==false),changed=grades[grade]!==enabled;
 grades[grade]=enabled;state.settings.achievementPopups=grades;
 const id='secret-notifications-dio',award=deliveryDefinitions.get(id),fresh=changed&&!enabled&&!(oldAwards||[]).some(x=>x.type===id);
 if(fresh)state.minigameUnlocked=[...(oldAwards||[]),{id:'minigame:'+id,type:id,title:award.name,detail:award.description,date:Date.now(),dateSource:'local',encounter:'Settings',player:state.characterName||'Player'}];
 if(save()===false){state.settings.achievementPopups=prior;state.minigameUnlocked=oldAwards;return false;}
 if(fresh){const key=JSON.stringify([id,'local']);delivery.seen.set(key,1);deliveryEnqueue(id,1);deliveryPersist();}
 deliveryWake();return true;
}
function deliverySnapshot(localOnly=false){const rows=new Map(),put=(id,source,n)=>{if(!deliveryDefinitions.has(id)||!deliveryNumber(n))return;const key=JSON.stringify([id,source]);rows.set(key,Math.max(rows.get(key)||0,n));};
 for(const e of state.minigameUnlocked||[])if(!localOnly||!achBookCombat(deliveryDefinitions.get(e.type)||{id:e.type}))put(e.type,'local',1);
 if(localOnly)return rows;
 const current=new Map(),banked=new Map();for(const e of state.metricMilestones||[]){if(!deliveryDefinitions.has(e.type))continue;const key=JSON.stringify([e.type,e.reportId||'milestone']);current.set(key,(current.get(key)||0)+1);}
 for(const [source,record] of Object.entries(state.archiveLedger?.sources||{}))for(const [id,n] of Object.entries(record?.awardCredits||{})){if(!deliveryNumber(n))continue;put(id,source,n);banked.set(id,(banked.get(id)||0)+n);}
 for(const [key,n] of current){const [id,source]=JSON.parse(key);put(id,source,n);}
 for(const [id,record] of Object.entries(state.archiveLedger?.awards||{}))put(id,'banked-unattributed',Math.max(0,deliveryNumber(record?.count)-(banked.get(id)||0)));
 return rows;
}
function deliveryLoad(){try{const raw=JSON.parse(localStorage.getItem(DELIVERY_KEY)||'null');if(raw?.version!==1||!Array.isArray(raw.seen)||!Array.isArray(raw.pending))return null;const seen=new Map();for(const [key,n] of raw.seen){const [id,source]=JSON.parse(key);if(deliveryDefinitions.has(id)&&typeof source==='string'&&deliveryNumber(n))seen.set(key,n);}const pending=[];for(const r of raw.pending){if(!deliveryDefinitions.has(r?.id)||!deliveryNumber(r.total)||!Number.isSafeInteger(r.done)||r.done<0||r.done>=r.total)continue;if(!pending.some(x=>x.id===r.id))pending.push({id:r.id,total:r.total,done:r.done});}return {seen,pending,restoreMute:raw.restoreMute===true};}catch{return null;}}
let delivery=deliveryLoad()||{seen:deliverySnapshot(),pending:[],restoreMute:false},deliveryActive=null,deliveryTimer=0,deliveryProgressTimer=0,deliveryWakeTimer=0,deliveryEvaluating=false,deliveryCapturePending=false;
function deliveryPersist(){try{localStorage.setItem(DELIVERY_KEY,JSON.stringify({version:1,seen:[...delivery.seen],pending:delivery.pending,restoreMute:delivery.restoreMute}));}catch{/* presentation cache cannot invalidate earned progress */}}
function deliveryEnqueue(id,n){if(!deliveryNumber(n)||!deliveryAllowed(id))return;const existing=delivery.pending.find(r=>r.id===id);if(existing)existing.total+=n;else delivery.pending.push({id,total:n,done:0});}
function deliveryCapture(localOnly=false,mute=false){let changed=false;for(const [key,n] of deliverySnapshot(localOnly)){const previous=delivery.seen.get(key)||0;if(n<=previous)continue;const [id]=JSON.parse(key);delivery.seen.set(key,n);changed=true;if(!mute&&!(delivery.restoreMute&&achBookCombat(deliveryDefinitions.get(id))))deliveryEnqueue(id,n-previous);}
 if(!localOnly&&companionPrefs().secretSauce&&delivery.restoreMute){delivery.restoreMute=false;changed=true;}if(changed)deliveryPersist();deliveryWake();}
function deliveryBusy(){return backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy||reportStorageBlocked;}
function deliveryPlaying(){if(state.page==='vault'||state.page==='settings')return false;
 // Unknown/open-ended practice is conservatively considered active; do not impose a
 // pause or end condition on a sandbox. Explicit lifecycle APIs expose real pauses/results.
 if(state.page==='content')return contentView==='pizza'?!!window.MIDIR_PIZZA_UI?.achievementPlaying?.():contentView==='rush'?!!window.MIDIR_RUSH_UI?.achievementPlaying?.():contentView==='ddr'?!!window.MIDIR_DDR_UI?.achievementPlaying?.():contentView==='vertrag'&&!!window.MIDIR_VERTRAG?.achievementPlaying?.();
 if(state.page!=='rotation')return state.page==='debuff'||state.page==='encounter';
 if(rotationView==='craft')return !!craftSession;
 if(rotationView==='music-lie')return !!musicBuffSession;
 const games=[['#theta-root','MIDIR_THETA'],['.asci-wrap','MIDIR_AS_INVADERS'],['.evtd','MIDIR_EV_DEFENSE'],['#vt-root','MIDIR_VERTRAG'],['#bb-bandit-root','MIDIR_BB'],['#herb-collection-field','MIDIR_HERBS'],['#mp-rhythm-root','MIDIR_MP_RHYTHM'],['#fb-host','MIDIR_FRAMES'],['#ek-pig-canvas','MIDIR_PIG']];
 for(const [selector,api] of games)if(document.querySelector(selector)&&typeof window[api]?.achievementPlaying==='function')return !!window[api].achievementPlaying();
 return !['reference','home','highlights'].includes(rotationView);}
function deliveryGroup(id){const grade=achBookGrade(deliveryDefinitions.get(id));return grade<2?0:grade===2?1:2;}
function deliveryCard(id,n,major=false){const k=deliveryDefinitions.get(id),g=achBookGrade(k),name=(achBookCombat(k)?ACH_COMBAT_GRADES:ACH_BOOK_GRADES)[g],tr=x=>esc(window.MIDIR_I18N?.t(x)||x);return `<article class="delivery-card delivery-grade-${g}" data-award-id="${esc(id)}"><span class="delivery-crest" aria-hidden="true">${esc(k.icon)}</span><div class="delivery-copy"><span class="delivery-grade">${tr(name)}</span><strong>${tr(k.name)}</strong>${major?`<p>${tr(k.description)}</p>`:''}</div>${n>1?`<span class="delivery-multiplier">×${n}</span>`:''}</article>`;}
function deliveryRemove(){clearTimeout(deliveryTimer);deliveryTimer=0;const active=deliveryActive;deliveryActive=null;if(active?.node){if(active.node.open)active.node.close();active.node.remove();}return active;}
function deliveryComplete(){const active=deliveryRemove();if(!active)return;for(const shown of active.rows){const row=delivery.pending.find(r=>r.id===shown.id);if(!row)continue;row.done+=shown.count;if(row.done>=row.total)delivery.pending=delivery.pending.filter(r=>r!==row);}deliveryPersist();deliveryWake();}
function deliveryCapacity(){const cols=innerWidth<380?2:innerWidth<620?2:innerWidth<950?3:4;const rows=Math.max(1,Math.min(3,Math.floor((innerHeight-100)/124)));return cols*rows;}
function deliveryPump(){deliveryWakeTimer=0;
 if(!deliveryBusy()&&!deliveryActive&&deliveryCapturePending){deliveryCapturePending=false;deliveryCapture(false);}
 const before=delivery.pending.length;delivery.pending=delivery.pending.filter(r=>deliveryAllowed(r.id));if(before!==delivery.pending.length)deliveryPersist();
 if(deliveryActive&&(deliveryActive.rows.some(r=>!deliveryAllowed(r.id))||(deliveryActive.group!==2&&deliveryActive.vault!==(state.page==='vault'||state.page==='settings'))))deliveryRemove();
 if(deliveryActive)return;if(!delivery.pending.length&&!deliveryCapturePending)return;
 if(deliveryBusy()||document.hidden||document.querySelector('dialog[open],.achievement-book-dialog,.mobile-report-overlay')){deliveryWake(350);return;}
 if(!delivery.pending.length)return;
 const vault=state.page==='vault'||state.page==='settings',group=Math.min(...delivery.pending.map(r=>deliveryGroup(r.id)));
 // Do not let a pending high-grade celebration bypass lower grades.
 if(group===2&&deliveryPlaying()){deliveryWake(350);return;}
 const candidates=delivery.pending.filter(r=>deliveryGroup(r.id)===group).sort((a,b)=>achBookGrade(deliveryDefinitions.get(a.id))-achBookGrade(deliveryDefinitions.get(b.id)));
 const selected=candidates.slice(0,group===0&&vault?deliveryCapacity():1),rows=selected.map(r=>({id:r.id,count:group===2?1:r.total-r.done}));
 const node=document.createElement(group===2?'dialog':'div'),tr=x=>esc(window.MIDIR_I18N?.t(x)||x);
 node.className='achievement-delivery '+(group===2?'delivery-celebration':vault?(group===0?'delivery-grid':'delivery-center'):'delivery-toast')+(group===1?' delivery-prominent':'');
 if(group===2){const r=selected[0],g=achBookGrade(deliveryDefinitions.get(r.id));node.classList.add('delivery-celebration-'+g);node.setAttribute('aria-label',window.MIDIR_I18N?.t('Achievement unlocked')||'Achievement unlocked');node.innerHTML=`<div class="delivery-rays" aria-hidden="true"></div><div class="delivery-ceremony"><p class="delivery-kicker">${tr('Achievement unlocked')}</p>${deliveryCard(r.id,r.done+1,true)}<button type="button" class="primary delivery-confirm">${tr('Continue')}</button></div>`;node.addEventListener('cancel',e=>e.preventDefault());node.addEventListener('keydown',e=>{e.stopPropagation();});node.addEventListener('keyup',e=>{e.stopPropagation();});node.querySelector('button').addEventListener('click',deliveryComplete);
 }else{node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.innerHTML=`<div class="delivery-cards">${selected.map(r=>deliveryCard(r.id,r.total-r.done)).join('')}</div>`;}
 document.body.appendChild(node);deliveryActive={node,rows,group,vault};if(group===2){node.showModal();node.querySelector('button').focus({preventScroll:true});}else deliveryTimer=setTimeout(deliveryComplete,group===1?4300:vault?4200:3000);}
function deliveryWake(delay=0){if(deliveryWakeTimer)return;deliveryWakeTimer=setTimeout(deliveryPump,delay);}
function deliveryProgress(){if(deliveryEvaluating||deliveryProgressTimer||deliveryBusy())return;deliveryProgressTimer=setTimeout(async()=>{deliveryProgressTimer=0;if(deliveryBusy())return;if(window.MIDIR_VERTRAG?.achievementPlaying?.()){deliveryProgress();return;}deliveryEvaluating=true;const owner=state;try{const loader=window.MIDIR_LAZY_FEATURES,keys=loader?.progressRequired?.(owner)||[];if(keys.some(k=>!loader.ready(k)))try{await loader.ensure(keys);}catch{/* unavailable catalogs are not evidence of an award; unrelated local awards still evaluate */}if(owner!==state||deliveryBusy())return;minigameAwards(false);deliveryCapture(true);}finally{deliveryEvaluating=false;}},500);}
function deliveryCatalog(){if(deliveryBusy()){deliveryCapturePending=true;deliveryWake(350);return;}deliveryCapture(false);}
function deliveryRestored(){deliveryRemove();delivery={seen:new Map(),pending:[],restoreMute:state.settings?.achievementRestorePopups===false};deliveryEvaluating=true;try{minigameAwards(false);deliveryCapture(false,state.settings?.achievementRestorePopups===false);if(state.settings?.achievementRestorePopups===false)delivery.restoreMute=true;}finally{deliveryEvaluating=false;deliveryPersist();}deliveryWake();}
window.MIDIR_ACHIEVEMENT_DELIVERY={progress:deliveryProgress,catalog:deliveryCatalog,restored:deliveryRestored,refresh:()=>{deliveryWake();}};
// Observe route and pause changes only to wake the presentation queue. No polling of
// award evidence, and no eager feature initialization. Existing modal dialogs take precedence.
const deliveryPreviousRender=render;let viewScrollKey=null,viewScrollOwner=null;const viewScroll=new Map();
function stableScrollKey(){if(state.page==='rotation'){const v=lastHubArcana===state.arcana?rotationView:'reference';return v==='reference'||v==='highlights'?`rotation:${state.arcana}:${v}${v==='highlights'&&rhExpanded?':'+rhExpanded.mode+':'+rhExpanded.seconds:''}`:null;}return ['vault','settings','debuff'].includes(state.page)?state.page:null;}
render=function(){if(viewScrollOwner!==state){viewScroll.clear();viewScrollOwner=state;viewScrollKey=null;}
 const app=$('app'),prior=viewScrollKey,oldScroll=window.scrollY,placeholder=!!app?.querySelector('#lazy-feature-progress');
 if(prior&&!placeholder)viewScroll.set(prior,oldScroll);
 deliveryPreviousRender();const actual=stableScrollKey();viewScrollKey=actual;
 if(actual&&!app?.querySelector('#lazy-feature-progress')){const desired=actual===prior&&!placeholder?oldScroll:viewScroll.get(actual)??0;if(window.scrollY!==desired)window.scrollTo(0,desired);}
 deliveryWake();};
document.addEventListener('close',deliveryWake,true);document.addEventListener('visibilitychange',()=>deliveryWake());
// Existing known awards seed the watermark on upgrade; only explicit restore replays them.
deliveryPersist();deliveryWake();

// Durable distinction receipts. The ledger stores one qualifying receipt per award,
// plus the first high/latest low for each hidden reversal; no hit history is retained.
const distinctionDefs=new Map(achievementKinds.map(k=>[k.id,k]));
const distinctionName=()=>String(state.characterName||'').trim().toLowerCase();
const distinctionTr=x=>window.MIDIR_I18N?.t(x)||x;
const distinctionBusy=()=>reportStartupPending||reportStorageBlocked||reportDetailsLoading||backupBusy||bundleImportBusy||bundleSelectionBusy||archiveBusy||archiveBulkBusy;
const distinctionRevision=r=>JSON.stringify([r.rhRevision||r.bundleFileHash||r.bundleIdentity?.payloadHash||r.sourceFingerprint||r.archiveDigest||r.importedAt||r.sessionStart||'',!!r.archiveCompact]);
function distinctionLedger(){if(state.distinctionLedger?.version!==1||!state.distinctionLedger.profiles||Array.isArray(state.distinctionLedger.profiles))state.distinctionLedger={version:1,profiles:{}};return state.distinctionLedger;}
function distinctionProfile(name=distinctionName()){const key=JSON.stringify([name]),profiles=distinctionLedger().profiles;return profiles[key]??=( {processed:{},reversals:{},peaks:{},normalKey:null,projectionRows:null} );}
function distinctionInputs(){return JSON.stringify([distinctionName(),(state.reports||[]).map(r=>[r.id,distinctionRevision(r)]),(state.burstComparisons||[]).map(r=>[r.id,!!r.backupFileOmitted,r.importedAt,r.fileHash]),window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order??null]);}
function distinctionReceipt(row){return {value:Number(row.value),mode:row.mode,seconds:Number(row.seconds)||0,date:achAbsoluteDate(row.date),source:String(row.source??''),reportId:String(row.reportId??''),reportName:String(row.reportName??'').slice(0,160),context:String(row.context??'').slice(0,160),arc:row.arc&&Object.hasOwn(DISTINCTION_ARCS,row.arc)?row.arc:null,player:String(row.player??state.characterName??'').slice(0,80),scope:String(row.scope??''),start:Number.isFinite(row.start)?row.start:null};}
function distinctionEarlier(a,b){return !a||b.date!=null&&(a.date==null||b.date<a.date);}
function distinctionLater(a,b){return !a||b.date!=null&&(a.date==null||b.date>a.date);}
function distinctionAward(history,id,receipt=null,high=null,dateOverride=undefined){
 const def=distinctionDefs.get(id);if(!def)return false;
 const old=history.get(id),date=dateOverride===undefined?receipt?.date??null:dateOverride,earlier=achAbsoluteDate(date)!=null&&(achAbsoluteDate(old?.date)==null||date<old.date),proof=receipt&&(!old?.qualification||distinctionEarlier(old.qualification,receipt));
 if(old&&!earlier&&!proof)return false;
 const next=old?{...old}:{id:'minigame:'+id,type:id,title:def.name,detail:def.description,player:receipt?.player||state.characterName||'Player',encounter:receipt?.context||'Recorded results',date,dateSource:'recording'};
 if(earlier){next.date=date;next.dateSource='recording';}if(proof){next.qualification=receipt;if(high)next.prerequisite=high;}
 history.set(id,next);return true;
}
function distinctionApplyRows(profile,history,rows){
 // Raw observed scores follow the viewer's rounded display. Normalized score thresholds retain exact arithmetic.
 const peaks=new Map();
 for(const row of rows){if(!['encounter','burst','best','repeatable'].includes(row.mode)||!Number.isFinite(row.value)||row.value<=0)continue;const receipt=distinctionReceipt(row);if(['encounter','burst'].includes(row.mode))receipt.value=Math.round(receipt.value);if(receipt.value<=0)continue;
  const duration=row.mode==='burst'?receipt.seconds:0;if(row.mode==='burst'&&![10,30,60].includes(duration))continue;
  profile.peaks??={};for(const arc of [null,...(receipt.arc?[receipt.arc]:[])]){const key=JSON.stringify([arc,row.mode,receipt.seconds]),prior=profile.peaks[key];if(!prior||receipt.value>prior.value)profile.peaks[key]=receipt;}
  for(const arc of [null,...(receipt.arc?[receipt.arc]:[])])for(const n of DISTINCTION_THRESHOLDS){if(n>receipt.value||arc&&n>4000000)break;distinctionAward(history,distinctionId(arc,row.mode,duration,n),receipt);}
  // An entire recording's best of the matching duration is the low-score candidate,
  // never an arbitrarily selected idle subsection. Unknown/conflicting class evidence is ineligible.
  if(!receipt.arc||receipt.date==null||!receipt.source)continue;
  const key=JSON.stringify([receipt.source,receipt.arc,receipt.mode,receipt.seconds]);const previous=peaks.get(key);if(!previous||receipt.value>previous.value)peaks.set(key,{...receipt,low:!!row.low});
 }
 for(const record of peaks.values())for(const rule of DISTINCTION_REVERSALS){if(rule.mode!==record.mode)continue;
  const key=JSON.stringify([rule.id,record.arc,record.seconds]),pair=profile.reversals[key]??={},receipt=distinctionReceipt(record);
  if(record.value>=rule.high&&distinctionEarlier(pair.high,receipt))pair.high=receipt;
  // Every Arcana qualifies under the same observed-performance and chronology rules.
  if(record.low&&record.value<rule.low&&distinctionLater(pair.low,receipt))pair.low=receipt;
  if(pair.high&&pair.low&&pair.high.date<pair.low.date&&pair.high.source!==pair.low.source)distinctionAward(history,'distinction-reversal-'+rule.id,pair.low,pair.high);
 }
}
function distinctionApplyClearFacts(history,facts,name){
 const totals={},seen=new Set(),rows=[];
 for(const [key,fact] of Object.entries(facts||{})){let parsed;try{parsed=JSON.parse(key);}catch{continue;}if(parsed?.[0]!==name||seen.has(parsed[1]))continue;seen.add(parsed[1]);rows.push({source:parsed[1],fact,date:achAbsoluteDate(fact.recordingDate)});}
 for(const {source,fact,date} of rows.sort(achDatedOrder))for(const [arc,count] of Object.entries(fact.arcs||{})){if(!Object.hasOwn(DISTINCTION_ARCS,arc)||!Number.isFinite(count)||count<=0)continue;totals[arc]=(totals[arc]||0)+count;for(const n of [1,10,25,50,100])if(totals[arc]>=n)distinctionAward(history,`distinction-${arc}-clears-${n}`,distinctionReceipt({source,date,arc,mode:'clears',value:totals[arc],player:state.characterName,context:'Verified boss clears'}));}
}
function distinctionApplyImprovement(history,rows){const peaks=new Map();for(const r of rows.filter(r=>r.arc&&r.mode==='repeatable'&&achAbsoluteDate(r.date)!=null).sort(achDatedOrder)){const key=JSON.stringify([r.arc,r.seconds]),prior=peaks.get(key);if(prior&&prior.date<r.date&&prior.source!==r.source&&r.value>=1.1*prior.value)distinctionAward(history,`distinction-${r.arc}-improvement`,distinctionReceipt(r),distinctionReceipt(prior));if(!prior||r.value>prior.value)peaks.set(key,r);}}
function distinctionHistory(){return new Map((state.minigameUnlocked||[]).map(e=>[e.type,e]));}
function distinctionCommit(name,mutate){
 const oldLedger=state.distinctionLedger,oldAwards=state.minigameUnlocked,oldFacts=state.achievementCombatFacts;
 // Copy only mutable containers; award receipts are immutable once chosen.
 const existing=distinctionProfile(name),profile={...existing,processed:{...existing.processed},peaks:{...existing.peaks},reversals:Object.fromEntries(Object.entries(existing.reversals||{}).map(([k,v])=>[k,{...v}]))},history=distinctionHistory();
 try{mutate(profile,history);state.distinctionLedger={...distinctionLedger(),profiles:{...distinctionLedger().profiles,[JSON.stringify([name])]:profile}};state.minigameUnlocked=[...history.values()];if(save()===false)throw Error('Could not save distinction results');return true;}
 catch(e){state.distinctionLedger=oldLedger;state.minigameUnlocked=oldAwards;state.achievementCombatFacts=oldFacts;throw e;}
}
let distinctionTimer=0,distinctionRunning=false,distinctionDirty=true,distinctionError=false,distinctionScope=null,distinctionJob=null,distinctionEpoch=0;
function distinctionScopeKey(){return JSON.stringify([distinctionName(),!!state.settings?.secretSauce]);}
function distinctionSaved(){const scope=distinctionScopeKey();if(distinctionScope?.owner!==state||distinctionScope?.key!==scope){distinctionScope={owner:state,key:scope};distinctionChanged();}}
function distinctionSchedule(){distinctionDirty=true;distinctionError=false;if(state.settings?.secretSauce!==true||!distinctionName())return;if(!distinctionTimer&&!distinctionRunning)distinctionTimer=setTimeout(distinctionRun,900);}
function distinctionChanged(){distinctionEpoch++;distinctionJob?.handle?.cancel();distinctionSchedule();}
function distinctionReadReport(entry){return reportDetailsDeferred?readIndexedDetail(entry):Promise.resolve(entry);}
async function distinctionReadComparison(entry){const cached=window.MIDIR_BURST_COMPARISON.cache.get(entry.id);if(cached)return cached;const raw=await readHtml(entry.id);if(!raw)throw Error('Comparison evidence unavailable');const data=JSON.parse(raw);if(data?.kind!=='midir-burst-comparison'||!Array.isArray(data.players))throw Error('Invalid comparison evidence');return data;}
function distinctionRecordKey(kind,entry){return JSON.stringify([kind,entry.id]);}
function distinctionProcessed(kind,entry){return kind==='report'?distinctionRevision(entry):JSON.stringify([entry.importedAt,entry.fileHash,!!entry.backupFileOmitted]);}
function distinctionProjectionCommit(name,key,projected){
 if(!achProjectionAllowedRows(projected?.rows)||!projected.facts||typeof projected.facts!=='object'||!Array.isArray(projected.distinctions))throw Error('Invalid distinction projection');
 distinctionCommit(name,(profile,history)=>{state.achievementCombatFacts={...(state.achievementCombatFacts||{}),...projected.facts};distinctionApplyRows(profile,history,projected.distinctions);distinctionApplyClearFacts(history,state.achievementCombatFacts,name);distinctionApplyImprovement(history,projected.distinctions);for(const [id,date] of projected.rows)distinctionAward(history,id,null,null,date);profile.normalKey=key;profile.projectionRows=projected.rows;});
 return {rows:projected.rows,facts:state.achievementCombatFacts};
}
async function distinctionProjection(reuse=null){
 const owner=state,name=distinctionName(),input=distinctionInputs(),epoch=distinctionEpoch,key=await archiveDigest(input);
 if(owner!==state||epoch!==distinctionEpoch||input!==distinctionInputs()||!companionPrefs().secretSauce)throw Error('Distinction inputs changed');
 const profile=distinctionProfile(name);if(profile.normalKey===key&&achProjectionAllowedRows(profile.projectionRows))return {rows:profile.projectionRows,facts:state.achievementCombatFacts||{}};
 if(distinctionJob?.owner===owner&&distinctionJob.input===input&&distinctionJob.epoch===epoch)return distinctionJob.promise;
 // Do not let a stale job commit into a restored profile or a different character.
 const entries=state.reports.slice(),comparisons=(state.burstComparisons||[]).slice(),job={owner,input,epoch,handle:null,promise:null};distinctionJob=job;
 const current=()=>state===owner&&companionPrefs().secretSauce&&distinctionName()===name&&epoch===distinctionEpoch&&!backupBusy&&!bundleImportBusy&&!bundleSelectionBusy&&!archiveBusy&&!archiveBulkBusy;
 const check=()=>{if(!current())throw Error('Distinction inputs changed');};
 job.promise=(async()=>{try{const cached=[];for(const entry of comparisons){check();if(!entry.backupFileOmitted)cached.push([entry.id,await distinctionReadComparison(entry)]);}check();
  const read=async entry=>{check();const r=reuse?.take(entry.id)??await distinctionReadReport(entry);check();return r;};
  const shared=reportDetailsDeferred?await rhSharedSummaryContext(entries,comparisons,name,new Map(cached),current):null;check();
  job.handle=window.MIDIR_COMBAT_WORKER.start('projection',{characterName:state.characterName,arcana:state.arcana,reports:entries,burstComparisons:comparisons,achievementCombatFacts:state.achievementCombatFacts||{},checklistOrder:window.MIDIR_SG_OATH?.exportState?.()?.checklist?.order,readReport:read,sharedSummary:shared},cached);
  const projected=await job.handle.promise;check();if(input!==distinctionInputs())throw Error('Distinction inputs changed');if(shared)await rhCachePrune([name,null],new Set(shared.groups.map(g=>g.key)),shared.retained);check();return distinctionProjectionCommit(name,key,projected);
 }finally{if(distinctionJob===job)distinctionJob=null;}})();return job.promise;
}
async function distinctionRun(){
 distinctionTimer=0;if(!distinctionDirty||!companionPrefs().secretSauce||!distinctionName()||reportStorageBlocked)return;
 if(distinctionBusy()||deliveryPlaying()||document.hidden){distinctionTimer=setTimeout(distinctionRun,900);return;}
 const owner=state,name=distinctionName(),input=distinctionInputs(),epoch=distinctionEpoch,reuse=achReadReuse();distinctionRunning=true;distinctionDirty=false;distinctionError=false;distinctionRefresh();
 const current=()=>state===owner&&companionPrefs().secretSauce&&distinctionName()===name&&!distinctionBusy()&&epoch===distinctionEpoch;
 try{
  const entries=[...state.reports.map(r=>['report',r]),...(state.burstComparisons||[]).map(r=>['comparison',r])];
  const present=new Set(entries.map(([kind,entry])=>distinctionRecordKey(kind,entry))),stored=distinctionProfile(name).processed;if(Object.keys(stored).some(k=>!present.has(k)))distinctionCommit(name,p=>{for(const k of Object.keys(p.processed))if(!present.has(k))delete p.processed[k];});
  let pending=[];const flush=()=>{if(!pending.length)return;if(!current())throw Error('Distinction inputs changed');const batch=pending;distinctionCommit(name,(next,history)=>{for(const {rows,key,rev} of batch){distinctionApplyRows(next,history,rows);next.processed[key]=rev;}});pending=[];};
  for(const [kind,entry] of entries){if(!current())throw Error('Distinction inputs changed');if(deliveryPlaying()||document.hidden){flush();distinctionDirty=true;return;}const key=distinctionRecordKey(kind,entry),rev=distinctionProcessed(kind,entry),profile=distinctionProfile(name);if(profile.processed[key]===rev)continue;
   let rows=[];if(kind==='report'&&entry.archiveCompact){rows=(entry.archiveSummary?.distinctionRaw||[]).filter(x=>String(x.player||'').trim().toLowerCase()===name);}else if(kind==='report'&&!entry.archiveCompact){const r=await distinctionReadReport(entry);const p=(r.players||[]).find(p=>String(p.name||'').trim().toLowerCase()===name);if(p)rows=distinctionRawReport(r,p);if(current()&&reportDetailsDeferred)reuse.put(r);}
   else if(kind==='comparison'&&!entry.backupFileOmitted)rows=distinctionRawComparison(entry,await distinctionReadComparison(entry),name);
   if(!current())throw Error('Distinction inputs changed');pending.push({rows,key,rev});if(pending.length>=8)flush();await MIDIR_BUNDLE.pause();
  }
  flush();if(deliveryPlaying()||document.hidden){distinctionDirty=true;return;}if(current()&&window.MIDIR_COMBAT_WORKER?.available()&&(state.reports.length||state.burstComparisons?.length))await distinctionProjection(reuse);
  else if(current()&&!state.reports.length&&!state.burstComparisons?.length){const key=await archiveDigest(input);const profile=distinctionProfile(name);if(current()&&(profile.normalKey!==key||!Array.isArray(profile.projectionRows)||profile.projectionRows.length)){if(reportDetailsDeferred)await rhCachePrune([name,null]);if(current())distinctionCommit(name,p=>{p.normalKey=key;p.projectionRows=[];});}}
  if(!current())distinctionDirty=true;
 }catch(e){if(!current())distinctionDirty=true;else{distinctionError=true;console.warn('Distinction processing paused; saved awards retained',e);}}
 finally{reuse.clear();distinctionRunning=false;distinctionRefresh();if(distinctionDirty&&!distinctionTimer&&companionPrefs().secretSauce&&distinctionName())distinctionTimer=setTimeout(distinctionRun,900);window.MIDIR_ACHIEVEMENT_DELIVERY?.catalog();}
}
// Portable fallback: use an already-computed legacy projection; don't start a new
// synchronous whole-library scorer merely for a showcase.
function distinctionFallback(combat,extra,rows){if(!companionPrefs().secretSauce||!distinctionName()||window.MIDIR_COMBAT_WORKER?.available())return;const owner=state,name=distinctionName(),input=distinctionInputs(),distinctions=combat.rhRows.flatMap(r=>r.distinctionScores||[]);setTimeout(async()=>{try{const key=await archiveDigest(input);if(state===owner&&input===distinctionInputs()&&companionPrefs().secretSauce)distinctionProjectionCommit(name,key,{rows,facts:state.achievementCombatFacts||{},distinctions});}catch(e){console.warn('Portable distinction receipts could not be saved',e);}},0);}
function distinctionDetails(row){const tr=distinctionTr,r=row?.qualification,h=row?.prerequisite;if(!r)return '';const n=Number(r.value),value=Number.isFinite(n)?Math.round(n).toLocaleString(): '—';const measure=r.mode==='clears'?tr('Verified boss clears'):tr(distinctionLabel(r.mode,r.seconds));return `<div class="distinction-receipt"><strong>${esc(tr('Qualifying result'))}: ${esc(value)} ${r.mode==='clears'?'':esc(tr('DPS'))}</strong><small>${esc(measure)}${r.seconds&&r.mode!=='burst'?' · '+r.seconds+'s':''} · ${esc(r.arc?tr(DISTINCTION_ARCS[r.arc]):tr('Overall'))}</small><small>${esc(tr('Source'))}: ${esc(r.context||r.reportId||r.source)}${r.reportName?' · '+esc(r.reportName):''}${r.scope?' · '+esc(tr(r.scope)):''}${r.date?' · '+esc(new Date(r.date).toLocaleDateString()):''}</small>${r.player?`<small>${esc(r.player)}</small>`:''}${h?`<small>${esc(tr('Previous qualifying result'))}: ${esc(Math.round(h.value).toLocaleString())}${h.date?' · '+esc(new Date(h.date).toLocaleDateString()):''}</small>`:''}</div>`;}
function distinctionBookDetail(k,matches){const d=k.distinction;if(!d)return '';const tr=distinctionTr;return `<div class="distinction-kind"><small>${esc(tr(d.category==='damage-records'?'Damage Records':d.category==='rotation-mastery'?'Rotation Mastery':'Combat'))} · ${esc(tr(d.arc?DISTINCTION_ARCS[d.arc]:'Overall'))}</small>${d.threshold?`<strong>${esc(Number(d.threshold).toLocaleString())}${d.mode==='clears'?'':' '+esc(tr('DPS'))}</strong>`:''}</div>${matches.map(distinctionDetails).join('')}`;}
function distinctionMedalRows(arc){
 const on=companionPrefs().secretSauce,history=distinctionHistory(),rows=[];
 for(const [id,award] of history){const k=distinctionDefs.get(id);if(!k||achBookCombat(k)&&!on)continue;const d=k.distinction;
  if(d?.arc===arc){const family=d.mode==='burst'?'burst':d.mode;rows.push({family,k,award});}
  else if(d?.reversal&&award.qualification?.arc===arc&&on)rows.push({family:'reversal',k,award});
  else if(!achBookCombat(k)&&!achMeta(id)&&!/^arcana-|^tour-|^craft-/.test(id)&&achBookTags(k).has('arcana-'+arc))rows.push({family:'training',k,award});
 }
 return rows;
}
function distinctionPersonalBest(arc,family){const profile=state.distinctionLedger?.profiles?.[JSON.stringify([distinctionName()])];let best=null;for(const row of Object.values(profile?.peaks||{}))if(row.arc===arc&&row.mode===family&&(!best||row.value>best.value))best=row;return best;}
function distinctionShowcase(){const arc=state.arcana,tr=distinctionTr,rows=distinctionMedalRows(arc),groups=new Map(),labels={encounter:'Encounter DPS',burst:'Burst DPS',best:'Recorded Peak',repeatable:'Cooldown Aware',clears:'Verified boss clears',improvement:'Rotation improvement',reversal:'Secret',training:'Training'};
 for(const row of rows){const list=groups.get(row.family)||[];list.push(row);groups.set(row.family,list);}const medals=[...groups].map(([family,list])=>{list.sort((a,b)=>achBookGrade(b.k)-achBookGrade(a.k)||(b.k.distinction?.threshold||0)-(a.k.distinction?.threshold||0));const {k,award}=list[0],best=companionPrefs().secretSauce?distinctionPersonalBest(arc,family):null,value=best?.value??award.qualification?.value;return `<button class="distinction-medal chronicle-grade-${achBookGrade(k)}" type="button" data-act="distinction-show:${family}"><span class="distinction-medal-icon" aria-hidden="true">${k.icon}</span><strong>${esc(tr(labels[family]))}</strong><small>${value>0&&['encounter','burst','best','repeatable','clears'].includes(family)?esc(Math.round(value).toLocaleString())+(best?.seconds?' · '+best.seconds+'s':''):esc(tr(list.length+' awards'))}</small></button>`;}).join('');
 const on=companionPrefs().secretSauce,pending=on&&!!distinctionName()&&(distinctionDirty||distinctionRunning)&&!!(state.reports.length||state.burstComparisons?.length),unavailable=on&&distinctionError;
 return `<section id="arcana-distinction-showcase" class="arcana-distinction-showcase"><h3>${esc(tr('Arcana Distinctions'))}</h3>${medals?`<div class="distinction-medals">${medals}</div>`:`<p class="hint">${esc(tr('Earn distinctions to decorate this Arcana.'))}</p>`}${pending?`<small class="distinction-status" role="status">${esc(tr('Updating distinctions…'))}</small>`:''}${unavailable?`<small class="distinction-status" role="status">${esc(tr('Distinction updates paused. Saved awards are safe.'))} <button data-act="distinction-retry">${esc(tr('Retry'))}</button></small>`:''}</section>`;}
const distinctionRendered=new WeakMap();
function distinctionRefresh(){const el=$('arcana-distinction-showcase');if(!el||state.page!=='rotation'||rotationView!=='reference')return;const html=distinctionShowcase();if(distinctionRendered.get(el)===html)return;const focused=document.activeElement?.closest?.('[data-act^="distinction-show:"]')?.dataset.act;el.outerHTML=html;const next=$('arcana-distinction-showcase');distinctionRendered.set(next,html);window.MIDIR_I18N?.apply(next);if(focused)Array.from(next.querySelectorAll('[data-act]')).find(b=>b.dataset.act===focused)?.focus({preventScroll:true});}
function distinctionOpen(family){const rows=distinctionMedalRows(state.arcana).filter(x=>x.family===family);if(!rows.length)return;const tr=distinctionTr,best=companionPrefs().secretSauce?distinctionPersonalBest(state.arcana,family):null,old=$('distinction-dialog');old?.remove();const dlg=document.createElement('dialog');dlg.id='distinction-dialog';dlg.className='distinction-dialog';dlg.innerHTML=`<div class="row between"><h2>${esc(tr(DISTINCTION_ARCS[state.arcana]||'Arcana Distinctions'))}</h2><button type="button" aria-label="${esc(tr('Close'))}">✕</button></div>${best?`<h3>${esc(tr('Personal best'))}: ${esc(Math.round(best.value).toLocaleString())} ${esc(tr('DPS'))}</h3>`:''}${rows.sort((a,b)=>achBookGrade(b.k)-achBookGrade(a.k)||(b.k.distinction?.threshold||0)-(a.k.distinction?.threshold||0)).map(({k,award})=>`<article class="distinction-dialog-entry chronicle-grade-${achBookGrade(k)}"><strong>${k.icon} ${esc(tr(k.name))}</strong><p>${esc(tr(k.description))}</p>${distinctionDetails(award)}</article>`).join('')}`;document.body.append(dlg);dlg.querySelector('button').onclick=()=>dlg.close();dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.showModal();window.MIDIR_I18N?.apply(dlg);}
const distinctionReference=referencePage;referencePage=function(){const html=distinctionReference(),marker='<h2>';const at=html.indexOf(marker),end=at<0?-1:html.indexOf('</h2>',at);return end>=0?html.slice(0,end+5)+distinctionShowcase()+html.slice(end+5):distinctionShowcase()+html;};
// Delegation covers the in-place medal refresh without rebuilding the Arcana page.
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-act^="distinction-"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();if(b.dataset.act==='distinction-retry')distinctionChanged();else if(b.dataset.act.startsWith('distinction-show:'))distinctionOpen(b.dataset.act.slice(17));},true);
window.MIDIR_DISTINCTIONS={saved:distinctionSaved,changed:distinctionChanged,projection:distinctionProjection,fallback:distinctionFallback};
distinctionScope={owner:state,key:distinctionScopeKey()};reportStorageReady.then(()=>distinctionSchedule());

// Warm only visible Arcana-menu destinations with prior actual use or explicit
// hover/focus intent. The menu consumes no report evidence for this prediction.
const featureWarmLoader=window.MIDIR_LAZY_FEATURES,featureWarmRecent=new Map();
let featureWarmIntent=null,featureWarmScope=null;
const featureWarmHub=()=>state.page==='rotation'&&lastHubArcana===state.arcana&&rotationView==='reference';
const featureWarmRoutes=()=>Array.from(document.querySelectorAll('#app .rotation-shortcut[data-act^="hub:"]')).filter(b=>!b.disabled&&!b.hidden).map(b=>b.dataset.act.slice(4));
const featureWarmKeys=view=>featureWarmLoader.required('rotation',view,state);
const featureWarmAllowed=()=>featureWarmHub()&&!document.hidden&&!document.querySelector('dialog[open]')&&!distinctionBusy()&&!distinctionRunning&&!deliveryEvaluating&&!deliveryPlaying()&&!rhBackground?.pending&&!rhBoundedJob?.pending&&!vaultIndexedJob?.pending;
const featureWarmer=featureWarmLoader?.createWarmup({allowed:featureWarmAllowed,quiet:()=>matchMedia('(pointer: coarse)').matches?4500:2500,choose:()=>{
 const routes=featureWarmRoutes().filter(v=>featureWarmKeys(v).some(k=>!featureWarmLoader.ready(k)));
 const preferred=[featureWarmIntent,featureWarmRecent.get(state.arcana),...routes.filter(v=>Number(state.minigameVisits?.[state.arcana+':'+v])>0).sort((a,b)=>Number(state.minigameVisits[state.arcana+':'+b])-Number(state.minigameVisits[state.arcana+':'+a]))];
 const target=preferred.find(v=>routes.includes(v));return target?featureWarmKeys(target):[];
}});
function featureWarmSync(){if(!featureWarmer)return;const next=featureWarmHub()&&$('rotation-lab-arcana')?state.arcana:null;if(next!==featureWarmScope){featureWarmScope=next;featureWarmIntent=null;featureWarmer.sync(next);}if(!next&&state.page==='rotation'&&lastHubArcana===state.arcana&&!$('lazy-feature-progress')&&!$('lazy-feature-retry')&&featureWarmKeys(rotationView).every(k=>featureWarmLoader.ready(k))&&!['reference','home','highlights','craft'].includes(rotationView))featureWarmRecent.set(state.arcana,rotationView);}
const featureWarmRender=render;render=function(){featureWarmRender();featureWarmSync();};
function featureWarmHint(event){if(!featureWarmScope||event.type==='pointerover'&&event.pointerType==='touch')return;const button=event.target.closest?.('#app .rotation-shortcut[data-act^="hub:"]');if(!button||button.disabled)return;const view=button.dataset.act.slice(4);if(!featureWarmKeys(view).some(k=>!featureWarmLoader.ready(k)))return;if(featureWarmIntent!==view){featureWarmIntent=view;featureWarmer?.activity();}}
document.addEventListener('pointerover',featureWarmHint,{passive:true});document.addEventListener('focusin',featureWarmHint);
document.addEventListener('pointerout',e=>{const b=e.target.closest?.('#app .rotation-shortcut[data-act^="hub:"]');if(b&&featureWarmIntent===b.dataset.act.slice(4)&&!b.contains(e.relatedTarget)){featureWarmIntent=null;featureWarmer?.activity();}},{passive:true});
for(const type of ['pointerdown','keydown','wheel','scroll','input','change','visibilitychange'])document.addEventListener(type,()=>featureWarmer?.activity(),{capture:true,passive:true});
companionApplyAppearance();
render();

})();

