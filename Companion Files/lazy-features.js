/* Feature code is cached offline but evaluated only when a route or profile operation requires it. */
(function(g){'use strict';
const modules={bastion:['MIDIR_BASTION','content-bastion.js'],reforgeState:['MIDIR_REFORGE','reforge-simulator.js'],ergState:['MIDIR_ERG','erg-simulator.js'],herbState:['MIDIR_HERBS','herb-collection.js'],upgradeState:['MIDIR_SPECIAL_UPGRADE','special-upgrade.js'],reforgeData:['MIDIR_REFORGE_TABLE','reforge-data.js'],echoData:['MIDIR_ECHOSTONE_TALENTS','echostone-talent-map.js'],oghamData:['MIDIR_OGHAM_CATALOG','ogham-effect-levels.js'],theta:['MIDIR_THETA','theta-rhythm.js'],vertrag:['MIDIR_VERTRAG','vertrag-survival.js'],pizza:['MIDIR_PIZZA_UI','content-pizza.js'],rush:['MIDIR_RUSH_UI','content-rush.js'],ddr:['MIDIR_DDR_UI','content-ddr.js'],gate3:['MIDIR_GATE3_UI','content-gate3.js'],ev:['MIDIR_EV_DEFENSE','ev-defense.js'],crom:['MIDIR_AS_INVADERS','as-chicken-invaders.js'],pig:['MIDIR_PIG','ek-pig-pursuit.js'],bandit:['MIDIR_BB','bb-bandit-flip.js'],rhythm:['MIDIR_MP_RHYTHM','mp-rhythm.js'],frames:['MIDIR_FRAMES','frame-bowling.js'],litany:['MIDIR_HS_LITANY','hs-litany-lab.js']};
const all=Object.keys(modules),pending=new Map(),speculative=new Set(),base=document.currentScript?.src||document.baseURI;
const gear=['reforgeData','echoData'],runes=['oghamData'],economy=['reforgeState','ergState','herbState','upgradeState'];
function required(page,view,profile){
 if(['vault','home','imports','encounter','records'].includes(page))return progressRequired(profile);
 if(page==='bastion')return ['bastion'];
 if(page==='content')return view==='gate3'?['vertrag','gate3']:view==='pizza'?['vertrag','pizza']:view==='rush'?['vertrag','rush']:view==='ddr'?['vertrag','ddr']:view==='shop'?[...economy,'vertrag']:view==='vertrag'?[...economy,'vertrag']:['vertrag'];
 if(page!=='rotation')return [];
 if(['reference','home','highlights','craft'].includes(view))return [];
 if(view==='litany')return [...gear,'litany'];
 if(['music-lie','music-calc','oath'].includes(view))return gear.slice();
 // All reward-bearing routes share the same currency, equipment and herb providers.
 // Gate the whole group before any action can run; never silently lose a reward.
 let features=[];
 if(view==='reforge')features=[...gear,...runes,'crom'];
 else if(view==='ogham')features=runes.slice();
 else if(view==='theta'||view==='drill')features=['theta'];else if(view==='vertrag')features=['vertrag'];else if(view==='ev-defense')features=['ev'];else if(view==='as-invaders')features=['ev','crom'];else if(view==='bb-bandit')features=['crom','bandit'];else if(view==='pig')features=['pig'];else if(view==='rhythm')features=['rhythm'];else if(view==='position'||view==='ag-position')features=['frames'];else if(view==='herbs')features=['crom'];
 return [...economy,...features];
}
// Existing saved equipment may qualify for a local award even on another route.
// Do not substitute provisional catalogs when evaluating such awards.
// Saved providers alone are needed to recover local awards. No default game state
// is initialized just to display an empty Vault. Restore/export still load all.
const savedProviders={bastion:['arcana-bastion-prototype-v1'],reforgeState:['midir-reforge-sandbox-v1'],ergState:['midir-erg-simulator-v1'],herbState:['midir-companion-herb-chest-v1','midir-companion-herb-challenge-v1'],upgradeState:['midir-special-upgrade-v1'],theta:['midir-theta-rhythm-v1'],vertrag:['midir-vertrag-survival-v1'],pizza:['midir-content-pizza-v1'],rush:['midir-content-rush-v1'],ddr:['midir-content-ddr-v1'],gate3:['arcana-gate3-v1'],ev:['midir-ev-tower-lab-v1'],crom:['midir-as-crom-invaders-v1','midir-as-crom-global-bonuses-v1'],pig:['midir-companion-ek-pig-v1'],bandit:['midir-companion-bb-bandit-v1'],rhythm:['midir-mp-rhythm-v1'],frames:['midir-frame-bowling-v1']};
function progressRequired(profile){
 const keys=new Set();for(const [provider,storage] of Object.entries(savedProviders)){if(ready(provider)&&!speculative.has(provider)||storage.some(key=>{try{return g.localStorage.getItem(key)!=null;}catch{return true;}}))keys.add(provider);}
 // Shared reward providers are initialized together where prior economy exists.
 if(economy.some(key=>keys.has(key)))economy.forEach(k=>keys.add(k));
 if(profile?.ogham?.simulatedRunes?.some(r=>r.grade==='masterwork'&&r.lines?.length===3)||profile?.ogham?.runes?.length||profile?.ogham?.sim?.lines?.length)runes.forEach(k=>keys.add(k));
 if(profile?.musicBuffLab?.gearTabs||profile?.hsLitanyLab)gear.forEach(k=>keys.add(k));if(profile?.hsLitanyLab)keys.add('litany');return [...keys];
}
function ready(key){return !!(modules[key]&&g[modules[key][0]]);}
function claim(keys){for(const key of keys){speculative.delete(key);const job=pending.get(key);if(job)job.script.fetchPriority='high';}}
function load(key,warm=false){if(!warm)claim([key]);if(ready(key))return Promise.resolve();if(pending.has(key))return pending.get(key).task;const [api,file]=modules[key];if(warm)speculative.add(key);const script=document.createElement('script');script.src=new URL(file,base).href;script.async=true;if(warm)script.fetchPriority='low';const task=new Promise((resolve,reject)=>{script.onload=()=>{if(g[api])resolve();else{script.remove();reject(Error('Feature did not initialize: '+key));}};script.onerror=()=>{script.remove();reject(Error('Feature unavailable: '+key));};document.head.appendChild(script);}).finally(()=>{pending.delete(key);if(!ready(key))speculative.delete(key);});pending.set(key,{task,script});return task;}
function ensure(keys){return Promise.all(keys.map(key=>load(key)));}
// An idle warmer can initialize only one predicted route per hub visit. No forced
// idle deadline, no full module sweep, no repeated retries after speculative failure.
function createWarmup({allowed,choose,quiet=()=>3000}){
 let scope=null,timer=0,idle=0,active=false,selected=null,failed=false,spent=0,generation=0;
 const cancel=()=>{if(timer)g.clearTimeout(timer);if(idle)g.cancelIdleCallback?.(idle);timer=idle=0;};
 const supported=()=>!document.hidden&&typeof g.requestIdleCallback==='function'&&typeof g.cancelIdleCallback==='function'&&g.navigator?.connection?.saveData!==true&&!/^(slow-2g|2g)$/.test(g.navigator?.connection?.effectiveType||'')&&!(g.navigator?.deviceMemory>0&&g.navigator.deviceMemory<=2);
 function schedule(wait=quiet()){cancel();if(!scope||failed||spent>=8||!supported())return;timer=g.setTimeout(()=>{timer=0;if(!scope||failed||!supported())return;if(active||pending.size||!allowed()){schedule(1500);return;}idle=g.requestIdleCallback(deadline=>{idle=0;if(!scope||!supported())return;if(active||pending.size||!allowed()||deadline.timeRemaining()<8){schedule(1000);return;}if(!selected){const keys=choose();if(!keys?.length)return;selected=[...new Set(keys)].filter(k=>modules[k]);}const key=selected.find(k=>!ready(k));if(!key)return;const run=generation;active=true;spent++;load(key,true).catch(()=>{if(run===generation)failed=true;}).finally(()=>{active=false;if(scope&&!failed&&!timer&&!idle)schedule(run===generation?750:quiet());});});},wait);}
 function sync(next){if(next===scope)return;cancel();scope=next;generation++;selected=null;spent=0;failed=false;if(scope)schedule();}
 function activity(){if(scope)schedule();}
 return {sync,activity};
}
g.MIDIR_LAZY_FEATURES={required,progressRequired,ready,claim,ensure,createWarmup,all:()=>ensure(all)};
})(window);
