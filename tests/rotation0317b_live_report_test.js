'use strict';
// Optional local live report check; no personal report is bundled in the release.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const file=process.argv[2];assert(file,'Supply a local standalone Midir HTML report');
const base=path.join(__dirname,'../Companion Files'), app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const context={window:{},state:{characterName:'',arcana:'',reports:[]},console,atob:s=>Buffer.from(s,'base64').toString('latin1'),safeNum:n=>Number.isFinite(Number(n))?Number(n):null};vm.createContext(context);
for(const f of ['skill-evidence.js','skill-use-rules.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),context);
vm.runInContext(app.slice(app.indexOf('function decodeObservationFieldTypes('),app.indexOf('async function filesSelected('))+'\n'+app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\nthis.api={parseReport,rhBuild,rhArcana,rhOverrideIntervals,rhOverrideOverlaps,rhBachramResets,rhCrossesReset};',context);
const api=context.api,r=api.parseReport(fs.readFileSync(file,'utf8'),path.basename(file));context.state.reports=[r];
let playersWithBoost=0,boostIntervals=0,shiftIntervals=0,checked=0;
for(const p of r.players){const original=p.conditions;const boosts=original.filter(c=>String(c.conditionId)==='428');boostIntervals+=boosts.length;shiftIntervals+=original.filter(c=>String(c.conditionId)==='487').length;if(!boosts.length)continue;playersWithBoost++;
 context.state.characterName=p.name;context.state.arcana=api.rhArcana(p.arcana);if(!context.state.arcana)continue;
 const screened=api.rhBuild();p.conditions=original.filter(c=>String(c.conditionId)!=='428');const without=api.rhBuild();p.conditions=original;
 for(const seconds of [10,60]){assert.equal(screened.best[seconds]?.score,without.best[seconds]?.score);assert.equal(screened.best[seconds]?.start,without.best[seconds]?.start);const w=screened.repeatable[seconds];if(w){assert(!api.rhOverrideOverlaps(api.rhOverrideIntervals(p),w.start,w.start+seconds));assert(!api.rhCrossesReset(api.rhBachramResets(p),w.start,w.start+seconds));assert.equal(w.timeShiftPolicy,3);checked++;}}
 console.log('PASS',p.name, 'Bachram intervals:',boosts.length,'windows rejected:',JSON.stringify(screened.overrideFiltered),'repeatable scores before/after:',[10,60].map(n=>[without.repeatable[n]?.score||0,screened.repeatable[n]?.score||0]));
}
assert(playersWithBoost>0,'No player condition 428 in this report');assert(checked>0,'No eligible resulting windows to verify');console.log(JSON.stringify({players:r.players.length,playersWithBoost,boostIntervals,shiftIntervals,checked}));
