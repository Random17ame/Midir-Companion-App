'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const app=read('Companion Files/app.js'),weekly=read('Companion Files/weekly-quests.js'),css=read('Companion Files/styles.css');
const games=JSON.parse(weekly.match(/const games=(\[.*?\]);\n/s)[1]);
const awards=JSON.parse('['+app.split('\n').filter(l=>/^\s*\{"id":"weekly-game-/.test(l)).map(l=>l.trim().replace(/,$/,'')).join(',')+']');
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
let writes=0,html='',available=true;const host={hidden:true,dataset:{},get innerHTML(){return html},set innerHTML(x){writes++;html=x},replaceChildren(){html='';}};
const context=vm.createContext({$:id=>id==='weekly-header-banner'?host:null,weeklyTr:esc,esc,window:{},weeklyAvailable:()=>available,achievementKinds:awards,weeklyNavigating:false,Intl,Date});
vm.runInContext(app.slice(app.indexOf('const weeklyFlavor='),app.indexOf('function weeklyPanel(){'))+'\nthis.paint=weeklyHeader;this.flavor=weeklyFlavor;',context);
const start=Date.UTC(2026,11,17),end=start+604800000;
for(const g of games){assert(context.flavor[g.id]);assert(awards.some(a=>a.id==='weekly-game-'+g.id));for(const m of g.missions){const e={...m,gameName:g.name,start,end};context.paint(e,null,false,true);assert.equal(host.hidden,false);assert.equal(host.className,'weekly-header-feature');assert(html.includes(esc(m.description)));assert(html.includes(esc(context.flavor[g.id])));assert(html.includes('Dec 17 – Dec 24'));assert(html.includes(esc(awards.find(a=>a.id==='weekly-game-'+g.id).name)));assert(html.includes('data-act="weekly-play"'));const before=writes;context.paint(e,null,false,true);assert.equal(writes,before);
context.paint(e,{},false,true);assert.equal(host.className,'weekly-header-compact');assert(html.includes('In progress'));assert(!html.includes('weekly-play'));assert(html.includes('weekly-book'));
context.paint(e,{completedAt:1},false,true);assert(html.includes('Claim reward'));context.paint(e,{},true,true);assert(html.includes('Completed'));context.paint(e,null,false,false);assert(host.hidden);assert.equal(html,'');
}}
const e={...games[0].missions[0],gameName:games[0].name,start,end};available=false;context.paint(e,null,false,true);assert(host.hidden);available=true;context.weeklyNavigating=true;context.paint(e,null,false,true);assert(html.includes('disabled'));assert(html.includes('Opening quest'));
for(const file of ['index.html','Arcana Companion.html','Midir Companion.html']){const s=read(file);assert(s.indexOf('Arcana <span>Companion</span>')<s.indexOf('id="weekly-header-banner"'));assert(s.indexOf('id="weekly-header-banner"')<s.indexOf('class="header-right"'));}
assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('weekly-shimmer 10s'));assert(app.includes("if(code==='weekly-book'){if(state.page!=='vault')page('vault')"));assert(app.includes("document.addEventListener('DOMContentLoaded',()=>{if(weeklyAvailable()"));
console.log('PASS all 186 banner objectives, 14 game-specific invitations, achievement names, UTC dates, compact/claim/completed/expired/disabled states, stable render and header placement');
