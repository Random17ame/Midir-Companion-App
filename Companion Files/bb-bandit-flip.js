/* Companion 104 — Blazing Brawler Bandit Hunt. Named bandits, wildlife feints, and golem encounter art. */
(function(){'use strict';
const KEY='midir-companion-bb-bandit-v1';
const SIZE=5;
const DIRECTIONS=[[0,-1,"↑","North"],[-1,0,"←","West"],[1,0,"→","East"],[0,1,"↓","South"]];
// Mabinogi commerce archetypes with invented moment-to-moment card scenes.
// Counter Punch is deliberately reserved for incoming melee attacks; neutral / fleeing
// bandits require Charging Strike, not a defensive counter.
const NAMED_BANDITS=[
 ['"Horrifying" Herbert','herbert','Lunges forward with his jagged polearm','Turns and flees with an enormous sack'],
 ['"No-Face" Nelson','nelson','Swings his curved blade straight at you','Runs off clutching stolen merchandise'],
 ['"One-Eye" Klugger','klugger','Brings his heavy hammer into a crushing swing','Lumbers away with a bulging sack of loot'],
 ['"Scandalous" Charlene','charlene','Steps in aggressively with her baton','Slips away with the trade goods'],
 ['"Stinky" Berkkus','berkkus','Raises his sword and advances behind his shield','Sprints away carrying a stolen treasure chest'],
 ['"Shifty" Shankleton','shankleton','Jabs his walking stick toward you','Makes a run for it with his oversized money sack'],
 ['"Zippy" Nipmore','nipmore','Dashes in with his enchanted dagger','Scampers off with the ducats over his shoulder']
];
// Poses are paired deliberately: the same outlaw can attack or run away.
// The player must read the posture, not memorize a response per identity.
const COUNTER_SCENES=NAMED_BANDITS.map(([name,id,attack])=>[name,attack,id]);
const CHARGE_SCENES=NAMED_BANDITS.map(([name,id,_attack,escape])=>[name,escape,id]);
// Visual names describe the player's supplied Mabinogi screenshots rather than
// asserting official subtype names. Every card uses the raised-arm slam cue.
const DODGE_SCENES=[
 ['Moss-covered Golem','One huge arm lifts high, ready to slam into the road','golem-moss'],
 ['Runic Golem','Floating stone blocks pull back as one heavy arm rises','golem-rune'],
 ['Ice Golem','Its frozen arm swings upward before a crushing slam','golem-ice'],
 ['Pale Stone Golem','The enormous stone arm rises for a ground-shaking strike','golem-pale'],
 ['Stone Golem','A dark stone arm lifts into a dangerous overhead slam','golem-dark']
];
const WAIT_SCENES=[
 ['Wisp','A drifting spirit hovers nearby; do not lunge after it','wisp'],
 ['Red Fox','It flicks across the road and bolts if startled','red-fox'],
 ['Brown Fox','Cautious wildlife watches the caravan, then backs away','brown-fox'],
 ['White Fox','It pauses in the snow and slips off the route','white-fox'],
 ['Young Gray Fox','A nervous feint — let it dart clear and hold steady','young-gray-fox'],
 ['Green Kiwi','Odd and timid, it startles easily but is no bandit','green-kiwi'],
 ['White Kiwi','A fluffy distraction that is still just wary wildlife','white-kiwi'],
 ['Gold Kiwi','Flashy feathers, no threat — stay patient','gold-kiwi'],
 ['Black Kiwi','It scurries at the edge of the path and keeps its distance','black-kiwi']
];
const FREE_SCENES=[
 ['Ducat Purse','A trader left a handful of ducats'],
 ['Merchant Crate','A forgotten stash with no guards'],
 ['Traveler Cache','A lucky find along the trade road'],
 ['Dropped Trade Pouch','Coins spill out right at your feet']
];
const RESPONSE_LABEL={counter:'Counter Punch',charge:'Charging Strike',dodge:'Tumble',wait:'Wait'};
const RESPONSE_ICON={counter:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_002_4_13.png')||'assets/icons/skills/gui_icon_skill_002_4_13.png'),charge:(window.MIDIR_ICON_URL?.('assets/icons/skills/gui_icon_skill_002_4_4.png')||'assets/icons/skills/gui_icon_skill_002_4_4.png'),dodge:window.MIDIR_ROTATION_ICONS?.Tumble||''};
const explorationKeys=["totalRegions","bestRegions","bestCleanRegions","bestClearedRegions","returnedRegions","allDirections","distance","wildlife","recovery","lossRecord"];
const records={exploration:Object.fromEntries(explorationKeys.map(k=>[k,0])),bestStreak:0,bestRunDucats:0,totalDucatsEarned:0,runs:[]};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&typeof saved==='object'){
 for(const k of explorationKeys)records.exploration[k]=Math.max(0,Math.floor(Number(saved.exploration?.[k])||0));
 records.bestStreak=Math.max(0,Math.floor(Number(saved.bestStreak)||0));
 records.bestRunDucats=Math.max(0,Math.floor(Number(saved.bestRunDucats)||0));
 records.totalDucatsEarned=Math.max(0,Math.floor(Number(saved.totalDucatsEarned)||0));
 if(Array.isArray(saved.runs))records.runs=saved.runs.filter(r=>Number.isFinite(r.date)&&Number.isFinite(r.ducats)).slice(-18);
}}catch{}
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let seq=1, board=[], regions=new Map(), rx=0, ry=0, session=null, active=null, boundRoot=null, frame=0, announce='Explore the trade road.';
const regionKey=(x,y)=>`${x},${y}`;
const tr=s=>window.MIDIR_I18N?.t?.(s)||s;
const h=s=>esc(tr(s));
function openRegion(x,y){rx=x;ry=y;const key=regionKey(x,y);if(!regions.has(key))regions.set(key,freshBoard());board=regions.get(key)}
function canTravel(dx,dy){if(!session||active)return false;if(regions.has(regionKey(rx+dx,ry+dy)))return true;return board.some((t,i)=>t.state!=='hidden'&&t.state!=='active'&&(dx===-1?i%SIZE===0:dx===1?i%SIZE===SIZE-1:dy===-1?i<SIZE:i>=SIZE*(SIZE-1)))}
function travel(dx,dy){if(!canTravel(dx,dy))return;const fresh=!regions.has(regionKey(rx+dx,ry+dy));openRegion(rx+dx,ry+dy);if(fresh){records.exploration.totalRegions++;}if(rx===0&&ry===0)records.exploration.returnedRegions=Math.max(records.exploration.returnedRegions,regions.size-1);announce='Explore the trade road.';refresh()}
function trackExploration(){if(!session)return;const e=records.exploration,n=Math.max(0,regions.size-1),coords=[...regions.keys()].map(k=>k.split(',').map(Number));e.distance=Math.max(e.distance,...coords.map(([x,y])=>Math.abs(x)+Math.abs(y)));if([0,1].every(i=>coords.some(x=>x[i]>0)&&coords.some(x=>x[i]<0)))e.allDirections=1;if(session.lastFailedRegion&&regionKey(rx,ry)!==session.lastFailedRegion&&board.every(t=>t.state==='resolved'))e.recovery=1;e.bestRegions=Math.max(e.bestRegions,n);if(!session.fails)e.bestCleanRegions=Math.max(e.bestCleanRegions,n);e.bestClearedRegions=Math.max(e.bestClearedRegions,[...regions.values()].filter(r=>r.every(t=>t.state==='resolved')).length);save();}
function explored(){let n=0;for(const region of regions.values())n+=region.filter(t=>t.state!=='hidden'&&t.state!=='active').length;return n}
function save(){try{localStorage.setItem(KEY,JSON.stringify(records));window.MIDIR_ACHIEVEMENT_DELIVERY?.progress()}catch{announce+=' Browser storage is unavailable.'}}
function rand(arr){return arr[Math.floor(Math.random()*arr.length)]}
function ducatCount(){return window.MIDIR_REFORGE?.getDucats?.()||0}
let warmedArt=[];
function warmArt(){if(warmedArt.length)return;const paths=[...NAMED_BANDITS.flatMap(([,id])=>[`${id}-attack`,`${id}-escape`]),...DODGE_SCENES.map(s=>s[2]),...WAIT_SCENES.map(s=>s[2])];warmedArt=paths.map(id=>{const img=new Image();img.src=`assets/bandit-hunt/${id}.webp`;return img})}
function newTile(){
 const rewardBase=5+Math.floor(Math.random()*4);
 const lucky=Math.random()<(1/300);
 const reward=rewardBase*(lucky?20:1);
 const roll=Math.random();
 let kind,scene;
 if(roll<0.16){kind='free';scene=rand(FREE_SCENES);}
 else if(roll<0.45){kind='counter';scene=rand(COUNTER_SCENES);}
 else if(roll<0.72){kind='charge';scene=rand(CHARGE_SCENES);}
 else if(roll<0.85){kind='dodge';scene=rand(DODGE_SCENES);}
 else{kind='wait';scene=rand(WAIT_SCENES);}
 let art=null;
 if(scene[2]){
  if(kind==='dodge' || kind==='wait') art=`assets/bandit-hunt/${scene[2]}.webp`;
  else if(kind==='counter' || kind==='charge') art=`assets/bandit-hunt/${scene[2]}-${kind==='counter'?'attack':'escape'}.webp`;
 }
 return {id:'bb-tile-'+(seq++),kind,title:lucky&&kind==='free'?'Lucky Finish!':scene[0],cue:scene[1],art,reward,lucky,state:'hidden',resolvedAt:0,pressure:0};
}
function freshBoard(){return Array.from({length:SIZE*SIZE},()=>newTile())}
function neighbors(index){const x=index%SIZE,y=Math.floor(index/SIZE),list=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=SIZE||ny>=SIZE)continue;list.push(ny*SIZE+nx)}return list}
function startRun(){window.ARCANA_WEEKLY_TRACK?.abandon(session?.weekly);cancelAnimationFrame(frame);session={started:Date.now(),startingBalance:ducatCount(),ducats:0,streak:0,bestStreak:0,flips:0,successes:0,fails:0,stolen:0,carriedLost:0};session.weekly=window.ARCANA_WEEKLY_TRACK?.begin('bandit',{});regions=new Map();openRegion(0,0);active=null;announce='Explore the trade road.';refresh();if(window.innerWidth<=600||window.innerHeight<500)document.getElementById('bb-bandit-root')?.scrollIntoView({block:'start',behavior:'instant'})}
function endRun(record=true){if(active&&session){if(active.kind==='wait')resolveFailure(active.index,'');else resolveTimeout()}cancelAnimationFrame(frame);frame=0;active=null;weeklyHunt(true);if(record&&session&&(session.ducats>0||session.flips>0)){records.bestStreak=Math.max(records.bestStreak,session.bestStreak);if(session.carriedLost>0&&session.ducats>records.bestRunDucats)records.exploration.lossRecord=1;records.bestRunDucats=Math.max(records.bestRunDucats,session.ducats);records.totalDucatsEarned+=session.ducats;records.runs.push({date:Date.now(),ducats:session.ducats,bestStreak:session.bestStreak,successes:session.successes,fails:session.fails,stolen:session.stolen,carriedLost:session.carriedLost});records.runs=records.runs.slice(-18);save();announce=`${tr('Hunt finished')} · ${session.ducats.toLocaleString()} D · ${tr('Best streak')} ${session.bestStreak}.`;}session=null;refresh()}
function timerMs(tile){if(!session)return 2200;
 // A successful response puts pressure on neighboring still-hidden encounters.
 // No matter how high the chain grows, the player gets at least 0.7s to react.
 return clamp(2200-session.streak*90-Math.floor(session.successes/3)*45-(tile?.pressure||0)*160,700,2200);
}
// Five reward tiers. The fifth unlocks when streak pressure reaches the 0.7s floor.
function rewardRings(streak,successes,tile){const base=2200-streak*90-Math.floor(successes/3)*45-(tile?.pressure||0)*160;return base<=700?5:base<=1000?4:base<=1300?3:base<=1600?2:base<=1900?1:0}
function streakSweep(streak,successes,tile){return [0,1,3,5,7,8][rewardRings(streak,successes,tile)]}
function rewardNearby(index,count){if(!count)return {amount:0,tiles:[]};const picks=neighbors(index).filter(i=>board[i]&&board[i].state==='hidden').slice(0);for(let i=picks.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[picks[i],picks[j]]=[picks[j],picks[i]]}const chosen=picks.slice(0,count);let amount=0;for(const idx of chosen){board[idx].state='bonus';amount+=board[idx].reward}return {amount,tiles:chosen}}
function addDucats(amount){if(!amount)return 0;const asDucat=Number(window.MIDIR_AS_INVADERS?.bonuses?.().ducats)||0;amount=Math.round(amount*(1+asDucat*.1));const confirmed=window.MIDIR_REFORGE?.addDucats?.(amount);if(!Number.isFinite(confirmed))return 0;session.ducats+=amount;return amount}
// Loss is permanent within a hunt. Never debit below the balance at its start.
function stealCarried(amount){const loss=Math.min(amount,session.ducats,Math.max(0,ducatCount()-session.startingBalance));if(loss>0&&window.MIDIR_REFORGE?.spendDucats?.(loss)){session.ducats-=loss;session.carriedLost+=loss;return loss}return 0}
function resolveSuccess(index,autoWait=false){if(!session||!board[index])return;const tile=board[index];tile.state='resolved';tile.resolvedAt=Date.now();session.flips++;session.successes++;if(autoWait&&tile.kind==='wait')records.exploration.wildlife++;session.streak++;session.bestStreak=Math.max(session.bestStreak,session.streak);records.bestStreak=Math.max(records.bestStreak,session.bestStreak);const rings=rewardRings(session.streak,session.successes,tile);const sweep=streakSweep(session.streak,session.successes,tile);const bonus=rewardNearby(index,sweep);const ringPayout=Math.round(tile.reward*rings*0.4);const total=tile.reward+bonus.amount+ringPayout;const paid=addDucats(total);for(const neighborIndex of neighbors(index)){if(board[neighborIndex]?.state==='hidden')board[neighborIndex].pressure=clamp((board[neighborIndex].pressure||0)+1,0,5)}active=null;announce=`${tr(autoWait?'Stayed calm':'Clean read')} · +${paid.toLocaleString()} D${bonus.amount?` · ${tr('Nearby prizes')} +${bonus.amount} D`:''}.`;refresh()}
function resolveFree(index){if(!session||!board[index])return;const tile=board[index];tile.state='resolved';tile.resolvedAt=Date.now();session.flips++;const paid=addDucats(tile.reward);active=null;announce=`${tr(tile.title)} · +${paid.toLocaleString()} D`;refresh()}
function lose(index,wrong,input){if(!session||!board[index])return;const tile=board[index];const near=wrong?neighbors(index).filter(i=>board[i]?.state==='hidden'):[];let lost=tile.reward;tile.state='failed';for(const idx of near){board[idx].state='stolen';lost+=board[idx].reward}const carried=stealCarried(tile.reward);session.flips++;session.fails++;session.lastFailedRegion=regionKey(rx,ry);session.streak=0;session.stolen+=lost;active=null;announce=`${tr(wrong?'Wrong response':'Too slow')} · ${tr('Prizes stolen')} ${lost.toLocaleString()} D · ${tr('Hunt ducats stolen')} ${carried.toLocaleString()} D${wrong?` · ${tr(RESPONSE_LABEL[tile.kind])}`:''}.`;refresh()}
function resolveTimeout(){if(active&&session)lose(active.index,false)}
function resolveFailure(index,input){lose(index,true,input)}
function respond(input){if(!session||!active)return;if(performance.now()>=active.deadline){if(active.kind==='wait')resolveSuccess(active.index,true);else resolveTimeout();return}const tile=board[active.index];if(tile.kind==='wait'){return resolveFailure(active.index,input)}if(tile.kind===input)return resolveSuccess(active.index,false);resolveFailure(active.index,input)}
function tick(now){if(!active||!session){frame=0;return}const remain=active.deadline-now;if(remain<=0){if(active.kind==='wait')resolveSuccess(active.index,true);else resolveTimeout();return}const meter=document.getElementById('bb-active-fill');const width=(100*remain/active.duration).toFixed(1)+'%';if(meter&&meter.style.width!==width)meter.style.width=width;const label=document.getElementById('bb-active-time');const text=(remain/1000).toFixed(2)+'s';if(label&&label.textContent!==text)label.textContent=text;frame=requestAnimationFrame(tick)}
function flip(index){if(!session||active||!board[index]||board[index].state!=='hidden')return;const tile=board[index];window.MIDIR_SPECIAL_UPGRADE?.flip?.();if(tile.kind==='free'){resolveFree(index);return}tile.state='active';const duration=timerMs(tile);active={index,kind:tile.kind,duration,deadline:performance.now()+duration};announce=`${tile.title}: ${tile.cue}. Choose your response!`;refresh();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)}
function chestSummary(){return `<div class="bb-bandit-summary bb-map-summary"><div><small>${h('Storage Chest')}</small><strong>${ducatCount().toLocaleString()} D</strong></div><div><small>${h(session?'Run ducats':'Best run')}</small><strong>${(session?session.ducats:records.bestRunDucats).toLocaleString()} D</strong></div><div><small>${h(session?'Current streak':'Best streak')}</small><strong>${session?session.streak:records.bestStreak}</strong></div>${session?`<div><small>${h('Hunt ducats stolen')}</small><strong>${session.carriedLost.toLocaleString()} D</strong></div>`:''}</div>`}
function skillImg(skill){const src=RESPONSE_ICON[skill];return src?`<img class="bb-action-icon" src="${src}" alt="">`:''}
function legend(){return `<div class="bb-bandit-legend" aria-label="Encounter controls"><div><span class="bb-chip counter">${skillImg('counter')}1 · Counter Punch</span><small>Attackers</small></div><div><span class="bb-chip charge">${skillImg('charge')}2 · Charging Strike</span><small>Fleeing bandits</small></div><div><span class="bb-chip dodge">${skillImg('dodge')}3 · Tumble</span><small>Golems</small></div><div><span class="bb-chip wait">Wait</span><small>Wildlife</small></div><div><span class="bb-chip free">Free</span><small>Treasure</small></div></div>`}
function banditArt(tile,size){const action=tile.kind==='counter'?'attacking':tile.kind==='charge'?'escaping':tile.kind==='dodge'?'preparing a heavy arm slam':tile.kind==='wait'?'remaining wary wildlife':'revealed';return tile.art?`<img class="bb-bandit-art ${size} ${tile.kind==='dodge'?'golem-photo':''} ${tile.kind==='wait'?'wildlife-photo':''}" src="${tile.art}" alt="${esc(tile.title)} ${action}" loading="${size==='board'?'lazy':'eager'}">`:''}
function cardInner(tile){if(tile.state==='hidden')return `<span class="bb-bandit-back">?</span>`;if(tile.state==='active')return `${banditArt(tile,'board')||'<span class="bb-map-symbol">!</span>'}`;if(tile.state==='bonus')return `<span class="bb-map-symbol">✓</span><strong>+${tile.reward} D</strong>`;if(tile.state==='stolen'||tile.state==='failed')return `<span class="bb-map-symbol">×</span><strong>−${tile.reward} D</strong>`;return `${banditArt(tile,'board')||'<span class="bb-map-symbol">✓</span>'}<strong>+${tile.reward.toLocaleString()} D${tile.lucky?' ✨':''}</strong>`}
function tileClass(tile,index){return `bb-bandit-tile ${tile.state} ${tile.state==='hidden'?'':tile.kind}${active?.index===index?' current':''}`}
function tileLabel(tile,index){return `${h('Location')} ${index+1} · ${tile.state==='hidden'?h('Unexplored'):tile.state==='stolen'||tile.state==='failed'?h('Prizes stolen')+' '+tile.reward+' D':h('Explored')+' · '+esc(tile.title)+' · '+tile.reward+' D'}`}
function boardMarkup(){return `<div class="bb-bandit-board-scroller"><div class="bb-bandit-grid" role="group" aria-label="${h('Bandit Hunt map')}">${board.map((tile,index)=>`<button type="button" class="${tileClass(tile,index)}" data-bb-flip="${index}" aria-label="${tileLabel(tile,index)}" title="${tileLabel(tile,index)}" ${!session||!!active||tile.state!=='hidden'?'disabled':''}>${cardInner(tile)}</button>`).join('')}</div></div>`}
function mapNav(){return `<div class="bb-map-nav">${DIRECTIONS.map(([dx,dy,arrow,label])=>{const known=regions.has(regionKey(rx+dx,ry+dy));return `<button type="button" data-bb-travel="${dx},${dy}" aria-label="${h(label)}" ${canTravel(dx,dy)?'':'disabled'}><span>${arrow}</span> ${h(label)}${known?' <small>↶</small>':''}</button>`}).join('')}</div><div class="bb-map-location"><span>${h('Region')} ${rx===0&&ry===0?h('Camp'):`${rx}, ${ry}`}</span><span>${h('Explored')} ${explored()} · ${h('Regions')} ${regions.size}</span></div>`}
function activeMarkup(){if(!active||!session)return '';
 const tile=board[active.index];
 return `<div class="bb-map-encounter"><div role="dialog" tabindex="-1" aria-modal="true" aria-label="${h('Encounter')}" class="bb-bandit-active ${tile.kind} ${tile.art?'has-art':''}">${tile.art?`<div class="bb-active-portrait">${banditArt(tile,'active')}</div>`:''}<div class="bb-active-details"><div class="bb-bandit-active-heading"><strong>${h(tile.title)}${tile.lucky?' ✨':''}</strong><span id="bb-active-time">${(active.duration/1000).toFixed(2)}s</span></div><p class="bb-encounter-cue">${h(tile.cue)}</p><div class="bb-active-track"><div id="bb-active-fill" style="width:100%"></div></div><div class="bb-bandit-actions"><button type="button" data-bb-input="counter" aria-label="Counter Punch">${skillImg('counter')}<span class="bb-action-caption">Counter Punch</span></button><button type="button" data-bb-input="charge" aria-label="Charging Strike">${skillImg('charge')}<span class="bb-action-caption">Charging Strike</span></button><button type="button" data-bb-input="dodge" aria-label="Tumble">${skillImg('dodge')}<span class="bb-action-caption">Tumble</span></button><span class="hint">${h('Wildlife: wait without pressing.')}</span></div></div></div></div>`}
