'use strict';
// Source-backed living-document sentinels. Change the guide and this contract together
// when intentionally changing the underlying behavior; these are not gameplay tests.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),app=read('Companion Files/app.js');
const doc='Midir-Companion-Documentation/',guides=fs.readdirSync(path.join(root,doc,'features'));
const guide=n=>read(doc+'features/'+guides.find(f=>f.startsWith(String(n).padStart(2,'0')+'-')));
const start=app.indexOf('const achievementKinds='),end=app.indexOf('\n];',start),helpers=app.slice(app.indexOf('function achPublicKinds()'),app.indexOf('function achievementBookPages('));
const cx={state:{metricMilestones:[],archiveLedger:{awards:{}},minigameUnlocked:[]},companionPrefs:()=>({secretSauce:false})};vm.createContext(cx);
vm.runInContext(app.slice(start,end+3)+'\n'+helpers+'\nthis.catalog=achievementKinds;this.local=achPublicKinds();this.visible=visibleAchievementKinds();this.meta=achMeta;',cx);
const a=cx.catalog,p=cx.local,ordinary=p.filter(k=>!k.planned&&!k.hidden&&!cx.meta(k.id)),nonmeta=a.filter(k=>!k.planned&&!cx.meta(k.id));
const book=guide(11);for(const str of [`${a.length} definitions`,` ${p.length} are local`,` ${a.length-p.length} require advanced mode`,`displays ${cx.visible.length} entries`,` ${p.filter(k=>k.hidden).length} hidden local definitions`,`${nonmeta.length} non-meta definitions`,`${ordinary.length} ordinary non-meta local definitions`])assert(book.includes(str),str);
assert(app.includes('i+=12')&&book.includes('up to 12 entries'));
assert(!guide(3).includes('Burst evidence may earn personal highlights but cannot establish a 60s record.'));
assert(guide(3).includes('including 60s from a 60s record')&&guide(21).includes('Bachram onset boundary rule'));
assert(guide(21).includes('Standard JSON retains index metadata')&&guide(2).includes('30 seconds')&&app.includes('30000)'));
assert(guide(11).includes('false, malformed or contradictory MCABTE marker rejects renewal outright')&&app.includes('if(flags.length&&!explicit)continue'));
const v=read('README.md').match(/^# Arcana Companion (\S+)/)[1];assert(guide(16).includes(`**Offline Companion ${v}**`));assert(!/0\.3\.12(?:a)? (?:Offline header marker|version tag)/.test(guide(19)));
assert(guide(20).includes('0.01 × R')&&guide(20).includes('0.002 × R'));
assert(guide(4).includes('at most 15 seconds')&&app.includes('t-times[i]<=15'));
assert(guide(16).includes('static skill/condition icon atlas')&&read('service-worker.js').includes('icon-packed-data.js'));
console.log(`PASS current-state documentation sentinels: ${a.length} total definitions, ${p.length} local, ${cx.visible.length} initially visible, ${ordinary.length} ordinary local non-meta; duration, backup, renewal, version, practice and atlas contracts.`);
