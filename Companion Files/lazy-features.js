/* Feature code is cached offline but evaluated only when a route or profile operation requires it. */
(function(g){'use strict';
const modules={reforgeState:['MIDIR_REFORGE','reforge-simulator.js'],ergState:['MIDIR_ERG','erg-simulator.js'],herbState:['MIDIR_HERBS','herb-collection.js'],upgradeState:['MIDIR_SPECIAL_UPGRADE','special-upgrade.js'],reforgeData:['MIDIR_REFORGE_TABLE','reforge-data.js'],echoData:['MIDIR_ECHOSTONE_TALENTS','echostone-talent-map.js'],oghamData:['MIDIR_OGHAM_CATALOG','ogham-effect-levels.js'],theta:['MIDIR_THETA','theta-rhythm.js'],vertrag:['MIDIR_VERTRAG','vertrag-survival.js'],ev:['MIDIR_EV_DEFENSE','ev-defense.js'],crom:['MIDIR_AS_INVADERS','as-chicken-invaders.js'],pig:['MIDIR_PIG','ek-pig-pursuit.js'],bandit:['MIDIR_BB','bb-bandit-flip.js'],rhythm:['MIDIR_MP_RHYTHM','mp-rhythm.js'],frames:['MIDIR_FRAMES','frame-bowling.js'],litany:['MIDIR_HS_LITANY','hs-litany-lab.js']};
const all=Object.keys(modules),pending=new Map(),base=document.currentScript?.src||document.baseURI;
const gear=['reforgeData','echoData'],runes=['oghamData'],economy=['reforgeState','ergState','herbState','upgradeState'];
function required(page,view){
 if(['vault','home','imports','encounter','records'].includes(page))return all.slice();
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
function progressRequired(profile){const keys=[];if(economy.some(ready)||['midir-reforge-sandbox-v1','midir-erg-simulator-v1','midir-companion-herb-chest-v1','midir-companion-herb-challenge-v1','midir-special-upgrade-v1'].some(key=>{try{return g.localStorage.getItem(key)!=null;}catch{return false;}}))keys.push(...economy);if(profile?.ogham?.simulatedRunes?.some(r=>r.grade==='masterwork'&&r.lines?.length===3)||profile?.ogham?.runes?.length||profile?.ogham?.sim?.lines?.length)keys.push(...runes);if(profile?.musicBuffLab?.gearTabs||profile?.hsLitanyLab)keys.push(...gear);if(profile?.hsLitanyLab)keys.push('litany');return keys;}
function ready(key){return !!g[modules[key][0]];}
function load(key){if(ready(key))return Promise.resolve();if(pending.has(key))return pending.get(key);const [api,file]=modules[key];const task=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL(file,base).href;script.async=true;script.onload=()=>{if(g[api])resolve();else{script.remove();reject(Error('Feature did not initialize: '+key));}};script.onerror=()=>{script.remove();reject(Error('Feature unavailable: '+key));};document.head.appendChild(script);}).finally(()=>pending.delete(key));pending.set(key,task);return task;}
function ensure(keys){return Promise.all(keys.map(load));}
g.MIDIR_LAZY_FEATURES={required,progressRequired,ready,ensure,all:()=>ensure(all)};
})(window);