function recordsMarkup(){return `<section class="card bb-bandit-records"><div class="bb-bandit-summary compact"><div><small>Lifetime ducats</small><strong>${records.totalDucatsEarned.toLocaleString()}</strong></div><div><small>Best streak</small><strong>${records.bestStreak}</strong></div><div><small>Best run</small><strong>${records.bestRunDucats.toLocaleString()}</strong></div></div>${records.runs.length?`<div class="bb-bandit-run-list">${records.runs.slice(-5).reverse().map(r=>`<div><span>${new Date(r.date).toLocaleDateString()}</span><strong>${r.ducats.toLocaleString()} D</strong><small>Best streak ${r.bestStreak} · ${r.successes} reads · ${r.fails} misses</small></div>`).join('')}</div>`:'<p class="hint">Finish a hunt to save your first record.</p>'}</section>`}
function inner(){return `<div class="bb-bandit-shell">${chestSummary()}<section class="card bb-map-card"><div class="bb-bandit-toolbar"><strong>${h('Bandit Hunt map')}</strong>${session?`<button type="button" id="bb-end-hunt" ${active?'disabled':''}>${h('End Hunt')}</button>`:`<button type="button" id="bb-start-hunt" class="primary">${h('Begin Hunt')}</button>`}</div>${session?`${mapNav()}${boardMarkup()}`:`<div class="bb-map-welcome"><span>✥</span><p>${h('Explore the trade road.')}</p><p class="hint">${h('Reveal an edge tile to travel. Revisit any explored region.')}</p></div>`}<p id="bb-bandit-status" class="hint" role="status">${esc(tr(announce))}</p>${session?`<div class="bb-map-key"><span>? ${h('Unexplored')}</span><span>✓ ${h('Explored')}</span><span>× ${h('Prizes stolen')}</span></div>`:''}<details class="bb-map-help"><summary>${h('How to play')}</summary>${legend()}<p class="hint">${h('Reveal an edge tile to travel. Revisit any explored region.')}</p><p class="hint">${h('Misses permanently lose prizes and some hunt ducats. Your starting chest balance is protected.')}</p></details></section><details class="bb-map-records"><summary>${h('Bandit Hunt Records')}</summary>${recordsMarkup()}</details>${activeMarkup()}</div>`}
function view(){return `<h2>${h('Blazing Brawler · Bandit Hunt')}</h2><div id="bb-bandit-root">${inner()}</div>`}
function keyHandler(e){if(!active||!document.getElementById('bb-bandit-root'))return;if(e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if(e.repeat)return;if(e.key==='1'){e.preventDefault();e.stopImmediatePropagation();respond('counter')}else if(e.key==='2'){e.preventDefault();e.stopImmediatePropagation();respond('charge')}else if(e.key==='3'){e.preventDefault();e.stopImmediatePropagation();respond('dodge')}}
function bind(){const root=document.getElementById('bb-bandit-root');if(!root){boundRoot=null;return}boundRoot=root;root.querySelector('#bb-start-hunt')?.addEventListener('click',startRun);root.querySelector('#bb-end-hunt')?.addEventListener('click',()=>endRun(true));root.querySelectorAll('[data-bb-flip]').forEach(btn=>btn.addEventListener('click',()=>flip(Number(btn.dataset.bbFlip))));root.querySelectorAll('[data-bb-travel]').forEach(btn=>btn.addEventListener('click',()=>travel(...btn.dataset.bbTravel.split(',').map(Number))));root.querySelectorAll('[data-bb-input]').forEach(btn=>btn.addEventListener('click',()=>respond(btn.dataset.bbInput)))}
function weeklyHunt(terminal=false){if(!session?.weekly)return;window.ARCANA_WEEKLY_TRACK?.result(session.weekly,{bestStreak:session.bestStreak,cleanRegions:[...regions.values()].filter(r=>r.every(t=>t.state==='resolved')).length,resolvedRegions:[...regions.values()].filter(r=>r.every(t=>t.state!=='hidden'&&t.state!=='active')).length,uniqueRegionsBeyondCamp:Math.max(0,regions.size-1),returnToCamp:rx===0&&ry===0},terminal);}
function refresh(){weeklyHunt();trackExploration();const root=document.getElementById('bb-bandit-root');if(!root)return;const help=root.querySelector('.bb-map-help')?.open, rec=root.querySelector('.bb-map-records')?.open;root.innerHTML=inner();root.querySelector('.bb-map-help').open=!!help;root.querySelector('.bb-map-records').open=!!rec;bind();if(active){root.querySelector('[role="dialog"]')?.focus({preventScroll:true});cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)}}
function onRender(){const root=document.getElementById('bb-bandit-root');if(!root){boundRoot=null;return}warmArt();if(root!==boundRoot)bind();if(active){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)}}
function exportState(){return {exploration:{...records.exploration},bestStreak:records.bestStreak,bestRunDucats:records.bestRunDucats,totalDucatsEarned:records.totalDucatsEarned,runs:records.runs.slice(-18)}}
function importState(v){if(!v||typeof v!=='object')return;cancelAnimationFrame(frame);frame=0;active=null;session=null;regions=new Map();board=[];for(const k of explorationKeys)records.exploration[k]=clamp(Math.floor(Number(v.exploration?.[k])||0),0,1e12);records.bestStreak=clamp(Math.floor(Number(v.bestStreak)||0),0,1e6);records.bestRunDucats=clamp(Math.floor(Number(v.bestRunDucats)||0),0,1e12);records.totalDucatsEarned=clamp(Math.floor(Number(v.totalDucatsEarned)||0),0,1e12);records.runs=Array.isArray(v.runs)?v.runs.slice(-18).filter(r=>Number.isFinite(r.date)&&Number.isFinite(r.ducats)):[];save();}
document.addEventListener('keydown',keyHandler,true);
window.MIDIR_BB={weeklyConfigure:()=>true,achievementPlaying:()=>!!session,view,onRender,exportState,importState};
})();
